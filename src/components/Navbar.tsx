import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Wallet,
  ShieldCheck,
  Megaphone,
  UserCheck,
  Globe,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  ChevronDown,
  LogOut,
  Download,
  Smartphone,
  Settings,
} from 'lucide-react';
import { soundEffects } from '../services/soundEffects';
import { UserRole } from '../types';
import { DownloadAppModal } from './DownloadAppModal';
import { SettingsModal } from './SettingsModal';

import appLogo from '../assets/logo.jpg';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    users,
    fraudSettings,
    language,
    setLanguage,
    switchUser,
    switchRole,
    resetAllData,
    setShowAuthModal,
    logout,
    setActiveTab,
  } = useApp();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [soundOn, setSoundOn] = useState(soundEffects.isEnabled());

  const toggleSound = () => {
    const next = soundEffects.toggleSound();
    setSoundOn(next);
    if (next) soundEffects.playClick();
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-700 border border-rose-200">
            <ShieldCheck className="w-3 h-3 text-rose-600" />
            {language === 'bn' ? 'অ্যাডমিন' : 'Admin'}
          </span>
        );
      case 'advertiser':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-700 border border-purple-200">
            <Megaphone className="w-3 h-3 text-purple-600" />
            {language === 'bn' ? 'বিজ্ঞাপনদাতা' : 'Advertiser'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-200">
            <UserCheck className="w-3 h-3 text-emerald-600" />
            {language === 'bn' ? 'ইউজার' : 'User'}
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo & Title */}
        <div
          id="app-brand-header"
          onClick={() => {
            if (currentUser?.role === 'admin') setActiveTab('admin');
            else if (currentUser?.role === 'advertiser') setActiveTab('advertiser');
            else setActiveTab('home');
          }}
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-amber-400/80 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform shrink-0 bg-slate-950 flex items-center justify-center">
            <img
              src={fraudSettings.app_logo_url || appLogo}
              alt={fraudSettings.app_name || 'App Logo'}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = appLogo;
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-none tracking-tight">
                {fraudSettings.app_name || 'Wall Ad Marketing'}
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 hidden sm:inline-block">
                {fraudSettings.app_badge_text || 'PRO BD'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
              {fraudSettings.app_tagline || (language === 'bn' ? 'ওয়াচ অ্যাড & আর্ন প্ল্যাটফর্ম' : 'Rewarded Video Ads & Wallet')}
            </p>
          </div>
        </div>

        {/* Action Controls & User Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Download App Button */}
          <button
            id="header-download-app-btn"
            onClick={() => setShowDownloadModal(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all active:scale-95 animate-pulse hover:animate-none"
            title={language === 'bn' ? 'অ্যাপস ডাউনলোড / ইনস্টল করুন' : 'Download / Install App'}
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xs:inline">
              {language === 'bn' ? 'অ্যাপ ডাউনলোড' : 'Download App'}
            </span>
            <span className="xs:hidden">
              {language === 'bn' ? 'ডাউনলোড' : 'App'}
            </span>
          </button>

          {/* Quick Balance Display */}
          {currentUser && (
            <button
              id="header-balance-chip"
              onClick={() => setActiveTab('wallet')}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-emerald-800 transition-colors"
              title="Click to view wallet"
            >
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
              <span className="text-xs sm:text-sm font-bold tracking-tight">
                ৳{currentUser.balance.toFixed(2)}
              </span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            id="header-sound-btn"
            onClick={toggleSound}
            className="p-1.5 sm:p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            title={soundOn ? 'Sound On' : 'Sound Muted'}
          >
            {soundOn ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Settings Button */}
          <button
            id="header-settings-btn"
            onClick={() => setShowSettingsModal(true)}
            className="p-1.5 sm:p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors relative group"
            title={language === 'bn' ? 'সেটিংস' : 'Settings'}
          >
            <Settings className="w-4 h-4 text-slate-700 group-hover:rotate-45 transition-transform" />
          </button>

          {/* User Account / Role Switcher Menu */}
          <div className="relative">
            <button
              id="header-user-menu-btn"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-800 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden">
                {currentUser?.avatar ? (
                  <img src={currentUser.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  currentUser?.name.charAt(0) || 'U'
                )}
              </div>
              <div className="text-left hidden md:block max-w-[130px] truncate">
                <div className="text-xs font-bold text-slate-900 truncate">{currentUser?.name}</div>
                <div className="text-[10px] text-slate-500 leading-none capitalize">{currentUser?.role}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div
                  onClick={() => {
                    setActiveTab('profile');
                    setShowUserMenu(false);
                  }}
                  className="pb-3 mb-2 border-b border-slate-100 cursor-pointer hover:bg-slate-50 p-2 rounded-xl transition-colors"
                >
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    {language === 'bn' ? 'বর্তমান প্রোফাইল ও অ্যাকাউন্ট' : 'Current Account Profile'}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="font-bold text-sm text-slate-900 truncate">{currentUser?.name}</div>
                    {currentUser && getRoleBadge(currentUser.role)}
                  </div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">{currentUser?.phone}</div>
                  <div className="text-[11px] text-emerald-600 font-semibold mt-1">
                    {language === 'bn' ? '👉 সম্পূর্ণ প্রোফাইল ভিউ করতে ক্লিক করুন' : '👉 Click to view full profile'}
                  </div>
                </div>

                {/* Direct Download App in Menu */}
                <div className="mb-3">
                  <button
                    onClick={() => {
                      setShowDownloadModal(true);
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200 rounded-xl text-left transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-600 text-white rounded-lg">
                        <Smartphone className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-emerald-950">
                          {language === 'bn' ? 'অ্যাপস ডাউনলোড করুন' : 'Download Official App'}
                        </div>
                        <div className="text-[10px] text-emerald-700">
                          {language === 'bn' ? 'APK ও PWA ইনস্টলেশন' : 'APK & Mobile Installation'}
                        </div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-emerald-600" />
                  </button>
                </div>

                {/* Quick Role Switcher for seamless demonstration */}
                <div className="mb-3">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                    {language === 'bn' ? 'রোল পরিবর্তন করুন (ডেমো মোড):' : 'Switch Role (Demo):'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['user', 'advertiser', 'admin'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          switchRole(r);
                          setShowUserMenu(false);
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-medium capitalize text-center transition-all ${
                          currentUser?.role === r
                            ? 'bg-slate-900 text-white shadow-xs font-bold'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Switch between demo users */}
                <div className="mb-3">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                    {language === 'bn' ? 'ডেমো ইউজার নির্বাচন করুন:' : 'Switch Demo User:'}
                  </div>
                  <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          switchUser(u.id);
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors ${
                          u.id === currentUser?.id
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="truncate max-w-[150px]">
                          <div className="truncate">{u.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{u.phone}</div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            {u.role}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setShowSettingsModal(true);
                      setShowUserMenu(false);
                    }}
                    className="flex items-center gap-1.5 text-xs text-slate-700 hover:text-emerald-700 font-bold transition-colors p-1"
                  >
                    <Settings className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'bn' ? 'অ্যাপ সেটিংস' : 'Settings'}</span>
                  </button>

                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors p-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'লগআউট' : 'Logout'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Download App Modal */}
      <DownloadAppModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </header>
  );
};
