import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  FileText,
  Clock,
  Lock,
  Server,
  Mail,
  Building2,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';

interface LegalSection {
  heading: string;
  body: string[];
}

interface LegalDoc {
  path: string;
  title: string;
  subtitle: string;
  updated: string;
  requiresStatutoryConfig?: boolean;
  sections: LegalSection[];
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy',
    subtitle: 'Factual disclosure of what data is processed in your browser vs. on w8n servers.',
    updated: 'December 2026',
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. Data Controller & Ownership',
        body: [
          'w8n (https://w8n.pw) is operated by Phireox Technologies Pvt Ltd.',
          'Statutory details (Registered Office Address, Corporate Identification Number [CIN], and Grievance Officer Contact) must be configured via environment/deployment variables prior to commercial publication.',
        ],
      },
      {
        heading: '2. Browser-Encrypted Tools (Ghost Note, Warp Share, Text Drop, Secret Chat)',
        body: [
          'When you use Ghost Note (/notes), Warp Share (/files) with encryption enabled, or Text Drop (/paste) with encryption enabled, your browser compresses and encrypts your content locally using Web Crypto AES-256-GCM before upload.',
          'The random decryption key is placed in the URL #fragment. Under RFC 3986, browsers do not transmit the URL #fragment in HTTP requests to our servers. Our server receives and stores only the ciphertext, the 96-bit initialization vector (IV), expiration metadata, and a SHA-256 hash of the deletion token.',
          'For Secret Chat (/chat), messages are encrypted in your browser using a key derived from your shared room passphrase via PBKDF2-SHA256 (100,000 iterations) and relayed in memory to connected room peers.',
        ],
      },
      {
        heading: '3. Plaintext & Server-Stored Tools (Burner Mail, Trim Link, Whiteboard, Voice Memo, Screen Rec)',
        body: [
          'Not all utilities use end-to-end encryption. Burner Mail (/mail) processes standard inbound or simulated email in plaintext. Trim Link (/links) stores destination URLs so it can issue HTTP redirects. Collaborative Whiteboard snapshots (/board) and uploaded Voice Memos (/voice) or Screen Recordings (/screen) are transmitted over TLS and stored as temporary server blobs until their expiration timer elapses.',
          'Tools that run entirely locally in your browser tab—Key Gen (/passwords), QR Maker (/qr), File Converter (/convert), and Portfolio Maker (/portfolio)—perform all calculations in browser memory without transmitting your inputs to our backend.',
        ],
      },
      {
        heading: '4. Network Metadata & Rate Limiting',
        body: [
          'Because w8n is delivered through Cloudflare and hosted on Oracle Cloud Infrastructure (OCI), standard TCP/TLS connection handling requires your IP address to traverse Cloudflare edge servers and our reverse proxy.',
          'Our application server does not write visitor IP addresses to persistent database tables; abuse rate limiting uses a short-lived in-memory HMAC-SHA256 digest bucket that rotates and expires automatically.',
        ],
      },
      {
        heading: '5. Your Rights & Instant Deletion',
        body: [
          'Every server-stored note, paste, or file includes an immediate manual burn/delete action as well as an automatic background expiration reaper (maximum 96 hours). You can also clear all local browser storage at any time from Settings (/more).',
        ],
      },
    ],
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Service',
    subtitle: 'Terms governing use of the w8n web utilities platform operated by Phireox Technologies Pvt Ltd.',
    updated: 'December 2026',
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: [
          'By accessing or using https://w8n.pw ("w8n"), operated by Phireox Technologies Pvt Ltd, you agree to these Terms of Service and our Acceptable Use Policy.',
        ],
      },
      {
        heading: '2. Ephemeral Service Nature & No Backup Guarantee',
        body: [
          'w8n is designed specifically for temporary, short-lived data workflows. All server-backed items expire automatically (up to a maximum of 96 hours, or immediately upon read when burn-after-read is selected) and may also be evicted earlier if storage quotas reach capacity.',
          'Do not use w8n as long-term archival storage. Once an item is burned or expired, it cannot be recovered by Phireox Technologies Pvt Ltd.',
        ],
      },
      {
        heading: '3. User Responsibility for Links & Keys',
        body: [
          'For client-side encrypted tools, the decryption key exists only in the share link (#fragment) or passphrase you hold. If you lose the full link or passphrase, we cannot reset or decrypt your content.',
        ],
      },
      {
        heading: '4. Limitation of Liability',
        body: [
          'To the maximum extent permitted by applicable law, w8n is provided "as is" without warranties of uninterrupted availability, and Phireox Technologies Pvt Ltd shall not be liable for indirect or consequential damages arising from expired or lost ephemeral payloads.',
        ],
      },
    ],
  },
  '/acceptable-use': {
    path: '/acceptable-use',
    title: 'Acceptable Use Policy',
    subtitle: 'Prohibited conduct and abuse prevention rules for w8n.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Prohibited Content & Activities',
        body: [
          'You may not use w8n (including Ghost Note, Warp Share, Text Drop, Trim Link, or Secret Chat) to host, distribute, or relay:',
          '• Malware, ransomware, command-and-control payloads, or credential-phishing links.',
          '• Child Sexual Abuse Material (CSAM) or non-consensual intimate imagery.',
          '• Unlawful harassment, doxxing, or direct threats of violence.',
          '• Automated bulk spam, denial-of-service floods, or SSRF probing against internal networks.',
        ],
      },
      {
        heading: '2. Enforcement & Takedowns',
        body: [
          'Phireox Technologies Pvt Ltd reserves the right to immediately revoke or delete any short link, file code, or stored record identified in an abuse report, and to enforce automated rate limits or Cloudflare Turnstile challenges on creation endpoints.',
        ],
      },
    ],
  },
  '/cookies': {
    path: '/cookies',
    title: 'Cookie & Local Storage Policy',
    subtitle: 'Exact inventory of browser storage keys used by w8n.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Zero Advertising or Analytics Cookies',
        body: [
          'w8n does not load third-party analytics SDKs, advertising pixels, or cross-site tracking cookies.',
        ],
      },
      {
        heading: '2. Functional Browser Storage',
        body: [
          'We use standard browser localStorage and sessionStorage strictly for user-initiated functionality on your device:',
          '• w8n_theme: Stores your selected color scheme ("dark" or "light").',
          '• w8n_ghost_draft: Temporarily holds a draft note when transitioning from the home page quick-input to /notes.',
          'You can inspect every active key and wipe all local storage with one click on the Settings & Privacy Center page (/more).',
        ],
      },
      {
        heading: '3. Optional Cloudflare Turnstile Challenge',
        body: [
          'When TURNSTILE_ENABLED=true is active on the server to prevent automated spam, Cloudflare Turnstile may set transient security cookies strictly required to validate the bot challenge.',
        ],
      },
    ],
  },
  '/retention': {
    path: '/retention',
    title: 'Data Retention & Deletion Schedule',
    subtitle: 'Concrete Time-To-Live (TTL) limits and background cleanup mechanics.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Maximum 96-Hour Retention Ceiling',
        body: [
          'All server-stored items (Ghost Notes, Warp Share files, Text Drop pastes, Trim Links, Voice Memos, Screen Recordings, and Whiteboard snapshots) have a maximum retention period of 96 hours (4 days), configurable downward by the creator to 1 hour, 24 hours, or burn-after-read.',
        ],
      },
      {
        heading: '2. Background Reaper & Zero-Fill Deletion',
        body: [
          'A server-side background job runs every 60 seconds to sweep expired SQLite/PostgreSQL records and binary blobs. Binary files in the local FilesystemBlobStore are overwritten with 0x00 zero bytes prior to filesystem unlinking. Note that underlying cloud block storage or SSD wear-leveling is managed by the cloud infrastructure provider.',
        ],
      },
      {
        heading: '3. High-Water-Mark Storage Eviction',
        body: [
          'To protect server stability on bounded compute instances, if total ephemeral blob storage exceeds 85% of the configured disk quota, the oldest blobs are automatically evicted regardless of remaining TTL.',
        ],
      },
    ],
  },
  '/security': {
    path: '/security',
    title: 'Security Overview & Vulnerability Disclosure',
    subtitle: 'Technical security controls, per-tool encryption boundaries, and reporting channel.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Per-Tool Encryption Boundaries',
        body: [
          '• Client-Side Encrypted (#fragment key): Ghost Note (/notes), Warp Share (/files, default mode), Text Drop (/paste, encrypted mode). Encrypted in browser via Web Crypto AES-256-GCM after W8NZ Gzip compression.',
          '• Client-Side Passphrase Encrypted: Secret Chat (/chat). Uses PBKDF2-SHA256 (100,000 iterations) + AES-256-GCM in browser memory.',
          '• Peer-to-Peer WebRTC: Secure Meet (/meet). Uses browser WebRTC DTLS-SRTP media streams after same-origin signaling.',
          '• Local Browser Execution Only: Key Gen (/passwords), QR Maker (/qr), File Converter (/convert), Portfolio Maker (/portfolio).',
          '• Transport-Encrypted (TLS Only, Not E2EE): Burner Mail (/mail), Trim Link (/links), Whiteboard (/board), Voice Memo (/voice), Screen Rec (/screen).',
        ],
      },
      {
        heading: '2. Application & HTTP Hardening',
        body: [
          '• Per-request cryptographic CSP nonces blocking unauthorized inline scripts.',
          '• Route-scoped Permissions-Policy enabling camera, microphone, or display-capture only on /meet, /voice, and /screen.',
          '• SSRF validation on Trim Link blocking RFC 1918 private networks, loopback addresses, and cloud metadata endpoints (169.254.169.254).',
          '• Reject-on-key-leak guard that returns HTTP 400 if a client ever attempts to submit a plaintext key or password field to encrypted endpoints.',
        ],
      },
      {
        heading: '3. Responsible Vulnerability Disclosure',
        body: [
          'Our security policy is published at /.well-known/security.txt. If you discover a security vulnerability in w8n, please report it through the contact details listed on /contact so Phireox Technologies Pvt Ltd can investigate and deploy a remediation.',
        ],
      },
    ],
  },
  '/subprocessors': {
    path: '/subprocessors',
    title: 'Infrastructure & Subprocessors',
    subtitle: 'Third-party infrastructure providers involved in delivering https://w8n.pw.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Cloudflare, Inc.',
        body: [
          'Role: Authoritative DNS, TLS termination, DDoS mitigation, Web Application Firewall (WAF), and optional Turnstile bot protection for w8n.pw.',
        ],
      },
      {
        heading: '2. Oracle Cloud Infrastructure (OCI)',
        body: [
          'Role: Origin compute instance hosting the w8n Node.js application, database storage, and ephemeral object/blob storage.',
        ],
      },
      {
        heading: '3. Optional Inbound Email Provider (Burner Mail)',
        body: [
          'Role: When configured by the operator, Burner Mail may connect to an external disposable mail relay (or run strictly in local sandbox mode as disclosed directly in the /mail interface).',
        ],
      },
    ],
  },
  '/contact': {
    path: '/contact',
    title: 'Contact, Support & Abuse Reporting',
    subtitle: 'Reach Phireox Technologies Pvt Ltd for support, privacy requests, or abuse takedowns.',
    updated: 'December 2026',
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. Company & Operator Attribution',
        body: [
          'Product: w8n (https://w8n.pw)',
          'Operator: Phireox Technologies Pvt Ltd',
        ],
      },
      {
        heading: '2. Abuse & Phishing Takedown Requests',
        body: [
          'To report an abusive short link (/links), file code (/files), or paste (/paste), include the exact URL or 6–8 character code so the record can be immediately purged.',
        ],
      },
      {
        heading: '3. Statutory Contact Configuration Notice',
        body: [
          'Before public commercial launch, the administrator must populate the official company support email, security disclosure email, grievance officer name, and registered physical office address of Phireox Technologies Pvt Ltd in the deployment configuration.',
        ],
      },
    ],
  },
  '/about': {
    path: '/about',
    title: 'About w8n',
    subtitle: 'Why w8n ("watermelon") exists and how it is engineered by Phireox Technologies Pvt Ltd.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. The w8n Name',
        body: [
          'w8n is a numeronym for "watermelon": "w" + 8 intermediate letters ("atermelo") + "n". Like i18n or k8s, it represents a compact, developer-friendly utility suite.',
        ],
      },
      {
        heading: '2. Engineering Philosophy',
        body: [
          'Built and maintained by Phireox Technologies Pvt Ltd, w8n focuses on practical, transparent privacy tools: encrypting sensitive notes and files in the browser before upload, running everyday utilities like password generation, QR creation, and file format conversion locally in browser memory, and automatically expiring temporary data.',
        ],
      },
    ],
  },
};

