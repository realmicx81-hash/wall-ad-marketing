import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Advertisement } from '../types';
import { parseVideoUrl, SAMPLE_PROMO_VIDEOS } from '../utils/videoUtils';
import {
  Wallet,
  TrendingUp,
  PlaySquare,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Clock,
  Coins,
  ShieldCheck,
  Tag,
  Search,
  Megaphone,
  Link as LinkIcon,
  Video,
  Plus,
  Play,
  CheckCircle2,
  Share2,
  ExternalLink,
  Eye,
  Camera,
  Upload,
  Image,
  Check,
  Trash2,
  Download,
  Smartphone,
} from 'lucide-react';
import { WatchAdPlayer } from './WatchAdPlayer';
import { DailyRewardCard } from './DailyRewardCard';
import { DownloadAppModal } from './DownloadAppModal';

const USER_AVATAR_PRESETS = [
  { label: 'Smart Boy', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80' },
  { label: 'Professional Girl', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80' },
  { label: 'Tech Pro', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80' },
  { label: 'Student / Youth', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { label: 'Creative Girl', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { label: 'VIP Leader', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
];

export const UserDashboard: React.FC = () => {
  const {
    currentUser,
    ads,
    fraudSettings,
    language,
    setActiveTab,
    activeAdPlaying,
    setActiveAdPlaying,
    promoteUserVideo,
    updateUserAvatar,
    showToast,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeViewMode, setActiveViewMode] = useState<'all_ads' | 'my_promotions'>('all_ads');

  // User Profile Picture Edit Modal State
  const [showProfilePicModal, setShowProfilePicModal] = useState<boolean>(false);
  const [tempAvatarUrl, setTempAvatarUrl] = useState<string>(currentUser?.avatar || '');
  const [avatarUploading, setAvatarUploading] = useState<boolean>(false);

  // App Download Modal State
  const [showDownloadAppModal, setShowDownloadAppModal] = useState<boolean>(false);

  // Promote Video Modal State
  const [showPromoteModal, setShowPromoteModal] = useState<boolean>(false);
  const [promoTitle, setPromoTitle] = useState<string>('');
  const [promoVideoUrl, setPromoVideoUrl] = useState<string>('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [promoThumbnail, setPromoThumbnail] = useState<string>('');
  const [promoCategory, setPromoCategory] = useState<Advertisement['category']>('YouTube');
  const [promoDemoBudget, setPromoDemoBudget] = useState<string>('500');
  const [promoRewardPerView, setPromoRewardPerView] = useState<string>('2.50');
  const [promoDuration, setPromoDuration] = useState<string>('15');
  const [promoFundingSource, setPromoFundingSource] = useState<'demo_credit' | 'wallet_balance'>('demo_credit');
  const [promoCtaUrl, setPromoCtaUrl] = useState<string>('');

  if (!currentUser) return null;

  const activeAds = ads.filter((a) => a.status === 'active');
  const userPromotedAds = ads.filter((a) => a.advertiser_id === currentUser.id);
  const categories: Array<'All' | Advertisement['category']> = ['All', 'YouTube', 'Facebook', 'TikTok', 'Instagram'];

  const displayedAds = activeViewMode === 'my_promotions' ? userPromotedAds : activeAds;

  const filteredAds = displayedAds.filter((ad) => {
    const matchesCategory = selectedCategory === 'All' || ad.category === selectedCategory;
    const matchesSearch =
      ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.advertiser_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const dailyProgress = Math.min(
    100,
    Math.round((currentUser.today_earnings / (fraudSettings.daily_earning_limit || 600)) * 100)
  );

  const calculatedBudget = parseFloat(promoDemoBudget) || 500;
  const calculatedReward = parseFloat(promoRewardPerView) || 2.5;
  const estimatedViews = Math.floor(calculatedBudget / calculatedReward);

  const handlePromoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoVideoUrl.trim()) {
      showToast(language === 'bn' ? 'ভিডিও লিংক দিন' : 'Please provide a video link', 'error');
      return;
    }

    const parsed = parseVideoUrl(promoVideoUrl);
    const finalThumb =
      promoThumbnail.trim() ||
      parsed.autoThumbnail ||
      'https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=600&auto=format&fit=crop&q=80';

    const success = promoteUserVideo({
      title: promoTitle.trim() || `${currentUser.name}'s Promoted Video`,
      description: `Promoted by ${currentUser.name}. Watch to earn guaranteed reward.`,
      video_url: promoVideoUrl.trim(),
      thumbnail: finalThumb,
      budget: calculatedBudget,
      reward: calculatedReward,
      duration_seconds: parseInt(promoDuration, 10) || 15,
      category: promoCategory,
      cta_url: promoCtaUrl.trim() || promoVideoUrl.trim(),
      useDemoCredit: promoFundingSource === 'demo_credit',
    });

    if (success) {
      setShowPromoteModal(false);
      setActiveViewMode('my_promotions');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Active Ad Player Modal */}
      {activeAdPlaying && (
        <WatchAdPlayer ad={activeAdPlaying} onClose={() => setActiveAdPlaying(null)} />
      )}

      {/* Hero Welcome & Financial Summary Bento */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Main Available Balance Card */}
        <div className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-900 text-white p-6 shadow-xl border border-emerald-500/20">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <div
                onClick={() => {
                  setTempAvatarUrl(currentUser.avatar || '');
                  setShowProfilePicModal(true);
                }}
                className="relative group cursor-pointer w-11 h-11 rounded-full overflow-hidden border-2 border-emerald-300 shadow-md bg-slate-950 flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                title={language === 'bn' ? 'প্রোফাইল পিক পরিবর্তন করুন' : 'Click to change profile picture'}
              >
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-extrabold text-sm text-emerald-300">
                    {currentUser.name.charAt(0) || 'U'}
                  </span>
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                  <Camera className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5 flex-wrap">
                  <span>{currentUser.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/20 text-emerald-100">
                    {currentUser.role}
                  </span>
                  <button
                    onClick={() => {
                      setTempAvatarUrl(currentUser.avatar || '');
                      setShowProfilePicModal(true);
                    }}
                    className="text-[10px] font-semibold text-emerald-200 hover:text-white bg-black/20 hover:bg-black/40 px-1.5 py-0.5 rounded flex items-center gap-0.5 transition-colors"
                  >
                    <Camera className="w-2.5 h-2.5" />
                    <span>{language === 'bn' ? 'পিক বদলান' : 'Change Pic'}</span>
                  </button>
                </div>
                <span className="text-[11px] font-mono text-emerald-200">
                  {currentUser.phone}
                </span>
              </div>
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5 bg-black/20 px-2.5 py-1 rounded-xl">
              <Wallet className="w-3.5 h-3.5 text-emerald-300" />
              <span>{language === 'bn' ? 'ব্যালেন্স' : 'Wallet'}</span>
            </span>
          </div>

          <div className="mb-4">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-baseline gap-1">
              <span>৳{currentUser.balance.toFixed(2)}</span>
              <span className="text-xs font-normal text-emerald-200">BDT</span>
            </div>
            {currentUser.pending_balance > 0 && (
              <p className="text-xs text-amber-200 mt-1 flex items-center gap-1">
                <span>🕒 {language === 'bn' ? 'পেন্ডিং উইথড্রয়াল:' : 'Pending Withdrawal:'}</span>
                <span className="font-bold">৳{currentUser.pending_balance.toFixed(2)}</span>
              </p>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              id="dash-quick-withdraw-btn"
              onClick={() => setActiveTab('wallet')}
              className="flex-1 min-w-[110px] py-2.5 px-3.5 bg-white text-emerald-900 hover:bg-emerald-50 font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <ArrowUpRight className="w-4 h-4 text-emerald-700" />
              <span>{language === 'bn' ? 'উইথড্র' : 'Withdraw'}</span>
            </button>
            <button
              id="dash-quick-deposit-btn"
              onClick={() => setActiveTab('wallet')}
              className="flex-1 min-w-[110px] py-2.5 px-3.5 bg-white/15 hover:bg-white/20 text-white border border-white/20 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <ArrowDownLeft className="w-4 h-4 text-emerald-300" />
              <span>{language === 'bn' ? 'ডিপোজিট' : 'Deposit'}</span>
            </button>

            {/* PROMOTE VIDEO BUTTON IN HERO */}
            <button
              id="dash-promote-video-btn"
              onClick={() => {
                setShowPromoteModal(true);
              }}
              className="flex-1 min-w-[140px] py-2.5 px-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <Megaphone className="w-4 h-4 text-slate-900" />
              <span>{language === 'bn' ? 'ভিডিও প্রমোট করুন' : 'Promote Video'}</span>
            </button>
          </div>
        </div>

        {/* Today's Earnings Card */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {language === 'bn' ? 'আজকের ইনকাম' : "Today's Earnings"}
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              ৳{currentUser.today_earnings.toFixed(2)}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
              <span>{language === 'bn' ? 'দৈনিক লিমিট' : 'Daily Cap'}</span>
              <span className="font-semibold text-slate-700">
                ৳{currentUser.today_earnings.toFixed(0)} / ৳{fraudSettings.daily_earning_limit}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${dailyProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Ads Watched & Referral Stats */}
        <div className="rounded-3xl bg-white border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {language === 'bn' ? 'মোট অ্যাড দেখা' : 'Ads Watched'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <PlaySquare className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {currentUser.total_ads_watched} <span className="text-xs font-normal text-slate-500">{language === 'bn' ? 'টি' : 'ads'}</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Users className="w-3.5 h-3.5 text-teal-600" />
              <span>{language === 'bn' ? 'রেফারাল কোড:' : 'Referral Code:'}</span>
            </div>
            <button
              onClick={() => setActiveTab('referrals')}
              className="text-xs font-mono font-bold text-teal-700 hover:underline bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-100"
            >
              {currentUser.referral_code}
            </button>
          </div>
        </div>
      </div>

      {/* DAILY LOGIN BONUS SECTION */}
      <DailyRewardCard />

      {/* APP DOWNLOAD / INSTALL CALLOUT BANNER */}
      {fraudSettings.show_download_banner !== false && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-950 p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-emerald-400/25">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0 mt-0.5">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-slate-950 uppercase tracking-wider">
                  {language === 'bn' ? 'অফিসিয়াল অ্যাপ' : 'Official App'}
                </span>
                <span className="text-xs text-emerald-200 font-mono">
                  {fraudSettings.apk_version || 'v2.4.0 Pro'} • {fraudSettings.apk_size_mb || '4.8 MB'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {language === 'bn'
                  ? 'মোবাইলে দ্রুত অ্যাপস ডাউনলোড করুন ও সহজে ইনকাম করুন!'
                  : 'Download & Install Mobile App for 3x Faster Earning!'}
              </h3>
              <p className="text-xs text-emerald-100/80 leading-relaxed">
                {language === 'bn'
                  ? '১-ক্লিকে সরাসরি ফোনে অ্যাপ ইনস্টল করুন বা সরাসরি APK ফাইল ডাউনলোড করার অপশন।'
                  : '1-Click add to home screen or download direct Android APK package.'}
              </p>
            </div>
          </div>

          <button
            id="dash-download-app-banner-btn"
            onClick={() => setShowDownloadAppModal(true)}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-extrabold rounded-2xl text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 shrink-0 transition-all active:scale-95"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{language === 'bn' ? 'অ্যাপস ডাউনলোড করুন (APK)' : 'Download Mobile App (APK)'}</span>
          </button>
        </div>
      )}

      {/* USER PROMOTION CALLOUT BANNER */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-900 via-slate-900 to-indigo-950 p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-teal-500/20">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-400 text-slate-950 uppercase tracking-wider">
              {language === 'bn' ? 'নতুন ফিচার' : 'New Feature'}
            </span>
            <span className="text-xs text-teal-200 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {language === 'bn' ? 'ডেমো অ্যামাউন্ট দিয়ে ফ্রি প্রচার' : 'Free Video Promotion with Demo Amount'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            {language === 'bn'
              ? 'আপনার ইউটিউব বা যেকোনো ভিডিও লিংক ও ডেমো ব্যালেন্স দিয়ে সহজে প্রমোট করুন!'
              : 'Promote Your Own YouTube or Video Links using Demo Credit!'}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {language === 'bn'
              ? 'অন্যান্য সকল ইউজার আপনার ভিডিও দেখে রিওয়ার্ড ইনকাম করবে এবং আপনার ভিউ বাড়বে।'
              : 'Other users will watch your video to earn rewards, driving guaranteed real views to your channel.'}
          </p>
        </div>

        <button
          id="banner-promote-video-btn"
          onClick={() => setShowPromoteModal(true)}
          className="px-5 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold rounded-2xl text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2 shrink-0"
        >
          <Megaphone className="w-4 h-4" />
          <span>{language === 'bn' ? 'ভিডিও প্রমোট করুন (ফ্রি ডেমো)' : 'Promote Video (Demo Amount)'}</span>
        </button>
      </div>

      {/* Available Ads Header & View Mode Switcher */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveViewMode('all_ads')}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
                activeViewMode === 'all_ads'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <PlaySquare className="w-4 h-4 text-emerald-500" />
              <span>{language === 'bn' ? 'চলতি বিজ্ঞাপন সমূহ (Watch & Earn)' : 'Available Video Ads'}</span>
              <span className="ml-1 px-2 py-0.5 text-[10px] rounded-full bg-emerald-100 text-emerald-800 font-extrabold">
                {activeAds.length}
              </span>
            </button>

            <button
              id="my-promotions-tab-btn"
              onClick={() => setActiveViewMode('my_promotions')}
              className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
                activeViewMode === 'my_promotions'
                  ? 'bg-teal-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Megaphone className="w-4 h-4 text-amber-400" />
              <span>{language === 'bn' ? 'আমার প্রমোট করা ভিডিও' : 'My Promoted Videos'}</span>
              {userPromotedAds.length > 0 && (
                <span className="ml-1 px-2 py-0.5 text-[10px] rounded-full bg-amber-400 text-slate-950 font-extrabold">
                  {userPromotedAds.length}
                </span>
              )}
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={language === 'bn' ? 'বিজ্ঞাপন খুঁজুন...' : 'Search campaigns...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? cat === 'YouTube'
                      ? 'bg-red-600 text-white shadow-sm shadow-red-600/20'
                      : cat === 'Facebook'
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                      : cat === 'TikTok'
                      ? 'bg-slate-950 text-white shadow-sm'
                      : cat === 'Instagram'
                      ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-sm'
                      : 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat === 'YouTube' && <span className="w-2 h-2 rounded-full bg-red-400" />}
                {cat === 'Facebook' && <span className="w-2 h-2 rounded-full bg-blue-400" />}
                {cat === 'TikTok' && <span className="w-2 h-2 rounded-full bg-slate-900" />}
                {cat === 'Instagram' && <span className="w-2 h-2 rounded-full bg-pink-500" />}
                <span>
                  {cat === 'All'
                    ? language === 'bn'
                      ? 'সকল ক্যাটাগরি'
                      : 'All Categories'
                    : cat === 'YouTube'
                    ? language === 'bn'
                      ? 'ইউটিউব'
                      : 'YouTube'
                    : cat === 'Facebook'
                    ? language === 'bn'
                      ? 'ফেসবুক'
                      : 'Facebook'
                    : cat === 'TikTok'
                    ? language === 'bn'
                      ? 'টিকটক'
                      : 'TikTok'
                    : language === 'bn'
                    ? 'ইনস্টাগ্রাম'
                    : 'Instagram'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ads Grid */}
      {filteredAds.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-200/80 p-8 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            {activeViewMode === 'my_promotions' ? <Megaphone className="w-6 h-6" /> : <PlaySquare className="w-6 h-6" />}
          </div>
          <h3 className="font-bold text-slate-800 text-sm">
            {activeViewMode === 'my_promotions'
              ? language === 'bn'
                ? 'আপনি এখনও কোনো ভিডিও প্রমোট করেননি'
                : 'You have not promoted any videos yet'
              : language === 'bn'
              ? 'কোনো বিজ্ঞাপন পাওয়া যায়নি'
              : 'No ads found'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeViewMode === 'my_promotions'
              ? language === 'bn'
                ? 'ডেমো অ্যামাউন্ট বা ওয়ালেট দিয়ে আপনার ইউটিউব বা যেকোনো ভিডিও লিংক প্রমোট করুন।'
                : 'Promote your YouTube or direct video link now using free demo credit.'
              : language === 'bn'
              ? 'অন্য কোনো ক্যাটাগরি নির্বাচন করুন অথবা নতুন ক্যাম্পেইন আসা পর্যন্ত অপেক্ষা করুন।'
              : 'Try selecting another category or check back shortly for new sponsor campaigns.'}
          </p>

          {activeViewMode === 'my_promotions' && (
            <button
              onClick={() => setShowPromoteModal(true)}
              className="mt-2 px-5 py-2.5 bg-teal-800 text-white text-xs font-bold rounded-xl shadow-md hover:bg-teal-700 transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'bn' ? 'প্রথম ভিডিও প্রমোট করুন' : 'Promote Your First Video'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAds.map((ad: Advertisement) => (
            <div
              key={ad.id}
              id={`ad-card-${ad.id}`}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              {/* Card Image / Thumbnail Header */}
              <div className="relative aspect-video bg-slate-100 overflow-hidden">
                <img
                  src={ad.thumbnail}
                  alt={ad.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                {/* Top badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[10.5px] font-extrabold uppercase tracking-wider shadow-sm flex items-center gap-1 ${
                      ad.category === 'YouTube'
                        ? 'bg-red-600 text-white'
                        : ad.category === 'Facebook'
                        ? 'bg-blue-600 text-white'
                        : ad.category === 'TikTok'
                        ? 'bg-slate-950 text-white border border-slate-700'
                        : 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white'
                    }`}
                  >
                    <span>{ad.category}</span>
                  </span>
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs shadow-md">
                    <Coins className="w-3.5 h-3.5" />
                    <span>৳{ad.reward.toFixed(2)}</span>
                  </div>
                </div>

                {/* Bottom video duration & advertiser */}
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-[11px] font-medium">
                  <span className="truncate drop-shadow-sm font-semibold">{ad.advertiser_name}</span>
                  <span className="flex items-center gap-1 bg-black/60 px-2 py-0.5 rounded-md font-mono text-[10px]">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    {ad.duration_seconds}s
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm line-clamp-2 mb-1.5 leading-snug group-hover:text-emerald-700 transition-colors">
                    {ad.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                    {ad.description}
                  </p>
                </div>

                {/* Card Footer with Watch Ad CTA */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500">
                    <span className="font-medium">{ad.completed_views}</span> / <span className="font-bold">{ad.max_views}</span> {language === 'bn' ? 'ভিউ' : 'views'}
                  </div>

                  <button
                    id={`watch-ad-btn-${ad.id}`}
                    onClick={() => setActiveAdPlaying(ad)}
                    className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap"
                  >
                    <PlaySquare className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'বিজ্ঞাপন দেখুন' : 'Watch Ad'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Safety & Compliance info footer */}
      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/70 p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-900 leading-relaxed">
          <span className="font-bold">{language === 'bn' ? 'সিকিউরিটি পলিসি:' : 'Security & Earning Policy:'} </span>
          {language === 'bn'
            ? 'প্রতিটি ভিউ কৃত্রিম বুদ্ধিমত্তা ও ডিভাইস মনিটরিং দ্বারা যাচাইকৃত। অটো-ক্লিকার বা কোনো বট ব্যবহার করলে একাউন্ট স্বয়ংক্রিয়ভাবে সাসপেন্ড হবে।'
            : 'All video views are anti-fraud verified. Automated bots or simulated clicks result in instant account termination.'}
        </div>
      </div>

      {/* USER PROMOTE VIDEO MODAL */}
      {showPromoteModal && (
        <div
          id="user-promote-video-modal"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-2xl shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 shadow-md">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base sm:text-lg">
                    {language === 'bn' ? 'নিজের ভিডিও প্রমোট করুন' : 'Promote Your Video with Link'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'লিংক এবং ডেমো ব্যালেন্স দিয়ে ইনস্ট্যান্ট ক্যাম্পেইন তৈরি করুন।'
                      : 'Create an instant video campaign using a video link and demo amount.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPromoteModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePromoteSubmit} className="space-y-4 text-xs">
              {/* VIDEO URL INPUT & SAMPLES */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-teal-600" />
                    <span>{language === 'bn' ? 'ভিডিও লিংক (YouTube / MP4 / Vimeo)' : 'Video Link (YouTube / MP4 / Vimeo)'}</span>
                  </label>
                  <span className="text-[11px] text-teal-700 font-mono font-semibold">
                    {parseVideoUrl(promoVideoUrl).type.toUpperCase()}
                  </span>
                </div>

                <input
                  id="promo-video-url-input"
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=... or https://example.com/video.mp4"
                  value={promoVideoUrl}
                  onChange={(e) => {
                    const newUrl = e.target.value;
                    setPromoVideoUrl(newUrl);
                    const parsed = parseVideoUrl(newUrl);
                    if (parsed.autoThumbnail && !promoThumbnail) {
                      setPromoThumbnail(parsed.autoThumbnail);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-teal-600 focus:bg-white transition-all shadow-2xs"
                />

                {/* Quick 1-click sample presets */}
                <div className="pt-1">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{language === 'bn' ? 'দ্রুত স্যাম্পল ভিডিও সিলেক্ট করুন:' : 'Quick Sample Video Presets:'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_PROMO_VIDEOS.map((sample) => (
                      <button
                        key={sample.title}
                        type="button"
                        onClick={() => {
                          setPromoVideoUrl(sample.url);
                          setPromoThumbnail(sample.thumbnail);
                          setPromoTitle(sample.title);
                          setPromoCategory(sample.category);
                          setPromoDuration(sample.duration.toString());
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-amber-50 hover:border-amber-200 text-slate-700 hover:text-slate-900 rounded-lg text-[10.5px] font-medium border border-slate-200 transition-colors"
                      >
                        {sample.tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* LIVE VIDEO PREVIEW */}
              {promoVideoUrl && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3 text-white space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-bold text-amber-400 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'ভিডিও প্রিভিউ' : 'Live Player Preview'}
                    </span>
                    <span>{parseVideoUrl(promoVideoUrl).type}</span>
                  </div>
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-44 mx-auto">
                    {parseVideoUrl(promoVideoUrl).type === 'youtube' ? (
                      <iframe
                        src={parseVideoUrl(promoVideoUrl).embedUrl}
                        title="Promo Preview"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    ) : (
                      <video
                        src={promoVideoUrl}
                        controls
                        className="w-full h-full object-contain"
                        poster={promoThumbnail}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* TITLE & CATEGORY */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ভিডিও শিরোনাম / নাম' : 'Video Title / Campaign Name'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. My Amazing Vlog / Product Demo"
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={promoCategory}
                    onChange={(e) => setPromoCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="YouTube">🔴 {language === 'bn' ? 'ইউটিউব (YouTube)' : 'YouTube'}</option>
                    <option value="Facebook">🔵 {language === 'bn' ? 'ফেসবুক (Facebook)' : 'Facebook'}</option>
                    <option value="TikTok">⚫ {language === 'bn' ? 'টিকটক (TikTok)' : 'TikTok'}</option>
                    <option value="Instagram">🟣 {language === 'bn' ? 'ইনস্টাগ্রাম (Instagram)' : 'Instagram'}</option>
                  </select>
                </div>
              </div>

              {/* DEMO AMOUNT & FUNDING SOURCE */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                      <Coins className="w-3.5 h-3.5 text-amber-600" />
                      {language === 'bn' ? 'প্রমোশন বাজেট / ডেমো অ্যামাউন্ট (৳)' : 'Promotion Budget / Demo Amount (৳)'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {language === 'bn'
                        ? 'ডেমো অ্যামাউন্ট দিয়ে ফ্রিতে ভিডিও প্রমোট ও ভিউ টেস্ট করুন।'
                        : 'Use demo balance for instant free campaign testing.'}
                    </span>
                  </div>

                  {/* Funding Source Selector */}
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPromoFundingSource('demo_credit')}
                      className={`px-2.5 py-1 rounded-lg font-bold border transition-all ${
                        promoFundingSource === 'demo_credit'
                          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {language === 'bn' ? 'ফ্রি ডেমো ক্রেডিট (৳)' : 'Free Demo Credit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromoFundingSource('wallet_balance')}
                      className={`px-2.5 py-1 rounded-lg font-bold border transition-all ${
                        promoFundingSource === 'wallet_balance'
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {language === 'bn' ? `ওয়ালেট (৳${currentUser.balance.toFixed(0)})` : `Wallet (৳${currentUser.balance.toFixed(0)})`}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="50"
                    min="50"
                    max="10000"
                    required
                    value={promoDemoBudget}
                    onChange={(e) => setPromoDemoBudget(e.target.value)}
                    className="w-36 px-3 py-2 bg-white border border-amber-300 rounded-xl text-sm font-extrabold text-slate-900 focus:outline-none"
                  />
                  {/* Preset Demo Budget Buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {['200', '500', '1000', '2500'].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setPromoDemoBudget(amt)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          promoDemoBudget === amt
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        ৳{amt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Estimate Banner */}
                <div className="flex items-center justify-between text-xs bg-white/90 rounded-xl p-2.5 border border-amber-200">
                  <span className="text-slate-600">
                    {language === 'bn' ? 'প্রত্যাশিত ভিউ সংখ্যা:' : 'Guaranteed Views:'}
                  </span>
                  <span className="font-bold text-emerald-800 text-sm">
                    {estimatedViews} {language === 'bn' ? 'টি রিয়েল ভিউ' : 'Real Views'}
                  </span>
                </div>
              </div>

              {/* REWARD PER VIEW & DURATION */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'প্রতি ভিউ রিওয়ার্ড (৳)' : 'Reward per View (৳)'}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={promoRewardPerView}
                    onChange={(e) => setPromoRewardPerView(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ভিডিও দেখার সময় (সেকেন্ড)' : 'Watch Duration (seconds)'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    required
                    value={promoDuration}
                    onChange={(e) => setPromoDuration(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* CTA LINK (OPTIONAL) */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'ওয়েবসাইট বা চ্যানেল লিংক (ঐচ্ছিক)' : 'Channel / Website Link (Optional)'}
                </label>
                <input
                  type="url"
                  placeholder="https://youtube.com/@mychannel"
                  value={promoCtaUrl}
                  onChange={(e) => setPromoCtaUrl(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPromoteModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  id="submit-user-promo-btn"
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-teal-700 hover:from-amber-300 hover:to-teal-600 text-slate-950 font-extrabold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Megaphone className="w-4 h-4 text-slate-900" />
                  <span>{language === 'bn' ? 'ভিডিও প্রমোট শুরু করুন' : 'Launch Video Promotion'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER PROFILE PICTURE / AVATAR MODAL */}
      {showProfilePicModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">
                    {language === 'bn' ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Update Profile Picture'}
                  </h4>
                  <p className="text-xs text-slate-500">{currentUser.name}</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfilePicModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Live Preview */}
            <div className="flex items-center gap-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-500 bg-white shadow-sm shrink-0 flex items-center justify-center">
                {tempAvatarUrl ? (
                  <img src={tempAvatarUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-slate-600">
                    {currentUser.name.charAt(0) || 'U'}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800">
                  {language === 'bn' ? 'বর্তমান প্রিভিউ' : 'Live Preview'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {tempAvatarUrl
                    ? language === 'bn' ? 'ছবি সিলেক্ট হয়েছে' : 'Picture selected'
                    : language === 'bn' ? 'কোনো ছবি নেই' : 'No photo'}
                </div>
                {tempAvatarUrl && (
                  <button
                    type="button"
                    onClick={() => setTempAvatarUrl('')}
                    className="text-[10.5px] font-bold text-rose-600 hover:text-rose-800 mt-1 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{language === 'bn' ? 'ছবি মুছুন' : 'Remove photo'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Ready Presets */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'bn' ? 'রেডিমেড অ্যাভাটার থেকে বেছে নিন:' : 'Choose from Ready Presets:'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {USER_AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTempAvatarUrl(preset.url)}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                      tempAvatarUrl === preset.url
                        ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-white">
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[10px] font-medium text-slate-700 truncate w-full">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload from Device */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-emerald-600" />
                <span>{language === 'bn' ? 'ডিভাইস থেকে নিজের ছবি আপলোড করুন:' : 'Upload from Device:'}</span>
              </label>
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-white hover:bg-slate-100 border border-dashed border-slate-300 hover:border-emerald-500 rounded-xl cursor-pointer transition-colors text-xs font-bold text-slate-700">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>{avatarUploading ? 'আপলোড হচ্ছে...' : language === 'bn' ? 'গ্যালারি থেকে ফটো বাছাই করুন' : 'Choose Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 2 * 1024 * 1024) {
                      showToast(language === 'bn' ? 'ছবির সাইজ ২MB এর কম হতে হবে' : 'Image size must be under 2MB', 'error');
                      return;
                    }
                    setAvatarUploading(true);
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const result = event.target?.result as string;
                      setTempAvatarUrl(result);
                      setAvatarUploading(false);
                      showToast(language === 'bn' ? 'ছবি লোড হয়েছে' : 'Image loaded', 'success');
                    };
                    reader.onerror = () => {
                      showToast('Failed to load image', 'error');
                      setAvatarUploading(false);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>

            {/* Direct URL */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'অথবা সরাসরি ছবির URL লিংক দিন:' : 'Or Paste Direct Image URL:'}
              </label>
              <input
                type="url"
                placeholder="https://example.com/my-photo.jpg"
                value={tempAvatarUrl}
                onChange={(e) => setTempAvatarUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProfilePicModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUserAvatar(currentUser.id, tempAvatarUrl.trim());
                  setShowProfilePicModal(false);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Check className="w-3.5 h-3.5 text-white" />
                <span>{language === 'bn' ? 'ছবি সেভ করুন' : 'Save Picture'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* App Download Modal */}
      <DownloadAppModal
        isOpen={showDownloadAppModal}
        onClose={() => setShowDownloadAppModal(false)}
      />
    </div>
  );
};
