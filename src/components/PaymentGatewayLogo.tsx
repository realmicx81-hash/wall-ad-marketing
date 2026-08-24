import React from 'react';
import { PaymentMethod } from '../types';

interface PaymentGatewayLogoProps {
  method: PaymentMethod | 'bkash' | 'nagad' | 'rocket' | 'bank' | string;
  variant?: 'icon' | 'badge' | 'card' | 'pill';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export const PaymentGatewayLogo: React.FC<PaymentGatewayLogoProps> = ({
  method,
  variant = 'icon',
  size = 'md',
  className = '',
  showText = false,
}) => {
  const normMethod = method?.toLowerCase();

  // Size mappings
  const iconSizeMap = {
    xs: 'w-4 h-4',
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
    xl: 'w-12 h-12',
  };

  const badgeSizeMap = {
    xs: 'w-5 h-5 rounded-md text-[9px]',
    sm: 'w-7 h-7 rounded-lg text-[10px]',
    md: 'w-9 h-9 rounded-xl text-xs',
    lg: 'w-12 h-12 rounded-2xl text-sm',
    xl: 'w-16 h-16 rounded-3xl text-base',
  };

  // --- 1. BKASH LOGO ---
  if (normMethod === 'bkash') {
    const BkashBirdSvg = (
      <svg viewBox="0 0 100 100" className={iconSizeMap[size]} fill="none">
        {/* Origami Bird Wing 1 */}
        <polygon points="50,15 88,48 58,54" fill="#E2136E" />
        {/* Origami Bird Body Upper */}
        <polygon points="50,15 15,35 46,55" fill="#D10B60" />
        {/* Origami Bird Beak & Head */}
        <polygon points="15,35 6,28 32,22" fill="#E2136E" />
        {/* Origami Bird Tail */}
        <polygon points="46,55 22,85 58,54" fill="#A00B4C" />
        {/* Origami Bird Wing Fold Lower */}
        <polygon points="58,54 94,68 70,82" fill="#FF2E88" />
        {/* Center fold accent */}
        <polygon points="46,55 58,54 70,82 48,74" fill="#C10E5D" />
      </svg>
    );

    if (variant === 'badge' || variant === 'card') {
      return (
        <div
          className={`flex items-center justify-center shrink-0 bg-gradient-to-tr from-[#C10E5D] via-[#E2136E] to-[#FF2E88] text-white shadow-xs border border-pink-300/40 font-black ${badgeSizeMap[size]} ${className}`}
          title="bKash (বিকাশ)"
        >
          {BkashBirdSvg}
        </div>
      );
    }

    if (variant === 'pill') {
      return (
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pink-50 border border-pink-200 text-pink-900 font-extrabold text-xs shadow-2xs ${className}`}
        >
          <div className="w-5 h-5 rounded-md bg-[#E2136E] flex items-center justify-center text-white shrink-0 p-0.5">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
              <polygon points="50,15 88,48 58,54" fill="#FFFFFF" />
              <polygon points="50,15 15,35 46,55" fill="#FCE4EC" />
              <polygon points="46,55 22,85 58,54" fill="#F8BBD0" />
              <polygon points="58,54 94,68 70,82" fill="#FFFFFF" />
            </svg>
          </div>
          <span>bKash বিকাশ</span>
        </div>
      );
    }

    return (
      <div className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}>
        <div className="shrink-0 p-0.5 rounded-lg bg-pink-50/80 border border-pink-200/60 flex items-center justify-center">
          {BkashBirdSvg}
        </div>
        {showText && <span className="font-extrabold text-pink-700 text-xs">bKash</span>}
      </div>
    );
  }

  // --- 2. NAGAD LOGO ---
  if (normMethod === 'nagad') {
    const NagadSvg = (
      <svg viewBox="0 0 100 100" className={iconSizeMap[size]} fill="none">
        {/* Nagad Swirl/Flame Bird Symbol */}
        <path
          d="M20,68 C20,38 42,18 72,18 C78,18 82,22 80,27 C78,32 72,34 66,35 C48,38 35,50 35,68 C35,76 40,82 48,82 C58,82 68,74 72,64 C74,58 80,56 84,60 C88,64 86,72 78,82 C68,92 52,95 38,90 C26,85 20,77 20,68 Z"
          fill="url(#nagadGrad)"
        />
        <circle cx="68" cy="46" r="10" fill="#ED1C24" />
        <defs>
          <linearGradient id="nagadGrad" x1="20" y1="90" x2="85" y2="18" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ED1C24" />
            <stop offset="0.5" stopColor="#F7941D" />
            <stop offset="1" stopColor="#FDB913" />
          </linearGradient>
        </defs>
      </svg>
    );

    if (variant === 'badge' || variant === 'card') {
      return (
        <div
          className={`flex items-center justify-center shrink-0 bg-gradient-to-tr from-[#D1181F] via-[#F7941D] to-[#FDB913] text-white shadow-xs border border-orange-300/40 font-black ${badgeSizeMap[size]} ${className}`}
          title="Nagad (নগদ)"
        >
          {NagadSvg}
        </div>
      );
    }

    if (variant === 'pill') {
      return (
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-orange-50 border border-orange-200 text-orange-950 font-extrabold text-xs shadow-2xs ${className}`}
        >
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-[#F7941D] to-[#ED1C24] flex items-center justify-center text-white shrink-0 p-0.5">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
              <path
                d="M20,68 C20,38 42,18 72,18 C78,18 82,22 80,27 C78,32 72,34 66,35 C48,38 35,50 35,68 C35,76 40,82 48,82 C58,82 68,74 72,64 C74,58 80,56 84,60 C88,64 86,72 78,82 C68,92 52,95 38,90 C26,85 20,77 20,68 Z"
                fill="#FFFFFF"
              />
              <circle cx="68" cy="46" r="10" fill="#FFF3E0" />
            </svg>
          </div>
          <span>Nagad নগদ</span>
        </div>
      );
    }

    return (
      <div className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}>
        <div className="shrink-0 p-0.5 rounded-lg bg-orange-50/80 border border-orange-200/60 flex items-center justify-center">
          {NagadSvg}
        </div>
        {showText && <span className="font-extrabold text-orange-700 text-xs">Nagad</span>}
      </div>
    );
  }

  // --- 3. ROCKET LOGO (DBBL) ---
  if (normMethod === 'rocket') {
    const RocketSvg = (
      <svg viewBox="0 0 100 100" className={iconSizeMap[size]} fill="none">
        {/* DBBL Rocket Stylized Icon */}
        <polygon points="50,10 78,45 62,45 68,85 50,68 32,85 38,45 22,45" fill="url(#rocketGrad)" />
        <polygon points="50,22 65,45 50,45" fill="#E1BEE7" opacity="0.9" />
        <circle cx="50" cy="52" r="6" fill="#FFFFFF" />
        <defs>
          <linearGradient id="rocketGrad" x1="50" y1="10" x2="50" y2="85" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9C27B0" />
            <stop offset="0.6" stopColor="#7B1FA2" />
            <stop offset="1" stopColor="#4A148C" />
          </linearGradient>
        </defs>
      </svg>
    );

    if (variant === 'badge' || variant === 'card') {
      return (
        <div
          className={`flex items-center justify-center shrink-0 bg-gradient-to-tr from-[#4A148C] via-[#7B1FA2] to-[#AB47BC] text-white shadow-xs border border-purple-300/40 font-black ${badgeSizeMap[size]} ${className}`}
          title="Rocket DBBL (রকেট)"
        >
          {RocketSvg}
        </div>
      );
    }

    if (variant === 'pill') {
      return (
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-950 font-extrabold text-xs shadow-2xs ${className}`}
        >
          <div className="w-5 h-5 rounded-md bg-[#7B1FA2] flex items-center justify-center text-white shrink-0 p-0.5">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
              <polygon points="50,10 78,45 62,45 68,85 50,68 32,85 38,45 22,45" fill="#FFFFFF" />
              <polygon points="50,22 65,45 50,45" fill="#E1BEE7" />
              <circle cx="50" cy="52" r="6" fill="#8E24AA" />
            </svg>
          </div>
          <span>Rocket রকেট</span>
        </div>
      );
    }

    return (
      <div className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}>
        <div className="shrink-0 p-0.5 rounded-lg bg-purple-50/80 border border-purple-200/60 flex items-center justify-center">
          {RocketSvg}
        </div>
        {showText && <span className="font-extrabold text-purple-700 text-xs">Rocket</span>}
      </div>
    );
  }

  // Fallback (e.g. Bank/Other)
  return (
    <div
      className={`flex items-center justify-center shrink-0 bg-slate-100 text-slate-700 rounded-lg font-bold text-xs ${className}`}
    >
      <span>🏦</span>
    </div>
  );
};
