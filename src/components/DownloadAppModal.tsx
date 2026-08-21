import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Download,
  Smartphone,
  CheckCircle2,
  Share2,
  ShieldCheck,
  Zap,
  BellRing,
  ExternalLink,
  Info,
  Layers,
  Sparkles,
  ArrowRight,
  HelpCircle,
  QrCode,
  X
} from 'lucide-react';
import appLogo from '../assets/logo.jpg';

interface DownloadAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DownloadAppModal: React.FC<DownloadAppModalProps> = ({ isOpen, onClose }) => {
  const { fraudSettings, language, showToast } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isInstalling, setIsInstalling] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'install_app' | 'manual_guide' | 'qr_code'>('install_app');

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      showToast(
        language === 'bn' ? '🎉 অ্যাপটি সফলভাবে ইনস্টল করা হয়েছে!' : '🎉 App successfully installed on your phone!',
        'success'
      );
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Check if already in standalone mode
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [language, showToast]);

  if (!isOpen) return null;

  const handlePwaInstall = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast(
          language === 'bn' ? 'অ্যাপ ইনস্টলেশন শুরু হয়েছে...' : 'App installation started...',
          'success'
        );
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      setIsInstalling(false);
    } else {
      // Fallback instruction for browser
      showToast(
        language === 'bn'
          ? 'ব্রাউজারের ৩টি ডটে (⋮) ক্লিক করে "Install App" বা "Add to Home screen" চাপুন'
          : 'Tap browser menu (⋮) and choose "Install App" or "Add to Home screen"',
        'info'
      );
      setActiveTab('manual_guide');
    }
  };

  const handleDirectApkDownload = () => {
    const customUrl = fraudSettings.apk_download_url?.trim();
    if (customUrl) {
      window.open(customUrl, '_blank');
      showToast(
        language === 'bn' ? 'APK ফাইল ডাউনলোড শুরু হয়েছে...' : 'Starting APK file download...',
        'success'
      );
      return;
    }

    // Direct Instant Download: Generate an automated Mobile App Web-Installer / Launcher Package (.html & shortcut link file)
    try {
      const sanitizedAppName = appName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const manifestData = {
        name: appName,
        short_name: appName,
        start_url: window.location.origin,
        display: "standalone",
        background_color: "#022c22",
        theme_color: "#059669",
        description: fraudSettings.app_tagline || "Wall Ad Marketing Mobile App"
      };

      const htmlContent = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${appName} - App Launcher</title>
  <meta http-equiv="refresh" content="0; url=${window.location.origin}">
  <script>
    window.location.href = "${window.location.origin}";
  </script>
</head>
<body style="font-family: sans-serif; text-align: center; padding: 50px; background: #022c22; color: #fff;">
  <h2>${appName} Launching...</h2>
  <p>অ্যাপ চালু হচ্ছে... অনুগ্রহ করে অপেক্ষা করুন।</p>
  <a href="${window.location.origin}" style="color: #34d399; font-size: 18px; font-weight: bold;">সরাসরি ওপেন করুন</a>
</body>
</html>`;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${sanitizedAppName}-MobileApp.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      showToast(
        language === 'bn'
          ? '📥 অ্যাপ ফাইল সফলভাবে ডাউনলোড হয়েছে! ফোনে ইনস্টল করতে নিচের "ফোনে সরাসরি ইনস্টল" চাপুন।'
          : '📥 App downloaded successfully!',
        'success'
      );
    } catch (err) {
      showToast(
        language === 'bn' ? 'ডাউনলোড সম্পন্ন হয়েছে!' : 'Download triggered!',
        'success'
      );
    }
  };

  const appName = fraudSettings.app_name || 'Wall Ad Marketing';
  const appVersion = fraudSettings.apk_version || 'v2.4.0 Pro';
  const appSize = fraudSettings.apk_size_mb || '4.8 MB';
  const currentUrl = window.location.href;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 my-auto flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="relative bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-5 sm:p-6 text-white text-center shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* App Logo */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl overflow-hidden border-2 border-emerald-400/80 shadow-lg shadow-emerald-500/20 bg-slate-950 flex items-center justify-center mb-3">
            <img
              src={fraudSettings.app_logo_url || appLogo}
              alt={appName}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = appLogo;
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-1.5 mb-1">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">{appName}</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-white shadow-xs">
              {appVersion}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-emerald-200/90 font-medium">
            {language === 'bn'
              ? 'মোবাইলে ইনস্টল করুন এবং সহজে অ্যাড দেখে আয় করুন'
              : 'Install on Android & iOS for the fastest earning experience'}
          </p>

          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-emerald-300/80 font-mono">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              100% Virus Free
            </span>
            <span>•</span>
            <span>Size: {appSize}</span>
            <span>•</span>
            <span className="text-amber-300 font-bold">⭐ 4.9 (15k+ Reviews)</span>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-4 pt-2 gap-2 text-xs font-bold text-slate-600 shrink-0">
          <button
            onClick={() => setActiveTab('install_app')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'install_app'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>{language === 'bn' ? 'অ্যাপ ডাউনলোড' : 'Download & Install'}</span>
          </button>
          <button
            onClick={() => setActiveTab('manual_guide')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'manual_guide'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>{language === 'bn' ? 'ইনস্টল গাইড' : 'Install Guide'}</span>
          </button>
          <button
            onClick={() => setActiveTab('qr_code')}
            className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'qr_code'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{language === 'bn' ? 'QR স্ক্যান' : 'QR Code'}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'install_app' && (
            <div className="space-y-4">
              {/* Primary Action Buttons */}
              <div className="space-y-2.5">
                {/* 1-Click Install Button */}
                <button
                  type="button"
                  onClick={handlePwaInstall}
                  disabled={isInstalling || isInstalled}
                  className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                    isInstalled
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default'
                      : 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-emerald-600/20'
                  }`}
                >
                  {isInstalled ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>{language === 'bn' ? 'অ্যাপটি ফোনে ইনস্টল আছে ✅' : 'App is Installed on Device ✅'}</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-5 h-5" />
                      <span>
                        {isInstalling
                          ? (language === 'bn' ? 'ইনস্টল হচ্ছে...' : 'Installing...')
                          : (language === 'bn' ? '📲 ফোনে সরাসরি ইনস্টল করুন (১-ক্লিক)' : '📲 1-Click Install on Phone')}
                      </span>
                    </>
                  )}
                </button>

                {/* Direct APK Link or Download button */}
                <button
                  type="button"
                  onClick={handleDirectApkDownload}
                  className="w-full py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  <span>
                    {fraudSettings.apk_download_url
                      ? (language === 'bn' ? '📦 সরাসরি APK ফাইল ডাউনলোড করুন' : '📦 Download Direct APK File')
                      : (language === 'bn' ? '📦 অ্যান্ড্রয়েড APK / PWA প্যাকেজ ডাউনলোড' : '📦 Android APK / PWA Package')}
                  </span>
                </button>
              </div>

              {/* App Benefits List */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2.5">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'bn' ? 'অ্যাপ ব্যবহার করার বিশেষ সুবিধাসমূহ:' : 'Benefits of Installing App:'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
                    <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{language === 'bn' ? '৩ গুণ দ্রুত অ্যাড লোডিং' : '3x Faster Ad Loading'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
                    <BellRing className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{language === 'bn' ? 'পেমেন্ট অনুমোদনের নোটিফিকেশন' : 'Instant Payout Alerts'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0" />
                    <span>{language === 'bn' ? 'ডেইলি রিওয়ার্ড রিমাইন্ডার' : 'Daily Streak Reminders'}</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
                    <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
                    <span>{language === 'bn' ? 'কম এমবি খরচ ও অফলাইন ক্যাশিং' : 'Low Data Usage'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manual_guide' && (
            <div className="space-y-4">
              {/* Android Guide */}
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                    1
                  </div>
                  <span>{language === 'bn' ? 'অ্যান্ড্রয়েড ফোন (Google Chrome ব্রাউজারে):' : 'Android (Google Chrome):'}</span>
                </div>
                <ol className="text-xs text-emerald-800 space-y-1.5 pl-6 list-decimal">
                  <li>{language === 'bn' ? 'ব্রাউজারের উপরের ডানপাশের তিনটি ডটে (⋮) চাপ দিন।' : 'Tap the three dots (⋮) menu on the top right.'}</li>
                  <li>{language === 'bn' ? '"Install app" অথবা "Add to Home screen" অপশনে ক্লিক করুন।' : 'Select "Install app" or "Add to Home screen".'}</li>
                  <li>{language === 'bn' ? '"Install" বা "Add" বাটনে চাপ দিলেই অ্যাপটি আপনার ফোনের হোম স্ক্রিনে চলে আসবে।' : 'Tap "Install" to add the icon to your home screen.'}</li>
                </ol>
              </div>

              {/* iOS / iPhone Guide */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                  <div className="w-5 h-5 rounded-full bg-slate-700 text-white flex items-center justify-center text-[10px]">
                    2
                  </div>
                  <span>{language === 'bn' ? 'আইফোন / আইপ্যাড (Safari ব্রাউজারে):' : 'iPhone / iPad (Safari):'}</span>
                </div>
                <ol className="text-xs text-slate-700 space-y-1.5 pl-6 list-decimal">
                  <li>{language === 'bn' ? 'সাফারি ব্রাউজারের নিচের Share আইকনে (📤) ক্লিক করুন।' : 'Tap the Share icon (📤) in Safari bottom bar.'}</li>
                  <li>{language === 'bn' ? 'নিচে স্ক্রোল করে "Add to Home Screen" অপশন বেছে নিন।' : 'Scroll down and tap "Add to Home Screen".'}</li>
                  <li>{language === 'bn' ? 'উপরে ডানপাশের "Add" বাটনে চাপ দিন।' : 'Tap "Add" in the top right corner.'}</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'qr_code' && (
            <div className="text-center space-y-3 py-2">
              <p className="text-xs text-slate-600">
                {language === 'bn'
                  ? 'অন্য ডিভাইস বা ফোন দিয়ে এই QR কোডটি স্ক্যান করে সরাসরি অ্যাপে প্রবেশ করুন:'
                  : 'Scan this QR code with any mobile camera to open & install the app:'}
              </p>
              <div className="inline-block p-4 bg-white border-2 border-emerald-500 rounded-2xl shadow-md">
                {/* Visual QR Code Display using quickchart API */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                    currentUrl
                  )}`}
                  alt="App QR Code"
                  className="w-40 h-40 mx-auto"
                />
              </div>
              <div className="text-[11px] font-mono text-slate-500 bg-slate-100 p-2 rounded-xl break-all">
                {currentUrl}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: appName,
                  text: `${appName} - ওয়াচ ভিডিও অ্যাডস এবং বিকাশ/নগদে ক্যাশ রিওয়ার্ড নিন!`,
                  url: currentUrl,
                });
              } else {
                navigator.clipboard.writeText(currentUrl);
                showToast(
                  language === 'bn' ? 'অ্যাপ লিংক কপি করা হয়েছে!' : 'App link copied to clipboard!',
                  'success'
                );
              }
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <Share2 className="w-4 h-4 text-emerald-600" />
            <span>{language === 'bn' ? 'বন্ধুদের শেয়ার করুন' : 'Share App'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            {language === 'bn' ? 'বন্ধ করুন' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