const NAV_LINKS = [
  { path: '/about', label: 'About' },
  { path: '/privacy', label: 'Privacy' },
  { path: '/terms', label: 'Terms' },
  { path: '/acceptable-use', label: 'Acceptable Use' },
  { path: '/cookies', label: 'Cookies' },
  { path: '/retention', label: 'Retention' },
  { path: '/security', label: 'Security' },
  { path: '/subprocessors', label: 'Subprocessors' },
  { path: '/contact', label: 'Contact & Abuse' },
];

export const LegalPages: React.FC = () => {
  const location = useLocation();
  const doc = LEGAL_DOCS[location.pathname] || LEGAL_DOCS['/privacy'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Breadcrumb & Policy Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-w8n-secondary hover:text-w8n-fg transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Tools Hub</span>
        </Link>
        <span className="text-xs font-mono text-w8n-muted">
          Phireox Technologies Pvt Ltd • Updated {doc.updated}
        </span>
      </div>

      {/* Horizontal Legal Nav Pills */}
      <nav
        aria-label="Legal and compliance pages"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {NAV_LINKS.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                active
                  ? 'bg-[#E54858] border-[#E54858] text-white'
                  : 'bg-w8n-surface border-w8n-border text-w8n-secondary hover:text-w8n-fg'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Main Document Surface */}
      <article className="rounded-2xl bg-w8n-surface border border-w8n-border p-6 sm:p-8 space-y-6">
        <header className="border-b border-w8n-border pb-5 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#E54858]">
            <Building2 size={14} />
            <span>Phireox Technologies Pvt Ltd • https://w8n.pw</span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-w8n-fg tracking-tight">
            {doc.title}
          </h1>
          <p className="text-sm text-w8n-secondary">{doc.subtitle}</p>
        </header>

        {doc.requiresStatutoryConfig && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-start gap-3 text-xs text-w8n-fg">
            <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-amber-400">
                Pre-Publication Legal Configuration Notice
              </div>
              <p className="text-w8n-secondary leading-relaxed">
                To prevent fabricated statutory numbers, corporate registration identifiers (CIN / GSTIN), registered physical office address, and designated Grievance Officer contact email for{' '}
                <strong className="text-w8n-fg">Phireox Technologies Pvt Ltd</strong> are marked as deployment configuration fields in{' '}
                <code className="font-mono text-w8n-fg">docs/PRIVACY_DATA_MAP.md</code>.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="font-display font-bold text-base sm:text-lg text-w8n-fg">
                {sec.heading}
              </h2>
              <div className="space-y-2 text-xs sm:text-sm text-w8n-secondary leading-relaxed">
                {sec.body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="pt-6 border-t border-w8n-border flex flex-wrap items-center justify-between gap-3 text-xs text-w8n-muted">
          <span>© 2026 Phireox Technologies Pvt Ltd. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/more" className="text-[#E54858] hover:underline font-medium">
              Open Local Storage & Crypto Inspector →
            </Link>
          </div>
        </footer>
      </article>
    </div>
  );
};

export default LegalPages;
