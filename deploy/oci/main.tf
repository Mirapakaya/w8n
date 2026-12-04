terraform {
  required_version = ">= 1.6.0"
}

variable "region" {
  type    = string
  default = "ap-south-1"
}

variable "instance_cpus" {
  type    = number
  default = 1
}

variable "instance_memory_gb" {
  type    = number
  default = 2
}

variable "ingress_tcp_ports" {
  description = "Public TCP ports allowed into w8n-watermelon (HTTP, HTTPS, Inbound SMTP, Self-Hosted STUN/TURN)"
  type        = list(number)
  default     = [25, 80, 443, 3478]
}

variable "ingress_udp_port_ranges" {
  description = "Public UDP port ranges allowed into w8n-watermelon (Self-Hosted STUN/TURN 3478 and relay range 49152-49200)"
  type = list(object({
    min = number
    max = number
  }))
  default = [
    { min = 3478, max = 3478 },
    { min = 49152, max = 49200 }
  ]
}
