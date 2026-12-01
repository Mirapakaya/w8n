# Terraform / OpenTofu Baseline for w8n on Oracle Cloud Infrastructure (OCI)
# Requires explicit owner variables before `tofu apply` — no hardcoded tenancy or secrets.

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    oci = {
      source  = "oracle/oci"
      version = "~> 5.0"
    }
  }
}

variable "tenancy_ocid" { type = string }
variable "compartment_ocid" { type = string }
variable "region" { type = string }
variable "ssh_public_key" { type = string }
variable "admin_cidr_ingress" {
  type        = string
  description = "CIDR block allowed for SSH ingress (e.g., YOUR_IP/32)"
}
variable "instance_shape" {
  type        = string
  default     = "VM.Standard.A1.Flex"
  description = "Always Free eligible ARM64 shape (verify regional availability)"
}
variable "instance_ocpus" {
  type    = number
  default = 2
}
variable "instance_memory_gb" {
  type    = number
  default = 12
}

resource "oci_core_vcn" "w8n_vcn" {
  compartment_id = var.compartment_ocid
  cidr_blocks    = ["10.0.0.0/16"]
  display_name   = "w8n-production-vcn"
  dns_label      = "w8nvcn"
}

resource "oci_core_security_list" "w8n_sec_list" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.w8n_vcn.id
  display_name   = "w8n-edge-security-list"

  # SSH restricted to owner admin CIDR only
  ingress_security_rules {
    protocol = "6"
    source   = var.admin_cidr_ingress
    tcp_options {
      min = 22
      max = 22
    }
  }

  # HTTPS (443) — In production behind Cloudflare, restrict to Cloudflare IPv4/IPv6 ranges
  ingress_security_rules {
    protocol = "6"
    source   = "0.0.0.0/0"
    tcp_options {
      min = 443
      max = 443
    }
  }

  egress_security_rules {
    protocol    = "all"
    destination = "0.0.0.0/0"
  }
}
