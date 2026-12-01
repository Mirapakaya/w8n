# Security Policy — w8n

## Supported Versions

| Version | Supported | Notes |
| :--- | :--- | :--- |
| `2.0.x` (`w8n`) | ✅ Yes | Current privacy-hardened modular monolith architecture |
| `1.0.x` (`kac` / `TusKac`) | ❌ No | Deprecated; contained hardcoded Telegram tokens and client fingerprinting |

## Reporting a Vulnerability

If you discover a security or privacy issue in **w8n**, please report it responsibly:

1. **Do not** open a public GitHub issue containing exploit details or live credentials.
2. Submit a private security advisory via GitHub Security Advisories on `Mirapakaya/w8n` or contact the maintainer listed in `/.well-known/security.txt`.
3. Include affected routes, reproduction steps, and impact assessment.

## Cryptographic & Privacy Commitments

- **Zero Covert Telemetry**: `w8n` never collects Canvas, AudioContext, WebGL, Font, or Battery fingerprints.
- **Zero-Knowledge Fragment E2EE**: Client-encrypted tools use WebCrypto `AES-256-GCM` with keys confined to the URL `#fragment`.
- **Credential Hygiene**: All secrets must be supplied via environment variables (`.env.example`) and scanned in CI before deployment.
