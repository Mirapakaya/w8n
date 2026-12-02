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
  Info,
} from 'lucide-react';
import { MelonMascot } from '../components/ui/MelonMascot';

interface LegalSection {
  heading: string;
  body: string[];
}

interface LegalDoc {
  path: string;
  title: string;
  subtitle: string;
  updated: string;
  color: string;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  requiresStatutoryConfig?: boolean;
  sections: LegalSection[];
}

const LEGAL_DOCS: Record<string, LegalDoc> = {
  '/about': {
    path: '/about',
    title: 'about w8n',
    subtitle: 'why w8n ("watermelon") exists and how it is engineered by Phireox Technologies Pvt Ltd.',
    updated: 'december 2026',
    color: 'var(--blue)',
    icon: Info,
    sections: [
      {
        heading: '1. the w8n name',
        body: [
          'w8n is a numeronym for "watermelon": "w" + 8 intermediate letters ("atermelo") + "n". like i18n or k8s, it represents a compact, developer-friendly utility suite.',
        ],
      },
      {
        heading: '2. engineering philosophy',
        body: [
          'Built and maintained by Phireox Technologies Pvt Ltd, w8n focuses on practical, transparent privacy tools: encrypting sensitive notes and files in the browser before upload, running everyday utilities like password generation, QR creation, and file format conversion locally in browser memory, and automatically expiring temporary data.',
        ],
      },
    ],
  },
  '/privacy': {
    path: '/privacy',
    title: 'privacy policy',
    subtitle: 'factual disclosure of what data is processed in your browser vs. on w8n servers.',
    updated: 'december 2026',
    color: 'var(--green)',
    icon: Lock,
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. data controller & ownership',
        body: [
          'w8n (https://w8n.pw) is operated by Phireox Technologies Pvt Ltd.',
          'Statutory details (Registered Office Address, Corporate Identification Number [CIN], and Grievance Officer Contact) must be configured via environment/deployment variables prior to commercial publication.',
        ],
      },
      {
        heading: '2. browser-encrypted tools (ghost note, warp share, text drop, secret chat)',
        body: [
          'When you use Ghost Note (/notes), Warp Share (/files) with encryption enabled, or Text Drop (/paste) with encryption enabled, your browser compresses and encrypts your content locally using Web Crypto AES-256-GCM before upload.',
          'The random decryption key is placed in the URL #fragment. Under RFC 3986, browsers do not transmit the URL #fragment in HTTP requests to our servers. Our server receives and stores only the ciphertext, the 96-bit initialization vector (IV), expiration metadata, and a SHA-256 hash of the deletion token.',
          'For Secret Chat (/chat), messages are encrypted in your browser using a key derived from your shared room passphrase via PBKDF2-SHA256 (100,000 iterations) and relayed in memory to connected room peers.',
        ],
      },
      {
        heading: '3. plaintext & server-stored tools (burner mail, trim link, whiteboard, voice memo, screen rec)',
        body: [
          'Not all utilities use end-to-end encryption. Burner Mail (/mail) processes standard inbound or simulated email in plaintext. Trim Link (/links) stores destination URLs so it can issue HTTP redirects. Collaborative Whiteboard snapshots (/board) and uploaded Voice Memos (/voice) or Screen Recordings (/screen) are transmitted over TLS and stored as temporary server blobs until their expiration timer elapses.',
          'Tools that run entirely locally in your browser tab—Key Gen (/passwords), QR Maker (/qr), File Converter (/convert), and Portfolio Maker (/portfolio)—perform all calculations in browser memory without transmitting your inputs to our backend.',
        ],
      },
      {
        heading: '4. network metadata & rate limiting',
        body: [
          'Because w8n is delivered through Cloudflare and hosted on Oracle Cloud Infrastructure (OCI), standard TCP/TLS connection handling requires your IP address to traverse Cloudflare edge servers and our reverse proxy.',
          'Our application server does not write visitor IP addresses to persistent database tables; abuse rate limiting uses a short-lived in-memory HMAC-SHA256 digest bucket that rotates and expires automatically.',
        ],
      },
      {
        heading: '5. your rights & instant deletion',
        body: [
          'Every server-stored note, paste, or file includes an immediate manual burn/delete action as well as an automatic background expiration reaper (maximum 96 hours). You can also clear all local browser storage at any time from Settings (/more).',
        ],
      },
    ],
  },
  '/terms': {
    path: '/terms',
    title: 'terms of service',
    subtitle: 'terms governing use of the w8n web utilities platform operated by Phireox Technologies Pvt Ltd.',
    updated: 'december 2026',
    color: 'var(--orange)',
    icon: FileText,
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. acceptance of terms',
        body: [
          'By accessing or using https://w8n.pw ("w8n"), operated by Phireox Technologies Pvt Ltd, you agree to these Terms of Service and our Acceptable Use Policy.',
        ],
      },
      {
        heading: '2. ephemeral service nature & no backup guarantee',
        body: [
          'w8n is designed specifically for temporary, short-lived data workflows. All server-backed items expire automatically (up to a maximum of 96 hours, or immediately upon read when burn-after-read is selected) and may also be evicted earlier if storage quotas reach capacity.',
          'Do not use w8n as long-term archival storage. Once an item is burned or expired, it cannot be recovered by Phireox Technologies Pvt Ltd.',
        ],
      },
      {
        heading: '3. user responsibility for links & keys',
        body: [
          'For client-side encrypted tools, the decryption key exists only in the share link (#fragment) or passphrase you hold. If you lose the full link or passphrase, we cannot reset or decrypt your content.',
        ],
      },
      {
        heading: '4. limitation of liability',
        body: [
          'To the maximum extent permitted by applicable law, w8n is provided "as is" without warranties of uninterrupted availability, and Phireox Technologies Pvt Ltd shall not be liable for indirect or consequential damages arising from expired or lost ephemeral payloads.',
        ],
      },
    ],
  },
  '/acceptable-use': {
    path: '/acceptable-use',
    title: 'acceptable use policy',
    subtitle: 'prohibited conduct and abuse prevention rules for w8n.',
    updated: 'december 2026',
    color: 'var(--red)',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. prohibited content & activities',
        body: [
          'You may not use w8n (including Ghost Note, Warp Share, Text Drop, Trim Link, or Secret Chat) to host, distribute, or relay:',
          '• Malware, ransomware, command-and-control payloads, or credential-phishing links.',
          '• Child Sexual Abuse Material (CSAM) or non-consensual intimate imagery.',
          '• Unlawful harassment, doxxing, or direct threats of violence.',
          '• Automated bulk spam, denial-of-service floods, or SSRF probing against internal networks.',
        ],
      },
      {
        heading: '2. enforcement & takedowns',
        body: [
          'Phireox Technologies Pvt Ltd reserves the right to immediately revoke or delete any short link, file code, or stored record identified in an abuse report, and to enforce automated rate limits or Cloudflare Turnstile challenges on creation endpoints.',
        ],
      },
    ],
  },
  '/cookies': {
    path: '/cookies',
    title: 'cookie & local storage policy',
    subtitle: 'exact inventory of browser storage keys used by w8n.',
    updated: 'december 2026',
    color: 'var(--purple)',
    icon: FileText,
    sections: [
      {
        heading: '1. zero advertising or analytics cookies',
        body: [
          'w8n does not load third-party analytics SDKs, advertising pixels, or cross-site tracking cookies.',
        ],
      },
      {
        heading: '2. functional browser storage',
        body: [
          'We use standard browser localStorage and sessionStorage strictly for user-initiated functionality on your device:',
          '• w8n_theme: Stores your selected color scheme ("dark" or "light").',
          '• w8n_ghost_draft: Temporarily holds a draft note when transitioning from the home page quick-input to /notes.',
          'You can inspect every active key and wipe all local storage with one click on the Settings & Privacy Center page (/more).',
        ],
      },
      {
        heading: '3. optional cloudflare turnstile challenge',
        body: [
          'When TURNSTILE_ENABLED=true is active on the server to prevent automated spam, Cloudflare Turnstile may set transient security cookies strictly required to validate the bot challenge.',
        ],
      },
    ],
  },
  '/retention': {
    path: '/retention',
    title: 'data retention & deletion schedule',
    subtitle: 'concrete time-to-live (ttl) limits and background cleanup mechanics.',
    updated: 'december 2026',
    color: 'var(--blue)',
    icon: Clock,
    sections: [
      {
        heading: '1. maximum 96-hour retention ceiling',
        body: [
          'All server-stored items (Ghost Notes, Warp Share files, Text Drop pastes, Trim Links, Voice Memos, Screen Recordings, and Whiteboard snapshots) have a maximum retention period of 96 hours (4 days), configurable downward by the creator to 1 hour, 24 hours, or burn-after-read.',
        ],
      },
      {
        heading: '2. background reaper & zero-fill deletion',
        body: [
          'A server-side background job runs every 60 seconds to sweep expired SQLite/PostgreSQL records and binary blobs. Binary files in the local FilesystemBlobStore are overwritten with 0x00 zero bytes prior to filesystem unlinking. Note that underlying cloud block storage or SSD wear-leveling is managed by the cloud infrastructure provider.',
        ],
      },
      {
        heading: '3. high-water-mark storage eviction',
        body: [
          'To protect server stability on bounded compute instances, if total ephemeral blob storage exceeds 85% of the configured disk quota, the oldest blobs are automatically evicted regardless of remaining TTL.',
        ],
      },
    ],
  },
  '/security': {
    path: '/security',
    title: 'security overview & disclosure',
    subtitle: 'technical security controls, per-tool encryption boundaries, and reporting channel.',
    updated: 'december 2026',
    color: 'var(--green)',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. per-tool encryption boundaries',
        body: [
          '• Client-Side Encrypted (#fragment key): Ghost Note (/notes), Warp Share (/files, default mode), Text Drop (/paste, encrypted mode). Encrypted in browser via Web Crypto AES-256-GCM after W8NZ Gzip compression.',
          '• Client-Side Passphrase Encrypted: Secret Chat (/chat). Uses PBKDF2-SHA256 (100,000 iterations) + AES-256-GCM in browser memory.',
          '• Peer-to-Peer WebRTC: Secure Meet (/meet). Uses browser WebRTC DTLS-SRTP media streams after same-origin signaling.',
          '• Local Browser Execution Only: Key Gen (/passwords), QR Maker (/qr), File Converter (/convert), Portfolio Maker (/portfolio).',
          '• Transport-Encrypted (TLS Only, Not E2EE): Burner Mail (/mail), Trim Link (/links), Whiteboard (/board), Voice Memo (/voice), Screen Rec (/screen).',
        ],
      },
      {
        heading: '2. application & http hardening',
        body: [
          '• Per-request cryptographic CSP nonces blocking unauthorized inline scripts.',
          '• Route-scoped Permissions-Policy enabling camera, microphone, or display-capture only on /meet, /voice, and /screen.',
          '• SSRF validation on Trim Link blocking RFC 1918 private networks, loopback addresses, and cloud metadata endpoints (169.254.169.254).',
          '• Reject-on-key-leak guard that returns HTTP 400 if a client ever attempts to submit a plaintext key or password field to encrypted endpoints.',
        ],
      },
      {
        heading: '3. responsible vulnerability disclosure',
        body: [
          'Our security policy is published at /.well-known/security.txt. If you discover a security vulnerability in w8n, please report it through the contact details listed on /contact so Phireox Technologies Pvt Ltd can investigate and deploy a remediation.',
        ],
      },
    ],
  },
  '/subprocessors': {
    path: '/subprocessors',
    title: 'infrastructure & subprocessors',
    subtitle: 'third-party infrastructure providers involved in delivering https://w8n.pw.',
    updated: 'december 2026',
    color: 'var(--magenta)',
    icon: Server,
    sections: [
      {
        heading: '1. cloudflare, inc.',
        body: [
          'Role: Authoritative DNS, TLS termination, DDoS mitigation, Web Application Firewall (WAF), and optional Turnstile bot protection for w8n.pw.',
        ],
      },
      {
        heading: '2. oracle cloud infrastructure (oci)',
        body: [
          'Role: Origin compute instance hosting the w8n Node.js application, database storage, and ephemeral object/blob storage.',
        ],
      },
      {
        heading: '3. optional inbound email provider (burner mail)',
        body: [
          'Role: When configured by the operator, Burner Mail may connect to an external disposable mail relay (or run strictly in local sandbox mode as disclosed directly in the /mail interface).',
        ],
      },
    ],
  },
  '/contact': {
    path: '/contact',
    title: 'contact, support & abuse reporting',
    subtitle: 'reach Phireox Technologies Pvt Ltd for support, privacy requests, or abuse takedowns.',
    updated: 'december 2026',
    color: 'var(--orange)',
    icon: Mail,
    requiresStatutoryConfig: true,
    sections: [
      {
        heading: '1. company & operator attribution',
        body: [
          'Product: w8n (https://w8n.pw)',
          'Operator: Phireox Technologies Pvt Ltd',
        ],
      },
      {
        heading: '2. abuse & phishing takedown requests',
        body: [
          'To report an abusive short link (/links), file code (/files), or paste (/paste), include the exact URL or 6–8 character code so the record can be immediately purged.',
        ],
      },
      {
        heading: '3. statutory contact configuration notice',
        body: [
          'Before public commercial launch, the administrator must populate the official company support email, security disclosure email, grievance officer name, and registered physical office address of Phireox Technologies Pvt Ltd in the deployment configuration.',
        ],
      },
    ],
  },
};

