import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  Lock,
  Share2,
  MessageSquare,
  FileSpreadsheet,
  SlidersHorizontal,
} from 'lucide-react';
import { W8N_TOOLS } from '../App';

interface AppDashboardProps {
  onOpenSearch?: () => void;
}

/**
 * Exact Cobalt PageNav.svelte + PageNavSection.svelte + PageNavTab.svelte
 * (Matches Cobalt's /settings and /about split-pane navigation inside #content)
 */
export const AppDashboard: React.FC<AppDashboardProps> = () => {
  const location = useLocation();
  const [selectedToolPath, setSelectedToolPath] = useState<string>('/notes');

  const activeTool =
    W8N_TOOLS.find((t) => t.path === selectedToolPath) || W8N_TOOLS[0];

  const sections = [
    {
      title: 'client-side crypto',
      color: 'blue',
      icon: Lock,
      tools: W8N_TOOLS.filter((t) => t.category === 'Client-Side Crypto'),
    },
    {
      title: 'ephemeral transfer',
      color: 'green',
      icon: Share2,
      tools: W8N_TOOLS.filter((t) => t.category === 'Ephemeral Transfer'),
    },
    {
      title: 'ephemeral comms',
      color: 'purple',
      icon: MessageSquare,
      tools: W8N_TOOLS.filter((t) => t.category === 'Ephemeral Comms'),
    },
    {
      title: 'local media & build',
      color: 'orange',
      icon: FileSpreadsheet,
      tools: W8N_TOOLS.filter((t) => t.category === 'Local Media & Build'),
    },
    {
      title: 'governance',
      color: 'gray',
      icon: SlidersHorizontal,
      tools: W8N_TOOLS.filter((t) => t.category === 'Governance'),
    },
  ];

  return (
    <div id="settings-page" className="subnav-page" data-path={location.pathname}>
      <div className="subnav-sidebar">
        <div className="subnav-header">
          <div className="subtext subnav-subtitle">w8n.pw · 15 utilities</div>
          <h2 className="subnav-page-title">tools</h2>
        </div>

        <nav className="subnav-navigation visible-mobile">
          {sections.map((section) => (
            <div key={section.title} id="subnav-section">
              <div id="subnav-section-title">{section.title}</div>
              <div id="subnav-section-categories">
                {section.tools.map((tool) => {
                  const isActive = activeTool.path === tool.path;
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.path}
                      to={tool.path}
                      onMouseEnter={() => setSelectedToolPath(tool.path)}
                      className={`subnav-tab ${isActive ? 'active' : ''}`}
                    >
                      <div
                        className="subnav-tab-left"
                        style={
                          {
                            '--icon-color': `var(--${section.color})`,
                          } as React.CSSProperties
                        }
                      >
                        <div className="tab-icon">
                          <Icon size={18} />
                        </div>
                        <div className="subnav-tab-text">
                          {tool.name.toLowerCase()}
                        </div>
                      </div>
                      <div className="subnav-tab-chevron">
                        <ChevronRight size={16} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <main id="settings-page-content" className="subnav-page-content wide">
        <section className="p-4 rounded-[18px] bg-[var(--button)] space-y-3 mb-3">
          <div className="flex items-center justify-between">
            <h3>{activeTool.name.toLowerCase()}</h3>
            <span className="service-item">
              {activeTool.badge.toLowerCase()}
            </span>
          </div>
          <p className="subtext" style={{ padding: 0 }}>
            {activeTool.desc.toLowerCase()}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {activeTool.features.map((feat, i) => (
              <span key={i} className="service-item">
                {feat.toLowerCase()}
              </span>
            ))}
          </div>
          <div className="pt-2">
            <Link
              to={activeTool.path}
              className="button active inline-flex"
              style={{ width: 'fit-content' }}
            >
              open {activeTool.name.toLowerCase()} &gt;&gt;
            </Link>
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {W8N_TOOLS.map((tool) => (
            <Link
              key={tool.path}
              to={tool.path}
              className="p-3.5 rounded-[14px] bg-[var(--button)] hover:bg-[var(--button-hover)] flex items-center justify-between gap-3 transition-colors"
            >
              <div>
                <div className="text-[14px] font-medium text-[var(--secondary)]">
                  {tool.name.toLowerCase()}
                </div>
                <div className="text-[12px] text-[var(--gray)]">
                  {tool.tagline.toLowerCase()}
                </div>
              </div>
              <span className="text-[13px] text-[var(--gray)]">&gt;&gt;</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};

export default AppDashboard;
