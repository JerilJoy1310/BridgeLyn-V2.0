# The server's identity. Gives it:
#   - Session Manager access (open a shell from the AWS console, no SSH key)
#   - read/write on the media bucket, write-only-ish on the backup bucket
#     (it can add dumps but not delete them; the bucket's lifecycle does that)
# Containers reach this role through IMDSv2 (hop limit 2 on the instance).

data "aws_iam_policy_document" "ec2_assume" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "server" {
  name               = "bridgelyn-server"
  description        = "Bridgelyn production server"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume.json
}

resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.server.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

data "aws_iam_policy_document" "buckets" {
  statement {
    sid       = "ListBuckets"
    actions   = ["s3:ListBucket", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.media.arn, aws_s3_bucket.backups.arn]
  }

  statement {
    sid       = "MediaObjects"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.media.arn}/*"]
  }

  statement {
    sid       = "BackupObjects"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${aws_s3_bucket.backups.arn}/*"]
  }
}

resource "aws_iam_role_policy" "buckets" {
  name   = "bridgelyn-buckets"
  role   = aws_iam_role.server.id
  policy = data.aws_iam_policy_document.buckets.json
}

resource "aws_iam_instance_profile" "server" {
  name = "bridgelyn-server"
  role = aws_iam_role.server.name
}

# Daily EBS snapshots are taken by Data Lifecycle Manager with its own role.
data "aws_iam_policy_document" "dlm_assume" {
  statement {
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["dlm.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "dlm" {
  name               = "bridgelyn-snapshots"
  description        = "Data Lifecycle Manager: daily snapshots of the Bridgelyn disk"
  assume_role_policy = data.aws_iam_policy_document.dlm_assume.json
}

resource "aws_iam_role_policy_attachment" "dlm" {
  role       = aws_iam_role.dlm.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSDataLifecycleManagerServiceRole"
}
