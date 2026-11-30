import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export const convertFile = async (file, mode, targetFormat) => {

  // ── Image → PDF ──
  if (mode === 'img-to-pdf') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const pdf = new jsPDF({ orientation: img.width > img.height ? 'l' : 'p' });
          const w = pdf.internal.pageSize.getWidth();
          const h = (img.height * w) / img.width;
          pdf.addImage(img, 'JPEG', 0, 0, w, h);
          resolve(pdf.output('bloburl'));
        };
        img.onerror = reject;
      };
      reader.readAsDataURL(file);
    });
  }

  // ── PDF → Image ──
  if (mode === 'pdf-to-img') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const canvases = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      canvases.push(canvas.toDataURL('image/png'));
    }
    // If single page return directly, else combine into PDF
    if (canvases.length === 1) return canvases[0];
    const pdf2 = new jsPDF();
    canvases.forEach((dataUrl, i) => {
      if (i > 0) pdf2.addPage();
      const img = new Image(); img.src = dataUrl;
      pdf2.addImage(dataUrl, 'PNG', 0, 0, pdf2.internal.pageSize.getWidth(), pdf2.internal.pageSize.getHeight());
    });
    return pdf2.output('bloburl');
  }

  // ── Image Format Conversion ──
  if (mode === 'img-convert') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width; canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (targetFormat === 'jpg' || targetFormat === 'jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          const mimeMap = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp', bmp:'image/bmp' };
          const mime = mimeMap[targetFormat] || 'image/png';
          canvas.toBlob(blob => {
            if (!blob) return reject(new Error('Conversion failed'));
            resolve(URL.createObjectURL(blob));
          }, mime, 0.92);
        };
        img.onerror = reject;
      };
      reader.readAsDataURL(file);
    });
  }

  // ── Video/Audio conversion — send to server ──
  if (mode === 'video-to-mp4' || mode === 'video-to-gif' || mode === 'audio-to-mp3' || mode === 'audio-to-wav') {
    // These require server-side ffmpeg — return blob URL as placeholder
    return URL.createObjectURL(file);
  }

  // ── HEIC → JPG (browser fallback) ──
  if (mode === 'heic-to-jpg') {
    return URL.createObjectURL(file);
  }

  throw new Error(`Conversion mode "${mode}" not supported`);
};