const NAV_LINKS = [
  { path: '/about', label: 'general', color: 'var(--blue)', icon: Info },
  { path: '/privacy', label: 'privacy', color: 'var(--green)', icon: Lock },
  { path: '/terms', label: 'terms', color: 'var(--orange)', icon: FileText },
  { path: '/acceptable-use', label: 'acceptable use', color: 'var(--red)', icon: ShieldCheck },
  { path: '/cookies', label: 'cookies', color: 'var(--purple)', icon: FileText },
  { path: '/retention', label: 'retention', color: 'var(--blue)', icon: Clock },
  { path: '/security', label: 'security', color: 'var(--green)', icon: ShieldCheck },
  { path: '/subprocessors', label: 'subprocessors', color: 'var(--magenta)', icon: Server },
  { path: '/contact', label: 'contact & abuse', color: 'var(--orange)', icon: Mail },
];

export const LegalPages: React.FC = () => {
  const location = useLocation();
  const doc = LEGAL_DOCS[location.pathname] || LEGAL_DOCS['/privacy'];

  return (
    <div className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 pt-6 pb-20 md:pb-10 font-mono">
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
        {/* Left Cobalt PageNav Sub-sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className="flex items-center gap-3 px-2">
            <MelonMascot emotion="smile" size={44} />
            <div>
              <h1 className="text-[16px] font-medium tracking-[-0.03em] text-[var(--secondary)] lowercase">
                about
              </h1>
              <p className="text-[11px] text-[var(--gray)] lowercase">
                w8n.pw governance
              </p>
            </div>
          </div>

          <nav
            aria-label="Legal and compliance pages"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-[14px] text-left transition-all shrink-0 ${
                    active
                      ? 'bg-[var(--button-elevated)] text-[var(--secondary)] shadow-[var(--button-box-shadow)]'
                      : 'bg-[var(--sidebar-bg)] hover:bg-[var(--button-hover)] text-[var(--gray)] hover:text-[var(--secondary)]'
                  }`}
                >
                  <div
                    className="w-7 h-7 rounded-[7px] flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: item.color }}
                  >
                    <Icon size={14} />
                  </div>
                  <span className="text-[13px] font-medium lowercase whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <Link
            to="/app"
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-[11px] bg-[var(--button)] hover:bg-[var(--button-hover)] text-[11.5px] text-[var(--secondary)] transition-colors lowercase"
          >
            <ArrowLeft size={13} />
            <span>back to tools hub</span>
          </Link>
        </aside>

        {/* Right Cobalt Document Content Column */}
        <article className="rounded-[18px] bg-[var(--sidebar-bg)] border border-[var(--button-stroke)] p-5 sm:p-7 space-y-6">
          <header className="border-b border-[var(--button-stroke)] pb-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-[11.5px] text-[var(--gray)]">
              <Building2 size={13} />
              <span>Phireox Technologies Pvt Ltd • https://w8n.pw • {doc.updated}</span>
            </div>
            <h2 className="text-[20px] sm:text-[24px] font-medium text-[var(--secondary)] tracking-[-0.03em] lowercase">
              {doc.title}
            </h2>
            <p className="text-[12.5px] text-[var(--gray)] lowercase">
              {doc.subtitle}
            </p>
          </header>

          {doc.requiresStatutoryConfig && (
            <div className="rounded-[14px] bg-[var(--button)] border border-[var(--button-stroke)] p-4 flex items-start gap-3 text-[12px] text-[var(--secondary)]">
              <AlertTriangle size={15} className="text-[var(--orange)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-medium text-[var(--secondary)] lowercase">
                  pre-publication legal configuration notice
                </div>
                <p className="text-[var(--gray)] leading-relaxed">
                  To prevent fabricated statutory numbers, corporate registration identifiers (CIN / GSTIN), registered physical office address, and designated Grievance Officer contact email for{' '}
                  <strong className="text-[var(--secondary)]">Phireox Technologies Pvt Ltd</strong> are marked as deployment configuration fields in{' '}
                  <code className="text-[var(--secondary)]">docs/PRIVACY_DATA_MAP.md</code>.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-5">
            {doc.sections.map((sec) => (
              <section
                key={sec.heading}
                className="p-4 rounded-[14px] bg-[var(--button)] border border-[var(--button-stroke)] space-y-2"
              >
                <h3 className="text-[14px] font-medium text-[var(--secondary)] lowercase">
                  {sec.heading}
                </h3>
                <div className="space-y-2 text-[12.5px] text-[var(--gray)] leading-relaxed">
                  {sec.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <footer className="pt-4 border-t border-[var(--button-stroke)] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[var(--gray)]">
            <span>© 2026 Phireox Technologies Pvt Ltd. all rights reserved.</span>
            <Link
              to="/more"
              className="text-[var(--secondary)] hover:underline font-medium lowercase"
            >
              open local storage & crypto inspector →
            </Link>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default LegalPages;
