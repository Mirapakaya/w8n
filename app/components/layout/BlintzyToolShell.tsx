import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ShieldCheck,
  Lock,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Flame,
  ArrowUpRight,
} from 'lucide-react';
import { ToolItem } from '../../App';

interface BlintzyToolShellProps {
  tool: ToolItem;
  toolIndex: number;
  totalTools: number;
  allTools: ToolItem[];
  children: React.ReactNode;
}

export const BlintzyToolShell: React.FC<BlintzyToolShellProps> = ({
  tool,
  toolIndex,
  totalTools,
  allTools,
  children,
}) => {
  const [carouselIdx, setCarouselIdx] = useState(toolIndex);

  useEffect(() => {
    setCarouselIdx(toolIndex);
  }, [toolIndex]);

  const previewTool = allTools[carouselIdx] || tool;
  const isWideWorkspace = ['/board', '/meet', '/chat', '/convert', '/more'].includes(
    tool.path
  );

  return (
    <div className="space-y-8">
      {/* Blintzy Split-Screen 2-Column Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Blintzy-Style Editorial Showcase + Step Carousel + Capability Box */}
        <aside
          aria-label={`${tool.name} architecture overview`}
          className={`${
            isWideWorkspace ? 'lg:col-span-4' : 'lg:col-span-5'
          } rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-6 sm:p-7 space-y-6 lg:sticky lg:top-28`}
        >
          {/* Top Pill Kicker */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF3D5A]/10 border border-[#FF3D5A]/30 text-[#FF3D5A] text-[11px] font-bold uppercase tracking-wider">
              <Sparkles size={12} />
              <span>W8N • {tool.category}</span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold ${
                tool.badge.includes('Not E2EE')
                  ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30'
                  : tool.isE2EE
                  ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30'
                  : 'bg-w8n-elevated text-w8n-secondary border border-w8n-border'
              }`}
            >
              {tool.badge}
            </span>
          </div>

          {/* Two-Tone Display Heading & Tagline */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FF3D5A] text-white flex items-center justify-center shadow-md shadow-[#FF3D5A]/25 shrink-0">
                <tool.icon size={22} />
              </div>
              <div>
                <h2 className="font-display font-black text-2xl sm:text-3xl tracking-tight text-w8n-fg leading-tight">
                  {tool.name}.
                </h2>
                <div className="text-xs font-bold text-[#FF3D5A]">
                  Zero-Account Ephemeral Workspace
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-w8n-secondary leading-relaxed pt-1">
              {tool.desc}
            </p>
          </div>

          {/* Blintzy Step Carousel Card ("Step X of 14" interactive showcase) */}
          <div className="rounded-2xl bg-w8n-canvas border border-w8n-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF3D5A]">
                Tool {carouselIdx + 1} of {totalTools} • Platform Suite
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((prev) => (prev - 1 + totalTools) % totalTools)
                  }
                  aria-label="Previous tool showcase"
                  className="w-7 h-7 rounded-lg bg-w8n-surface hover:bg-w8n-elevated border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((prev) => (prev + 1) % totalTools)}
                  aria-label="Next tool showcase"
                  className="w-7 h-7 rounded-lg bg-w8n-surface hover:bg-w8n-elevated border border-w8n-border flex items-center justify-center text-w8n-secondary hover:text-w8n-fg transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="font-display font-bold text-sm text-w8n-fg flex items-center gap-2">
                  <previewTool.icon size={15} className="text-[#FF3D5A]" />
                  <span>{previewTool.name}</span>
                </div>
                <p className="text-xs text-w8n-secondary leading-relaxed">
                  {previewTool.tagline}
                </p>
              </div>
              {previewTool.path !== tool.path && (
                <Link
                  to={previewTool.path}
                  className="px-3 py-1.5 rounded-xl bg-[#FF3D5A] hover:bg-[#FF546D] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  <span>Switch</span>
                  <ArrowUpRight size={12} />
                </Link>
              )}
            </div>

            {/* Carousel Pagination Dots */}
            <div className="flex items-center gap-1.5 pt-1">
              {allTools.map((t, idx) => (
                <button
                  key={t.path}
                  type="button"
                  onClick={() => setCarouselIdx(idx)}
                  aria-label={`Preview ${t.name}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === carouselIdx
                      ? 'w-6 bg-[#FF3D5A]'
                      : 'w-1.5 bg-w8n-borderStrong hover:bg-w8n-muted'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Checkmark Capability Guarantees Card (Blintzy Login Left-Bottom Box) */}
          <div className="rounded-2xl bg-w8n-canvas border border-w8n-border p-4 space-y-2.5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-w8n-secondary flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#10B981]" />
              <span>Verifiable Cryptographic Posture</span>
            </div>
            <div className="space-y-2 pt-1">
              {tool.features.map((feat) => (
                <div
                  key={feat}
                  className="flex items-start gap-2.5 text-xs text-w8n-fg/90"
                >
                  <span className="w-4 h-4 rounded-full bg-[#10B981]/15 text-[#10B981] flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={10} strokeWidth={3} />
                  </span>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Zero-Account Guarantee Strip */}
          <div className="pt-2 border-t border-w8n-border flex items-center justify-between text-[11px] font-mono text-w8n-muted">
            <span className="inline-flex items-center gap-1.5">
              <Lock size={12} className="text-[#FF3D5A]" />
              No Signup / No Email
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Flame size={12} className="text-[#10B981]" />
              Max 96h Auto-Reaper
            </span>
          </div>
        </aside>

        {/* Right Column: Interactive Tool Workspace Card */}
        <div
          className={`${
            isWideWorkspace ? 'lg:col-span-8' : 'lg:col-span-7'
          } rounded-3xl bg-w8n-surface border border-w8n-borderStrong p-5 sm:p-8 shadow-xl`}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
