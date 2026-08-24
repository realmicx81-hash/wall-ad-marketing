import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Advertisement } from '../types';
import { parseVideoUrl } from '../utils/videoUtils';
import {
  X,
  Play,
  Pause,
  Clock,
  Coins,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Volume2,
  VolumeX,
  Maximize2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CategoryLogo } from './CategoryBrand';

interface WatchAdPlayerProps {
  ad: Advertisement;
  onClose: () => void;
}

export const WatchAdPlayer: React.FC<WatchAdPlayerProps> = ({ ad, onClose }) => {
  const { completeAdWatch, language, fraudSettings, showToast } = useApp();

  const parsedVideo = parseVideoUrl(ad.video_url);
  const totalDuration = ad.duration_seconds || 15;
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isTabActive, setIsTabActive] = useState(true);
  const [verificationPassed, setVerificationPassed] = useState(false);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  // Simple Human Verification Math
  const [mathQuestion, setMathQuestion] = useState<{ q: string; answer: number }>({ q: '3 + 4', answer: 7 });
  const [userMathInput, setUserMathInput] = useState('');
  const [mathError, setMathError] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Initialize random simple math captcha
  useEffect(() => {
    const num1 = Math.floor(Math.random() * 8) + 2;
    const num2 = Math.floor(Math.random() * 8) + 1;
    setMathQuestion({
      q: `${num1} + ${num2}`,
      answer: num1 + num2,
    });
  }, []);

  // Anti-fraud: Detect tab blur / visibility switch
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setIsTabActive(false);
        if (videoRef.current) videoRef.current.pause();
      } else {
        setIsTabActive(true);
        if (isPlaying && videoRef.current && !isCompleted) {
          videoRef.current.play().catch(() => {});
        }
      }
    };

    window.addEventListener('visibilitychange', handleVisibility);
    return () => window.removeEventListener('visibilitychange', handleVisibility);
  }, [isPlaying, isCompleted]);

  // Real-time Countdown & Progress Timer
  useEffect(() => {
    if (!isPlaying || isCompleted || !isTabActive) return;

    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= totalDuration) {
          clearInterval(interval);
          setIsCompleted(true);
          // If captcha not required by settings, auto-verify
          if (!fraudSettings.enable_captcha_verification) {
            setVerificationPassed(true);
            handleClaimReward();
          }
          return totalDuration;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, isCompleted, isTabActive, totalDuration, fraudSettings.enable_captcha_verification]);

  const handleVerifyMath = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userMathInput, 10) === mathQuestion.answer) {
      setMathError(false);
      setVerificationPassed(true);
      handleClaimReward();
    } else {
      setMathError(true);
      showToast(language === 'bn' ? 'ভুল উত্তর! আবার চেষ্টা করুন।' : 'Wrong answer! Try again.', 'error');
    }
  };

  const handleClaimReward = () => {
    if (rewardClaimed) return;
    const result = completeAdWatch(ad.id, elapsed);
    if (result.success) {
      setRewardClaimed(true);
      // Trigger festive confetti explosion!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#F59E0B', '#3B82F6', '#EC4899'],
        });
      } catch {}
    } else {
      showToast(result.message, 'error');
    }
  };

  const remainingSeconds = Math.max(0, totalDuration - elapsed);
  const progressPercent = Math.min(100, Math.round((elapsed / totalDuration) * 100));

  return (
    <div
      id="watch-ad-modal"
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl text-white my-auto">
        {/* Top Header Bar */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 truncate">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider border flex items-center gap-1.5 ${
                ad.category === 'YouTube'
                  ? 'bg-red-500/20 text-red-400 border-red-500/30'
                  : ad.category === 'Facebook'
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                  : ad.category === 'TikTok'
                  ? 'bg-slate-800 text-white border-slate-700'
                  : ad.category === 'Instagram'
                  ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
              }`}
            >
              <CategoryLogo category={ad.category} className="w-3.5 h-3.5" />
              <span>{ad.category}</span>
            </span>
            <h3 className="font-bold text-sm sm:text-base text-slate-100 truncate">
              {ad.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Reward Pill */}
            <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold whitespace-nowrap">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>+{ad.reward.toFixed(2)} ৳</span>
            </div>

            {/* Close Button */}
            <button
              id="close-ad-modal-btn"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Player Display */}
        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          {/* YouTube Embed Player */}
          {parsedVideo.type === 'youtube' ? (
            <iframe
              src={parsedVideo.embedUrl}
              title={ad.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : parsedVideo.type === 'facebook' ? (
            <iframe
              src={parsedVideo.embedUrl}
              title={ad.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : parsedVideo.type === 'vimeo' ? (
            <iframe
              src={parsedVideo.embedUrl}
              title={ad.title}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          ) : (
            /* Direct MP4 / Video Tag */
            <video
              ref={videoRef}
              src={ad.video_url}
              poster={ad.thumbnail}
              autoPlay
              playsInline
              muted={isMuted}
              onEnded={() => {
                setIsCompleted(true);
                setElapsed(totalDuration);
              }}
              className="w-full h-full object-contain"
            />
          )}

          {/* Tab focus warning overlay */}
          {!isTabActive && !isCompleted && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-20">
              <AlertTriangle className="w-12 h-12 text-amber-400 mb-2 animate-bounce" />
              <h4 className="text-base font-bold text-white mb-1">
                {language === 'bn' ? 'ভিডিও পজ করা হয়েছে!' : 'Video Paused!'}
              </h4>
              <p className="text-xs text-slate-300 max-w-xs">
                {language === 'bn'
                  ? 'রিওয়ার্ড পাওয়ার জন্য এই পেজে থাকুন। অন্য ট্যাবে গেলে কাউন্টডাউন থামবে।'
                  : 'Please stay on this tab to continue countdown and claim reward.'}
              </p>
            </div>
          )}

          {/* Floating Live Countdown Badge */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur border border-white/15 text-xs font-mono font-bold text-white shadow-lg">
            <Clock className="w-3.5 h-3.5 text-emerald-400 animate-spin" style={{ animationDuration: '3s' }} />
            <span>
              {isCompleted
                ? language === 'bn' ? 'সম্পূর্ণ!' : 'Done!'
                : `${remainingSeconds}s`}
            </span>
          </div>

          {/* Floating Advertiser watermark */}
          <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur text-[11px] font-medium text-slate-300">
            {ad.advertiser_name}
          </div>

          {/* Audio Controls for HTML5 video */}
          {parsedVideo.type === 'mp4' && (
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-xl bg-black/70 hover:bg-black/90 text-white backdrop-blur transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  if (videoRef.current) {
                    if (isPlaying) videoRef.current.pause();
                    else videoRef.current.play();
                  }
                  setIsPlaying(!isPlaying);
                }}
                className="p-2 rounded-xl bg-black/70 hover:bg-black/90 text-white backdrop-blur transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Watch Progress Bar */}
        <div className="w-full bg-slate-800 h-2">
          <div
            className="bg-gradient-to-r from-teal-500 via-emerald-500 to-green-400 h-full transition-all duration-300 ease-linear shadow-xs shadow-emerald-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Action / Reward Area */}
        <div className="p-4 sm:p-6 bg-slate-900">
          {!isCompleted ? (
            /* Watching in progress notice */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div>
                <p className="text-xs text-slate-400 font-medium">
                  {language === 'bn'
                    ? 'ভিডিওটি সম্পূর্ণ দেখুন। নির্দিষ্ট সময় পর রিওয়ার্ড ক্লেইম অপশন চালু হবে।'
                    : 'Watch until the timer hits 0 to unlock your earnings reward.'}
                </p>
                <div className="text-[11px] text-emerald-400 mt-1 flex items-center justify-center sm:justify-start gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'অ্যান্টি-চিট সিকিউর ভেরিফাইড ভিউ' : 'Anti-Cheat Verified Stream'}</span>
                </div>
              </div>

              <div className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-300">
                {progressPercent}% {language === 'bn' ? 'সম্পন্ন' : 'Watched'}
              </div>
            </div>
          ) : !rewardClaimed ? (
            /* Completion state: Verification Captcha */
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-4 sm:p-5 animate-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2 text-emerald-400 mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <h4 className="font-bold text-sm sm:text-base">
                  {language === 'bn' ? 'ভিডিও দেখা সম্পন্ন হয়েছে!' : 'Video Completed!'}
                </h4>
              </div>
              <p className="text-xs text-slate-300 mb-4">
                {language === 'bn'
                  ? 'রিওয়ার্ড ৳' + ad.reward.toFixed(2) + ' গ্রহণ করতে নিচের সহজ প্রশ্নের উত্তর দিন:'
                  : `Solve this simple math to claim ৳${ad.reward.toFixed(2)}:`}
              </p>

              <form onSubmit={handleVerifyMath} className="flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-xl px-4 py-2.5 text-base font-bold text-amber-300 font-mono">
                  <span>{mathQuestion.q} = ?</span>
                </div>

                <input
                  id="ad-captcha-input"
                  type="number"
                  placeholder={language === 'bn' ? 'উত্তর লিখুন' : 'Answer'}
                  value={userMathInput}
                  onChange={(e) => setUserMathInput(e.target.value)}
                  className={`w-full sm:w-36 bg-slate-800 border ${
                    mathError ? 'border-rose-500 ring-2 ring-rose-500/30' : 'border-slate-700'
                  } rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500`}
                  autoFocus
                />

                <button
                  id="claim-ad-reward-btn"
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/30 transition-all active:scale-95 whitespace-nowrap"
                >
                  {language === 'bn' ? 'রিওয়ার্ড গ্রহণ করুন' : 'Claim Reward'}
                </button>
              </form>
            </div>
          ) : (
            /* Reward Successfully Added Box */
            <div className="bg-gradient-to-r from-emerald-950/80 to-teal-950/80 border border-emerald-500/40 rounded-2xl p-5 text-center animate-in zoom-in-95 duration-200">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto mb-2.5">
                <Coins className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-lg font-bold text-white mb-1">
                {language === 'bn' ? `Reward ৳${ad.reward.toFixed(2)} Added!` : `Reward ৳${ad.reward.toFixed(2)} Added!`}
              </h4>
              <p className="text-xs text-emerald-300 font-medium mb-4">
                {language === 'bn'
                  ? 'আপনার ওয়ালেট ব্যালেন্সে টাকা সফলভাবে যোগ হয়েছে।'
                  : 'Successfully credited to your wallet balance.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {ad.cta_url && (
                  <a
                    href={ad.cta_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                  >
                    <span>{ad.cta_text || (language === 'bn' ? 'অফারটি দেখুন' : 'Visit Website')}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <button
                  id="close-ad-reward-done-btn"
                  onClick={onClose}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95"
                >
                  {language === 'bn' ? 'পরবর্তী বিজ্ঞাপন দেখুন' : 'Done & Next Ad'}
                </button>
              </div>
            </div>
          )}

          {/* Advertiser description footer */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-start justify-between gap-2 text-slate-400 text-xs">
            <p className="line-clamp-2">{ad.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
