import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { ToolItem } from '../../App';

interface W8nToolShellProps {
  tool: ToolItem;
  toolIndex: number;
  totalTools: number;
  allTools: ToolItem[];
  onOpenSearch?: () => void;
  children: React.ReactNode;
}

/**
 * Clean Cobalt-native container for active tool routes inside #content.
 * Mirrors Cobalt's #cobalt-save-container / remux layout:
 * - Top: SupportedServices pill drawer
 * - Center: Tool workspace
 * - Bottom: #terms-note
 */
export const W8nToolShell: React.FC<W8nToolShellProps> = ({
  tool,
  allTools,
  children,
}) => {
  const [servicesExpanded, setServicesExpanded] = useState(false);

  return (
    <div id="cobalt-save-container" className="center-column-container overflow-y-auto">
      {/* Top Cobalt SupportedServices.svelte */}
      <div
        id="supported-services"
        className={servicesExpanded ? 'expanded' : ''}
      >
        <button
          id="services-button"
          type="button"
          className="button"
          onClick={() => setServicesExpanded((prev) => !prev)}
          aria-label="supported services"
        >
          <div className="expand-icon">
            <Plus size={18} />
          </div>
          <span className="title">{tool.name.toLowerCase()} · services</span>
        </button>

        <div
          id="services-popover"
          className={`popover center ${servicesExpanded ? 'expanded' : ''}`}
          aria-hidden={!servicesExpanded}
        >
          <div id="services-container" tabIndex={-1}>
            {allTools.map((t) => (
              <Link
                key={t.path}
                to={t.path}
                onClick={() => setServicesExpanded(false)}
                className="service-item"
                style={
                  t.path === tool.path
                    ? {
                        background: 'var(--secondary)',
                        color: 'var(--primary)',
                      }
                    : undefined
                }
              >
                {t.name.toLowerCase()}
              </Link>
            ))}
          </div>
          <div id="services-disclaimer" className="subtext">
            {tool.desc.toLowerCase()}
          </div>
        </div>
      </div>

      {/* Active Tool Content Centered in Stage */}
      <div className="w-full max-w-[780px] mx-auto my-auto py-4 px-2">
        {children}
      </div>

      {/* Bottom Cobalt #terms-note */}
      <div id="terms-note">
        {tool.name.toLowerCase()} ({tool.badge.toLowerCase()}) ·{' '}
        <Link to="/terms">terms</Link> · <Link to="/privacy">privacy</Link> ·
        Phireox Technologies Pvt Ltd
      </div>
    </div>
  );
};

export default W8nToolShell;
