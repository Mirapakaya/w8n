import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist';

// Self-hosted worker setting (zero third-party CDN requests)
pdfjsLib.GlobalWorkerOptions.workerSrc = '';

export const imageToPdf = async (file: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.src = String(e.target?.result || '');
      img.onload = () => {
        const pdf = new jsPDF({
          orientation: img.width > img.height ? 'l' : 'p',
        });
        const w = pdf.internal.pageSize.getWidth();
        const h = (img.height * w) / img.width;
        pdf.addImage(img, 'JPEG', 0, 0, w, h);
        resolve(pdf.output('blob'));
      };
      img.onerror = reject;
    };
    reader.readAsDataURL(file);
  });
};

export const pdfToImage = async (file: File): Promise<Blob> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer,
    disableFontFace: true,
    isEvalSupported: false,
  }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = document.createElement('canvas');
  canvas.height = viewport.height;
  canvas.width = viewport.width;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  await page.render({ canvasContext: ctx, viewport }).promise;
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('PDF render failed'));
      resolve(blob);
    }, 'image/png');
  });
};

export const convertImageFormat = async (
  file: File,
  mime = 'image/png'
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.src = String(e.target?.result || '');
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas 2D context unavailable'));
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Image conversion failed'));
            resolve(blob);
          },
          mime,
          0.92
        );
      };
      img.onerror = reject;
    };
    reader.readAsDataURL(file);
  });
};

export const jsonToCsv = async (file: File): Promise<Blob> => {
  const text = await file.text();
  const parsed = JSON.parse(text) as unknown;
  const rows = (Array.isArray(parsed) ? parsed : [parsed]) as Record<
    string,
    unknown
  >[];
  if (rows.length === 0) throw new Error('Empty JSON dataset');
  const headers = Array.from(
    new Set(rows.flatMap((r) => Object.keys(r || {})))
  );
  const csvLines = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const val = r?.[h] ?? '';
          const str =
            typeof val === 'object' ? JSON.stringify(val) : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];
  return new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8' });
};

export const csvToJson = async (file: File): Promise<Blob> => {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 1) throw new Error('Empty CSV file');
  const headers = lines[0]
    .split(',')
    .map((h) => h.trim().replace(/^"|"$/g, ''));
  const result = lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h || `col_${idx}`] = cols[idx] ?? '';
    });
    return obj;
  });
  return new Blob([JSON.stringify(result, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
};

export const textToPdf = async (file: File): Promise<Blob> => {
  const text = await file.text();
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  pdf.setFont('courier', 'normal');
  pdf.setFontSize(10);
  const margin = 40;
  const pageWidth = pdf.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = pdf.internal.pageSize.getHeight() - margin * 2;
  const splitLines = pdf.splitTextToSize(text, pageWidth) as string[];
  let y = margin + 12;
  for (const line of splitLines) {
    if (y > pageHeight) {
      pdf.addPage();
      y = margin + 12;
    }
    pdf.text(line, margin, y);
    y += 14;
  }
  return pdf.output('blob');
};
