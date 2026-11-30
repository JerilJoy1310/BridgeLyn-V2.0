# Bridgelyn — single-VM production host on GCP (ADR-023).
# Creates: Compute API enablement, static IP, firewall (22/80/443), and an
# Ubuntu VM with Docker pre-installed. App deploy itself is handled by GitHub
# Actions (deploy.yml) over SSH; this only stands up the box.

resource "google_project_service" "compute" {
  service            = "compute.googleapis.com"
  disable_on_destroy = false
}

resource "google_compute_address" "bridgelyn" {
  name       = "bridgelyn-ip"
  region     = var.region
  depends_on = [google_project_service.compute]
}

resource "google_compute_firewall" "web" {
  name    = "bridgelyn-allow-web"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["80", "443"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["bridgelyn"]
  depends_on    = [google_project_service.compute]
}

resource "google_compute_firewall" "ssh" {
  name    = "bridgelyn-allow-ssh"
  network = "default"

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }

  source_ranges = var.ssh_source_ranges
  target_tags   = ["bridgelyn"]
  depends_on    = [google_project_service.compute]
}

resource "google_compute_instance" "bridgelyn" {
  name         = "bridgelyn"
  machine_type = var.machine_type
  zone         = var.zone
  tags         = ["bridgelyn", "http-server", "https-server"]

  boot_disk {
    initialize_params {
      image = "ubuntu-os-cloud/ubuntu-2204-lts"
      size  = var.boot_disk_gb
      type  = "pd-ssd"
    }
  }

  network_interface {
    network = "default"
    access_config {
      nat_ip = google_compute_address.bridgelyn.address
    }
  }

  metadata = {
    ssh-keys = "${var.ssh_user}:${var.ssh_pubkey}"
  }

  # Install Docker + compose plugin and add the deploy user to the docker group.
  metadata_startup_script = <<-EOT
    #!/usr/bin/env bash
    set -e
    curl -fsSL https://get.docker.com | sh
    usermod -aG docker ${var.ssh_user} || true
    systemctl enable --now docker
  EOT

  depends_on = [google_project_service.compute]
}
