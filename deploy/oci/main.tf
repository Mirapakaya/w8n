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
