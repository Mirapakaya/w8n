# Terraform / OpenTofu Specification for w8n on Oracle Cloud Always Free Ampere A1
# Enforces 5-10% Resource Budget of Always Free Tier (1 OCPU VM slice with 0.40 OCPU Docker cap, 2 GB RAM, 10 GB w8n storage quota).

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
  description = "Always Free ARM64 Ampere A1 shape"
}
variable "instance_ocpus" {
  type        = number
  default     = 1
  description = "Minimum 1 OCPU VM allocation (Docker cgroups cap w8n + Caddy to 0.40 OCPU = 10% of 4 OCPU Free Tier)"
}
variable "instance_memory_gb" {
  type        = number
  default     = 2
  description = "2 GB VM RAM (~8% of 24 GB Free Tier; Docker cgroups cap w8n + Caddy to 640 MB)"
}

resource "oci_core_vcn" "w8n_vcn" {
  compartment_id = var.compartment_ocid
  cidr_blocks    = ["10.0.0.0/16"]
  display_name   = "w8n-always-free-vcn"
  dns_label      = "w8nvcn"
}

resource "oci_core_security_list" "w8n_sec_list" {
  compartment_id = var.compartment_ocid
  vcn_id         = oci_core_vcn.w8n_vcn.id
  display_name   = "w8n-cloudflare-edge-sec-list"

  # SSH restricted to owner admin CIDR only
  ingress_security_rules {
    protocol = "6"
    source   = var.admin_cidr_ingress
    tcp_options {
      min = 22
      max = 22
    }
  }

  # HTTPS (443) — Restrict to Cloudflare IPv4/IPv6 ranges in production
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
