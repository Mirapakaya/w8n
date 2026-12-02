import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Link2, X } from 'lucide-react';
import { MelonMascot, type MascotEmotion } from '../components/ui/MelonMascot';
import { W8N_TOOLS } from '../App';

type OmniboxMode = 'auto' | 'note' | 'warp';

/**
 * Exact Cobalt +page.svelte + SupportedServices.svelte + Omnibox.svelte
 */
export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const [mode, setMode] = useState<OmniboxMode>('auto');
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [buttonState, setButtonState] = useState<'idle' | 'think' | 'done'>('idle');

  const trimmed = inputValue.trim();
  const clearVisible = inputValue.length > 0;
  const downloadable = trimmed.length > 0;

  const emotion: MascotEmotion =
    buttonState === 'think'
      ? 'fast'
      : downloadable
        ? 'think'
        : isFocused
          ? 'question'
          : 'smile';

  const handleOmniboxSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!downloadable) return;

    setButtonState('think');

    // Auto-detect 6-digit Warp Share code, URL to shorten, or Ghost Note draft
    if (mode === 'warp' || /^[A-Za-z0-9]{6}$/.test(trimmed)) {
      navigate(`/files?code=${encodeURIComponent(trimmed)}`);
      return;
    }

    if (mode === 'auto' && /^https?:\/\//i.test(trimmed)) {
      try {
        sessionStorage.setItem('w8n_link_draft', trimmed);
      } catch {
        // ignore storage quota errors
      }
      navigate('/links');
      return;
    }

    try {
      sessionStorage.setItem('w8n_ghost_draft', inputValue);
    } catch {
      // ignore storage quota errors
    }
    navigate('/notes');
  };

  const pasteClipboard = async () => {
    try {
      if (navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setInputValue(text);
          return;
        }
      }
    } catch {
      // Fallback sample when clipboard permission is blocked in headless browser
    }
    if (!inputValue) {
      setInputValue('confidential note payload ~ w8n client-side aes-256-gcm');
    }
  };

  const placeholderText =
    mode === 'auto'
      ? 'paste the link, note, or 6-digit warp code here'
      : mode === 'note'
        ? 'type or paste secret note to encrypt with aes-256-gcm'
        : 'enter 6-digit warp pickup code (e.g. 482910)';

  return (
    <div id="cobalt-save-container" className="center-column-container">
      {/* Cobalt SupportedServices.svelte */}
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
          <span className="title">supported services</span>
        </button>

        <div
          id="services-popover"
          className={`popover center ${servicesExpanded ? 'expanded' : ''}`}
          aria-hidden={!servicesExpanded}
        >
          <div id="services-container" tabIndex={-1}>
            {W8N_TOOLS.map((tool) => (
              <Link
                key={tool.path}
                to={tool.path}
                onClick={() => setServicesExpanded(false)}
                className="service-item"
              >
                {tool.name.toLowerCase()}
              </Link>
            ))}
          </div>
          <div id="services-disclaimer" className="subtext">
            client-side aes-256-gcm encryption &amp; local browser tools by Phireox Technologies Pvt Ltd.
          </div>
        </div>
      </div>

      {/* Cobalt #cobalt-save Center Stage */}
      <main id="cobalt-save" tabIndex={-1} data-first-focus>
        <MelonMascot emotion={emotion} />

        {/* Cobalt Omnibox.svelte */}
        <div id="omnibox">
          <div
            id="input-container"
            className={`${isFocused ? 'focused' : ''} ${
              clearVisible ? 'clear-visible' : ''
            } ${downloadable ? 'downloadable' : ''}`}
          >
            <div id="input-icons">
              <Link2 size={18} />
            </div>

            <input
              id="link-area"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleOmniboxSubmit();
              }}
              placeholder={placeholderText}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              maxLength={512}
              aria-label={placeholderText}
              data-testid="home-omnibox-input"
            />

            <button
              id="clear-button"
              type="button"
              className="button"
              onClick={() => setInputValue('')}
              aria-label="clear input"
            >
              <X size={15} />
            </button>

            <button
              id="download-button"
              type="button"
              onClick={() => handleOmniboxSubmit()}
              aria-label="execute action"
              data-testid="home-omnibox-submit"
            >
              <span id="download-state">
                {buttonState === 'think' ? '...' : '>>'}
              </span>
            </button>
          </div>

          <div id="action-container">
            <div className="switcher-parent">
              <div className="switcher" role="listbox">
                <button
                  type="button"
                  className={`button ${mode === 'auto' ? 'active' : ''}`}
                  aria-pressed={mode === 'auto'}
                  onClick={() => setMode('auto')}
                >
                  {/* Cobalt multi-star auto icon */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M19 2C18.3081 2 17.7113 2.48731 17.5712 3.1651L16.4326 8.67258C16.2903 9.36058 15.7529 9.89801 15.0649 10.0402L9.55742 11.1788C8.87963 11.319 8.39232 11.9158 8.39232 12.6077C8.39232 13.2996 8.87963 13.8964 9.55742 14.0365L15.0649 15.1751C15.7529 15.3174 16.2903 15.8548 16.4326 16.5428L17.5712 22.0503C17.7113 22.7281 18.3081 23.2154 19 23.2154C19.6919 23.2154 20.2887 22.7281 20.4288 22.0503L21.5674 16.5428C21.7097 15.8548 22.2471 15.3174 22.9351 15.1751L28.4426 14.0365C29.1204 13.8964 29.6077 13.2996 29.6077 12.6077C29.6077 11.9158 29.1204 11.319 28.4426 11.1788L22.9351 10.0402C22.2471 9.89801 21.7097 9.36058 21.5674 8.67258L20.4288 3.1651C20.2887 2.48731 19.6919 2 19 2Z"
                      fill="#F19A38"
                    />
                    <path
                      d="M8.5 19C8.01568 19 7.59792 19.3411 7.49986 19.8156L6.89029 22.7642C6.79073 23.2458 6.41455 23.622 5.93294 23.7215L2.98437 24.3311C2.50992 24.4292 2.1688 24.847 2.1688 25.3313C2.1688 25.8156 2.50992 26.2334 2.98437 26.3314L5.93294 26.941C6.41455 27.0406 6.79073 27.4167 6.89029 27.8983L7.49986 30.8469C7.59792 31.3214 8.01568 31.6625 8.5 31.6625C8.98432 31.6625 9.40208 31.3214 9.50014 30.8469L10.1097 27.8983C10.2093 27.4167 10.5855 27.0406 11.0671 26.941L14.0156 26.3314C14.4901 26.2334 14.8312 25.8156 14.8312 25.3313C14.8312 24.847 14.4901 24.4292 14.0156 24.3311L11.0671 23.7215C10.5855 23.622 10.2093 23.2458 10.1097 22.7642L9.50014 19.8156C9.40208 19.3411 8.98432 19 8.5 19Z"
                      fill="#F9C23C"
                    />
                  </svg>
                  auto
                </button>

                <button
                  type="button"
                  className={`button ${mode === 'note' ? 'active' : ''}`}
                  aria-pressed={mode === 'note'}
                  onClick={() => setMode('note')}
                >
                  {/* Cobalt purple Music.svelte icon style */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.3599 3.00421L8.21995 3.80421C7.89995 3.84421 7.65995 4.12421 7.65995 4.44421V12.0642C7.08995 11.8642 6.45995 11.7842 5.79995 11.8542C3.74995 12.0742 2.12995 13.7742 1.99995 15.8342C1.83995 18.3242 3.80995 20.3842 6.26995 20.3842C8.62995 20.3842 10.5499 18.4742 10.5499 16.1042V8.00421C10.5399 7.72421 10.7499 7.48421 11.0299 7.44421L14.4899 6.99421C14.7499 6.96421 14.9499 6.73421 14.9499 6.46421V3.53421C14.9599 3.21421 14.6799 2.96421 14.3599 3.00421Z"
                      fill="#7941A5"
                    />
                    <path
                      d="M29.4 5.37423L23.26 6.17423C22.94 6.21423 22.7 6.48423 22.7 6.80423V16.8142C22.13 16.6142 21.5 16.5342 20.84 16.6042C18.79 16.8242 17.17 18.5242 17.04 20.5842C16.88 23.0742 18.85 25.1342 21.31 25.1342C23.67 25.1342 25.59 23.2242 25.59 20.8542V10.3742C25.58 10.0942 25.79 9.85423 26.07 9.81423L29.53 9.36423C29.8 9.32423 30 9.10424 30 8.83424V5.89423C30 5.57423 29.72 5.33423 29.4 5.37423Z"
                      fill="#7941A5"
                    />
                  </svg>
                  ghost note
                </button>

                <button
                  type="button"
                  className={`button ${mode === 'warp' ? 'active' : ''}`}
                  aria-pressed={mode === 'warp'}
                  onClick={() => setMode('warp')}
                >
                  {/* Cobalt Mute.svelte icon style */}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M7.80282 23H12.0122L13.0122 16L12.0122 9H7.80282C6.80707 9 6 9.84705 6 10.8921V21.1079C6 22.153 6.80707 23 7.80282 23Z"
                      fill="#8C8C8C"
                    />
                    <path
                      d="M20.6106 26.8309L11.9976 23.0011L11.9976 9.01942L20.0474 5.23153C21.1704 4.70349 23.0356 5.2552 23.0356 6.49651V25.3045C23.0356 26.5512 21.7343 27.3705 20.6106 26.8309Z"
                      fill="#C8C8C8"
                    />
                  </svg>
                  warp code
                </button>
              </div>
            </div>

            <button
              id="button-paste"
              type="button"
              className="button"
              onClick={pasteClipboard}
            >
              {/* Cobalt Clipboard.svelte SVG */}
              <svg
                width="20"
                height="20"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M25.5 2H6.5C5.67157 2 5 2.67157 5 3.5V27.5C5 28.3284 5.67157 29 6.5 29H16.4244C16.795 29 17.1524 28.8628 17.4278 28.6149L26.5034 20.4469C26.8195 20.1624 27 19.7572 27 19.332V3.5C27 2.67157 26.3284 2 25.5 2Z"
                  fill="#DA882F"
                />
                <rect x="7" y="4" width="18" height="23" rx="1" fill="#F5F5F5" />
                <path
                  d="M18 3C18 1.89543 17.1046 1 16 1C14.8954 1 14 1.89543 14 3H13C11.8954 3 11 3.89543 11 5V6.5C11 6.77614 11.2239 7 11.5 7H20.5C20.7761 7 21 6.77614 21 6.5V5C21 3.89543 20.1046 3 19 3H18Z"
                  fill="#8F8F8F"
                />
                <path
                  d="M28 11C28.5523 11 29 11.4477 29 12V26L28.5 26.5L24 31H14C13.4477 31 13 30.5523 13 30V12C13 11.4477 13.4477 11 14 11H28Z"
                  fill="#D9D9D9"
                />
              </svg>
              <span id="paste-desktop-text">paste</span>
              <span id="paste-mobile-text">paste from clipboard</span>
            </button>
          </div>
        </div>
      </main>

      {/* Cobalt #terms-note */}
      <div id="terms-note">
        by continuing, you agree to <Link to="/terms">terms</Link> and{' '}
        <Link to="/privacy">privacy</Link> · Phireox Technologies Pvt Ltd
      </div>
    </div>
  );
};

export default Home;
