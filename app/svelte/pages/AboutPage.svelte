<script lang="ts">
  import PageNav from '../components/PageNav.svelte';
  import PageNavSection from '../components/PageNavSection.svelte';
  import PageNavTab from '../components/PageNavTab.svelte';
  import { currentPath, navigate } from '../state';

  import IconInfoCircle from '@tabler/icons-svelte/icons/info-circle';
  import IconShieldCheck from '@tabler/icons-svelte/icons/shield-check';
  import IconFileText from '@tabler/icons-svelte/icons/file-text';
  import IconLock from '@tabler/icons-svelte/icons/lock';
  import IconClock from '@tabler/icons-svelte/icons/clock';
  import IconAlertTriangle from '@tabler/icons-svelte/icons/alert-triangle';
  import IconCookie from '@tabler/icons-svelte/icons/cookie';
  import IconServer from '@tabler/icons-svelte/icons/server';
  import IconMail from '@tabler/icons-svelte/icons/mail';

  $: activeDoc =
    $currentPath === '/privacy'
      ? 'privacy'
      : $currentPath === '/terms'
        ? 'terms'
        : $currentPath === '/security'
          ? 'security'
          : $currentPath === '/retention'
            ? 'retention'
            : $currentPath === '/acceptable-use'
              ? 'acceptable-use'
              : $currentPath === '/cookies'
                ? 'cookies'
                : $currentPath === '/subprocessors'
                  ? 'subprocessors'
                  : $currentPath === '/contact'
                    ? 'contact'
                    : 'general';
</script>

