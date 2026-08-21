import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, PlaySquare, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import appLogo from '../assets/logo.jpg';

export const SplashScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const { language } = useApp();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onFinish, 400);
          return 100;
        }
        return prev + 25;
      });
    }, 250);

    return () => clearInterval(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 flex flex-col items-center justify-between p-8 text-white select-none">
      <div className="w-full flex justify-end">
        <button
          onClick={onFinish}
          className="text-xs font-semibold text-teal-200/70 hover:text-white flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur transition-colors"
        >
          <span>{language === 'bn' ? 'স্কিপ করুন' : 'Skip'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="text-center space-y-4 max-w-sm">
        <div className="relative mx-auto w-28 h-28 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-rose-500 to-amber-300 shadow-2xl shadow-amber-500/40 animate-pulse">
          <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 flex items-center justify-center border-2 border-slate-900">
            <img src={appLogo} alt="Wall Ad Marketing Logo" className="w-full h-full object-cover" />
          </div>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Wall Ad Marketing
          </h1>
          <p className="text-xs sm:text-sm text-teal-200/80 mt-1 font-medium">
            {language === 'bn'
              ? 'ভিডিও বিজ্ঞাপন দেখুন, রিয়েল টাকা আয় করুন'
              : 'Watch Video Ads, Earn Real Money'}
          </p>
        </div>

        <div className="pt-6 w-full max-w-xs mx-auto space-y-2">
          <div className="flex justify-between text-[11px] text-teal-200/60 font-mono">
            <span>{language === 'bn' ? 'লোড হচ্ছে...' : 'Loading system...'}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-white/15 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-teal-200/50">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>{language === 'bn' ? 'বিকাশ • নগদ • রকেট সাপোর্টেড' : 'bKash • Nagad • Rocket Ready'}</span>
      </div>
    </div>
  );
};
