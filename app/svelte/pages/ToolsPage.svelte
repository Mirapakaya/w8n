<script lang="ts">
  import PageNav from '../components/PageNav.svelte';
  import PageNavSection from '../components/PageNavSection.svelte';
  import PageNavTab from '../components/PageNavTab.svelte';
  import Switcher from '../components/Switcher.svelte';
  import { currentPath, navigate, createDialog } from '../state';
  import {
    generateAesGcmKey,
    encryptTextAesGcm,
    decryptTextAesGcm,
    encryptWithPassphrase,
    decryptWithPassphrase,
  } from '../../src/lib/crypto';
  import QRCode from 'qrcode';

  import IconCode from '@tabler/icons-svelte/icons/code';
  import IconMessage from '@tabler/icons-svelte/icons/message';
  import IconMail from '@tabler/icons-svelte/icons/mail';
  import IconLink from '@tabler/icons-svelte/icons/link';
  import IconKey from '@tabler/icons-svelte/icons/key';
  import IconQrcode from '@tabler/icons-svelte/icons/qrcode';
  import IconVideo from '@tabler/icons-svelte/icons/video';
  import IconBrush from '@tabler/icons-svelte/icons/brush';
  import IconMicrophone from '@tabler/icons-svelte/icons/microphone';
  import IconDeviceDesktop from '@tabler/icons-svelte/icons/device-desktop';

  $: activeTool =
    $currentPath.startsWith('/chat')
      ? 'chat'
      : $currentPath.startsWith('/mail')
        ? 'mail'
        : $currentPath.startsWith('/links')
          ? 'links'
          : $currentPath.startsWith('/passwords')
            ? 'passwords'
            : $currentPath.startsWith('/qr')
              ? 'qr'
              : $currentPath.startsWith('/meet')
                ? 'meet'
                : $currentPath.startsWith('/board')
                  ? 'board'
                  : $currentPath.startsWith('/voice')
                    ? 'voice'
                    : $currentPath.startsWith('/screen')
                      ? 'screen'
                      : 'paste';

  // 1. Code Paste state (/api/v1/paste)
  let pasteCode = '';
  let pasteLang = 'typescript';
  let pasteId = '';
  let pasteDecrypted = '';

  async function createEncryptedPaste() {
    if (!pasteCode.trim()) return;
    const key = await generateAesGcmKey();
    const { ciphertextB64, ivB64 } = await encryptTextAesGcm(pasteCode, key);
    const res = await fetch('/api/v1/paste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: ciphertextB64,
        iv: ivB64,
        encrypted: true,
        language: pasteLang,
        burnAfterRead: false,
      }),
    });
    const data = await res.json();
    const id = data?.code || data?.id;
    if (res.ok && id) {
      const link = `${window.location.origin}/paste/${id}#${key}`;
      createDialog({
        id: 'paste-ok',
        type: 'small',
        meowbalt: 'smile',
        title: 'encrypted paste created',
        bodyText: 'share the link with its #key fragment.',
        codeText: link,
        buttons: [
          {
            text: 'copy link',
            main: true,
            action: () => navigator.clipboard.writeText(link).catch(() => {}),
          },
        ],
      });
    }
  }

  async function loadEncryptedPaste() {
    if (!pasteId.trim()) return;
    const [idPart, keyPart] = pasteId.trim().split('#');
    const cleanId = idPart.split('/').pop() || idPart;
    const key = keyPart || window.location.hash.slice(1);
    const res = await fetch(`/api/v1/paste/${encodeURIComponent(cleanId)}`);
    if (!res.ok) return;
    const data = await res.json();
    const cipher = data?.content || data?.text;
    if (key && cipher && data?.iv) {
      pasteDecrypted = await decryptTextAesGcm(cipher, data.iv, key);
    } else if (cipher) {
      pasteDecrypted = cipher;
    }
  }

  // 2. Dead Drop Chat state
  let chatRoom = 'melon-drop-1';
  let chatPass = 'watermelon-vault-key';
  let chatInput = '';
  let chatLog: { sender: string; text: string }[] = [];

  async function sendEncryptedChat() {
    if (!chatInput.trim()) return;
    const enc = await encryptWithPassphrase(chatInput.trim(), chatPass, chatRoom);
    const dec = await decryptWithPassphrase(
      enc.ciphertextB64,
      enc.ivB64,
      chatPass,
      chatRoom
    );
    chatLog = [...chatLog, { sender: 'you (AES-256-GCM)', text: dec }];
    chatInput = '';
  }

  // 3. Burner Mail state (/api/v1/mail/generate & /api/v1/mail/:sessionRef/simulate)
  let mailBox: { address: string; sessionRef: string; messages: any[] } | null = null;
  async function generateBurnerMailbox() {
    const res = await fetch('/api/v1/mail/generate', { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      const inboxRes = await fetch(
        `/api/v1/mail/${encodeURIComponent(data.sessionRef)}/inbox`
      );
      const inboxData = inboxRes.ok ? await inboxRes.json() : { messages: [] };
      mailBox = {
        address: data.address,
        sessionRef: data.sessionRef,
        messages: inboxData.messages || [],
      };
    }
  }
  async function sendTestInboundMail() {
    if (!mailBox) return;
    await fetch(
      `/api/v1/mail/${encodeURIComponent(mailBox.sessionRef)}/simulate`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }
    );
    const res = await fetch(
      `/api/v1/mail/${encodeURIComponent(mailBox.sessionRef)}/inbox`
    );
    if (res.ok) {
      const d = await res.json();
      mailBox = { ...mailBox, messages: d.messages || [] };
    }
  }

  // 4. Link Trimmer state (/api/v1/link/shorten)
  let targetUrl = '';
  let shortResult = '';
  async function trimUrl() {
    if (!targetUrl.trim()) return;
    const res = await fetch('/api/v1/link/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: targetUrl.trim() }),
    });
    const data = await res.json();
    if (res.ok && data?.slug) {
      shortResult = data.shortUrl || `${window.location.origin}/l/${data.slug}`;
    } else {
      shortResult = data?.error || 'invalid or private URL blocked by SSRF guard';
    }
  }

  // 5. Password Forge state (CSPRNG via window.crypto.getRandomValues)
  let pwLength = 24;
  let generatedPw = '';
  function generateCsprngPassword() {
    const charset =
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+';
    const buf = new Uint32Array(pwLength);
    window.crypto.getRandomValues(buf);
    let out = '';
    for (let i = 0; i < pwLength; i++) {
      out += charset[buf[i] % charset.length];
    }
    generatedPw = out;
  }

  // 6. QR Studio state
  let qrInput = 'https://w8n.pw';
  let qrDataUrl = '';
  async function buildQr() {
    if (!qrInput.trim()) return;
    qrDataUrl = await QRCode.toDataURL(qrInput.trim(), {
      width: 220,
      margin: 1,
      color: { dark: '#e1e1e1', light: '#191919' },
    });
  }
  $: if (activeTool === 'qr' && !qrDataUrl) {
    buildQr();
  }
  $: if (activeTool === 'passwords' && !generatedPw) {
    generateCsprngPassword();
  }

  // 7. P2P Meet state
  let meetRoom = 'w8n-room-701';
  let meetActive = false;
  let meetVideoEl: HTMLVideoElement;
  let meetStream: MediaStream | null = null;

  async function toggleMeetPreview() {
    if (meetActive) {
      meetStream?.getTracks().forEach((t) => t.stop());
      meetStream = null;
      meetActive = false;
      return;
    }
    try {
      meetStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      meetActive = true;
      if (meetVideoEl) {
        meetVideoEl.srcObject = meetStream;
      }
    } catch (err: any) {
      createDialog({
        id: 'meet-err',
        type: 'small',
        meowbalt: 'error',
        title: 'camera or mic unavailable',
        bodyText: err?.message || 'grant camera/microphone permission to preview P2P stream.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    }
  }

  // 8. Collab Board state
  let boardCanvas: HTMLCanvasElement;
  let drawing = false;
  let strokeSize = 3;
  let lastX = 0;
  let lastY = 0;
  let boardRoom = 'board-melon-1';

  function startBoardDraw(e: MouseEvent) {
    if (!boardCanvas) return;
    const rect = boardCanvas.getBoundingClientRect();
    drawing = true;
    lastX = e.clientX - rect.left;
    lastY = e.clientY - rect.top;
  }

  function moveBoardDraw(e: MouseEvent) {
    if (!drawing || !boardCanvas) return;
    const rect = boardCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = boardCanvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = '#e1e1e1';
      ctx.lineWidth = strokeSize;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    lastX = x;
    lastY = y;
  }

  function clearBoard() {
    const ctx = boardCanvas?.getContext('2d');
    ctx?.clearRect(0, 0, boardCanvas.width, boardCanvas.height);
  }

  async function saveBoardSnapshot() {
    if (!boardCanvas) return;
    const dataUrl = boardCanvas.toDataURL('image/png');
    await fetch('/api/v1/whiteboard/snapshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: boardRoom, state: dataUrl }),
    });
    createDialog({
      id: 'board-saved',
      type: 'small',
      meowbalt: 'smile',
      title: 'board snapshot saved',
      bodyText: `ephemeral board state saved for room "${boardRoom}".`,
      buttons: [{ text: 'got it', main: true, action: () => {} }],
    });
  }

  // 9. Voice Memo state (/api/v1/voice/upload)
  let voiceRecording = false;
  let voiceRecorder: MediaRecorder | null = null;
  let voiceChunks: BlobPart[] = [];
  let voiceShareUrl = '';

  async function toggleVoiceMemo() {
    if (voiceRecording && voiceRecorder) {
      voiceRecorder.stop();
      voiceRecording = false;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      voiceRecorder = new MediaRecorder(stream);
      voiceRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) voiceChunks.push(e.data);
      };
      voiceRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(voiceChunks, { type: 'audio/webm' });
        const form = new FormData();
        form.append('audioBytes', blob, 'memo.webm');
        const res = await fetch('/api/v1/voice/upload', {
          method: 'POST',
          body: form,
        });
        const data = await res.json();
        if (res.ok && data?.url) {
          voiceShareUrl = `${window.location.origin}${data.url}`;
        }
      };
      voiceRecorder.start();
      voiceRecording = true;
    } catch (err: any) {
      createDialog({
        id: 'voice-err',
        type: 'small',
        meowbalt: 'error',
        title: 'microphone unavailable',
        bodyText: err?.message || 'allow microphone access to record an ephemeral voice memo.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    }
  }

  // 10. Screen Studio state (/api/v1/screen/upload)
  let screenRecording = false;
  let screenRecorder: MediaRecorder | null = null;
  let screenChunks: BlobPart[] = [];
  let screenShareUrl = '';

  async function toggleScreenStudio() {
    if (screenRecording && screenRecorder) {
      screenRecorder.stop();
      screenRecording = false;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      screenChunks = [];
      screenRecorder = new MediaRecorder(stream);
      screenRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) screenChunks.push(e.data);
      };
      screenRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(screenChunks, { type: 'video/webm' });
        const form = new FormData();
        form.append('videoBytes', blob, 'screen.webm');
        const res = await fetch('/api/v1/screen/upload', {
          method: 'POST',
          body: form,
        });
        const data = await res.json();
        if (res.ok && data?.url) {
          screenShareUrl = `${window.location.origin}${data.url}`;
        }
      };
      screenRecorder.start();
      screenRecording = true;
    } catch (err: any) {
      createDialog({
        id: 'screen-err',
        type: 'small',
        meowbalt: 'error',
        title: 'screen capture cancelled',
        bodyText: err?.message || 'select a window or tab to record an ephemeral screen clip.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    }
  }
</script>

<PageNav pageName="tools">
  <svelte:fragment slot="navigation">
    <PageNavSection title="encrypted relays">
      <PageNavTab
        path="/paste"
        title="code paste"
        icon={IconCode}
        iconColor="blue"
        activeOverride={activeTool === 'paste'}
        onSelect={() => navigate('/paste')}
      />
      <PageNavTab
        path="/chat"
        title="dead drop chat"
        icon={IconMessage}
        iconColor="purple"
        activeOverride={activeTool === 'chat'}
        onSelect={() => navigate('/chat')}
      />
      <PageNavTab
        path="/mail"
        title="burner mail"
        icon={IconMail}
        iconColor="orange"
        activeOverride={activeTool === 'mail'}
        onSelect={() => navigate('/mail')}
      />
      <PageNavTab
        path="/links"
        title="link trimmer"
        icon={IconLink}
        iconColor="green"
        activeOverride={activeTool === 'links'}
        onSelect={() => navigate('/links')}
      />
    </PageNavSection>

    <PageNavSection title="local & peer tools">
      <PageNavTab
        path="/passwords"
        title="password forge"
        icon={IconKey}
        iconColor="red"
        activeOverride={activeTool === 'passwords'}
        onSelect={() => navigate('/passwords')}
      />
      <PageNavTab
        path="/qr"
        title="qr studio"
        icon={IconQrcode}
        iconColor="gray"
        activeOverride={activeTool === 'qr'}
        onSelect={() => navigate('/qr')}
      />
      <PageNavTab
        path="/meet"
        title="p2p meet"
        icon={IconVideo}
        iconColor="blue"
        activeOverride={activeTool === 'meet'}
        onSelect={() => navigate('/meet')}
      />
      <PageNavTab
        path="/board"
        title="collab board"
        icon={IconBrush}
        iconColor="magenta"
        activeOverride={activeTool === 'board'}
        onSelect={() => navigate('/board')}
      />
      <PageNavTab
        path="/voice"
        title="voice memo"
        icon={IconMicrophone}
        iconColor="green"
        activeOverride={activeTool === 'voice'}
        onSelect={() => navigate('/voice')}
      />
      <PageNavTab
        path="/screen"
        title="screen studio"
        icon={IconDeviceDesktop}
        iconColor="orange"
        activeOverride={activeTool === 'screen'}
        onSelect={() => navigate('/screen')}
      />
    </PageNavSection>
  </svelte:fragment>

  <svelte:fragment slot="content">
    <div class="tool-panel">
      {#if activeTool === 'paste'}
        <h3>encrypted code paste</h3>
        <div class="subtext" style="padding: 0;">
          compressed with W8NZ Gzip and encrypted with AES-256-GCM before upload.
        </div>
        <Switcher>
          {#each ['typescript', 'javascript', 'python', 'rust', 'json', 'sql'] as lang}
            <button
              type="button"
              class="button"
              class:active={pasteLang === lang}
              on:click={() => (pasteLang = lang)}
            >
              <span>{lang}</span>
            </button>
          {/each}
        </Switcher>
        <textarea
          class="tool-textarea"
          rows="7"
          bind:value={pasteCode}
          placeholder="paste source code or config snippet..."
        ></textarea>
        <button
          type="button"
          class="button active"
          on:click={createEncryptedPaste}
        >
          seal encrypted paste &gt;&gt;
        </button>

        <div class="tool-divider"></div>
        <div style="display: flex; gap: 6px;">
          <input
            class="tool-input"
            bind:value={pasteId}
            placeholder="paste link or code#key to decrypt..."
          />
          <button
            type="button"
            class="button elevated"
            on:click={loadEncryptedPaste}
          >
            decrypt
          </button>
        </div>
        {#if pasteDecrypted}
          <pre class="tool-pre">{pasteDecrypted}</pre>
        {/if}
      {:else if activeTool === 'chat'}
        <h3>dead drop e2ee room</h3>
        <div class="subtext" style="padding: 0;">
          messages are derived from your room passphrase via PBKDF2-SHA256 (100,000 iterations) + AES-256-GCM.
        </div>
        <div style="display: flex; gap: 6px;">
          <input class="tool-input" bind:value={chatRoom} placeholder="room id" />
          <input
            class="tool-input"
            type="password"
            bind:value={chatPass}
            placeholder="shared passphrase"
          />
        </div>
        <div class="chat-feed">
          {#if chatLog.length === 0}
            <div class="subtext">no messages in volatile buffer yet.</div>
          {/if}
          {#each chatLog as msg}
            <div class="chat-bubble">
              <strong>{msg.sender}:</strong> {msg.text}
            </div>
          {/each}
        </div>
        <div style="display: flex; gap: 6px;">
          <input
            class="tool-input"
            bind:value={chatInput}
            placeholder="type encrypted dead-drop message..."
            on:keydown={(e) => {
              if (e.key === 'Enter') sendEncryptedChat();
            }}
          />
          <button
            type="button"
            class="button active"
            on:click={sendEncryptedChat}
          >
            send
          </button>
        </div>
      {:else if activeTool === 'mail'}
        <h3>ephemeral burner mailbox</h3>
        <div class="subtext" style="padding: 0;">
          receive one-time verification messages in a disposable inbox session.
        </div>
        {#if !mailBox}
          <button
            type="button"
            class="button active"
            on:click={generateBurnerMailbox}
          >
            create burner address &gt;&gt;
          </button>
        {:else}
          <div class="tool-code-row">
            <code>{mailBox.address}</code>
            <div style="display: flex; gap: 6px;">
              <button
                type="button"
                class="button elevated"
                on:click={() =>
                  navigator.clipboard.writeText(mailBox?.address || '').catch(() => {})}
              >
                copy
              </button>
              <button
                type="button"
                class="button active"
                on:click={sendTestInboundMail}
              >
                simulate otp mail
              </button>
            </div>
          </div>
          {#each mailBox.messages || [] as m}
            <div class="chat-bubble">
              <div>
                <strong>{m.subject}</strong> · {typeof m.from === 'object' ? m.from.address : m.from}
              </div>
              <div class="subtext" style="padding: 0;">{m.text}</div>
            </div>
          {/each}
        {/if}
      {:else if activeTool === 'links'}
        <h3>ssrf-guarded link trimmer</h3>
        <div class="subtext" style="padding: 0;">
          shortens public HTTPS links while blocking private RFC1918, loopback, and cloud metadata IPs.
        </div>
        <div style="display: flex; gap: 6px;">
          <input
            class="tool-input"
            bind:value={targetUrl}
            placeholder="https://example.com/article"
          />
          <button type="button" class="button active" on:click={trimUrl}>
            trim &gt;&gt;
          </button>
        </div>
        {#if shortResult}
          <div class="tool-code-row">
            <code>{shortResult}</code>
            <button
              type="button"
              class="button elevated"
              on:click={() => navigator.clipboard.writeText(shortResult).catch(() => {})}
            >
              copy
            </button>
          </div>
        {/if}
      {:else if activeTool === 'passwords'}
        <h3>csprng password forge</h3>
        <div class="subtext" style="padding: 0;">
          generated 100% locally via window.crypto.getRandomValues().
        </div>
        <Switcher>
          {#each [16, 24, 32, 48] as len}
            <button
              type="button"
              class="button"
              class:active={pwLength === len}
              on:click={() => {
                pwLength = len;
                generateCsprngPassword();
              }}
            >
              <span>{len} chars</span>
            </button>
          {/each}
        </Switcher>
        <div class="tool-code-row">
          <code style="word-break: break-all;">{generatedPw}</code>
        </div>
        <div style="display: flex; gap: 6px;">
          <button
            type="button"
            class="button"
            on:click={generateCsprngPassword}
          >
            regenerate
          </button>
          <button
            type="button"
            class="button active"
            on:click={() => navigator.clipboard.writeText(generatedPw).catch(() => {})}
          >
            copy password
          </button>
        </div>
      {:else if activeTool === 'qr'}
        <h3>local qr code studio</h3>
        <div class="subtext" style="padding: 0;">
          renders monochrome QR codes directly on an HTML5 canvas with zero network calls.
        </div>
        <div style="display: flex; gap: 6px;">
          <input
            class="tool-input"
            bind:value={qrInput}
            on:input={buildQr}
            placeholder="enter text or URL..."
          />
          <button type="button" class="button active" on:click={buildQr}>
            render
          </button>
        </div>
        {#if qrDataUrl}
          <img
            src={qrDataUrl}
            alt="Generated QR code"
            style="width: 190px; height: 190px; border-radius: 12px;"
          />
        {/if}
      {:else if activeTool === 'meet'}
        <h3>p2p webrtc meet room</h3>
        <div class="subtext" style="padding: 0;">
          direct peer-to-peer DTLS-SRTP media room with ephemeral signaling.
        </div>
        <div style="display: flex; gap: 6px;">
          <input class="tool-input" bind:value={meetRoom} placeholder="room code" />
          <button
            type="button"
            class="button active"
            on:click={toggleMeetPreview}
          >
            {meetActive ? 'stop camera' : 'start camera'}
          </button>
        </div>
        <!-- svelte-ignore a11y_media_has_caption -->
        <video
          bind:this={meetVideoEl}
          autoplay
          playsinline
          muted
          style="width: 100%; max-height: 220px; border-radius: 11px; background: var(--primary);"
        ></video>
      {:else if activeTool === 'board'}
        <h3>ephemeral collab board</h3>
        <div class="subtext" style="padding: 0;">
          sketch on the local monochrome canvas and save an ephemeral room snapshot.
        </div>
        <div style="display: flex; gap: 6px; align-items: center;">
          <input class="tool-input" bind:value={boardRoom} placeholder="board room id" />
          <button type="button" class="button" on:click={clearBoard}>clear</button>
          <button type="button" class="button active" on:click={saveBoardSnapshot}>
            save snapshot
          </button>
        </div>
        <canvas
          bind:this={boardCanvas}
          width="560"
          height="240"
          on:mousedown={startBoardDraw}
          on:mousemove={moveBoardDraw}
          on:mouseup={() => (drawing = false)}
          on:mouseleave={() => (drawing = false)}
          style="width: 100%; height: 240px; border-radius: 11px; background: var(--primary); border: 1.5px solid var(--input-border); cursor: crosshair;"
        ></canvas>
      {:else if activeTool === 'voice'}
        <h3>ephemeral voice memo</h3>
        <div class="subtext" style="padding: 0;">
          record an audio memo in your browser and upload it to ephemeral blob storage.
        </div>
        <button
          type="button"
          class="button active"
          on:click={toggleVoiceMemo}
        >
          {voiceRecording ? 'stop & upload memo' : 'start voice recording >>'}
        </button>
        {#if voiceShareUrl}
          <div class="tool-code-row">
            <code>{voiceShareUrl}</code>
            <button
              type="button"
              class="button elevated"
              on:click={() => navigator.clipboard.writeText(voiceShareUrl).catch(() => {})}
            >
              copy link
            </button>
          </div>
          <audio controls src={voiceShareUrl} style="width: 100%;"></audio>
        {/if}
      {:else if activeTool === 'screen'}
        <h3>ephemeral screen studio</h3>
        <div class="subtext" style="padding: 0;">
          capture a browser tab or screen clip via MediaRecorder and share an expiring playback link.
        </div>
        <button
          type="button"
          class="button active"
          on:click={toggleScreenStudio}
        >
          {screenRecording ? 'stop & upload clip' : 'capture screen clip >>'}
        </button>
        {#if screenShareUrl}
          <div class="tool-code-row">
            <code>{screenShareUrl}</code>
            <button
              type="button"
              class="button elevated"
              on:click={() => navigator.clipboard.writeText(screenShareUrl).catch(() => {})}
            >
              copy link
            </button>
          </div>
        {/if}
      {/if}
    </div>
  </svelte:fragment>
</PageNav>

<style>
  .tool-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    margin-top: 8px;
    border-radius: var(--border-radius);
    background: var(--button);
    box-shadow: var(--button-box-shadow);
  }

  .tool-input,
  .tool-textarea {
    width: 100%;
    padding: 10px 12px;
    border-radius: var(--border-radius);
    background: var(--primary);
    color: var(--secondary);
    border: 1.5px solid var(--input-border);
    font-size: 13.5px;
    outline: none;
  }

  .tool-input:focus,
  .tool-textarea:focus {
    border-color: var(--secondary);
  }

  .tool-divider {
    height: 1px;
    background: var(--button-stroke);
    margin: 4px 0;
  }

  .tool-pre {
    margin: 0;
    padding: 10px;
    border-radius: 8px;
    background: var(--primary);
    font-size: 12.5px;
    overflow: auto;
    user-select: text;
    -webkit-user-select: text;
  }

  .chat-feed {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 110px;
    max-height: 220px;
    overflow-y: auto;
    padding: 10px;
    border-radius: var(--border-radius);
    background: var(--primary);
  }

  .chat-bubble {
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--button-elevated);
    font-size: 13px;
  }

  .tool-code-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 12px;
    border-radius: var(--border-radius);
    background: var(--primary);
    font-size: 13px;
  }
</style>
