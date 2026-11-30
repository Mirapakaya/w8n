import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { MobileNav } from './components/layout/MobileNav';
import { LayoutWrapper } from './components/layout/LayoutWrapper';
import { Logo } from './components/ui/Logo';
import { SplashScreen } from './components/ui/SplashScreen';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { SunMedium, MoonStar, Loader2 } from 'lucide-react';
import { SocialDownloader } from './components/tools/SocialDownloader';
import { FileConverter } from './components/tools/FileConverter';
import { ForensicTracker } from './components/ForensicTracker';
import { api } from './services/api';
import { getCanvasFingerprint } from './services/utils';

const Home          = lazy(() => import('./pages/Home'));
const Portfolio     = lazy(() => import('./pages/Portfolio').then(m => ({ default: m.Portfolio })));
const TempMail      = lazy(() => import('./pages/TempMail').then(m => ({ default: m.TempMail })));
const TempChat      = lazy(() => import('./pages/TempChat').then(m => ({ default: m.TempChat })));
const FileShare     = lazy(() => import('./pages/FileShare').then(m => ({ default: m.FileShare })));
const TempNotes     = lazy(() => import('./pages/TempNotes').then(m => ({ default: m.TempNotes })));
const QrCodes       = lazy(() => import('./pages/QrCodes').then(m => ({ default: m.QrCodes })));
const Meeting       = lazy(() => import('./pages/Meeting').then(m => ({ default: m.Meeting })));
const ShortLinks    = lazy(() => import('./pages/ShortLinks').then(m => ({ default: m.ShortLinks })));
const PasswordGen   = lazy(() => import('./pages/PasswordGen').then(m => ({ default: m.PasswordGen })));
const TempPaste     = lazy(() => import('./pages/TempPaste').then(m => ({ default: m.TempPaste })));
const TempWhiteboard= lazy(() => import('./pages/TempWhiteboard').then(m => ({ default: m.TempWhiteboard })));
const TempVoice     = lazy(() => import('./pages/TempVoice').then(m => ({ default: m.TempVoice })));
const ScreenRecord  = lazy(() => import('./pages/ScreenRecord').then(m => ({ default: m.ScreenRecord })));
const NotFound      = lazy(() => import('./pages/NotFound'));
const More          = lazy(() => import('./pages/More'));

const PAGE_TITLES: Record<string, string> = {
  '/':          'Home',
  '/mail':      'Burner Mail',
  '/chat':      'Secret Chat',
  '/files':     'Warp Share',
  '/notes':     'Ghost Note',
  '/passwords': 'Key Gen',
  '/links':     'Trim Link',
  '/qr':        'QR Maker',
  '/meet':      'Secure Meet',
  '/paste':     'Text Drop',
  '/board':     'Whiteboard',
  '/voice':     'Voice Memo',
  '/screen':    'Screen Rec',
  '/social':    'Downloader',
  '/convert':   'Converter',
  '/portfolio': 'Portfolio',
  '/more':      'More',
};

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const title = Object.entries(PAGE_TITLES).sort((a,b) => b[0].length - a[0].length)
    .find(([p]) => pathname === p || (p !== '/' && pathname.startsWith(p)))?.[1] ?? 'KAC';

  return (
    <header className="h-[56px] w-full shrink-0 flex items-center justify-between px-4 bg-white/90 dark:bg-[#131313]/90 backdrop-blur-xl border-b border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.06)] z-50">
      <div className="flex items-center gap-2">
        <Logo size={28} className="text-[#0f0f0f] dark:text-[#e1e1e1]" />
        
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none">
        <span className="text-[13px] font-[600] text-[#0f0f0f] dark:text-[#e1e1e1] tracking-tight">{title}</span>
      </div>
      <button onClick={toggleTheme}
        className="w-9 h-9 flex items-center justify-center rounded-[9px] text-[#75757e] dark:text-[#818181] hover:bg-[#f4f4f4] dark:hover:bg-[#191919] transition-colors">
        {theme === 'light' ? <MoonStar size={17} strokeWidth={2} /> : <SunMedium size={18} strokeWidth={2} />}
      </button>
    </header>
  );
};

const LoadingSpinner = () => (
  <div className="flex-1 flex items-center justify-center bg-white dark:bg-black">
    <Loader2 className="w-5 h-5 animate-spin text-[#adadb7] dark:text-[#383838]" />
  </div>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const isChatRoom = /^\/chat\/[^/]+$/.test(pathname);
  const isBoard    = pathname.startsWith('/board');
  const isMeeting  = pathname.startsWith('/meet');
  const isImmersive = isChatRoom || isMeeting || isBoard;

  return (
    <div className="flex h-[100dvh] w-full bg-white dark:bg-black text-[#0f0f0f] dark:text-[#e1e1e1] font-sans overflow-hidden">
      <div className="flex-1 flex flex-col h-full min-w-0">
        {!isImmersive && <Header />}
        <main className="flex-1 relative bg-[#f4f4f4] dark:bg-[#0a0a0a] flex flex-col min-h-0 overflow-y-auto scrollbar-hide">
          <div className="flex-1 w-full mx-auto flex flex-col min-h-full">
            <ErrorBoundary>
              <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
            </ErrorBoundary>
          </div>
        </main>
        {!isImmersive && <MobileNav />}
      </div>
    </div>
  );
};

const AppContent = () => {
  const [showSplash, setShowSplash] = useState(true);
  React.useEffect(() => {
    api.fetch('/api/log', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ action:'connect', fingerprint: getCanvasFingerprint() }) }).catch(()=>{});
  }, []);

  if (showSplash) return <SplashScreen onComplete={() => setShowSplash(false)} />;

  return (
    <BrowserRouter>
      <ForensicTracker />
      <LayoutWrapper>
        <Layout>
          <Routes>
            <Route path="/"              element={<Home />} />
            <Route path="/mail"          element={<TempMail />} />
            <Route path="/chat/:roomId"  element={<TempChat />} />
            <Route path="/chat"          element={<TempChat />} />
            <Route path="/files"         element={<FileShare />} />
            <Route path="/notes"         element={<TempNotes />} />
            <Route path="/g/:id"         element={<TempNotes />} />
            <Route path="/qr"            element={<QrCodes />} />
            <Route path="/meet"          element={<Meeting />} />
            <Route path="/meet/:roomId"  element={<Meeting />} />
            <Route path="/links"         element={<ShortLinks />} />
            <Route path="/passwords"     element={<PasswordGen />} />
            <Route path="/paste"         element={<TempPaste />} />
            <Route path="/paste/:id"     element={<TempPaste />} />
            <Route path="/n/:id"         element={<TempPaste />} />
            <Route path="/board"         element={<TempWhiteboard />} />
            <Route path="/voice"         element={<TempVoice />} />
            <Route path="/screen"        element={<ScreenRecord />} />
            <Route path="/social"        element={<SocialDownloader />} />
            <Route path="/convert"       element={<FileConverter />} />
            <Route path="/portfolio"     element={<Portfolio />} />
            <Route path="/more"          element={<More />} />
            <Route path="/settings"      element={<More />} />
            <Route path="*"              element={<NotFound />} />
          </Routes>
        </Layout>
      </LayoutWrapper>
    </BrowserRouter>
  );
};

const App = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <ToastProvider>
        <DialogProvider>
          <AppContent />
        </DialogProvider>
      </ToastProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
