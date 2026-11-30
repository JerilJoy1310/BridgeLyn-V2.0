# Cloud DNS — authoritative DNS for bridgelyn.in (GCP's Route 53 equivalent).
#
# After apply: delegate the domain at its registrar by setting bridgelyn.in's
# nameservers to the four servers in the `dns_name_servers` output.
#
# ⚠️ Switching nameservers makes Cloud DNS the SOLE authority for bridgelyn.in.
# Any existing records (especially email MX) must be recreated here first, or
# they stop resolving. Add them as additional google_dns_record_set blocks.

resource "google_project_service" "dns" {
  service            = "dns.googleapis.com"
  disable_on_destroy = false
}

resource "google_dns_managed_zone" "bridgelyn" {
  name        = "bridgelyn"
  dns_name    = "bridgelyn.in."
  description = "Bridgelyn production zone"
  depends_on  = [google_project_service.dns]
}

# A-records → the VM's static IP. Apex, www, and api all point at the single VM;
# Caddy routes by hostname and issues TLS for each.
locals {
  a_hosts = ["bridgelyn.in.", "www.bridgelyn.in.", "api.bridgelyn.in."]
}

resource "google_dns_record_set" "a" {
  for_each     = toset(local.a_hosts)
  managed_zone = google_dns_managed_zone.bridgelyn.name
  name         = each.value
  type         = "A"
  ttl          = 300
  rrdatas      = [google_compute_address.bridgelyn.address]
}
