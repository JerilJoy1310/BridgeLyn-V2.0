output "server_ip" {
  description = "Fixed public IP: point bridgelyn.in, www and api A-records here, and set the VM_HOST GitHub secret to it."
  value       = aws_eip.server.public_ip
}

output "instance_id" {
  description = "EC2 instance ID."
  value       = aws_instance.server.id
}

output "ssh_command" {
  description = "SSH as the deploy user (needs the private deploy key)."
  value       = "ssh -i ~/.ssh/bridgelyn_deploy deploy@${aws_eip.server.public_ip}"
}

output "console_shell_command" {
  description = "Open a root shell without SSH (Session Manager), e.g. from CloudShell."
  value       = "aws ssm start-session --region ${var.region} --target ${aws_instance.server.id}"
}

output "media_bucket" {
  description = "S3 bucket for user uploads (USE_S3=true, via the server's IAM role)."
  value       = aws_s3_bucket.media.bucket
}

output "backup_bucket" {
  description = "S3 bucket receiving the nightly database dumps."
  value       = aws_s3_bucket.backups.bucket
}
