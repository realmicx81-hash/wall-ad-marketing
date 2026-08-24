import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { soundEffects } from '../services/soundEffects';
import appLogo from '../assets/logo.jpg';
import {
  User,
  Users,
  Phone,
  Wallet,
  Gift,
  Copy,
  Check,
  Share2,
  Settings,
  Download,
  Camera,
  Edit2,
  TrendingUp,
  ShieldCheck,
  Award,
  LogOut,
  Calendar,
  Sparkles,
  QrCode,
  ArrowRight,
  UserCheck,
  CreditCard,
  History,
} from 'lucide-react';
import { SettingsModal } from './SettingsModal';
import { DownloadAppModal } from './DownloadAppModal';

export const ProfileView: React.FC = () => {
  const {
    currentUser,
    language,
    fraudSettings,
    referrals,
    ads,
    transactions,
    updateUserProfile,
    showToast,
    logout,
    setActiveTab,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar || '');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  if (!currentUser) return null;

  const referralUrl = `${window.location.origin}?ref=${currentUser.referral_code}`;
  const totalReferralsCount = referrals.filter((r) => r.referrer_id === currentUser.id).length;
  const totalReferralEarned = referrals
    .filter((r) => r.referrer_id === currentUser.id)
    .reduce((sum, r) => sum + r.commission_earned, 0);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.referral_code);
    setCopiedCode(true);
    soundEffects.playSuccess();
    showToast(language === 'bn' ? 'রেফারাল কোড কপি হয়েছে!' : 'Referral code copied!', 'info');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopiedLink(true);
    soundEffects.playSuccess();
    showToast(language === 'bn' ? 'রেফারাল লিংক কপি হয়েছে!' : 'Referral link copied!', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const shareText =
      language === 'bn'
        ? `📱 ${fraudSettings.app_name || 'Wall Ad Marketing'} অ্যাপে ভিডিও বিজ্ঞাপন দেখে ঘরে বসেই বিকাশ/নগদে টাকা আয় করুন! আমার রেফারাল কোড: ${currentUser.referral_code} ব্যবহার করে পাবেন ইনস্ট্যান্ট ১০ টাকা সাইনআপ বোনাস! জয়েন লিংক: ${referralUrl}`
        : `📱 Watch video ads and earn real money with ${fraudSettings.app_name || 'Wall Ad Marketing'}! Use my referral code: ${currentUser.referral_code} for instant ৳10 bonus: ${referralUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleShareTelegram = () => {
    const shareText =
      language === 'bn'
        ? `📱 ${fraudSettings.app_name || 'Wall Ad Marketing'} অ্যাপে ভিডিও বিজ্ঞাপন দেখে বিকাশ/নগদে টাকা আয় করুন! রেফারাল কোড: ${currentUser.referral_code} : ${referralUrl}`
        : `📱 Watch video ads and earn real money with ${fraudSettings.app_name || 'Wall Ad Marketing'}! Referral code: ${currentUser.referral_code} : ${referralUrl}`;
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(shareText)}`,
      '_blank'
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast(language === 'bn' ? 'দয়া করে আপনার নাম লিখুন' : 'Please enter your name', 'error');
      return;
    }
    updateUserProfile(currentUser.id, {
      name: name.trim(),
      avatar: avatarUrl.trim(),
    });
    setIsEditing(false);
  };

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* 1. Main Profile Card Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 text-white p-6 sm:p-8 shadow-xl border border-teal-500/20 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-56 h-56 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5">
          {/* Avatar & User Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
            <div className="relative group">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-3 border-amber-400 bg-black/40 shadow-xl flex items-center justify-center shrink-0">
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl sm:text-4xl font-black text-amber-300">
                    {currentUser.name.charAt(0) || 'U'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className="absolute -bottom-1 -right-1 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg border border-white/20 transition-all active:scale-95"
                title={language === 'bn' ? 'প্রোফাইল সম্পাদন করুন' : 'Edit profile'}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  {currentUser.name}
                </h2>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {currentUser.role}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                  ID: {currentUser.id.replace('usr-', '')}
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-teal-200/90 font-mono">
                <Phone className="w-3.5 h-3.5 text-teal-400" />
                <span>{currentUser.phone}</span>
                <span>•</span>
                <span className="text-[11px] text-teal-300/80">
                  {language === 'bn' ? 'সক্রিয় অ্যাকাউন্ট' : 'Active Account'}
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'যোগদান:' : 'Joined:'} {currentUser.created_at || 'Today'}</span>
              </div>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettingsModal(true)}
              className="px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Settings className="w-4 h-4 text-teal-300" />
              <span>{language === 'bn' ? 'সেটিংস' : 'Settings'}</span>
            </button>
            <button
              onClick={() => logout()}
              className="px-3.5 py-2 bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 rounded-xl text-xs font-bold text-rose-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <LogOut className="w-4 h-4 text-rose-300" />
              <span>{language === 'bn' ? 'লগআউট' : 'Logout'}</span>
            </button>
          </div>
        </div>

        {/* Inline Profile Edit Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 pt-5 border-t border-white/15 bg-black/30 backdrop-blur-md rounded-2xl p-4 sm:p-5 space-y-4 animate-in fade-in duration-200"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                <span>{language === 'bn' ? 'প্রোফাইল তথ্য সম্পাদন' : 'Edit Profile Information'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {language === 'bn' ? 'আপনার পূর্ণ নাম (Full Name):' : 'Your Full Name:'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-white/20 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {language === 'bn' ? 'প্রোফাইল ছবি লিংক (Avatar URL):' : 'Avatar Image URL:'}
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-white/20 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Quick avatar selection */}
            <div>
              <span className="text-[11px] text-slate-400 block mb-1.5">
                {language === 'bn' ? 'অথবা নিচের যেকোনো একটি ছবি পছন্দ করুন:' : 'Or choose a preset avatar:'}
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {sampleAvatars.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarUrl(url)}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all shrink-0 ${
                      avatarUrl === url ? 'border-amber-400 scale-110 shadow-md' : 'border-white/20 hover:border-white/50'
                    }`}
                  >
                    <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 active:scale-95"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'পরিবর্তন সেভ করুন' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 2. Official Referral Partner Card with App Logo */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-900 via-emerald-950 to-slate-950 text-white p-6 sm:p-7 shadow-xl border border-teal-500/30 relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 bg-black shadow-lg shrink-0 flex items-center justify-center">
              <img
                src={fraudSettings.app_logo_url || appLogo}
                alt="App Logo"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = appLogo;
                }}
              />
            </div>
            <div>
              <div className="text-sm font-black text-white flex items-center gap-2">
                <span>{fraudSettings.app_name || 'WALL AD MARKETING'}</span>
                <span className="text-[10px] bg-amber-400 text-slate-950 font-extrabold px-2 py-0.5 rounded-full uppercase">
                  Referral Pro
                </span>
              </div>
              <div className="text-xs text-teal-200">
                {language === 'bn' ? 'অফিসিয়াল রেফারাল পার্টনার প্রোগ্রাম' : 'Official Referral Partner Program'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
            <Gift className="w-3.5 h-3.5" />
            <span>10% {language === 'bn' ? 'লাইফটাইম কমিশন' : 'Lifetime Comm.'}</span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
          {language === 'bn'
            ? 'আপনার বন্ধুদের রেফার করুন। তারা জয়েন করলেই পাবে ৳১০ ইনস্ট্যান্ট বোনাস এবং আপনি পাবেন আজীবন ১০% ভিডিও ওয়াচ কমিশন।'
            : 'Invite friends to earn 10% commission on every video ad they watch plus instant bonus.'}
        </p>

        {/* Code & Links Box */}
        <div className="p-3.5 bg-black/40 backdrop-blur-md rounded-2xl border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="w-full sm:w-auto text-center sm:text-left">
            <span className="text-[10px] uppercase font-bold text-teal-300 block">
              {language === 'bn' ? 'আপনার রেফারাল কোড' : 'Your Referral Code'}
            </span>
            <span className="text-xl sm:text-2xl font-mono font-black text-amber-300 tracking-wider">
              {currentUser.referral_code}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyCode}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white text-slate-950 hover:bg-slate-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-emerald-700" />}
              <span>{copiedCode ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কোড কপি' : 'Copy Code')}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              {copiedLink ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4 text-white" />}
              <span>{copiedLink ? (language === 'bn' ? 'লিংক কপি' : 'Link Copied') : (language === 'bn' ? 'লিংক কপি' : 'Copy Link')}</span>
            </button>
          </div>
        </div>

        {/* Social Share Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={handleShareWhatsApp}
            className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>WhatsApp Share</span>
          </button>
          <button
            onClick={handleShareTelegram}
            className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>Telegram Share</span>
          </button>
        </div>
      </div>

      {/* 3. Wallet & Financial Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">{language === 'bn' ? 'মূল ব্যালেন্স' : 'Wallet'}</span>
            <Wallet className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-base sm:text-lg font-black text-emerald-700">
            ৳{currentUser.balance.toFixed(2)}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">{language === 'bn' ? 'আজকের আয়' : 'Today'}</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900">
            ৳{currentUser.today_earnings.toFixed(2)}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">{language === 'bn' ? 'সর্বমোট আয়' : 'Total'}</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-base sm:text-lg font-black text-slate-900">
            ৳{currentUser.total_earnings.toFixed(2)}
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase">{language === 'bn' ? 'মোট রেফারাল' : 'Ref Count'}</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-base sm:text-lg font-black text-teal-700">
            {totalReferralsCount} {language === 'bn' ? 'জন' : 'Users'}
          </div>
        </div>
      </div>

      {/* 4. Quick Account Actions List */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-2">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">
          {language === 'bn' ? 'অ্যাকাউন্ট মেনু ও অপশন' : 'Account Quick Menus'}
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => setActiveTab('wallet')}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 rounded-2xl text-left transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs group-hover:scale-105 transition-transform">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {language === 'bn' ? 'উইথড্র ও ডিপোজিট' : 'Withdraw & Deposit'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {language === 'bn' ? 'বিকাশ, নগদ বা রকেটে টাকা তুলুন' : 'Cash out via bKash/Nagad/Rocket'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => setActiveTab('referrals')}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-teal-50/60 border border-slate-200 rounded-2xl text-left transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-teal-600 text-white rounded-xl shadow-xs group-hover:scale-105 transition-transform">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {language === 'bn' ? 'রেফারাল ড্যাশবোর্ড' : 'Referral Commission Hub'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {language === 'bn' ? 'রেফারাল ইতিহাস ও আর্নিং রিপোর্ট' : 'View full referral list & commission'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl text-left transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-slate-800 text-white rounded-xl shadow-xs group-hover:scale-105 transition-transform">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {language === 'bn' ? 'অ্যাপ সেটিংস ও ভাষা পরিবর্তন' : 'Settings & Language'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {language === 'bn' ? 'বাংলা ↔ English এবং সাউন্ড প্রিফারেন্স' : 'Switch Bangla ↔ English & sound'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => setShowDownloadModal(true)}
            className="flex items-center justify-between p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200 rounded-2xl text-left transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-xs group-hover:scale-105 transition-transform">
                <Download className="w-4 h-4 text-amber-300" />
              </div>
              <div>
                <div className="text-xs font-bold text-emerald-950">
                  {language === 'bn' ? 'অফিসিয়াল APK অ্যাপ ইনস্টল' : 'Download Android App'}
                </div>
                <div className="text-[11px] text-emerald-700">
                  {language === 'bn' ? 'Android APK সরাসরি ডাউনলোড করুন' : 'Install official Android mobile APK'}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Download App Modal */}
      <DownloadAppModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
      />
    </div>
  );
};
