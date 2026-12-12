import React, { useState, useEffect } from 'react';
import { Smartphone, Share2, Download, Check, Copy, X, Sparkles, ExternalLink, Globe, QrCode } from 'lucide-react';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [showQr, setShowQr] = useState<boolean>(false);

  // Derive public URL (convert dev container ais-dev- to public ais-pre- link so it opens on any phone/browser without auth)
  const getPublicShareUrl = () => {
    let url = window.location.href;
    if (url.includes('ais-dev-')) {
      url = url.replace('ais-dev-', 'ais-pre-');
    }
    return url;
  };

  const publicUrl = getPublicShareUrl();
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(publicUrl)}`;

  useEffect(() => {
    // Detect iOS device
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Check if already running as standalone PWA
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    // Capture beforeinstallprompt event for Android / Chrome / Edge
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const handleShareApp = async () => {
    const shareData = {
      title: 'WonderPads Carousel Studio',
      text: 'Write Wonder Pads posts, organize your content calendar, and export Canva-ready CSVs!',
      url: publicUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-sm w-full p-4 sm:p-5 shadow-2xl border border-slate-200 relative text-slate-900 space-y-4 max-h-[90vh] flex flex-col justify-between overflow-y-auto my-auto animate-in zoom-in-95 duration-200">
        
        {/* Header & Close Button */}
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-rose-600 flex items-center justify-center text-white shadow-xs shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black tracking-tight text-slate-900 leading-tight">
                  Download App
                </h2>
                <p className="text-[11px] font-medium text-slate-500">
                  Add to your phone Home Screen
                </p>
              </div>
            </div>

            {/* Prominent Close Button */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Main Content */}
          <div className="space-y-3 pt-3">
            {/* Status / Direct Install */}
            {isInstalled ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>App is installed on your Home Screen!</span>
              </div>
            ) : deferredPrompt ? (
              <div className="space-y-2 bg-indigo-50/80 border border-indigo-200 p-3 rounded-xl">
                <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>One-Click Installation</span>
                </div>
                <button
                  onClick={handleInstallClick}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install WonderPads App</span>
                </button>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl space-y-1.5">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                  📱 {isIOS ? 'Safari iOS Instructions:' : 'Phone Browser Instructions:'}
                </span>
                <ol className="text-xs text-slate-600 font-medium list-decimal pl-4 space-y-1">
                  <li>Open public link on mobile browser</li>
                  <li>Tap browser <span className="font-bold text-slate-900">Share Icon</span></li>
                  <li>Tap <span className="font-extrabold text-indigo-600 font-bold">"Add to Home Screen"</span></li>
                </ol>
              </div>
            )}

            {/* Public Link Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-slate-700">Public App Link</label>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                  <Globe className="w-2.5 h-2.5 text-emerald-600" /> Public
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="flex-1 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-700 select-all focus:outline-none truncate"
                />
                <button
                  onClick={handleCopyLink}
                  className="py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-indigo-300 bg-slate-50 hover:bg-indigo-50/50 text-slate-800 hover:text-indigo-700 font-bold text-xs transition flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                <span>Open Link</span>
              </a>

              <button
                onClick={handleShareApp}
                className="py-2 px-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Share</span>
              </button>
            </div>

            {/* Collapsible QR Code Option */}
            <div className="pt-1">
              <button
                onClick={() => setShowQr(!showQr)}
                className="w-full py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                <span>{showQr ? 'Hide Phone QR Code' : 'Scan with Phone (Show QR)'}</span>
              </button>

              {showQr && (
                <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 animate-in fade-in duration-150">
                  <img
                    src={qrCodeUrl}
                    alt="Scan QR Code"
                    className="w-36 h-36 rounded-lg bg-white p-1 border border-slate-200"
                  />
                  <span className="text-[10px] text-slate-500 font-medium">
                    Point camera at code to open on mobile
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Close Bar */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-medium">
            Tap outside to close
          </span>
          <button
            onClick={onClose}
            className="py-1.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
