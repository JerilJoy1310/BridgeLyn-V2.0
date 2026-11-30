output "vm_ip" {
  description = "Static public IP — point bridgelyn.in / www / api.bridgelyn.in A-records here, and set GitHub secret VM_HOST to it."
  value       = google_compute_address.bridgelyn.address
}

output "ssh_command" {
  description = "Convenience SSH command (needs the matching private key)."
  value       = "ssh ${var.ssh_user}@${google_compute_address.bridgelyn.address}"
}

output "dns_name_servers" {
  description = "Set these as bridgelyn.in's nameservers at your registrar to delegate DNS to Cloud DNS."
  value       = google_dns_managed_zone.bridgelyn.name_servers
}
