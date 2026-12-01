import React, { useState } from 'react';
import {
  Briefcase,
  Download,
  Code2,
  Eye,
  Plus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

interface ProjectEntry {
  id: string;
  title: string;
  summary: string;
  url: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const PortfolioMaker: React.FC = () => {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState('Aarav Sharma');
  const [headline, setHeadline] = useState('Systems & Security Engineer');
  const [bio, setBio] = useState(
    'Building resilient cloud infrastructure, cryptographic web tools, and low-latency distributed systems.'
  );
  const [contactEmail, setContactEmail] = useState('hello@example.com');
  const [githubUrl, setGithubUrl] = useState('https://github.com/example');
  const [skillsText, setSkillsText] = useState(
    'TypeScript, Node.js, Rust, PostgreSQL, WebCrypto, Cloudflare'
  );
  const [projects, setProjects] = useState<ProjectEntry[]>([
    {
      id: 'p1',
      title: 'Client-Side Encrypted Vault',
      summary: 'Browser-based AES-256-GCM utility with URL #fragment key isolation.',
      url: 'https://w8n.pw/notes',
    },
    {
      id: 'p2',
      title: 'Edge Rate-Limiting Proxy',
      summary: 'Zero-IP-persistence HMAC token bucket middleware for micro-VMs.',
      url: 'https://w8n.pw',
    },
  ]);

  const addProject = () => {
    setProjects((prev) => [
      ...prev,
      {
        id: `p_${Date.now()}`,
        title: 'New Project',
        summary: 'Brief factual summary of the architecture and outcome.',
        url: 'https://example.com',
      },
    ]);
  };

  const removeProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const updateProject = (
    id: string,
    field: keyof Omit<ProjectEntry, 'id'>,
    value: string
  ) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const buildStandaloneHtml = (): string => {
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const projectCards = projects
      .map((p) => {
        const safeUrl = /^https?:\/\//i.test(p.url.trim())
          ? escapeHtml(p.url.trim())
          : '#';
        return `
        <article class="card">
          <h3>${escapeHtml(p.title)}</h3>
          <p>${escapeHtml(p.summary)}</p>
          <a href="${safeUrl}" rel="noopener noreferrer" target="_blank">${safeUrl}</a>
        </article>`;
      })
      .join('\n');

    const skillPills = skills
      .map((s) => `<span class="tag">${escapeHtml(s)}</span>`)
      .join(' ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullName)} — Portfolio</title>
  <style>
    :root { --bg: #0D0E10; --surface: #15171A; --border: rgba(255,255,255,0.08); --fg: #F3F4F5; --muted: #9A9FA7; --accent: #E54858; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); line-height: 1.6; padding: 3rem 1.25rem; }
    .container { max-width: 760px; margin: 0 auto; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 1.5rem; margin-bottom: 2rem; }
    h1 { margin: 0; font-size: 2rem; }
    .headline { color: var(--accent); font-weight: 600; margin-top: 0.25rem; }
    .bio { color: var(--muted); margin-top: 0.75rem; }
    .tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 1.25rem 0; }
    .tag { background: var(--surface); border: 1px solid var(--border); padding: 0.25rem 0.75rem; border-radius: 0.5rem; font-size: 0.8rem; font-family: monospace; }
    .grid { display: grid; gap: 1rem; margin-top: 1rem; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 0.875rem; padding: 1.25rem; }
    .card h3 { margin: 0 0 0.5rem 0; font-size: 1.1rem; }
    .card p { margin: 0 0 0.75rem 0; color: var(--muted); font-size: 0.9rem; }
    .card a { color: var(--accent); text-decoration: none; font-size: 0.85rem; font-family: monospace; }
    footer { margin-top: 3rem; padding-top: 1.25rem; border-top: 1px solid var(--border); font-size: 0.8rem; color: var(--muted); display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>${escapeHtml(fullName)}</h1>
      <div class="headline">${escapeHtml(headline)}</div>
      <p class="bio">${escapeHtml(bio)}</p>
      <div class="tags">${skillPills}</div>
    </header>
    <section>
      <h2>Selected Work</h2>
      <div class="grid">${projectCards}</div>
    </section>
    <footer>
      <span>Contact: ${escapeHtml(contactEmail)}</span>
      <span>Generated locally with w8n</span>
    </footer>
  </div>
</body>
</html>`;
  };

  const handleExportHtml = () => {
    const html = buildStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'portfolio'}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded standalone XSS-escaped HTML portfolio', 'success');
  };

  const handleExportJson = () => {
    const payload = {
      fullName,
      headline,
      bio,
      contactEmail,
      githubUrl,
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      projects,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported portfolio JSON configuration', 'success');
  };

  const skillsList = skillsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
            <span className="text-[#10B981] font-semibold">Local Browser Studio</span>
            <span>·</span>
            <span>Strict HTML Escaping</span>
            <span>·</span>
            <span>Zero Server Hosting</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Portfolio Maker
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Compose a clean, self-contained single-file HTML developer portfolio in your browser and download it directly. No unescaped HTML or server-stored user pages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportJson}>
            <Code2 size={14} />
            <span>Export JSON</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleExportHtml}
            data-testid="export-portfolio-html-btn"
          >
            <Download size={14} />
            <span>Download Standalone HTML</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Form Editor */}
        <div className="lg:col-span-6 rounded-2xl bg-w8n-canvas border border-w8n-border p-5 space-y-4">
          <h2 className="text-sm font-display font-bold text-w8n-fg flex items-center gap-2">
            <Briefcase size={15} className="text-[#E54858]" />
            <span>Profile & Projects Editor</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-w8n-secondary mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-w8n-secondary mb-1">
                Role / Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-w8n-secondary mb-1">
              Short Bio
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-w8n-secondary mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-w8n-secondary mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-w8n-surface border border-w8n-border focus:border-[#E54858] text-xs text-w8n-fg focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-w8n-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-w8n-fg">
                Projects ({projects.length})
              </span>
              <Button variant="secondary" size="sm" onClick={addProject}>
                <Plus size={13} /> Add Project
              </Button>
            </div>

            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 rounded-xl bg-w8n-surface border border-w8n-border space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) =>
                      updateProject(proj.id, 'title', e.target.value)
                    }
                    placeholder="Project title"
                    className="flex-1 h-8 px-2.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-semibold text-w8n-fg focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeProject(proj.id)}
                    className="p-1.5 text-w8n-muted hover:text-[#E54858]"
                    aria-label="Remove project"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  value={proj.summary}
                  onChange={(e) =>
                    updateProject(proj.id, 'summary', e.target.value)
                  }
                  placeholder="Project summary"
                  className="w-full h-8 px-2.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs text-w8n-secondary focus:outline-none"
                />
                <input
                  type="url"
                  value={proj.url}
                  onChange={(e) => updateProject(proj.id, 'url', e.target.value)}
                  placeholder="https://..."
                  className="w-full h-8 px-2.5 rounded-lg bg-w8n-canvas border border-w8n-border text-xs font-mono text-w8n-muted focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Safe React Preview */}
        <div className="lg:col-span-6 rounded-2xl bg-w8n-canvas border border-w8n-border p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-w8n-border pb-3">
              <span className="text-xs font-mono text-w8n-secondary flex items-center gap-1.5">
                <Eye size={14} className="text-[#10B981]" />
                <span>Live Sanitized Preview</span>
              </span>
              <span className="text-[11px] font-mono text-[#10B981] flex items-center gap-1">
                <CheckCircle2 size={12} /> 0 Server Bytes
              </span>
            </div>

            <div className="p-5 rounded-xl bg-w8n-surface border border-w8n-border space-y-4">
              <div>
                <h3 className="font-display font-bold text-xl text-w8n-fg">
                  {fullName || 'Unnamed Profile'}
                </h3>
                <div className="text-xs font-semibold text-[#E54858] mt-0.5">
                  {headline}
                </div>
                <p className="text-xs text-w8n-secondary mt-2 leading-relaxed">
                  {bio}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {skillsList.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-w8n-canvas border border-w8n-border text-[11px] font-mono text-w8n-fg"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-w8n-border">
                <div className="text-xs font-bold text-w8n-fg">
                  Selected Work
                </div>
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-lg bg-w8n-canvas border border-w8n-border space-y-1"
                  >
                    <div className="text-xs font-bold text-w8n-fg">
                      {p.title}
                    </div>
                    <p className="text-[11px] text-w8n-secondary">{p.summary}</p>
                    <div className="text-[11px] font-mono text-[#E54858] truncate">
                      {p.url}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono text-w8n-muted pt-3 border-t border-w8n-border flex items-center justify-between">
            <span>Contact: {contactEmail}</span>
            <span>Exported HTML escapes all user inputs</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioMaker;