<PageNav pageName="about">
  <svelte:fragment slot="navigation">
    <PageNavSection title="w8n & phireox">
      <PageNavTab
        path="/about"
        title="general"
        icon={IconInfoCircle}
        iconColor="blue"
        activeOverride={activeDoc === 'general'}
        onSelect={() => navigate('/about')}
      />
      <PageNavTab
        path="/security"
        title="security architecture"
        icon={IconLock}
        iconColor="green"
        activeOverride={activeDoc === 'security'}
        onSelect={() => navigate('/security')}
      />
      <PageNavTab
        path="/retention"
        title="retention & ttl"
        icon={IconClock}
        iconColor="orange"
        activeOverride={activeDoc === 'retention'}
        onSelect={() => navigate('/retention')}
      />
    </PageNavSection>

    <PageNavSection title="legal & compliance">
      <PageNavTab
        path="/terms"
        title="terms of service"
        icon={IconFileText}
        iconColor="gray"
        activeOverride={activeDoc === 'terms'}
        onSelect={() => navigate('/terms')}
      />
      <PageNavTab
        path="/privacy"
        title="privacy policy"
        icon={IconShieldCheck}
        iconColor="purple"
        activeOverride={activeDoc === 'privacy'}
        onSelect={() => navigate('/privacy')}
      />
      <PageNavTab
        path="/acceptable-use"
        title="acceptable use"
        icon={IconAlertTriangle}
        iconColor="red"
        activeOverride={activeDoc === 'acceptable-use'}
        onSelect={() => navigate('/acceptable-use')}
      />
      <PageNavTab
        path="/cookies"
        title="cookie policy"
        icon={IconCookie}
        iconColor="orange"
        activeOverride={activeDoc === 'cookies'}
        onSelect={() => navigate('/cookies')}
      />
      <PageNavTab
        path="/subprocessors"
        title="subprocessors"
        icon={IconServer}
        iconColor="blue"
        activeOverride={activeDoc === 'subprocessors'}
        onSelect={() => navigate('/subprocessors')}
      />
      <PageNavTab
        path="/contact"
        title="abuse & contact"
        icon={IconMail}
        iconColor="magenta"
        activeOverride={activeDoc === 'contact'}
        onSelect={() => navigate('/contact')}
      />
    </PageNavSection>
  </svelte:fragment>

  <svelte:fragment slot="content">
    <div class="about-card">
      {#if activeDoc === 'general'}
        <h2>w8n (watermelon)</h2>
        <div class="subtext" style="padding: 0;">
          operated by Phireox Technologies Pvt Ltd (https://w8n.pw)
        </div>
        <p class="about-p">
          w8n is a suite of ephemeral, privacy-first web utilities engineered around client-side WebCrypto encryption and local browser execution. no user accounts, no tracking pixels, and no persistent analytics.
        </p>
        <p class="about-p">
          ghost notes, code pastes, warp shares, dead drop chats, collab boards, and voice memos are compressed with W8NZ Gzip and encrypted with AES-256-GCM in your browser before transit. the decryption key remains in the URL #fragment and is never transmitted in HTTP requests.
        </p>
      {:else if activeDoc === 'security'}
        <h2>security architecture</h2>
        <p class="about-p">
          • client-side AES-256-GCM &amp; PBKDF2-SHA256 (100,000 iterations) via WebCrypto.<br />
          • strict per-request nonce Content-Security-Policy with frame-ancestors 'none'.<br />
          • zero-IP-persistence HMAC-SHA256 rate limiting with rotating in-memory salts.<br />
          • SSRF guard blocking RFC1918, loopback, link-local, and cloud metadata IPs.
        </p>
      {:else if activeDoc === 'retention'}
        <h2>data retention &amp; 96-hour hard ceiling</h2>
        <p class="about-p">
          all server-relayed ciphertext is ephemeral and subject to a strict 96-hour maximum TTL ceiling. an automated background daemon sweeps expired records every 60 seconds, and an 85% disk watermark governor evicts oldest blobs automatically.
        </p>
      {:else if activeDoc === 'terms'}
        <h2>terms of service</h2>
        <p class="about-p">
          w8n is provided by Phireox Technologies Pvt Ltd on an "as-is" basis for lawful privacy and productivity use. users may not use w8n to distribute malware, phishing payloads, or unlawful material.
        </p>
      {:else if activeDoc === 'privacy'}
        <h2>privacy policy</h2>
        <p class="about-p">
          Phireox Technologies Pvt Ltd does not collect raw IP addresses, browser fingerprints, or advertising identifiers. rate limiting uses irreversible HMAC-SHA256 buckets in volatile RAM that expire within minutes.
        </p>
      {:else if activeDoc === 'acceptable-use'}
        <h2>acceptable use policy</h2>
        <p class="about-p">
          prohibited uses include distributing malicious executables, credential harvesting, automated scraping, or abusing ephemeral relays. violations can be reported for immediate purge.
        </p>
      {:else if activeDoc === 'cookies'}
        <h2>cookie &amp; local storage policy</h2>
        <p class="about-p">
          w8n sets zero tracking or third-party cookies. theme and accessibility settings are stored strictly in your browser's localStorage under w8n_settings_v1.
        </p>
      {:else if activeDoc === 'subprocessors'}
        <h2>subprocessors &amp; infrastructure</h2>
        <p class="about-p">
          • Oracle Cloud Infrastructure (OCI): primary compute &amp; ephemeral block storage.<br />
          • Cloudflare: edge DNS, TLS termination, and optional Turnstile anti-bot verification.
        </p>
      {:else}
        <h2>abuse, security &amp; privacy contact</h2>
        <p class="about-p">
          operator: Phireox Technologies Pvt Ltd<br />
          domain: https://w8n.pw<br />
          security &amp; abuse reports: security@w8n.pw · abuse@w8n.pw · privacy@w8n.pw
        </p>
      {/if}
    </div>
  </svelte:fragment>
</PageNav>

<style>
  .about-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    margin-top: 8px;
    border-radius: var(--border-radius);
    background: var(--button);
    box-shadow: var(--button-box-shadow);
  }

  .about-p {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.55;
    color: var(--secondary);
    user-select: text;
    -webkit-user-select: text;
  }
</style>
