variable "project_id" {
  description = "GCP project ID (must have billing enabled — the $300 trial account)."
  type        = string
}

variable "region" {
  description = "GCP region."
  type        = string
  default     = "asia-south1" # Mumbai
}

variable "zone" {
  description = "GCP zone."
  type        = string
  default     = "asia-south1-a"
}

variable "machine_type" {
  description = "VM size. e2-standard-2 = 2 vCPU / 8 GB (comfortable). e2-medium = 4 GB (stretch credit)."
  type        = string
  default     = "e2-standard-2"
}

variable "boot_disk_gb" {
  description = "Boot disk size in GB."
  type        = number
  default     = 30
}

variable "ssh_user" {
  description = "Linux deploy user created from the SSH key."
  type        = string
  default     = "deploy"
}

variable "ssh_pubkey" {
  description = "Public SSH key (contents of the .pub). Private half goes in GitHub secret VM_SSH_KEY."
  type        = string
}

variable "ssh_source_ranges" {
  description = "CIDRs allowed to SSH (port 22). Tighten to your IP for production."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}
