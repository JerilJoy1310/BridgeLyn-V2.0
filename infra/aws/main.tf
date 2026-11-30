# Bridgelyn — production host on AWS (ADR-027).
#
# One EC2 server in Mumbai runs the whole stack from
# infra/docker/docker-compose.prod.yml (Caddy, SPA, Django, Celery, consumer,
# AI, realtime, Postgres, Redis). GitHub Actions (deploy.yml) deploys to it over
# SSH, exactly as on GCP. This file stands up the box; first boot is
# user_data.sh.tftpl.
#
# Also here: daily disk snapshots, automatic recovery, and a billing alert.

# Current Ubuntu 24.04 LTS (amd64), as published by Canonical in Parameter
# Store: the same image the console's Quick Start offers, which is the one
# marked Free-tier eligible for Free-plan accounts.
data "aws_ssm_parameter" "ubuntu" {
  name = "/aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id"
}

resource "aws_key_pair" "deploy" {
  key_name   = "bridgelyn-deploy"
  public_key = var.ssh_public_key
}

resource "aws_instance" "server" {
  ami                     = nonsensitive(data.aws_ssm_parameter.ubuntu.value)
  instance_type           = var.instance_type
  subnet_id               = aws_subnet.public.id
  vpc_security_group_ids  = [aws_security_group.server.id]
  iam_instance_profile    = aws_iam_instance_profile.server.name
  key_name                = aws_key_pair.deploy.key_name
  disable_api_termination = var.termination_protection

  # IMDSv2 only; hop limit 2 so containers can use the instance role (S3).
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 2
  }

  root_block_device {
    volume_type           = "gp3"
    volume_size           = var.disk_gb
    encrypted             = true
    delete_on_termination = true

    tags = {
      Name     = "bridgelyn-disk"
      Snapshot = "bridgelyn-daily"
    }
  }

  user_data = templatefile("${path.module}/user_data.sh.tftpl", {
    ssh_public_key = trimspace(var.ssh_public_key)
    repo_url       = var.repo_url
    repo_branch    = var.repo_branch
    app_dir        = var.app_dir
    media_bucket   = aws_s3_bucket.media.bucket
    backup_bucket  = aws_s3_bucket.backups.bucket
    region         = var.region
  })

  tags = { Name = "bridgelyn" }

  lifecycle {
    # A newer Ubuntu image or an edited first-boot script must never replace
    # the running production server (and its data).
    ignore_changes = [ami, user_data]
  }
}

# Fixed public IP — the DNS records and the VM_HOST GitHub secret point here.
resource "aws_eip" "server" {
  domain   = "vpc"
  instance = aws_instance.server.id

  tags = { Name = "bridgelyn" }

  depends_on = [aws_internet_gateway.main]
}

# ---- daily disk snapshots (02:30 IST), last N kept --------------------------

resource "aws_dlm_lifecycle_policy" "daily" {
  description        = "Bridgelyn daily disk snapshots"
  execution_role_arn = aws_iam_role.dlm.arn
  state              = "ENABLED"
  depends_on         = [aws_iam_role_policy_attachment.dlm]

  policy_details {
    resource_types = ["VOLUME"]
    target_tags    = { Snapshot = "bridgelyn-daily" }

    schedule {
      name      = "daily"
      copy_tags = true

      create_rule {
        interval      = 24
        interval_unit = "HOURS"
        times         = ["21:00"] # UTC
      }

      retain_rule {
        count = var.snapshot_retain_days
      }
    }
  }
}

# ---- self-healing ------------------------------------------------------------

# AWS hardware/network fault → move the server to healthy hardware (same IP, same disk).
resource "aws_cloudwatch_metric_alarm" "recover" {
  alarm_name          = "bridgelyn-auto-recover"
  alarm_description   = "AWS system status check failed: recover the instance onto healthy hardware."
  namespace           = "AWS/EC2"
  metric_name         = "StatusCheckFailed_System"
  dimensions          = { InstanceId = aws_instance.server.id }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 2
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  alarm_actions       = ["arn:aws:automate:${var.region}:ec2:recover"]
}

# The OS stops answering (kernel hang, out of memory) → reboot it.
resource "aws_cloudwatch_metric_alarm" "reboot" {
  alarm_name          = "bridgelyn-auto-reboot"
  alarm_description   = "Instance status check failed for 5 minutes: reboot."
  namespace           = "AWS/EC2"
  metric_name         = "StatusCheckFailed_Instance"
  dimensions          = { InstanceId = aws_instance.server.id }
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 5
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  alarm_actions       = ["arn:aws:automate:${var.region}:ec2:reboot"]
}

# ---- billing alert -----------------------------------------------------------

resource "aws_budgets_budget" "monthly" {
  count = var.alert_email == "" ? 0 : 1

  name         = "bridgelyn-monthly"
  budget_type  = "COST"
  limit_amount = tostring(var.monthly_budget_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  # Track usage before credits: with credits counted, the bill stays at $0 and
  # the alert would never warn that the free credits are running out.
  cost_types {
    include_credit = false
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.alert_email]
  }
}
