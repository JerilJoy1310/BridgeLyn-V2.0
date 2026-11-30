# Small dedicated network: one public subnet, no NAT gateway (the server has
# its own Elastic IP). Keeps Bridgelyn independent of the account's default VPC.

data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  availability_zone = var.availability_zone != "" ? var.availability_zone : data.aws_availability_zones.available.names[0]
}

resource "aws_vpc" "main" {
  cidr_block           = "10.42.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = { Name = "bridgelyn" }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = { Name = "bridgelyn" }
}

resource "aws_subnet" "public" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.42.1.0/24"
  availability_zone = local.availability_zone

  # The server's public address is the Elastic IP below, not an auto-assigned one.
  map_public_ip_on_launch = false

  tags = { Name = "bridgelyn-public" }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.main.id
  }

  tags = { Name = "bridgelyn-public" }
}

resource "aws_route_table_association" "public" {
  subnet_id      = aws_subnet.public.id
  route_table_id = aws_route_table.public.id
}

# Firewall: web from anywhere, SSH for deploys, all outbound.
resource "aws_security_group" "server" {
  name        = "bridgelyn-server"
  description = "Bridgelyn server: HTTP/HTTPS from anywhere, SSH for deploys"
  vpc_id      = aws_vpc.main.id

  tags = { Name = "bridgelyn-server" }
}

resource "aws_vpc_security_group_ingress_rule" "http" {
  security_group_id = aws_security_group.server.id
  description       = "HTTP (Caddy redirects to HTTPS and answers ACME challenges)"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 80
  to_port           = 80
}

resource "aws_vpc_security_group_ingress_rule" "https" {
  security_group_id = aws_security_group.server.id
  description       = "HTTPS"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_ingress_rule" "ssh" {
  for_each = toset(var.ssh_cidrs)

  security_group_id = aws_security_group.server.id
  description       = "SSH (key-only) for GitHub Actions deploys"
  cidr_ipv4         = each.value
  ip_protocol       = "tcp"
  from_port         = 22
  to_port           = 22
}

resource "aws_vpc_security_group_egress_rule" "all" {
  security_group_id = aws_security_group.server.id
  description       = "All outbound (package installs, GHCR pulls, AI providers, S3)"
  cidr_ipv4         = "0.0.0.0/0"
  ip_protocol       = "-1"
}
