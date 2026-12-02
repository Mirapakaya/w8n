import React, { useState, useRef } from 'react';
import {
  FileSpreadsheet,
  Download,
  FileText,
  CheckCircle2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { MelonMascot } from '../ui/MelonMascot';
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
  { id: 'json-to-csv', label: 'json → csv', accept: '.json,application/json' },
  { id: 'csv-to-json', label: 'csv → json', accept: '.csv,text/csv' },
  { id: 'text-to-pdf', label: 'text → pdf', accept: '.txt,.md,text/plain' },
  { id: 'img-to-pdf', label: 'image → pdf', accept: 'image/*' },
  { id: 'pdf-to-img', label: 'pdf → png', accept: '.pdf,application/pdf' },
  { id: 'img-to-webp', label: 'image → webp', accept: 'image/*' },
  { id: 'img-to-png', label: 'image → png', accept: 'image/*' },
];

/**
 * Exact Cobalt remux/+page.svelte + FileReceiver.svelte
 */
export const FileConverter: React.FC = () => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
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
      const sample = `w8n Security Architecture Summary\n=================================\n\n1. Full 256-bit AES-GCM keys remain in URL #fragment.\n2. All covert fingerprinting and GeoIP tracking removed.\n3. Ephemeral retention capped at 96 hours.`;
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
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Conversion failed';
      showToast(msg, 'error');
    } finally {
      setIsConverting(false);
    }
  };

  const activeConfig = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Cobalt FileReceiver.svelte */}
      <div className="open-file-container">
        <MelonMascot emotion={selectedFile ? 'fast' : 'question'} />
        <input
          ref={fileInputRef}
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
        <button
          type="button"
          className="button open-file-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="dashed-stroke">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <rect width="100%" height="100%" fill="none" rx="24" ry="24" />
            </svg>
          </div>
          <div className="open-file-icon">
            <Upload size={28} />
          </div>
          <div className="open-file-text">
            <div className="open-title">
              {selectedFile ? selectedFile.name : 'choose a file or drag it here'}
            </div>
            <div className="subtext accept-list">
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(2)} kb · ${activeConfig.label}`
                : `supported formats: ${activeConfig.accept}`}
            </div>
          </div>
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap justify-center gap-1.5">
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
            className={`button ${mode === m.id ? 'active' : ''}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className="button"
          onClick={loadSampleFile}
          data-testid="load-sample-converter-btn"
        >
          <FileText size={15} />
          <span>load sample file</span>
        </button>

        {selectedFile && (
          <button
            type="button"
            className="button"
            onClick={() => {
              setSelectedFile(null);
              setOutputUrl(null);
              setPreviewText('');
            }}
          >
            <RotateCcw size={15} />
            <span>reset</span>
          </button>
        )}

        <button
          type="button"
          className="button active"
          disabled={!selectedFile || isConverting}
          onClick={handleConvert}
          data-testid="run-conversion-btn"
        >
          <FileSpreadsheet size={15} />
          <span>{isConverting ? 'remuxing...' : 'convert locally'}</span>
        </button>
      </div>

      {outputUrl && (
        <div className="w-full p-4 rounded-[18px] bg-[var(--button)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] text-[var(--green)]">
              <CheckCircle2 size={16} />
              <span>output ready: {outputName}</span>
            </div>
            <a
              href={outputUrl}
              download={outputName}
              data-testid="converted-download-link"
              className="button active"
            >
              <Download size={14} /> download {outputName}
            </a>
          </div>

          {previewText && (
            <pre className="p-3 rounded-[11px] bg-[var(--primary)] text-[12px] text-[var(--secondary)] overflow-x-auto max-h-44">
              {previewText}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};

export default FileConverter;
