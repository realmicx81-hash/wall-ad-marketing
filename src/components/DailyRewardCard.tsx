import React, { useState, useEffect } from 'react';
import { Gift, Sparkles, CheckCircle2, Clock, Flame, Trophy, Coins, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';

export const DailyRewardCard: React.FC = () => {
  const { currentUser, claimDailyBonus, language, fraudSettings } = useApp();
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number; totalMs: number }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    totalMs: 0,
  });
  const [isClaimable, setIsClaimable] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [lastClaimReward, setLastClaimReward] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const baseBonus = fraudSettings?.daily_bonus_amount || 5.0;

  // Streak day definitions
  const streakRewards = [
    { day: 1, amount: baseBonus, label: 'Day 1' },
    { day: 2, amount: Number((baseBonus + 1.0).toFixed(2)), label: 'Day 2' },
    { day: 3, amount: Number((baseBonus + 2.0).toFixed(2)), label: 'Day 3' },
    { day: 4, amount: Number((baseBonus + 3.5).toFixed(2)), label: 'Day 4' },
    { day: 5, amount: Number((baseBonus + 5.0).toFixed(2)), label: 'Day 5' },
    { day: 6, amount: Number((baseBonus + 7.5).toFixed(2)), label: 'Day 6' },
    { day: 7, amount: Number((baseBonus + 10.0).toFixed(2)), label: 'Day 7 (Mega)' },
  ];

  // Current streak (1-7 clamped for visual track)
  const currentStreak = currentUser?.daily_streak || 1;
  const currentStreakDayIndex = ((currentStreak - 1) % 7); // 0-based index

  // Calculate time remaining for next 24h bonus
  useEffect(() => {
    const updateCountdown = () => {
      if (!currentUser?.last_daily_bonus_claim) {
        setIsClaimable(true);
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, totalMs: 0 });
        return;
      }

      const now = Date.now();
      const lastClaim = new Date(currentUser.last_daily_bonus_claim).getTime();
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;
      const diff = now - lastClaim;

      if (diff >= ONE_DAY_MS) {
        setIsClaimable(true);
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, totalMs: 0 });
      } else {
        setIsClaimable(false);
        const remaining = ONE_DAY_MS - diff;
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds, totalMs: remaining });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [currentUser?.last_daily_bonus_claim]);

  const handleClaim = () => {
    if (!isClaimable || claiming) return;
    setClaiming(true);

    try {
      const res = claimDailyBonus();
      if (res.success) {
        setLastClaimReward(res.reward);
        setShowCelebration(true);

        // Confetti explosion!
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6'],
          });
        } catch {
          // ignore if canvas blocked
        }

        setTimeout(() => {
          setShowCelebration(false);
        }, 5000);
      }
    } finally {
      setClaiming(false);
    }
  };

  // Next claimable reward amount
  const nextRewardAmount = isClaimable
    ? streakRewards[currentStreakDayIndex]?.amount || baseBonus
    : streakRewards[(currentStreakDayIndex + 1) % 7]?.amount || baseBonus;

  // Percentage of 24h passed for visual progress bar
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const progressPercent = isClaimable
    ? 100
    : Math.max(0, Math.min(100, Math.round(((ONE_DAY_MS - timeLeft.totalMs) / ONE_DAY_MS) * 100)));

  return (
    <div
      id="daily-login-bonus-card"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 border-2 border-amber-500/30 p-5 sm:p-6 text-white shadow-xl"
    >
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
            <Gift className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base sm:text-lg text-white">
                {language === 'bn' ? 'দৈনিক লগইন বোনাস' : 'Daily Login Reward'}
              </h3>
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>
                  {language === 'bn' ? `দিন ${currentStreak} স্ট্রিক` : `Day ${currentStreak} Streak`}
                </span>
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {language === 'bn'
                ? 'প্রতি ২৪ ঘণ্টায় একবার ফ্রিতে বোনাস রিওয়ার্ড ক্লেইম করুন!'
                : 'Claim your free bonus cash every 24 hours to keep your streak!'}
            </p>
          </div>
        </div>

        {/* Claim Status Badge */}
        <div className="shrink-0 flex items-center">
          {isClaimable ? (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 animate-pulse">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{language === 'bn' ? 'এখনই ক্লেইম করার জন্য রেডি!' : 'Ready to Claim!'}</span>
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>
                {language === 'bn' ? 'নেক্সট বোনাস:' : 'Next in:'}{' '}
                <span className="font-mono text-amber-300 font-extrabold">
                  {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Streak Reward Track */}
      <div className="relative z-10 mb-5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
          <span className="flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            {language === 'bn' ? '৭ দিনের স্ট্রিক রিওয়ার্ড ট্র্যাক' : '7-Day Streak Rewards Track'}
          </span>
          <span className="text-[11px] text-amber-300 font-semibold">
            {language === 'bn' ? 'টানা ৭ দিন আসলে মেগা বোনাস!' : 'Claim daily for Mega Jackpot!'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {streakRewards.map((item, index) => {
            const isCompleted = isClaimable ? index < currentStreakDayIndex : index <= currentStreakDayIndex;
            const isCurrent = isClaimable && index === currentStreakDayIndex;
            const isNext = !isClaimable && index === (currentStreakDayIndex + 1) % 7;
            const isDay7 = item.day === 7;

            return (
              <div
                key={item.day}
                className={`relative rounded-2xl p-2 sm:p-2.5 text-center flex flex-col items-center justify-between transition-all ${
                  isCurrent
                    ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 font-extrabold shadow-lg shadow-amber-500/30 scale-105 border-2 border-white'
                    : isCompleted
                    ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-200'
                    : isDay7
                    ? 'bg-gradient-to-b from-purple-900/60 to-indigo-950/80 border border-purple-500/40 text-purple-200'
                    : isNext
                    ? 'bg-slate-800/90 border border-amber-400/40 text-slate-200'
                    : 'bg-slate-800/40 border border-slate-700/50 text-slate-400 opacity-75'
                }`}
              >
                {/* Day label */}
                <span className={`text-[10px] sm:text-[11px] font-bold ${isCurrent ? 'text-slate-900' : ''}`}>
                  {language === 'bn' ? `দিন ${item.day}` : `Day ${item.day}`}
                </span>

                {/* Icon / Status */}
                <div className="my-1">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 fill-emerald-500/20" />
                  ) : isDay7 ? (
                    <Zap className={`w-4 h-4 sm:w-5 sm:h-5 ${isCurrent ? 'text-slate-950' : 'text-amber-300'}`} />
                  ) : isCurrent ? (
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 animate-spin" />
                  ) : (
                    <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
                  )}
                </div>

                {/* Amount */}
                <span
                  className={`text-[11px] sm:text-xs font-black tracking-tight ${
                    isCurrent ? 'text-slate-950' : isCompleted ? 'text-emerald-300' : 'text-white'
                  }`}
                >
                  ৳{item.amount}
                </span>

                {/* Active pulse dot */}
                {isCurrent && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Claim Action Bar */}
      <div className="relative z-10 pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-slate-300 flex items-center gap-2">
          {isClaimable ? (
            <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              {language === 'bn'
                ? `আজকের বোনাস রিওয়ার্ড: ৳${streakRewards[currentStreakDayIndex]?.amount || baseBonus}`
                : `Today's Reward: ৳${streakRewards[currentStreakDayIndex]?.amount || baseBonus}`}
            </span>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">
                  {language === 'bn' ? 'পরবর্তী রিওয়ার্ড কাউন্টডাউন:' : 'Countdown to next bonus:'}
                </span>
                <span className="font-mono font-bold text-amber-300">
                  {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m {String(timeLeft.seconds).padStart(2, '0')}s
                </span>
              </div>
              {/* Progress bar towards next 24h reward */}
              <div className="w-48 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Claim Button */}
        <button
          id="claim-daily-reward-btn"
          onClick={handleClaim}
          disabled={!isClaimable || claiming}
          className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl transition-all duration-200 active:scale-95 ${
            isClaimable
              ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-amber-500/25 cursor-pointer animate-pulse'
              : 'bg-slate-800/90 text-slate-400 border border-slate-700 cursor-not-allowed opacity-80'
          }`}
        >
          {isClaimable ? (
            <>
              <Gift className="w-5 h-5 text-slate-950" />
              <span>
                {language === 'bn'
                  ? `Claim Daily Reward (৳${nextRewardAmount.toFixed(2)})`
                  : `Claim Daily Reward (৳${nextRewardAmount.toFixed(2)})`}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>
                {language === 'bn' ? 'আজকের রিওয়ার্ড ক্লেইম সম্পন্ন ✓' : 'Claimed Today ✓'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Celebration Banner Modal/Toast Alert */}
      {showCelebration && lastClaimReward && (
        <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-2xl border border-emerald-400 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-emerald-700 flex items-center justify-center font-bold text-lg shadow-md shrink-0">
              ৳
            </div>
            <div>
              <h4 className="font-extrabold text-sm sm:text-base">
                {language === 'bn' ? '🎉 দৈনিক বোনাস ক্লেইম সফল!' : '🎉 Daily Bonus Claimed!'}
              </h4>
              <p className="text-xs text-emerald-100">
                {language === 'bn'
                  ? `৳${lastClaimReward.toFixed(2)} আপনার ওয়ালেট ব্যালেন্সে যোগ হয়েছে। (দিন ${currentStreak} স্ট্রিক)`
                  : `৳${lastClaimReward.toFixed(2)} has been added to your wallet balance. (Day ${currentStreak} Streak)`}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCelebration(false)}
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold shrink-0"
          >
            {language === 'bn' ? 'ঠিক আছে' : 'Dismiss'}
          </button>
        </div>
      )}
    </div>
  );
};
