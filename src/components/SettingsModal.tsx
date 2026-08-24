import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { soundEffects } from '../services/soundEffects';
import appLogo from '../assets/logo.jpg';
import {
  Settings,
  X,
  Volume2,
  VolumeX,
  Globe,
  Bell,
  Shield,
  Smartphone,
  RotateCcw,
  Sparkles,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  Sliders,
  Database,
  Moon,
  Sun,
  Play,
  Award,
  ChevronRight,
  Info,
  Check,
  User,
  UserCheck,
  Edit3,
  Share2,
  Copy,
  Gift,
  QrCode,
  Users,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    language,
    setLanguage,
    showToast,
    resetAllData,
    fraudSettings,
    updateUserProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security' | 'playback' | 'about'>('profile');
  
  // Profile edit states
  const [profileName, setProfileName] = useState(() => currentUser?.name || '');
  const [isEditingName, setIsEditingName] = useState(false);
  
  // Preference States with LocalStorage persistence
  const [soundEnabled, setSoundEnabled] = useState(() => soundEffects.isEnabled());
  const [autoPlayNext, setAutoPlayNext] = useState(() => {
    return localStorage.getItem('pref_auto_play') !== 'false';
  });
  const [videoQuality, setVideoQuality] = useState(() => {
    return localStorage.getItem('pref_video_quality') || 'auto';
  });
  const [pushNotifications, setPushNotifications] = useState(() => {
    return localStorage.getItem('pref_push_notif') !== 'false';
  });
  const [withdrawPinRequired, setWithdrawPinRequired] = useState(() => {
    return localStorage.getItem('pref_withdraw_pin') === 'true';
  });
  const [dataSaverMode, setDataSaverMode] = useState(() => {
    return localStorage.getItem('pref_data_saver') === 'true';
  });

  // Password / PIN change states
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);

  if (!isOpen) return null;

  const handleToggleSound = () => {
    const newState = soundEffects.toggleSound();
    setSoundEnabled(newState);
    if (newState) {
      soundEffects.playRewardChime();
    }
    showToast(
      newState
        ? language === 'bn'
          ? 'সাউন্ড ইফেক্ট চালু করা হয়েছে'
          : 'Sound effects enabled'
        : language === 'bn'
        ? 'সাউন্ড ইফেক্ট বন্ধ করা হয়েছে'
        : 'Sound effects muted',
      'info'
    );
  };

  const handleToggleAutoPlay = () => {
    const val = !autoPlayNext;
    setAutoPlayNext(val);
    localStorage.setItem('pref_auto_play', String(val));
    showToast(
      val
        ? language === 'bn'
          ? 'অটো-প্লে ফিচার চালু করা হয়েছে'
          : 'Auto-play enabled'
        : language === 'bn'
        ? 'অটো-প্লে বন্ধ করা হয়েছে'
        : 'Auto-play disabled',
      'info'
    );
  };

  const handleToggleNotifications = () => {
    const val = !pushNotifications;
    setPushNotifications(val);
    localStorage.setItem('pref_push_notif', String(val));
    showToast(
      val
        ? language === 'bn'
          ? 'ইন-অ্যাপ নোটিফিকেশন চালু হয়েছে'
          : 'Notifications turned on'
        : language === 'bn'
        ? 'নোটিফিকেশন বন্ধ করা হয়েছে'
        : 'Notifications turned off',
      'info'
    );
  };

  const handleToggleWithdrawPin = () => {
    const val = !withdrawPinRequired;
    setWithdrawPinRequired(val);
    localStorage.setItem('pref_withdraw_pin', String(val));
    showToast(
      val
        ? language === 'bn'
          ? 'উইথড্রয়াল সিকিউরিটি পিন সক্রিয় করা হয়েছে'
          : 'Withdrawal PIN protection enabled'
        : language === 'bn'
        ? 'উইথড্রয়াল পিন সুরক্ষা নিষ্ক্রিয় করা হয়েছে'
        : 'Withdrawal PIN protection disabled',
      'info'
    );
  };

  const handleToggleDataSaver = () => {
    const val = !dataSaverMode;
    setDataSaverMode(val);
    localStorage.setItem('pref_data_saver', String(val));
    if (val) {
      setVideoQuality('data_saver');
      localStorage.setItem('pref_video_quality', 'data_saver');
    } else {
      setVideoQuality('auto');
      localStorage.setItem('pref_video_quality', 'auto');
    }
    showToast(
      val
        ? language === 'bn'
          ? 'ডাটা সেভার মোড সক্রিয় (কম এমবি খরচ হবে)'
          : 'Data Saver mode enabled'
        : language === 'bn'
          ? 'ডাটা সেভার মোড বন্ধ করা হয়েছে'
          : 'Data Saver mode disabled',
      'info'
    );
  };

  const handleChangeQuality = (q: string) => {
    setVideoQuality(q);
    localStorage.setItem('pref_video_quality', q);
    showToast(
      language === 'bn'
        ? `ভিডিও কোয়ালিটি: ${q.toUpperCase()}`
        : `Video quality set to ${q.toUpperCase()}`,
      'info'
    );
  };

  const handlePinUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPin.trim()) {
      showToast(language === 'bn' ? 'নতুন পিন কোড দিন' : 'Please enter a new PIN', 'error');
      return;
    }
    if (newPin.length < 4) {
      showToast(language === 'bn' ? 'পিন কমপক্ষে ৪ সংখ্যার হতে হবে' : 'PIN must be at least 4 digits', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      showToast(language === 'bn' ? 'উভয় পিন কোড মিলছে না' : 'PINs do not match', 'error');
      return;
    }

    // Save
    localStorage.setItem(`user_pin_${currentUser?.phone}`, newPin);
    setPinChangeSuccess(true);
    soundEffects.playRewardChime();
    showToast(language === 'bn' ? 'সিকিউরিটি পিন সফলভাবে আপডেট হয়েছে!' : 'Security PIN updated successfully!', 'success');
    
    setTimeout(() => {
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setPinChangeSuccess(false);
    }, 2500);
  };

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="settings-modal-card"
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] my-auto"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
              <Settings className="w-5 h-5 text-white animate-spin-slow" />
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>{language === 'bn' ? 'অ্যাপ সেটিংস' : 'App Settings'}</span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Preferences
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                {language === 'bn'
                  ? 'আপনার প্রোফাইল, সাউন্ড, ভাষা ও সিকিউরিটি কন্ট্রোল'
                  : 'Manage preferences, audio, security & system'}
              </p>
            </div>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Language Switcher Banner */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5 text-white border-b border-emerald-600/30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <span>{language === 'bn' ? 'ভাষা পরিবর্তন (Language)' : 'Switch Language (ভাষা)'}</span>
                <span className="text-[10px] bg-emerald-500/30 text-emerald-200 px-1.5 py-0.2 rounded font-mono">
                  {language === 'bn' ? 'বাংলা' : 'EN'}
                </span>
              </div>
              <div className="text-[11px] text-emerald-200/80">
                {language === 'bn' ? '১-ক্লিকে বাংলা ও ইংরেজিতে সুইচ করুন' : 'Instant 1-click switch between Bengali & English'}
              </div>
            </div>
          </div>
          <div className="flex items-center bg-black/40 p-1 rounded-xl border border-white/10 gap-1">
            <button
              id="settings-lang-bn"
              onClick={() => {
                setLanguage('bn');
                showToast('ভাষা পরিবর্তন করে বাংলা করা হয়েছে 🇧🇩', 'success');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                language === 'bn'
                  ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-white/20'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>🇧🇩 বাংলা</span>
              {language === 'bn' && <Check className="w-3.5 h-3.5 text-white" />}
            </button>
            <button
              id="settings-lang-en"
              onClick={() => {
                setLanguage('en');
                showToast('Language changed to English 🇺🇸', 'success');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                language === 'en'
                  ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-white/20'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>🇺🇸 English</span>
              {language === 'en' && <Check className="w-3.5 h-3.5 text-white" />}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-4 pt-2 gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => {
              setProfileName(currentUser?.name || '');
              setActiveTab('profile');
            }}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-white border-emerald-600 text-emerald-700 shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'প্রোফাইল ও একাউন্ট' : 'Profile & Account'}</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'preferences'
                ? 'bg-white border-emerald-600 text-emerald-700 shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'সাধারণ সেটিংস' : 'Preferences'}</span>
          </button>

          <button
            onClick={() => setActiveTab('playback')}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'playback'
                ? 'bg-white border-emerald-600 text-emerald-700 shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ভিডিও ও সাউন্ড' : 'Playback & Audio'}</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'security'
                ? 'bg-white border-emerald-600 text-emerald-700 shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'নিরাপত্তা ও পিন' : 'Security & PIN'}</span>
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold rounded-t-xl border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'about'
                ? 'bg-white border-emerald-600 text-emerald-700 shadow-2xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'অ্যাপ ইনফো' : 'About App'}</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* TAB: PROFILE & ACCOUNT */}
          {activeTab === 'profile' && currentUser && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-50 border border-emerald-200/80 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-500 bg-white shadow-sm flex items-center justify-center shrink-0">
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xl font-black text-emerald-700">
                        {currentUser.name.charAt(0) || 'U'}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                      <span>{currentUser.name}</span>
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        {currentUser.role}
                      </span>
                    </h3>
                    <p className="text-xs font-mono text-slate-500">{currentUser.phone}</p>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                      {language === 'bn' ? 'রেজিস্ট্রেশন নাম প্রোফাইল ও একাউন্টে সেভ রয়েছে' : 'Registered name saved to profile & account'}
                    </p>
                  </div>
                </div>

                {/* Edit Name Section */}
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    {language === 'bn' ? 'প্রোফাইল নাম পরিবর্তন করুন (Saved Name):' : 'Update Profile Name (Saved Name):'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      placeholder="e.g. Tanvir Ahmed"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!profileName.trim()) {
                          showToast(language === 'bn' ? 'নাম খালি রাখা যাবে না' : 'Name cannot be empty', 'error');
                          return;
                        }
                        updateUserProfile(currentUser.id, { name: profileName.trim() });
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1 shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'নাম সেভ করুন' : 'Save Name'}</span>
                    </button>
                  </div>
                </div>

                {/* Account Details Breakdown */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'ইউজার আইডি' : 'User ID'}</span>
                    <span className="font-mono font-bold text-slate-800">{currentUser.id}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'রেফারেল কোড' : 'Referral Code'}</span>
                    <span className="font-mono font-bold text-emerald-700">{currentUser.referral_code}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'একাউন্ট ব্যালেন্স' : 'Wallet Balance'}</span>
                    <span className="font-bold text-emerald-600">৳{currentUser.balance.toFixed(2)}</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 block">{language === 'bn' ? 'যোগদানের তারিখ' : 'Registered Date'}</span>
                    <span className="text-[11px] text-slate-700">{currentUser.created_at || 'Today'}</span>
                  </div>
                </div>

                {/* Branded Referral Partner Card with App Logo */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 text-white border border-teal-500/30 shadow-lg space-y-3 relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-400 bg-black shadow-md shrink-0 flex items-center justify-center">
                        <img
                          src={fraudSettings.app_logo_url || appLogo}
                          alt="Brand Logo"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = appLogo;
                          }}
                        />
                      </div>
                      <div>
                        <div className="text-xs font-black tracking-wide text-white flex items-center gap-1.5">
                          <span>{fraudSettings.app_name || 'WALL AD MARKETING'}</span>
                          <span className="text-[9px] bg-amber-400 text-slate-950 font-extrabold px-1.5 py-0.2 rounded-full uppercase">
                            Official
                          </span>
                        </div>
                        <div className="text-[10px] text-teal-300 font-medium">
                          {language === 'bn' ? 'রেফারাল পার্টনার কার্ড ও লোগো' : 'Official Referral Partner Card'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full border border-white/20 text-amber-300 font-mono font-bold flex items-center gap-1">
                      <Gift className="w-3 h-3" />
                      <span>10% {language === 'bn' ? 'কমিশন' : 'Comm.'}</span>
                    </span>
                  </div>

                  {/* Referral Code & Direct Share Box */}
                  <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/15 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-teal-200">
                        {language === 'bn' ? 'আপনার রেফারাল কোড' : 'Your Referral Code'}
                      </div>
                      <div className="text-lg font-mono font-black text-amber-300 tracking-wider">
                        {currentUser.referral_code}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(currentUser.referral_code);
                          showToast(
                            language === 'bn' ? 'রেফারাল কোড কপি হয়েছে!' : 'Referral code copied!',
                            'info'
                          );
                        }}
                        className="px-3 py-1.5 bg-white text-slate-950 hover:bg-teal-50 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95"
                      >
                        <Copy className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{language === 'bn' ? 'কোড কপি' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const refUrl = `${window.location.origin}?ref=${currentUser.referral_code}`;
                          navigator.clipboard.writeText(refUrl);
                          showToast(
                            language === 'bn' ? 'রেফারাল লিংক কপি হয়েছে!' : 'Referral link copied!',
                            'info'
                          );
                        }}
                        className="px-3 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-all active:scale-95"
                      >
                        <Share2 className="w-3.5 h-3.5 text-white" />
                        <span>{language === 'bn' ? 'লিংক' : 'Link'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Social Share Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const refUrl = `${window.location.origin}?ref=${currentUser.referral_code}`;
                        const shareTxt =
                          language === 'bn'
                            ? `📱 ${fraudSettings.app_name || 'Wall Ad Marketing'} অ্যাপে ভিডিও বিজ্ঞাপন দেখে বিকাশ/নগদে টাকা আয় করুন! রেফারাল কোড: ${currentUser.referral_code} ব্যবহার করে পাবেন ৳১০ সাইনআপ বোনাস: ${refUrl}`
                            : `📱 Watch ads and earn with ${fraudSettings.app_name || 'Wall Ad Marketing'}! Referral code: ${currentUser.referral_code} for ৳10 bonus: ${refUrl}`;
                        window.open(
                          `https://api.whatsapp.com/send?text=${encodeURIComponent(shareTxt)}`,
                          '_blank'
                        );
                      }}
                      className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>WhatsApp Share</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const refUrl = `${window.location.origin}?ref=${currentUser.referral_code}`;
                        const shareTxt =
                          language === 'bn'
                            ? `📱 ${fraudSettings.app_name || 'Wall Ad Marketing'} অ্যাপে ভিডিও বিজ্ঞাপন দেখে বিকাশ/নগদে টাকা আয় করুন! রেফারাল কোড: ${currentUser.referral_code} ব্যবহার করে পাবেন ৳১০ সাইনআপ বোনাস: ${refUrl}`
                            : `📱 Watch ads and earn with ${fraudSettings.app_name || 'Wall Ad Marketing'}! Referral code: ${currentUser.referral_code} for ৳10 bonus: ${refUrl}`;
                        window.open(
                          `https://t.me/share/url?url=${encodeURIComponent(refUrl)}&text=${encodeURIComponent(shareTxt)}`,
                          '_blank'
                        );
                      }}
                      className="py-2 px-3 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Telegram Share</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: PREFERENCES */}
          {activeTab === 'preferences' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Language Selection */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-teal-100 text-teal-700">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">
                        {language === 'bn' ? 'ভাষা নির্বাচন করুন (Language)' : 'Display Language'}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {language === 'bn' ? 'অ্যাপ্লিকেশন ব্যবহারের ভাষা' : 'Select your preferred language'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      setLanguage('bn');
                      showToast('ভাষা পরিবর্তন করে বাংলা করা হয়েছে', 'success');
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${
                      language === 'bn'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🇧🇩 বাংলা (Bengali)</span>
                    {language === 'bn' && <Check className="w-4 h-4 text-white" />}
                  </button>

                  <button
                    onClick={() => {
                      setLanguage('en');
                      showToast('Language changed to English', 'success');
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${
                      language === 'en'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🇺🇸 English (US)</span>
                    {language === 'en' && <Check className="w-4 h-4 text-white" />}
                  </button>
                </div>
              </div>

              {/* Push Notifications Toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {language === 'bn' ? 'ইনস্ট্যান্ট নোটিফিকেশন' : 'Push & Toast Alerts'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'উইথড্রয়াল অনুমোদন ও বোনাস পাওয়ার নোটিফিকেশন' : 'Get alerts for payouts, rewards & bonuses'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pushNotifications}
                    onChange={handleToggleNotifications}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Data Saver Mode */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {language === 'bn' ? 'ডাটা সেভার মোড (MB Saver)' : 'Data Saver Mode'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'কম মোবাইল ডাটা খরচ করে দ্রুত ভিডিও লোড হবে' : 'Optimizes video loading to save mobile data'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dataSaverMode}
                    onChange={handleToggleDataSaver}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Reset App Data - Admin Only */}
              {currentUser?.role === 'admin' ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
                      <RotateCcw className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-rose-950">
                          {language === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট' : 'Factory Data Reset'}
                        </h4>
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-wider">
                          Admin Only
                        </span>
                      </div>
                      <p className="text-[11px] text-rose-700">
                        {language === 'bn' ? 'ডিফল্ট ডেমো ডাটাতে রিস্টোর করুন' : 'Restore initial sample ads & users'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (window.confirm(language === 'bn' ? 'সতর্কতা: আপনি কি সমস্ত ডেটা রিসেট করে ডিফল্ট ফ্যাক্টরি ডেমো ডাটাতে রিস্টোর করতে চান?' : 'Warning: Are you sure you want to reset all data to default factory demo state?')) {
                        resetAllData();
                        onClose();
                      }
                    }}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'রিসেট করুন' : 'Reset'}</span>
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-100/80 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-200 text-slate-500">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-700">
                          {language === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট' : 'Factory Data Reset'}
                        </h4>
                        <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-slate-200 text-slate-600 uppercase">
                          Admin Only
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {language === 'bn' ? '🔒 এটি শুধুমাত্র অ্যাডমিন পরিবর্তন করতে পারবেন' : '🔒 Restricted to Admin only'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 bg-slate-200 text-slate-600 rounded-lg">
                    {language === 'bn' ? 'লক করা' : 'Locked'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PLAYBACK & AUDIO */}
          {activeTab === 'playback' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Sound Effects Toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-xl ${soundEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {language === 'bn' ? 'সাউন্ড ইফেক্ট (Sound FX)' : 'UI Sound Effects'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'কয়েন আর্ন ও ইন্টারঅ্যাকশন অডিও প্লে হবে' : 'Plays coin sound upon earning rewards'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={handleToggleSound}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Auto-Play Next Ad */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                    <Play className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {language === 'bn' ? 'অটো-নেক্সট ভিডিও প্লে' : 'Auto-Play Next Video'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'একটি বিজ্ঞাপন শেষ হলে পরবর্তী অ্যাড অটোমেটিক শুরু হবে' : 'Continues playing next available rewarded ad'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPlayNext}
                    onChange={handleToggleAutoPlay}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Preferred Video Resolution */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === 'bn' ? 'ডিফল্ট ভিডিও রেজোলিউশন' : 'Default Video Resolution'}</span>
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'auto', label: 'Auto (Adaptive)' },
                    { id: '720p', label: 'HD (720p)' },
                    { id: 'data_saver', label: 'Lite (480p)' },
                  ].map((res) => (
                    <button
                      key={res.id}
                      onClick={() => handleChangeQuality(res.id)}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                        videoQuality === res.id
                          ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY & PIN */}
          {activeTab === 'security' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Require PIN for Cash Out */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {language === 'bn' ? 'উইথড্রয়াল পিন প্রোটেকশন' : 'Withdrawal PIN Protection'}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'bn' ? 'টাকা তোলার সময় অতিরিক্ত পিন কোড যাচাই করা হবে' : 'Requires security PIN before submitting withdrawals'}
                    </p>
                  </div>
                </div>

                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={withdrawPinRequired}
                    onChange={handleToggleWithdrawPin}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Change Security PIN Form */}
              <form onSubmit={handlePinUpdateSubmit} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'bn' ? 'সিকিউরিটি পিন সেট বা পরিবর্তন' : 'Set or Change Security PIN'}</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowPin(!showPin)}
                    className="text-slate-500 hover:text-slate-800 text-[11px] font-semibold flex items-center gap-1"
                  >
                    {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPin ? (language === 'bn' ? 'লুকান' : 'Hide') : (language === 'bn' ? 'দেখান' : 'Show')}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'নতুন ৪-ডিজিট পিন' : 'New 4-Digit PIN'}
                    </label>
                    <input
                      type={showPin ? 'text' : 'password'}
                      maxLength={6}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="e.g. 1234"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {language === 'bn' ? 'পুনরায় পিন লিখুন' : 'Confirm PIN'}
                    </label>
                    <input
                      type={showPin ? 'text' : 'password'}
                      maxLength={6}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      placeholder="e.g. 1234"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-hidden"
                    />
                  </div>
                </div>

                {pinChangeSuccess && (
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'bn' ? 'পিন কোড সফলভাবে সংরক্ষিত হয়েছে!' : 'PIN successfully updated!'}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'পিন আপডেট করুন' : 'Save Security PIN'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ABOUT APP & SUPPORT */}
          {activeTab === 'about' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-emerald-400">
                      {fraudSettings.app_name || 'Wall Ad Marketing Pro'}
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      {language === 'bn' ? 'অফিসিয়াল রিওয়ার্ড আর্নিং অ্যান্ড অ্যাডভার্টাইজিং প্ল্যাটফর্ম' : 'Official Rewarded Video Ad Platform'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                    v2.5.0 PRO
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">
                      {language === 'bn' ? 'বর্তমান ব্যবহারকারী' : 'Logged In User'}
                    </span>
                    <span className="font-bold text-white truncate block">{currentUser?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">
                      {language === 'bn' ? 'মোবাইল নম্বর' : 'Phone'}
                    </span>
                    <span className="font-bold text-emerald-300 font-mono">{currentUser?.phone}</span>
                  </div>
                </div>
              </div>

              {/* Telegram Support Link */}
              <a
                href={fraudSettings.telegram_support_link || 'https://t.me/earning_support_bd'}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 flex items-center justify-between transition-colors group text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center shadow-xs">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-sky-950 group-hover:text-sky-800 flex items-center gap-1">
                      <span>{language === 'bn' ? 'টেলিগ্রাম সাপোর্ট চ্যানেল' : 'Official Telegram Support'}</span>
                      <ExternalLink className="w-3 h-3 text-sky-600" />
                    </h4>
                    <p className="text-[11px] text-sky-700">
                      {language === 'bn' ? 'যেকোনো সমস্যায় ২৪/৭ লাইভ অ্যাডমিন সাপোর্ট' : 'Join channel for instant payment proofs & updates'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-sky-500 group-hover:translate-x-0.5 transition-transform" />
              </a>

              {/* Terms & Guidelines */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{language === 'bn' ? 'নিরাপত্তা ও নিয়মাবলী' : 'Platform Rules & Safety'}</span>
                </div>
                <p>
                  {language === 'bn'
                    ? '১টি ডিভাইসে একাধিক ফেক অ্যাকাউন্ট তৈরি ও ভিপিএন অপব্যবহার সম্পূর্ণ নিষিদ্ধ। সততার সাথে ভিডিও দেখে ইনস্ট্যান্ট পেমেন্ট গ্রহণ করুন।'
                    : 'One account per device. VPN abuse is strictly prohibited. Watch ads sincerely to receive prompt payouts.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-end shrink-0">
          <button
            id="save-close-settings-btn"
            onClick={() => {
              soundEffects.playClick();
              onClose();
            }}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95"
          >
            {language === 'bn' ? 'সেভ ও বন্ধ করুন' : 'Save & Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
