variable "region" {
  description = "AWS region. Mumbai keeps the app close to Indian users; accounts locked to another region (new AWS experience) pass theirs."
  type        = string
  default     = "ap-south-1"
}

variable "availability_zone" {
  description = "Availability zone for the server's subnet. Empty = the region's first available zone."
  type        = string
  default     = ""
}

variable "instance_type" {
  description = "Server size. t3a.large = 2 vCPU / 8 GiB (x86, matches the amd64 images CI builds)."
  type        = string
  default     = "t3a.large"
}

variable "disk_gb" {
  description = "Root disk size in GiB (gp3, encrypted). Holds Docker images, Postgres and Redis data."
  type        = number
  default     = 40
}

variable "ssh_public_key" {
  description = "Public half of the deploy key (GitHub Actions SSHes in as `deploy` with the private half)."
  type        = string
}

variable "ssh_cidrs" {
  description = "CIDRs allowed on port 22. GitHub-hosted runners use changing IPs, so deploys need 0.0.0.0/0; login is key-only."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "alert_email" {
  description = "E-mail for AWS billing alerts. Empty = no budget alert."
  type        = string
  default     = ""
}

variable "monthly_budget_usd" {
  description = "Monthly budget. Alerts at 80% of actual spend and when the forecast passes 100%."
  type        = number
  default     = 60
}

variable "repo_url" {
  description = "Public Git repository the server checks out (compose files, Caddyfile, scripts)."
  type        = string
  default     = "https://github.com/JerilJoy1310/BridgeLyn-V2.0.git"
}

variable "repo_branch" {
  description = "Branch the server tracks; deploy.yml pulls origin/main."
  type        = string
  default     = "main"
}

variable "app_dir" {
  description = "Checkout path on the server. Matches deploy.yml's default ($HOME/bridgelyn-mvp for the deploy user)."
  type        = string
  default     = "/home/deploy/bridgelyn-mvp"
}

variable "site_origins" {
  description = "Browser origins allowed to read uploaded media (S3 CORS)."
  type        = list(string)
  default     = ["https://bridgelyn.in", "https://www.bridgelyn.in"]
}

variable "termination_protection" {
  description = "Block accidental termination of the server from the console/API."
  type        = bool
  default     = true
}

variable "snapshot_retain_days" {
  description = "How many daily disk snapshots to keep."
  type        = number
  default     = 7
}

variable "backup_retain_days" {
  description = "How long nightly database dumps stay in the backup bucket."
  type        = number
  default     = 30
}
