import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  Download,
  Sparkles,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useToast } from '../../context/ToastContext';
import {
  imageToPdf,
  pdfToImage,
  convertImageFormat,
  jsonToCsv,
  csvToJson,
  textToPdf,
} from '../../src/tools/converter.js';

type ConversionMode =
  | 'json-to-csv'
  | 'csv-to-json'
  | 'text-to-pdf'
  | 'img-to-pdf'
  | 'pdf-to-img'
  | 'img-to-webp'
  | 'img-to-png';

const MODES: { id: ConversionMode; label: string; accept: string }[] = [
  { id: 'json-to-csv', label: 'JSON → CSV', accept: '.json,application/json' },
  { id: 'csv-to-json', label: 'CSV → JSON', accept: '.csv,text/csv' },
  { id: 'text-to-pdf', label: 'Text / Markdown → PDF', accept: '.txt,.md,text/plain' },
  { id: 'img-to-pdf', label: 'Image → PDF', accept: 'image/*' },
  { id: 'pdf-to-img', label: 'PDF → PNG Image', accept: '.pdf,application/pdf' },
  { id: 'img-to-webp', label: 'Image → WebP', accept: 'image/*' },
  { id: 'img-to-png', label: 'Image → PNG', accept: 'image/*' },
];

export const FileConverter: React.FC = () => {
  const { showToast } = useToast();
  const [mode, setMode] = useState<ConversionMode>('json-to-csv');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState<string>('');
  const [previewText, setPreviewText] = useState<string>('');

  const loadSampleFile = () => {
    setOutputUrl(null);
    setPreviewText('');
    if (mode === 'json-to-csv') {
      const sample = JSON.stringify(
        [
          { module: 'ghost-note', cipher: 'AES-256-GCM', ttlHours: 24, telemetry: false },
          { module: 'warp-share', cipher: 'SHA-256 + AES-GCM', ttlHours: 96, telemetry: false },
          { module: 'secret-chat', cipher: 'PBKDF2-SHA256', ttlHours: 0, telemetry: false },
        ],
        null,
        2
      );
      const f = new File([sample], 'w8n-security-matrix.json', {
        type: 'application/json',
      });
      setSelectedFile(f);
      showToast('Loaded sample JSON dataset', 'info');
    } else if (mode === 'csv-to-json') {
      const sample = `tool,execution,retention_hours\nghost-note,client-webcrypto,24\nkey-gen,local-csprng,0\nqr-maker,local-canvas,0`;
      const f = new File([sample], 'w8n-tools.csv', { type: 'text/csv' });
      setSelectedFile(f);
      showToast('Loaded sample CSV dataset', 'info');
    } else {
      const sample = `w8n Zero-Knowledge Audit Summary\n================================\n\n1. Full 256-bit AES-GCM keys remain in URL #fragment.\n2. All covert fingerprinting and GeoIP tracking removed.\n3. Ephemeral retention capped at 96 hours.`;
      setMode('text-to-pdf');
      const f = new File([sample], 'w8n-audit-summary.txt', {
        type: 'text/plain',
      });
      setSelectedFile(f);
      showToast('Loaded sample text document for PDF generation', 'info');
    }
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      showToast('Choose a file or click Load Sample File first', 'warning');
      return;
    }
    setIsConverting(true);
    setOutputUrl(null);
    setPreviewText('');
    try {
      let resultBlob: Blob;
      let ext = 'dat';
      const base = selectedFile.name.replace(/\.[^/.]+$/, '');

      if (mode === 'json-to-csv') {
        resultBlob = await jsonToCsv(selectedFile);
        ext = 'csv';
        setPreviewText(await resultBlob.text());
      } else if (mode === 'csv-to-json') {
        resultBlob = await csvToJson(selectedFile);
        ext = 'json';
        setPreviewText(await resultBlob.text());
      } else if (mode === 'text-to-pdf') {
        resultBlob = await textToPdf(selectedFile);
        ext = 'pdf';
      } else if (mode === 'img-to-pdf') {
        resultBlob = await imageToPdf(selectedFile);
        ext = 'pdf';
      } else if (mode === 'pdf-to-img') {
        resultBlob = await pdfToImage(selectedFile);
        ext = 'png';
      } else if (mode === 'img-to-webp') {
        resultBlob = await convertImageFormat(selectedFile, 'image/webp');
        ext = 'webp';
      } else {
        resultBlob = await convertImageFormat(selectedFile, 'image/png');
        ext = 'png';
      }

      const url = URL.createObjectURL(resultBlob);
      setOutputUrl(url);
      setOutputName(`${base}-w8n.${ext}`);
      showToast(`Converted locally to .${ext}`, 'success');
    } catch (err: any) {
      showToast(err?.message || 'Conversion failed: check file format', 'error');
    } finally {
      setIsConverting(false);
    }
  };

  const activeConfig = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
            <span className="text-[#10B981] font-semibold">100% In-Browser RAM Execution</span>
            <span>·</span>
            <span>Zero Server Upload</span>
            <span>·</span>
            <span>7 Conversion Pipelines</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            File Converter
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Transform documents, structured datasets, and images locally inside your browser tab without uploading bytes to any server.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={loadSampleFile}
          data-testid="load-sample-converter-btn"
        >
          <Sparkles size={14} className="text-[#10B981]" />
          <span>Load Sample File</span>
        </Button>
      </div>

      <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-5">
        {/* Mode Picker */}
        <div>
          <label className="block text-xs font-medium text-w8n-secondary mb-2">
            Conversion Pipeline
          </label>
          <div className="flex flex-wrap gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setSelectedFile(null);
                  setOutputUrl(null);
                  setPreviewText('');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  mode === m.id
                    ? 'bg-[#F43F5E]/15 border-[#F43F5E] text-[#F43F5E]'
                    : 'bg-w8n-canvas border-w8n-border text-w8n-secondary hover:text-w8n-fg'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* File Dropzone */}
        <label className="block border-2 border-dashed border-w8n-borderStrong hover:border-[#F43F5E] rounded-xl p-8 text-center cursor-pointer transition-colors bg-w8n-canvas/50">
          <input
            type="file"
            accept={activeConfig.accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setSelectedFile(f);
                setOutputUrl(null);
                setPreviewText('');
              }
            }}
          />
          <div className="w-10 h-10 rounded-xl bg-w8n-elevated border border-w8n-border flex items-center justify-center text-[#F43F5E] mx-auto mb-3">
            <Upload size={18} />
          </div>
          {selectedFile ? (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-w8n-fg">
                {selectedFile.name}
              </div>
              <div className="text-xs font-mono text-[#10B981]">
                {(selectedFile.size / 1024).toFixed(2)} KB · Ready for{' '}
                {activeConfig.label}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-w8n-fg">
                Select source file for {activeConfig.label}
              </div>
              <div className="text-xs font-mono text-w8n-muted">
                Accepts: {activeConfig.accept}
              </div>
            </div>
          )}
        </label>

        <div className="flex items-center justify-between pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedFile(null);
              setOutputUrl(null);
              setPreviewText('');
            }}
          >
            <RotateCcw size={14} /> Reset
          </Button>
          <Button
            variant="primary"
            disabled={!selectedFile}
            isLoading={isConverting}
            onClick={handleConvert}
            data-testid="run-conversion-btn"
          >
            <FileSpreadsheet size={15} />
            <span>Convert Locally</span>
          </Button>
        </div>

        {outputUrl && (
          <div className="p-4 rounded-xl bg-w8n-canvas border border-[#10B981]/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#10B981]">
                <CheckCircle2 size={16} />
                <span>Output Ready: {outputName}</span>
              </div>
              <a
                href={outputUrl}
                download={outputName}
                data-testid="converted-download-link"
                className="h-9 px-4 rounded-lg bg-[#F43F5E] hover:bg-[#FB7185] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Download size={14} /> Download {outputName}
              </a>
            </div>

            {previewText && (
              <pre className="p-3 rounded-lg bg-w8n-surface border border-w8n-border font-mono text-xs text-w8n-fg overflow-x-auto max-h-48">
                {previewText}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileConverter;
