<script lang="ts">
  import FileReceiver from '../components/FileReceiver.svelte';
  import Switcher from '../components/Switcher.svelte';
  import { createDialog } from '../state';
  import { sha256Hex } from '../../src/lib/crypto';

  const acceptTypes = [
    'json',
    'csv',
    'txt',
    'md',
    'png',
    'jpg',
    'jpeg',
    'webp',
    'svg',
    'pdf',
  ];

  let targetFormat: 'json' | 'csv' | 'txt' | 'png' | 'webp' | 'sha256' = 'json';
  let resultText = '';
  let resultFilename = '';
  let resultBlobUrl = '';

  function csvToJson(csv: string): string {
    const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) return '[]';
    const headers = lines[0].split(',').map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',');
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h || `col_${i}`] = (cols[i] || '').trim();
      });
      return obj;
    });
    return JSON.stringify(rows, null, 2);
  }

  function jsonToCsv(jsonStr: string): string {
    const parsed = JSON.parse(jsonStr);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    if (arr.length === 0) return '';
    const keys = Array.from(
      new Set(arr.flatMap((item) => (item && typeof item === 'object' ? Object.keys(item) : [])))
    );
    const header = keys.join(',');
    const body = arr
      .map((row) =>
        keys
          .map((k) => {
            const val = row?.[k] ?? '';
            const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
            return str.includes(',') ? `"${str.replace(/"/g, '""')}"` : str;
          })
          .join(',')
      )
      .join('\n');
    return `${header}\n${body}`;
  }

  async function convertImage(file: File, mime: string, ext: string) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('could not decode image'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 512;
    canvas.height = img.naturalHeight || 512;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    const outUrl = canvas.toDataURL(mime, 0.92);
    resultBlobUrl = outUrl;
    resultFilename = file.name.replace(/\.[^.]+$/, '') + `.${ext}`;
    resultText = `converted ${file.name} (${canvas.width}×${canvas.height}) locally to .${ext}`;
  }

  async function handleFiles(files: FileList) {
    const file = files[0];
    if (!file) return;
    resultBlobUrl = '';
    resultText = '';

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const digest = await sha256Hex(bytes);

      if (targetFormat === 'sha256') {
        resultText = `file: ${file.name}\nsize: ${file.size} bytes\nsha-256: ${digest}`;
        resultFilename = `${file.name}.sha256.txt`;
        return;
      }

      if (targetFormat === 'png' || targetFormat === 'webp') {
        await convertImage(
          file,
          targetFormat === 'png' ? 'image/png' : 'image/webp',
          targetFormat
        );
        return;
      }

      const rawText = new TextDecoder().decode(bytes);
      if (targetFormat === 'json') {
        if (file.name.endsWith('.csv')) {
          resultText = csvToJson(rawText);
        } else {
          resultText = JSON.stringify(JSON.parse(rawText), null, 2);
        }
        resultFilename = file.name.replace(/\.[^.]+$/, '') + '.json';
      } else if (targetFormat === 'csv') {
        resultText = jsonToCsv(rawText);
        resultFilename = file.name.replace(/\.[^.]+$/, '') + '.csv';
      } else {
        resultText = rawText;
        resultFilename = file.name.replace(/\.[^.]+$/, '') + '.txt';
      }
    } catch (err: any) {
      createDialog({
        id: 'convert-err',
        type: 'small',
        meowbalt: 'error',
        title: 'conversion error',
        bodyText: err?.message || 'could not convert that file locally.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    }
  }

  function downloadResult() {
    const a = document.createElement('a');
    if (resultBlobUrl) {
      a.href = resultBlobUrl;
    } else {
      const blob = new Blob([resultText], { type: 'text/plain;charset=utf-8' });
      a.href = URL.createObjectURL(blob);
    }
    a.download = resultFilename || 'w8n-converted.txt';
    a.click();
  }
</script>

<div id="convert-page-container" class="center-column-container">
  <div class="convert-top-bar">
    <Switcher>
      {#each ['json', 'csv', 'txt', 'png', 'webp', 'sha256'] as fmt}
        <button
          type="button"
          class="button"
          class:active={targetFormat === fmt}
          on:click={() => (targetFormat = fmt as any)}
        >
          <span>to {fmt}</span>
        </button>
      {/each}
    </Switcher>
  </div>

  <div class="convert-center">
    <FileReceiver {acceptTypes} onFileSelected={handleFiles} />

    {#if resultText}
      <div class="convert-result-card">
        <div class="convert-result-header">
          <span>{resultFilename}</span>
          <button type="button" class="button active" on:click={downloadResult}>
            save file
          </button>
        </div>
        <pre class="convert-preview">{resultText.slice(0, 800)}</pre>
      </div>
    {/if}
  </div>

  <div class="subtext" style="text-align: center; padding-bottom: 6px;">
    file conversion runs 100% locally in your browser tab via FileReader, Canvas, and WebCrypto.
  </div>
</div>

<style>
  #convert-page-container {
    padding: var(--padding);
    overflow-y: auto;
  }

  .convert-top-bar {
    display: flex;
    justify-content: center;
    padding-top: 4px;
  }

  .convert-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    width: 100%;
    max-width: 560px;
  }

  .convert-result-card {
    width: 100%;
    background: var(--button);
    box-shadow: var(--button-box-shadow);
    border-radius: var(--border-radius);
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .convert-result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 500;
  }

  .convert-preview {
    margin: 0;
    padding: 10px;
    border-radius: 8px;
    background: var(--primary);
    color: var(--secondary);
    font-size: 12px;
    max-height: 150px;
    overflow: auto;
    user-select: text;
    -webkit-user-select: text;
  }
</style>
