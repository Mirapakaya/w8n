import React, { useState, useEffect, useCallback } from 'react';
import {
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

const WORDLIST = [
  'obsidian', 'watermelon', 'cipher', 'quantum', 'meridian', 'bastion',
  'protocol', 'verifiable', 'keystone', 'eclipse', 'tectonic', 'vanguard',
  'paradox', 'solstice', 'monolith', 'cobalt', 'spectrum', 'zephyr',
  'apex', 'horizon', 'catalyst', 'orbit', 'sentinel', 'fragment',
  'entropy', 'lattice', 'vector', 'prism', 'ember', 'cascadia',
  'zenith', 'harbor', 'alkali', 'krypton', 'nebula', 'quasar',
];

export const PasswordGen: React.FC = () => {
  const { showToast } = useToast();
  const [mode, setMode] = useState<'password' | 'passphrase'>('password');
  const [length, setLength] = useState<number>(24);
  const [wordCount, setWordCount] = useState<number>(5);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [generated, setGenerated] = useState('');
  const [entropyBits, setEntropyBits] = useState(0);
  const [copied, setCopied] = useState(false);

  const generateSecret = useCallback(() => {
    if (mode === 'passphrase') {
      const rand = new Uint32Array(wordCount + 1);
      window.crypto.getRandomValues(rand);
      const picked: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        picked.push(WORDLIST[rand[i] % WORDLIST.length]);
      }
      const numSuffix = (rand[wordCount] % 900) + 100;
      const result = `${picked.join('-')}-${numSuffix}`;
      setGenerated(result);
      setEntropyBits(Math.round(wordCount * Math.log2(WORDLIST.length) + 10));
      return;
    }

    let charset = '';
    if (useLower) charset += 'abcdefghijkmnopqrstuvwxyz';
    if (useUpper) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (useDigits) charset += '23456789';
    if (useSymbols) charset += '!@#$%^&*()-_=+[]{};:,.<>?';

    if (!charset) {
      charset = 'abcdefghijkmnopqrstuvwxyz23456789';
    }

    const randomValues = new Uint32Array(length);
    window.crypto.getRandomValues(randomValues);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += charset[randomValues[i] % charset.length];
    }
    setGenerated(out);
    setEntropyBits(Math.round(length * Math.log2(charset.length)));
  }, [mode, length, wordCount, useUpper, useLower, useDigits, useSymbols]);

  useEffect(() => {
    generateSecret();
  }, [generateSecret]);

  const getStrengthLabel = (bits: number) => {
    if (bits >= 120) return { label: 'Cryptographic Grade', color: 'text-[#10B981]' };
    if (bits >= 80) return { label: 'Strong', color: 'text-[#10B981]' };
    if (bits >= 60) return { label: 'Moderate', color: 'text-amber-400' };
    return { label: 'Weak', color: 'text-[#F43F5E]' };
  };

  const strength = getStrengthLabel(entropyBits);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-w8n-border pb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-w8n-secondary mb-1.5 flex items-center gap-2">
            <span className="text-[#10B981] font-semibold">100% Local CSPRNG</span>
            <span>·</span>
            <span>window.crypto.getRandomValues</span>
            <span>·</span>
            <span>Zero Network Calls</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-w8n-fg">
            Key Gen
          </h1>
          <p className="text-xs sm:text-sm text-w8n-secondary mt-1">
            Generate high-entropy cryptographic keys, passwords, or memorable passphrases entirely in browser memory.
          </p>
        </div>

        <div className="flex rounded-lg bg-w8n-surface border border-w8n-border p-1">
          <button
            type="button"
            onClick={() => setMode('password')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'password'
                ? 'bg-[#F43F5E] text-white'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Random Key
          </button>
          <button
            type="button"
            onClick={() => setMode('passphrase')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              mode === 'passphrase'
                ? 'bg-[#F43F5E] text-white'
                : 'text-w8n-secondary hover:text-w8n-fg'
            }`}
          >
            Passphrase
          </button>
        </div>
      </div>

      <div className="bg-w8n-surface border border-w8n-borderStrong rounded-xl p-6 space-y-6">
        {/* Output Display */}
        <div className="p-4 rounded-xl bg-w8n-canvas border border-w8n-borderStrong space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className={strength.color}>{strength.label}</span>
            <span className="text-w8n-muted tabular-nums">
              {entropyBits} bits of entropy
            </span>
          </div>

          <div
            data-testid="generated-password"
            className="font-mono text-base sm:text-xl font-semibold text-w8n-fg break-all select-all py-2"
          >
            {generated}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-w8n-border">
            <Button variant="secondary" size="sm" onClick={generateSecret}>
              <RefreshCw size={14} /> Regenerate
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(generated);
                setCopied(true);
                showToast('Copied secret to clipboard', 'success');
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy Key'}</span>
            </Button>
          </div>
        </div>

        {/* Controls */}
        {mode === 'password' ? (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-mono mb-2">
                <span className="text-w8n-secondary">Key Length</span>
                <span className="text-w8n-fg font-semibold tabular-nums">
                  {length} characters
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={64}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full accent-[#F43F5E] cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Uppercase (A-Z)', state: useUpper, set: setUseUpper },
                { label: 'Lowercase (a-z)', state: useLower, set: setUseLower },
                { label: 'Numbers (2-9)', state: useDigits, set: setUseDigits },
                { label: 'Symbols (!@#$)', state: useSymbols, set: setUseSymbols },
              ].map((item) => (
                <label
                  key={item.label}
                  className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                    item.state
                      ? 'bg-[#F43F5E]/15 border-[#F43F5E]/50 text-w8n-fg'
                      : 'bg-w8n-canvas border-w8n-border text-w8n-secondary'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.state}
                    onChange={(e) => item.set(e.target.checked)}
                    className="accent-[#F43F5E]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between text-xs font-mono mb-2">
              <span className="text-w8n-secondary">Word Count</span>
              <span className="text-w8n-fg font-semibold tabular-nums">
                {wordCount} words
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              value={wordCount}
              onChange={(e) => setWordCount(Number(e.target.value))}
              className="w-full accent-[#F43F5E] cursor-pointer"
            />
          </div>
        )}

        <div className="pt-2 border-t border-w8n-border flex items-center gap-2 text-[11px] font-mono text-w8n-muted">
          <ShieldCheck size={14} className="text-[#10B981] shrink-0" />
          <span>
            Keys are computed strictly via OS-seeded WebCrypto CSPRNG and never stored or transmitted.
          </span>
        </div>
      </div>
    </div>
  );
};

export default PasswordGen;
