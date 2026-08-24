import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { User, Advertisement, Deposit, Withdrawal, UserStatus, FraudSettings } from '../types';
import { parseVideoUrl, SAMPLE_PROMO_VIDEOS } from '../utils/videoUtils';
import appLogo from '../assets/logo.jpg';
import { CategoryLogo } from './CategoryBrand';
import { PaymentGatewayLogo } from './PaymentGatewayLogo';
import {
  ShieldCheck,
  Users,
  Megaphone,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
  Coins,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Settings,
  Lock,
  Unlock,
  Plus,
  Minus,
  Eye,
  Sliders,
  DollarSign,
  Smartphone,
  CreditCard,
  CheckCheck,
  Layers,
  Link as LinkIcon,
  Edit2,
  Play,
  ExternalLink,
  Sparkles,
  Video,
  Copy,
  Check,
  Camera,
  Image,
  Upload,
  Palette,
  RefreshCw,
  Trash2,
  Download,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

const AVATAR_PRESETS = [
  { label: 'Boy 1 (Smart)', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80' },
  { label: 'Girl 1 (Pro)', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80' },
  { label: 'Boy 2 (Tech)', url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&auto=format&fit=crop&q=80' },
  { label: 'Boy 3 (Youth)', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' },
  { label: 'Girl 2 (Creator)', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { label: 'Boy 4 (BD VIP)', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80' },
  { label: 'Leader / Boss', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80' },
  { label: 'Girl 3 (Fashion)', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80' },
];

const APP_LOGO_PRESETS = [
  { label: 'Wall Ad Marketing Official 3D', url: appLogo },
  { label: 'Gold Crown Pay', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=250&auto=format&fit=crop&q=80' },
  { label: 'Video Play Earning', url: 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=250&auto=format&fit=crop&q=80' },
  { label: 'Digital Diamond Coin', url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=250&auto=format&fit=crop&q=80' },
  { label: 'Crypto & Cash Shield', url: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=250&auto=format&fit=crop&q=80' },
];

export const AdminPanel: React.FC = () => {
  const {
    currentUser,
    users,
    ads,
    deposits,
    withdrawals,
    transactions,
    fraudSettings,
    language,
    updateUserStatus,
    updateUserAvatar,
    adjustUserBalance,
    updateCampaignStatus,
    updateAd,
    setActiveAdPlaying,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    updateFraudSettings,
    resetAllData,
    deleteUser,
    showToast,
  } = useApp();

  const [adminTab, setAdminTab] = useState<'overview' | 'users' | 'ads' | 'deposits' | 'withdrawals' | 'gateways' | 'security' | 'branding'>('overview');
  const [showResetConfirmModal, setShowResetConfirmModal] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [gatewayPreviewTab, setGatewayPreviewTab] = useState<'bkash' | 'nagad' | 'rocket'>('bkash');
  const [gatewayCopiedTest, setGatewayCopiedTest] = useState<string | null>(null);

  // User search & balance modal
  const [userSearch, setUserSearch] = useState('');
  const [selectedUserForBal, setSelectedUserForBal] = useState<User | null>(null);
  const [adjAmount, setAdjAmount] = useState<string>('');
  const [adjReason, setAdjReason] = useState<string>('');
  const [adjType, setAdjType] = useState<'add' | 'deduct'>('add');

  // User Avatar / Pic Modal State
  const [selectedUserForAvatar, setSelectedUserForAvatar] = useState<User | null>(null);
  const [userAvatarInputUrl, setUserAvatarInputUrl] = useState<string>('');
  const [avatarUploadLoading, setAvatarUploadLoading] = useState<boolean>(false);

  // App Logo & Branding State
  const [brandAppName, setBrandAppName] = useState<string>(fraudSettings.app_name || 'Wall Ad Marketing');
  const [brandAppTagline, setBrandAppTagline] = useState<string>(fraudSettings.app_tagline || 'ওয়াচ অ্যাড & আর্ন প্ল্যাটফর্ম');
  const [brandAppLogoUrl, setBrandAppLogoUrl] = useState<string>(fraudSettings.app_logo_url || '');
  const [brandAppBadge, setBrandAppBadge] = useState<string>(fraudSettings.app_badge_text || 'PRO BD');
  const [logoUploadLoading, setLogoUploadLoading] = useState<boolean>(false);

  // APK & App Download Settings State
  const [apkDownloadUrl, setApkDownloadUrl] = useState<string>(fraudSettings.apk_download_url || '');
  const [apkVersion, setApkVersion] = useState<string>(fraudSettings.apk_version || 'v2.4.0 Pro');
  const [apkSizeMb, setApkSizeMb] = useState<string>(fraudSettings.apk_size_mb || '4.8 MB');
  const [showDownloadBanner, setShowDownloadBanner] = useState<boolean>(fraudSettings.show_download_banner !== false);

  // Ad Search & Edit Video Link State
  const [adSearch, setAdSearch] = useState('');
  const [adFilterStatus, setAdFilterStatus] = useState<string>('all');
  const [editingAd, setEditingAd] = useState<Advertisement | null>(null);
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editThumbnail, setEditThumbnail] = useState('');
  const [editCtaUrl, setEditCtaUrl] = useState('');
  const [editCtaText, setEditCtaText] = useState('');
  const [editReward, setEditReward] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editCategory, setEditCategory] = useState<Advertisement['category']>('YouTube');

  // Admin New Video Ad Modal
  const [showAddAdModal, setShowAddAdModal] = useState(false);
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdVideoUrl, setNewAdVideoUrl] = useState('');
  const [newAdThumbnail, setNewAdThumbnail] = useState('');
  const [newAdReward, setNewAdReward] = useState('2.50');
  const [newAdDuration, setNewAdDuration] = useState('15');
  const [newAdBudget, setNewAdBudget] = useState('1000');
  const [newAdCategory, setNewAdCategory] = useState<Advertisement['category']>('YouTube');
  const [newAdCta, setNewAdCta] = useState('');

  // Withdrawal approval state
  const [payoutTrxInputs, setPayoutTrxInputs] = useState<Record<string, string>>({});

  // Security settings draft
  const [secDailyLimit, setSecDailyLimit] = useState(fraudSettings.daily_earning_limit.toString());
  const [secDailyAds, setSecDailyAds] = useState(fraudSettings.daily_ads_limit.toString());
  const [secDailyBonus, setSecDailyBonus] = useState((fraudSettings.daily_bonus_amount || 5).toString());
  const [secMinWatch, setSecMinWatch] = useState(fraudSettings.min_watch_percent.toString());
  const [secMinWdr, setSecMinWdr] = useState(fraudSettings.min_withdrawal_amount.toString());
  const [secWdrFee, setSecWdrFee] = useState(fraudSettings.withdrawal_fee_percent.toString());
  const [secCaptcha, setSecCaptcha] = useState(fraudSettings.enable_captcha_verification);
  const [secTabFocus, setSecTabFocus] = useState(fraudSettings.enable_tab_focus_enforcement);
  const [bkashNumber, setBkashNumber] = useState(fraudSettings.admin_deposit_numbers?.bkash || '');
  const [nagadNumber, setNagadNumber] = useState(fraudSettings.admin_deposit_numbers?.nagad || '');
  const [rocketNumber, setRocketNumber] = useState(fraudSettings.admin_deposit_numbers?.rocket || '');

  useEffect(() => {
    if (fraudSettings.admin_deposit_numbers) {
      setBkashNumber(fraudSettings.admin_deposit_numbers.bkash || '');
      setNagadNumber(fraudSettings.admin_deposit_numbers.nagad || '');
      setRocketNumber(fraudSettings.admin_deposit_numbers.rocket || '');
    }
  }, [fraudSettings.admin_deposit_numbers]);

  // Platform KPIs
  const totalUsersCount = users.filter((u) => u.role === 'user').length;
  const totalAdvertisersCount = users.filter((u) => u.role === 'advertiser').length;
  const activeCampaignsCount = ads.filter((a) => a.status === 'active').length;
  const pendingCampaignsCount = ads.filter((a) => a.status === 'pending').length;

  const totalDepositsSum = deposits
    .filter((d) => d.status === 'approved')
    .reduce((acc, d) => acc + d.amount, 0);

  const totalWithdrawalsSum = withdrawals
    .filter((w) => w.status === 'approved')
    .reduce((acc, w) => acc + w.amount, 0);

  const totalRewardsDistributed = transactions
    .filter((t) => t.type === 'ad_reward' || t.type === 'referral_bonus')
    .reduce((acc, t) => acc + t.amount, 0);

  // Platform profit = (Deposits - Withdrawals - User Balances) + Withdrawal Fees
  const platformRevenue = Math.max(0, totalDepositsSum - totalWithdrawalsSum);

  const pendingDeposits = deposits.filter((d) => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch) ||
      u.referral_code.toLowerCase().includes(userSearch.toLowerCase())
  );

  const handleAdjustBalanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForBal) return;
    const amt = parseFloat(adjAmount);
    if (!amt || amt <= 0) {
      showToast('Enter valid adjustment amount', 'error');
      return;
    }
    const finalAmt = adjType === 'add' ? amt : -amt;
    adjustUserBalance(selectedUserForBal.id, finalAmt, adjReason || 'Admin Manual Adjustment');
    setSelectedUserForBal(null);
    setAdjAmount('');
    setAdjReason('');
  };

  const handleSaveDepositNumbers = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (currentUser?.role !== 'admin') {
      showToast(
        language === 'bn'
          ? 'শুধুমাত্র অ্যাডমিন ডিপোজিট নম্বর পরিবর্তন করতে পারেন।'
          : 'Unauthorized: Only admin can change deposit numbers.',
        'error'
      );
      return;
    }
    updateFraudSettings({
      admin_deposit_numbers: {
        bkash: bkashNumber.trim(),
        nagad: nagadNumber.trim(),
        rocket: rocketNumber.trim(),
      },
    });
    showToast(
      language === 'bn'
        ? 'বিকাশ, নগদ ও রকেট অফিসিয়াল নম্বর সফলভাবে সংরক্ষিত এবং অ্যাপসে লাইভ হয়েছে!'
        : 'bKash, Nagad & Rocket official numbers saved and published live!',
      'success'
    );
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    updateFraudSettings({
      daily_earning_limit: parseFloat(secDailyLimit) || 600,
      daily_ads_limit: parseInt(secDailyAds, 10) || 40,
      daily_bonus_amount: parseFloat(secDailyBonus) || 5.0,
      min_watch_percent: parseInt(secMinWatch, 10) || 90,
      min_withdrawal_amount: parseFloat(secMinWdr) || 100,
      withdrawal_fee_percent: parseFloat(secWdrFee) || 1.85,
      enable_captcha_verification: secCaptcha,
      enable_tab_focus_enforcement: secTabFocus,
      admin_deposit_numbers: {
        bkash: bkashNumber.trim(),
        nagad: nagadNumber.trim(),
        rocket: rocketNumber.trim(),
      },
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Admin Top Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-6 shadow-xl border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 shadow-md shadow-amber-500/20 bg-slate-950 flex items-center justify-center shrink-0">
            <img src={appLogo} alt="Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight">
                {language === 'bn' ? 'মাস্টার অ্যাডমিন কন্ট্রোল সেন্টার' : 'Master Admin Control Center'}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-rose-500 text-white shadow-xs">
                SUPER ADMIN
              </span>
            </div>
            <p className="text-xs text-rose-200/70 mt-0.5">
              {language === 'bn'
                ? 'ইউজার নিয়ন্ত্রণ, বিজ্ঞাপন অনুমোদন, বিকাশ/নগদ ডিপোজিট ও উইথড্রয়াল প্রসেসিং।'
                : 'Manage users, verify deposits, execute payouts, approve ads & enforce fraud protection.'}
            </p>
          </div>
        </div>

        {/* Quick Pending Counter Pill, Gateway Numbers & Factory Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAdminTab('gateways')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${
              adminTab === 'gateways'
                ? 'bg-gradient-to-r from-pink-600 via-orange-600 to-purple-600 text-white shadow-md ring-2 ring-white/20'
                : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
            }`}
            title={language === 'bn' ? 'বিকাশ, নগদ ও রকেট পেমেন্ট নম্বর পরিবর্তন ও সেট করুন' : 'Change bKash, Nagad & Rocket Numbers'}
          >
            <Smartphone className="w-3.5 h-3.5 text-pink-300" />
            <span>{language === 'bn' ? 'বিকাশ/নগদ/রকেট নম্বর' : 'bKash/Nagad Numbers'}</span>
          </button>
          {pendingWithdrawals.length > 0 && (
            <button
              onClick={() => setAdminTab('withdrawals')}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 animate-pulse"
            >
              <span>{pendingWithdrawals.length} Pending Payouts</span>
            </button>
          )}
          {pendingDeposits.length > 0 && (
            <button
              onClick={() => setAdminTab('deposits')}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
            >
              <span>{pendingDeposits.length} Pending Deposits</span>
            </button>
          )}
          <button
            onClick={() => setShowResetConfirmModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white border border-rose-400/40 text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            title={language === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট ও ডিফল্ট ডেমো রিস্টোর' : 'Factory Data Reset & Restore Demo'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'bn' ? 'ফ্যাক্টরি রিসেট' : 'Factory Reset'}</span>
          </button>
        </div>
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        {[
          { id: 'overview', labelBn: 'ড্যাশবোর্ড', labelEn: 'Overview', icon: TrendingUp },
          { id: 'users', labelBn: 'ইউজার ও প্রোফাইল ছবি', labelEn: 'Users & Pic', icon: Users, badge: users.length },
          { id: 'ads', labelBn: 'বিজ্ঞাপন ক্যাম্পেইন', labelEn: 'Ads Review', icon: Megaphone, badge: pendingCampaignsCount || undefined },
          { id: 'deposits', labelBn: 'ডিপোজিট অনুমোদন', labelEn: 'Deposits', icon: ArrowDownLeft, badge: pendingDeposits.length || undefined },
          { id: 'withdrawals', labelBn: 'উইথড্রয়াল প্রসেসিং', labelEn: 'Withdrawals', icon: ArrowUpRight, badge: pendingWithdrawals.length || undefined },
          { id: 'gateways', labelBn: 'বিকাশ/নগদ/রকেট নম্বর', labelEn: 'bKash/Nagad/Rocket', icon: Smartphone },
          { id: 'security', labelBn: 'অ্যান্টি-ফ্রড সেটিংস', labelEn: 'Security & Limits', icon: Sliders },
          { id: 'branding', labelBn: 'অ্যাপ লোগো ও ছবি', labelEn: 'App Logo & Pic', icon: Palette },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id as typeof adminTab)}
              className={`py-2 px-3.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? tab.labelBn : tab.labelEn}</span>
              {tab.badge !== undefined && (
                <span className="ml-1 px-1.5 py-0.2 bg-rose-500 text-white text-[10px] rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW DASHBOARD */}
      {adminTab === 'overview' && (
        <div className="space-y-6">
          {/* Master 8-Metric Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'মোট ইউজার' : 'Total Users'}</span>
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{totalUsersCount}</div>
              <div className="text-[11px] text-slate-400 mt-1">{users.filter((u) => u.status === 'active').length} {language === 'bn' ? 'সক্রিয়' : 'active'}</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'বিজ্ঞাপনদাতা' : 'Advertisers'}</span>
                <Megaphone className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{totalAdvertisersCount}</div>
              <div className="text-[11px] text-purple-600 font-semibold mt-1">{activeCampaignsCount} live ads</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'মোট ডিপোজিট' : 'Total Deposits'}</span>
                <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-700">৳{totalDepositsSum.toFixed(2)}</div>
              <div className="text-[11px] text-slate-400 mt-1">{deposits.length} total tx</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'মোট উইথড্রয়াল' : 'Total Payouts'}</span>
                <ArrowUpRight className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">৳{totalWithdrawalsSum.toFixed(2)}</div>
              <div className="text-[11px] text-slate-400 mt-1">{withdrawals.length} total payouts</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'বিতরণকৃত রিওয়ার্ড' : 'Rewards Paid'}</span>
                <Coins className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">৳{totalRewardsDistributed.toFixed(2)}</div>
              <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? 'বিজ্ঞাপন ও রেফারাল' : 'Ads & Referrals'}</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'চলমান ক্যাম্পেইন' : 'Active Ads'}</span>
                <Layers className="w-4 h-4 text-teal-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{activeCampaignsCount}</div>
              <div className="text-[11px] text-amber-600 font-semibold mt-1">{pendingCampaignsCount} pending review</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'সাসপেন্ড / ফ্ল্যাগড' : 'Flagged Bots'}</span>
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-extrabold text-rose-600">
                {users.filter((u) => u.status === 'flagged' || u.status === 'suspended').length}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? 'অটো-ডিটেক্টেড' : 'Anti-cheat auto'}</div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-emerald-700 text-white shadow-md border border-emerald-600">
              <div className="flex items-center justify-between text-emerald-200 text-xs font-semibold uppercase mb-1">
                <span>{language === 'bn' ? 'প্ল্যাটফর্ম রেভিনিউ' : 'Platform Revenue'}</span>
                <DollarSign className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="text-2xl font-extrabold">৳{platformRevenue.toFixed(2)}</div>
              <div className="text-[11px] text-emerald-200 mt-1">{language === 'bn' ? 'মোট সংরক্ষিত মার্জিন' : 'Net Liquidity'}</div>
            </div>
          </div>

          {/* Quick Pending Queues Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pending Deposits Box */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                  <span>{language === 'bn' ? 'পেন্ডিং ডিপোজিট রিকোয়েস্ট' : 'Pending Deposit Approvals'}</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {pendingDeposits.length}
                </span>
              </div>

              {pendingDeposits.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  {language === 'bn' ? 'কোনো অপেক্ষমাণ ডিপোজিট নেই' : 'No pending deposits'}
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingDeposits.map((dep) => (
                    <div
                      key={dep.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {dep.user_name} <span className="font-mono text-slate-500">({dep.user_phone})</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          <span className="uppercase font-bold text-emerald-700">{dep.method}</span> • TrxID: {dep.transaction_id}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">৳{dep.amount}</span>
                        <button
                          onClick={() => approveDeposit(dep.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                        >
                          {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                        </button>
                        <button
                          onClick={() => rejectDeposit(dep.id)}
                          className="px-2 py-1 bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-700 rounded-lg font-bold text-[11px]"
                        >
                          {language === 'bn' ? 'বাতিল' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Withdrawals Box */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4 text-rose-600" />
                  <span>{language === 'bn' ? 'পেন্ডিং উইথড্রয়াল পেআউট' : 'Pending Withdrawal Payouts'}</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                  {pendingWithdrawals.length}
                </span>
              </div>

              {pendingWithdrawals.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  {language === 'bn' ? 'কোনো অপেক্ষমাণ উইথড্রয়াল নেই' : 'No pending withdrawals'}
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingWithdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {w.user_name} • <span className="uppercase text-pink-700 font-extrabold">{w.method}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono">
                          {language === 'bn' ? 'নম্বর:' : 'A/C:'} <span className="font-bold text-slate-900">{w.account_number}</span> ({w.account_type})
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <div className="text-right mr-1">
                          <div className="font-extrabold text-sm text-slate-900">৳{w.amount}</div>
                          <div className="text-[10px] text-slate-400">Net: ৳{w.final_amount}</div>
                        </div>
                        <button
                          onClick={() => approveWithdrawal(w.id, 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase())}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                        >
                          {language === 'bn' ? 'পেআউট সম্পন্ন' : 'Pay & Approve'}
                        </button>
                        <button
                          onClick={() => rejectWithdrawal(w.id, 'Information mismatch')}
                          className="px-2 py-1 bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-700 rounded-lg font-bold text-[11px]"
                        >
                          {language === 'bn' ? 'রিজেক্ট' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. USER MANAGEMENT */}
      {adminTab === 'users' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {language === 'bn' ? 'ইউজার তালিকা ও নিয়ন্ত্রণ' : 'User Accounts Directory'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'bn'
                  ? 'ব্যবহারকারীর ব্যালেন্স পরিবর্তন, স্ট্যাটাস সাসপেন্ড বা অ্যাক্টিভ করুন।'
                  : 'Search users, adjust wallets, ban bot accounts or inspect activity logs.'}
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={language === 'bn' ? 'নাম, ফোন বা রেফারাল কোড...' : 'Search by name, phone...'}
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-3">{language === 'bn' ? 'ইউজার' : 'User'}</th>
                  <th className="p-3">{language === 'bn' ? 'ফোন / ডিভাইস' : 'Phone / Device'}</th>
                  <th className="p-3">{language === 'bn' ? 'রোল' : 'Role'}</th>
                  <th className="p-3">{language === 'bn' ? 'ব্যালেন্স' : 'Balance'}</th>
                  <th className="p-3">{language === 'bn' ? 'অ্যাড দেখা' : 'Ads Watched'}</th>
                  <th className="p-3">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th className="p-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="relative group/pic cursor-pointer shrink-0"
                          onClick={() => {
                            setSelectedUserForAvatar(u);
                            setUserAvatarInputUrl(u.avatar || '');
                          }}
                          title={language === 'bn' ? 'ছবি পরিবর্তন করুন' : 'Click to change picture'}
                        >
                          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 flex items-center justify-center shadow-xs group-hover/pic:border-teal-500 transition-colors">
                            {u.avatar ? (
                              <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-extrabold text-slate-600 text-xs">
                                {u.name.charAt(0) || 'U'}
                              </span>
                            )}
                          </div>
                          <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover/pic:opacity-100 flex items-center justify-center transition-opacity text-white">
                            <Camera className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                            <span className="truncate">{u.name}</span>
                            <button
                              onClick={() => {
                                setSelectedUserForAvatar(u);
                                setUserAvatarInputUrl(u.avatar || '');
                              }}
                              className="text-[10.5px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-1.5 py-0.5 rounded-md border border-teal-200/80 flex items-center gap-0.5 transition-colors"
                              title="Change user picture"
                            >
                              <Camera className="w-2.5 h-2.5" />
                              <span>{language === 'bn' ? 'পিক' : 'Pic'}</span>
                            </button>
                          </div>
                          <div className="text-[10px] text-teal-700 font-mono">Ref: {u.referral_code}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-mono">
                      <div>{u.phone}</div>
                      <div className="text-[10px] text-slate-400">{u.device_id}</div>
                    </td>
                    <td className="p-3">
                      <span className="capitalize px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-emerald-700 font-mono text-sm">
                      ৳{u.balance.toFixed(2)}
                    </td>
                    <td className="p-3 font-semibold text-slate-700">{u.total_ads_watched}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : u.status === 'flagged'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedUserForBal(u)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                          title={language === 'bn' ? 'ব্যালেন্স সমন্বয়' : 'Adjust balance'}
                        >
                          ± ৳ Balance
                        </button>
                        {u.status === 'active' ? (
                          <button
                            onClick={() => updateUserStatus(u.id, 'suspended')}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title={language === 'bn' ? 'ইউজার সাসপেন্ড করুন' : 'Suspend user'}
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => updateUserStatus(u.id, 'active')}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title={language === 'bn' ? 'ইউজার সক্রিয় করুন' : 'Activate user'}
                          >
                            <Unlock className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {u.role !== 'admin' && u.id !== 'usr-admin' && (
                          <button
                            onClick={() => setUserToDelete(u)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title={language === 'bn' ? 'ইউজার রিমুভ / ডিলিট করুন' : 'Remove / Delete user'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. ADS CAMPAIGN MANAGEMENT & REVIEW */}
      {adminTab === 'ads' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                  {language === 'bn' ? 'বিজ্ঞাপন ও ভিডিও লিংক ব্যবস্থাপনা' : 'Ad Campaigns & Video Link Moderation'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                  {ads.length} {language === 'bn' ? 'টি বিজ্ঞাপন' : 'Ads'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'bn'
                  ? 'বিজ্ঞাপনের ভিডিও লিংক পরিবর্তন করুন, ইউটিউব বা যেকোনো ভিডিও ইনসার্ট করুন ও অনুমোদন দিন।'
                  : 'Edit ad video URLs, insert YouTube/MP4 links, moderate campaigns and test playback.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                id="admin-insert-new-ad-btn"
                onClick={() => {
                  setNewAdTitle('');
                  setNewAdVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
                  setNewAdThumbnail('https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80');
                  setNewAdReward('2.50');
                  setNewAdDuration('15');
                  setNewAdBudget('1000');
                  setNewAdCategory('Tech');
                  setNewAdCta('');
                  setShowAddAdModal(true);
                }}
                className="px-3.5 py-2 bg-gradient-to-r from-rose-600 to-teal-700 hover:from-rose-500 hover:to-teal-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'bn' ? 'নতুন ভিডিও অ্যাড ইনসার্ট' : 'Insert Video Ad'}</span>
              </button>
            </div>
          </div>

          {/* Search and Status Filters */}
          <div className="flex flex-col sm:flex-row gap-2.5 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder={language === 'bn' ? 'বিজ্ঞাপন বা স্পন্সর খুঁজুন...' : 'Search by title, advertiser or category...'}
                value={adSearch}
                onChange={(e) => setAdSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['all', 'active', 'pending', 'paused'].map((status) => (
                <button
                  key={status}
                  onClick={() => setAdFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all whitespace-nowrap ${
                    adFilterStatus === status
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Ads List Cards */}
          <div className="space-y-3.5">
            {ads
              .filter((ad) => {
                const matchQuery =
                  ad.title.toLowerCase().includes(adSearch.toLowerCase()) ||
                  ad.advertiser_name.toLowerCase().includes(adSearch.toLowerCase()) ||
                  ad.category.toLowerCase().includes(adSearch.toLowerCase()) ||
                  ad.video_url.toLowerCase().includes(adSearch.toLowerCase());
                const matchStatus = adFilterStatus === 'all' || ad.status === adFilterStatus;
                return matchQuery && matchStatus;
              })
              .map((ad) => {
                const parsed = parseVideoUrl(ad.video_url);
                return (
                  <div
                    key={ad.id}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 border border-slate-200/90 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                      <div className="relative group shrink-0 w-20 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-xs">
                        <img
                          src={ad.thumbnail}
                          alt={ad.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => setActiveAdPlaying(ad)}
                          className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                          title="Preview video"
                        >
                          <Play className="w-5 h-5 fill-current" />
                        </button>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-bold text-slate-900 text-sm truncate">{ad.title}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              ad.status === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ad.status === 'pending'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {ad.status}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border flex items-center gap-1 ${
                              ad.category === 'YouTube'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : ad.category === 'Facebook'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : ad.category === 'TikTok'
                                ? 'bg-slate-900 text-white border-slate-700'
                                : ad.category === 'Instagram'
                                ? 'bg-pink-50 text-pink-700 border-pink-200'
                                : 'bg-sky-50 text-sky-800 border-sky-200'
                            }`}
                          >
                            <CategoryLogo category={ad.category} className="w-3 h-3" />
                            <span>{ad.category}</span>
                          </span>
                          {parsed.type === 'youtube' && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                              YouTube
                            </span>
                          )}
                        </div>

                        {/* Video Link Display Banner */}
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 bg-white/90 border border-slate-200/90 rounded-lg px-2.5 py-1 mb-1.5 max-w-xl">
                          <LinkIcon className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <span className="truncate font-mono text-[10.5px] select-all">{ad.video_url}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(ad.video_url);
                              showToast(language === 'bn' ? 'ভিডিও লিংক কপি হয়েছে!' : 'Video link copied!', 'info');
                            }}
                            className="p-0.5 hover:text-slate-900 text-slate-400 shrink-0 ml-auto"
                            title="Copy link"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>
                            Sponsor: <strong className="text-slate-700">{ad.advertiser_name}</strong>
                          </span>
                          <span>
                            Reward: <strong className="text-emerald-700 font-mono">৳{ad.reward.toFixed(2)}</strong>
                          </span>
                          <span>
                            Duration: <strong className="text-slate-700 font-mono">{ad.duration_seconds}s</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats & Actions */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200/60">
                      <div className="text-left lg:text-right">
                        <div className="font-bold text-slate-900 text-xs">
                          {ad.completed_views} / {ad.max_views} Views
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          Spent: ৳{ad.budget_spent} / ৳{ad.total_budget}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Play Video Preview */}
                        <button
                          onClick={() => setActiveAdPlaying(ad)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors"
                          title="Watch video"
                        >
                          <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                          <span className="hidden sm:inline">{language === 'bn' ? 'প্লে' : 'Play'}</span>
                        </button>

                        {/* EDIT VIDEO LINK BUTTON */}
                        <button
                          id={`edit-ad-link-${ad.id}`}
                          onClick={() => {
                            setEditingAd(ad);
                            setEditVideoUrl(ad.video_url);
                            setEditTitle(ad.title);
                            setEditThumbnail(ad.thumbnail);
                            setEditCtaUrl(ad.cta_url || '');
                            setEditCtaText(ad.cta_text || '');
                            setEditReward(ad.reward.toString());
                            setEditDuration(ad.duration_seconds.toString());
                            setEditCategory(ad.category);
                          }}
                          className="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
                          title="Edit video link and details"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-teal-700" />
                          <span>{language === 'bn' ? 'এডিট লিংক' : 'Edit Link'}</span>
                        </button>

                        {/* Status Toggle Buttons */}
                        {ad.status === 'pending' && (
                          <button
                            onClick={() => updateCampaignStatus(ad.id, 'active')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs"
                          >
                            {language === 'bn' ? 'অনুমোদন' : 'Approve'}
                          </button>
                        )}
                        {ad.status === 'active' && (
                          <button
                            onClick={() => updateCampaignStatus(ad.id, 'paused')}
                            className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl font-bold text-xs"
                          >
                            {language === 'bn' ? 'পজ' : 'Pause'}
                          </button>
                        )}
                        {ad.status === 'paused' && (
                          <button
                            onClick={() => updateCampaignStatus(ad.id, 'active')}
                            className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl font-bold text-xs"
                          >
                            {language === 'bn' ? 'লাইভ' : 'Live'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 4. DEPOSIT MANAGEMENT TAB */}
      {adminTab === 'deposits' && (
        <div className="space-y-6">
          {/* Admin Deposit Gateway Setup Card */}
          <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {language === 'bn' ? 'অফিসিয়াল ডিপোজিট নম্বর ব্যবস্থাপনা' : 'Official Deposit Numbers Configuration'}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {language === 'bn'
                    ? 'আপনি এখানে যে নম্বরগুলো সেভ করবেন, অ্যাপসে ইউজাররা ডিপোজিট করার সময় ঠিক সেই নম্বরগুলোই দেখতে পাবে।'
                    : 'The numbers you configure here will be displayed to users in the app deposit screen.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleSaveDepositNumbers()}
                className="self-start sm:self-auto px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4 text-slate-950" />
                <span>{language === 'bn' ? 'নম্বর সংরক্ষণ ও লাইভ করুন' : 'Save & Make Live'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {/* bKash */}
              <div className="bg-slate-900/80 border border-pink-500/30 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-pink-400">bKash (বিকাশ)</span>
                  {bkashNumber.trim() ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ● লাইভ
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      ফাঁকা
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="e.g. 017XXXXXXXX (Personal)"
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:border-pink-500 focus:outline-none"
                />
              </div>

              {/* Nagad */}
              <div className="bg-slate-900/80 border border-orange-500/30 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-orange-400">Nagad (নগদ)</span>
                  {nagadNumber.trim() ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ● লাইভ
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      ফাঁকা
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="e.g. 018XXXXXXXX (Merchant)"
                  value={nagadNumber}
                  onChange={(e) => setNagadNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:border-orange-500 focus:outline-none"
                />
              </div>

              {/* Rocket */}
              <div className="bg-slate-900/80 border border-purple-500/30 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-400">Rocket (রকেট)</span>
                  {rocketNumber.trim() ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ● লাইভ
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      ফাঁকা
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="e.g. 019XXXXXXXX-X (Personal)"
                  value={rocketNumber}
                  onChange={(e) => setRocketNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Deposit Requests Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              {language === 'bn' ? 'ডিপোজিট লেনদেন ভেরিফিকেশন ও অনুমোদন' : 'Deposit Approvals & TrxID Verification'}
            </h3>

            <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-3">{language === 'bn' ? 'ইউজার' : 'User'}</th>
                  <th className="p-3">{language === 'bn' ? 'মেথড' : 'Method'}</th>
                  <th className="p-3">{language === 'bn' ? 'TrxID / প্রেরক' : 'TrxID / Sender'}</th>
                  <th className="p-3">{language === 'bn' ? 'পরিমাণ' : 'Amount'}</th>
                  <th className="p-3">{language === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="p-3">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th className="p-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deposits.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-slate-900">{d.user_name}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <PaymentGatewayLogo method={d.method} variant="badge" size="xs" />
                        <span className="uppercase font-extrabold text-slate-900">{d.method}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono">
                      <div className="font-bold text-slate-900">{d.transaction_id}</div>
                      <div className="text-[10px] text-slate-400">{d.sender_number}</div>
                    </td>
                    <td className="p-3 font-bold text-sm text-slate-900 font-mono">৳{d.amount.toFixed(2)}</td>
                    <td className="p-3 text-slate-400 font-mono text-[11px]">{d.created_at}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          d.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {d.status === 'pending' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => approveDeposit(d.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => rejectDeposit(d.id)}
                            className="px-2 py-1 bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-700 rounded-lg font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )}

      {/* 5. WITHDRAWAL MANAGEMENT TAB */}
      {adminTab === 'withdrawals' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base">
            {language === 'bn' ? 'উইথড্রয়াল প্রসেসিং ও পেআউট' : 'Withdrawal Processing & Payouts'}
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-3">{language === 'bn' ? 'ইউজার' : 'User'}</th>
                  <th className="p-3">{language === 'bn' ? 'মাধ্যম' : 'Gateway'}</th>
                  <th className="p-3">{language === 'bn' ? 'অ্যাকাউন্ট নম্বর' : 'Account Number'}</th>
                  <th className="p-3">{language === 'bn' ? 'গ্রস / নেট' : 'Gross / Net'}</th>
                  <th className="p-3">{language === 'bn' ? 'পেআউট TrxID' : 'Payout TrxID'}</th>
                  <th className="p-3">{language === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                  <th className="p-3 text-right">{language === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-bold text-slate-900">{w.user_name}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <PaymentGatewayLogo method={w.method} variant="badge" size="xs" />
                        <span className="uppercase font-extrabold text-slate-900">{w.method}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono">
                      <div className="font-bold text-slate-900">{w.account_number}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{w.account_type}</div>
                    </td>
                    <td className="p-3 font-mono">
                      <div className="font-bold text-slate-900">৳{w.amount.toFixed(2)}</div>
                      <div className="text-[10px] text-emerald-700 font-semibold">Net: ৳{w.final_amount.toFixed(2)}</div>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-slate-500">
                      {w.payout_trx_id || '—'}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          w.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : w.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {w.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {w.status === 'pending' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => approveWithdrawal(w.id, 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase())}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px]"
                          >
                            Pay & Approve
                          </button>
                          <button
                            onClick={() => rejectWithdrawal(w.id, 'Incorrect mobile number')}
                            className="px-2 py-1 bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-700 rounded-lg font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5.5. BKASH / NAGAD / ROCKET PAYMENT NUMBERS CONFIGURATION */}
      {adminTab === 'gateways' && (
        <div className="space-y-6">
          {/* Main Config Header Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl border-2 border-pink-500/30 p-5 sm:p-7 shadow-xl text-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-600 to-orange-600 text-white shadow-lg">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        {language === 'bn'
                          ? 'বিকাশ, নগদ ও রকেট পেমেন্ট নম্বর পরিবর্তন'
                          : 'Official bKash, Nagad & Rocket Numbers'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-wider">
                        Admin Only
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {language === 'bn'
                        ? 'এখানে যে নম্বরগুলো সেভ করবেন, অ্যাপের ওয়ালেট ডিপোজিট পেজে ইউজাররা স্বয়ংক্রিয়ভাবে সেই নম্বর দেখতে পাবে।'
                        : 'Manage the official receiving numbers shown to users on their deposit screens.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveDepositNumbers()}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-emerald-500/25 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4 text-slate-950" />
                  <span>{language === 'bn' ? 'নম্বর সংরক্ষণ ও লাইভ করুন' : 'Save & Publish Live'}</span>
                </button>
              </div>
            </div>

            {/* Quick Live Status Overview Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-pink-950/40 border border-pink-500/30 rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="bkash" variant="badge" size="sm" />
                  <div>
                    <div className="text-[11px] font-bold text-pink-300">bKash (বিকাশ)</div>
                    <div className="text-xs font-mono font-bold text-white truncate max-w-[140px]">
                      {bkashNumber.trim() || (language === 'bn' ? 'নম্বর সেট নেই' : 'Not Set')}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${bkashNumber.trim() ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  {bkashNumber.trim() ? (language === 'bn' ? '● লাইভ' : '● Live') : (language === 'bn' ? 'খালি' : 'Empty')}
                </span>
              </div>

              <div className="bg-orange-950/40 border border-orange-500/30 rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="nagad" variant="badge" size="sm" />
                  <div>
                    <div className="text-[11px] font-bold text-orange-300">Nagad (নগদ)</div>
                    <div className="text-xs font-mono font-bold text-white truncate max-w-[140px]">
                      {nagadNumber.trim() || (language === 'bn' ? 'নম্বর সেট নেই' : 'Not Set')}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${nagadNumber.trim() ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  {nagadNumber.trim() ? (language === 'bn' ? '● লাইভ' : '● Live') : (language === 'bn' ? 'খালি' : 'Empty')}
                </span>
              </div>

              <div className="bg-purple-950/40 border border-purple-500/30 rounded-2xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="rocket" variant="badge" size="sm" />
                  <div>
                    <div className="text-[11px] font-bold text-purple-300">Rocket (রকেট)</div>
                    <div className="text-xs font-mono font-bold text-white truncate max-w-[140px]">
                      {rocketNumber.trim() || (language === 'bn' ? 'নম্বর সেট নেই' : 'Not Set')}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${rocketNumber.trim() ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                  {rocketNumber.trim() ? (language === 'bn' ? '● লাইভ' : '● Live') : (language === 'bn' ? 'খালি' : 'Empty')}
                </span>
              </div>
            </div>
          </div>

          {/* 3 Interactive Editor Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* 1. bKash Editor */}
            <div className="bg-white rounded-3xl border-2 border-pink-200/80 p-5 sm:p-6 shadow-xs space-y-4 hover:border-pink-400/80 transition-colors">
              <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="bkash" variant="badge" size="md" />
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">bKash (বিকাশ) নম্বর</h4>
                    <span className="text-[10px] font-bold text-pink-600">bKash Personal / Agent</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${bkashNumber.trim() ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                  {bkashNumber.trim() ? 'সক্রিয়' : 'খালি'}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'bn' ? 'বিকাশ মোবাইল নম্বর লিখুন:' : 'bKash Mobile Number:'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 01712345678 (Personal)"
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-pink-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Quick Type Helpers */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  {language === 'bn' ? 'টাইপ প্রি-সেট:' : 'Quick Type Tag:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['(Personal)', '(Personal/Send Money)', '(Merchant)', '(Agent)'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const cleanNum = bkashNumber.replace(/\s*\([^)]*\)/g, '').trim();
                        setBkashNumber(cleanNum ? `${cleanNum} ${tag}` : `01712345678 ${tag}`);
                      }}
                      className="px-2.5 py-1 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 rounded-lg text-[10.5px] font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBkashNumber('')}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'মুছে ফেলুন' : 'Clear'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBkashNumber('01712345678 (Personal)')}
                  className="text-xs text-pink-700 hover:text-pink-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ডিফল্ট বসান' : 'Default'}</span>
                </button>
              </div>
            </div>

            {/* 2. Nagad Editor */}
            <div className="bg-white rounded-3xl border-2 border-orange-200/80 p-5 sm:p-6 shadow-xs space-y-4 hover:border-orange-400/80 transition-colors">
              <div className="flex items-center justify-between pb-3 border-b border-orange-100">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="nagad" variant="badge" size="md" />
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">Nagad (নগদ) নম্বর</h4>
                    <span className="text-[10px] font-bold text-orange-600">Nagad Personal / Merchant</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${nagadNumber.trim() ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                  {nagadNumber.trim() ? 'সক্রিয়' : 'খালি'}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'bn' ? 'নগদ মোবাইল নম্বর লিখুন:' : 'Nagad Mobile Number:'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 01812345678 (Personal)"
                  value={nagadNumber}
                  onChange={(e) => setNagadNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-orange-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Quick Type Helpers */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  {language === 'bn' ? 'টাইপ প্রি-সেট:' : 'Quick Type Tag:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['(Personal)', '(Personal/Send Money)', '(Merchant)', '(Cash In)'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const cleanNum = nagadNumber.replace(/\s*\([^)]*\)/g, '').trim();
                        setNagadNumber(cleanNum ? `${cleanNum} ${tag}` : `01812345678 ${tag}`);
                      }}
                      className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-lg text-[10.5px] font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNagadNumber('')}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'মুছে ফেলুন' : 'Clear'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNagadNumber('01812345678 (Personal)')}
                  className="text-xs text-orange-700 hover:text-orange-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ডিফল্ট বসান' : 'Default'}</span>
                </button>
              </div>
            </div>

            {/* 3. Rocket Editor */}
            <div className="bg-white rounded-3xl border-2 border-purple-200/80 p-5 sm:p-6 shadow-xs space-y-4 hover:border-purple-400/80 transition-colors">
              <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                <div className="flex items-center gap-2.5">
                  <PaymentGatewayLogo method="rocket" variant="badge" size="md" />
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">Rocket (রকেট) নম্বর</h4>
                    <span className="text-[10px] font-bold text-purple-600">DBBL Rocket 12-Digit</span>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rocketNumber.trim() ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                  {rocketNumber.trim() ? 'সক্রিয়' : 'খালি'}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'bn' ? 'রকেট মোবাইল নম্বর লিখুন:' : 'Rocket Mobile Number:'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 01912345678 (Personal)"
                  value={rocketNumber}
                  onChange={(e) => setRocketNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder-slate-400 focus:bg-white focus:border-purple-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Quick Type Helpers */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500">
                  {language === 'bn' ? 'টাইপ প্রি-সেট:' : 'Quick Type Tag:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['(Personal)', '(Personal/Send Money)', '(Agent)', '(12 Digits)'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        const cleanNum = rocketNumber.replace(/\s*\([^)]*\)/g, '').trim();
                        setRocketNumber(cleanNum ? `${cleanNum} ${tag}` : `01912345678 ${tag}`);
                      }}
                      className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-[10.5px] font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRocketNumber('')}
                  className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'মুছে ফেলুন' : 'Clear'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRocketNumber('01912345678 (Personal)')}
                  className="text-xs text-purple-700 hover:text-purple-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'ডিফল্ট বসান' : 'Default'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Master Save & Apply Bar */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg border border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white">
                  {language === 'bn' ? 'সকল নম্বর অ্যাপে তাৎক্ষণিক লাইভ করতে চান?' : 'Ready to publish all changes live?'}
                </h4>
                <p className="text-xs text-slate-400">
                  {language === 'bn'
                    ? 'সংরক্ষণ বাটনে চাপলে অ্যাপসের সমস্ত ইউজার স্ক্রিনে এই নতুন নম্বর প্রদর্শিত হবে।'
                    : 'Click save to apply and propagate these receiving numbers immediately across user accounts.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSaveDepositNumbers()}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-slate-950" />
              <span>{language === 'bn' ? 'নম্বরসমূহ সংরক্ষণ ও কার্যকর করুন' : 'Save & Publish Live'}</span>
            </button>
          </div>

          {/* LIVE INTERACTIVE USER VIEW PREVIEW */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  {language === 'bn' ? 'ইউজার স্ক্রিন লাইভ প্রিভিউ (User Deposit Screen Live Preview)' : 'Live User Deposit Screen Preview'}
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {language === 'bn' ? 'ইউজাররা ওয়ালেটে ঠিক যেভাবে নম্বর দেখতে পাবে' : 'Exact interactive simulation of the user UI'}
              </span>
            </div>

            {/* Gateway Selector Preview */}
            <div className="space-y-4 max-w-2xl mx-auto p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/90 shadow-inner">
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wider text-center">
                {language === 'bn' ? 'পেমেন্ট মেথড নির্বাচন সিমুলেশন:' : 'Select Gateway Simulation:'}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'bkash', name: 'bKash (বিকাশ)', color: 'border-pink-500 bg-pink-50 text-pink-900 ring-2 ring-pink-500/20' },
                  { id: 'nagad', name: 'Nagad (নগদ)', color: 'border-orange-500 bg-orange-50 text-orange-900 ring-2 ring-orange-500/20' },
                  { id: 'rocket', name: 'Rocket (রকেট)', color: 'border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-500/20' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGatewayPreviewTab(item.id as 'bkash' | 'nagad' | 'rocket')}
                    className={`py-2.5 px-2 rounded-xl border-2 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      gatewayPreviewTab === item.id
                        ? item.color
                        : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <PaymentGatewayLogo method={item.id} variant="badge" size="xs" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>

              {/* Active Gateway Live Number Card in Simulation */}
              {(() => {
                const currentPreviewNum =
                  gatewayPreviewTab === 'bkash'
                    ? bkashNumber.trim()
                    : gatewayPreviewTab === 'nagad'
                    ? nagadNumber.trim()
                    : rocketNumber.trim();

                const isConfigured = Boolean(currentPreviewNum);

                return isConfigured ? (
                  <div className="bg-emerald-50/90 border border-emerald-300/80 rounded-2xl p-4 space-y-3 shadow-2xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                      <CreditCard className="w-4 h-4 text-emerald-700" />
                      <span>{language === 'bn' ? 'পেমেন্ট নির্দেশিকা (ইউজার স্ক্রিন)' : 'Payment Instructions'}</span>
                    </div>

                    <p className="text-xs text-emerald-800">
                      {language === 'bn'
                        ? `আপনার ${gatewayPreviewTab.toUpperCase()} অ্যাপ থেকে নিচের নম্বরে Send Money / Payment করুন এবং প্রাপ্ত TrxID নিচে সাবমিট করুন:`
                        : `Send Money to the official number below and submit the transaction ID:`}
                    </p>

                    <div className="flex items-center justify-between bg-white border border-emerald-300 rounded-xl p-3 shadow-2xs">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-emerald-700 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>{gatewayPreviewTab.toUpperCase()} {language === 'bn' ? 'অফিসিয়াল ডিপোজিট নম্বর' : 'Deposit Number'}</span>
                        </div>
                        <div className="text-sm sm:text-base font-mono font-extrabold text-slate-900 mt-0.5">
                          {currentPreviewNum}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(currentPreviewNum);
                          }
                          setGatewayCopiedTest(currentPreviewNum);
                          setTimeout(() => setGatewayCopiedTest(null), 2000);
                        }}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        {gatewayCopiedTest === currentPreviewNum ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{language === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{language === 'bn' ? 'কপি টেস্ট' : 'Copy Test'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-4 text-center space-y-1">
                    <div className="font-bold text-amber-950 text-xs">
                      {language === 'bn' ? `⚠️ ${gatewayPreviewTab.toUpperCase()} নম্বর এখনো সেট করা হয়নি` : `⚠️ ${gatewayPreviewTab.toUpperCase()} number is currently empty`}
                    </div>
                    <div className="text-[11px] text-amber-800">
                      {language === 'bn' ? 'উপরে নম্বর ইনপুট বক্সে নম্বর লিখে "সংরক্ষণ করুন" বাটনে চাপুন।' : 'Please type your number in the card above and click save.'}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* 6. FRAUD PROTECTION & SECURITY CONFIG */}
      {adminTab === 'security' && (
        <form onSubmit={handleSaveSecurity} className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>{language === 'bn' ? 'অ্যান্টি-ফ্রড ও সিস্টেম প্যারামিটার' : 'Anti-Fraud & System Limits'}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'bn'
                ? 'বট এবং অসাধু ক্লিক প্রতিরোধে দৈনিক আয়ের সীমা ও ক্যাপচা সিকিউরিটি নিয়ন্ত্রণ করুন।'
                : 'Configure anti-abuse filters, daily caps, minimum watch time verification and merchant numbers.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'দৈনিক সর্বোচ্চ আয়ের সীমা (৳)' : 'Daily Earning Limit (৳)'}
              </label>
              <input
                type="number"
                value={secDailyLimit}
                onChange={(e) => setSecDailyLimit(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'দৈনিক সর্বোচ্চ বিজ্ঞাপন দেখা (সংখ্যা)' : 'Daily Ads Watch Limit'}
              </label>
              <input
                type="number"
                value={secDailyAds}
                onChange={(e) => setSecDailyAds(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'ন্যূনতম দেখার শতাংশ (%)' : 'Min Watch Percent (%)'}
              </label>
              <input
                type="number"
                min="50"
                max="100"
                value={secMinWatch}
                onChange={(e) => setSecMinWatch(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'সর্বনিম্ন উইথড্রয়াল (৳)' : 'Minimum Withdrawal (৳)'}
              </label>
              <input
                type="number"
                value={secMinWdr}
                onChange={(e) => setSecMinWdr(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'দৈনিক লগইন বোনাস বেস (৳)' : 'Base Daily Login Reward (৳)'}
              </label>
              <input
                type="number"
                step="0.5"
                value={secDailyBonus}
                onChange={(e) => setSecDailyBonus(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'উইথড্রয়াল ফি (%)' : 'Withdrawal Fee (%)'}
              </label>
              <input
                type="number"
                step="0.01"
                value={secWdrFee}
                onChange={(e) => setSecWdrFee(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="pt-2 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={secCaptcha}
                onChange={(e) => setSecCaptcha(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-slate-800">
                {language === 'bn' ? 'বিজ্ঞাপন শেষে হিউম্যান ভেরিফিকেশন (গণিত ক্যাপচা) বাধ্যতামূলক' : 'Enforce Math CAPTCHA human verification upon ad completion'}
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={secTabFocus}
                onChange={(e) => setSecTabFocus(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-slate-800">
                {language === 'bn' ? 'ট্যাব পরিবর্তন প্রতিরোধ (Anti-Tab Switching Lock)' : 'Enforce active browser tab focus while ad video is playing'}
              </span>
            </label>
          </div>

          {/* Admin Deposit Numbers Config */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                {language === 'bn' ? 'অফিসিয়াল পেমেন্ট ও ডিপোজিট নম্বরসমূহ' : 'Official Payment & Deposit Numbers'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'bn'
                  ? 'এই নম্বরগুলোই ইউজাররা ওয়ালেট ডিপোজিট করার সময় তাদের স্ক্রিনে কপি করার অপশনসহ দেখতে পাবে।'
                  : 'These numbers are displayed to users on the wallet deposit screen with one-click copy.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <PaymentGatewayLogo method="bkash" variant="badge" size="xs" />
                    <label className="text-[11px] font-bold text-pink-700">bKash (বিকাশ)</label>
                  </div>
                  {bkashNumber.trim() ? (
                    <span className="text-[10px] text-emerald-600 font-bold">● লাইভ</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-semibold">খালি</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="01XXXXXXXXX (Personal/Merchant)"
                  value={bkashNumber}
                  onChange={(e) => setBkashNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <PaymentGatewayLogo method="nagad" variant="badge" size="xs" />
                    <label className="text-[11px] font-bold text-orange-700">Nagad (নগদ)</label>
                  </div>
                  {nagadNumber.trim() ? (
                    <span className="text-[10px] text-emerald-600 font-bold">● লাইভ</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-semibold">খালি</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="01XXXXXXXXX (Merchant/Personal)"
                  value={nagadNumber}
                  onChange={(e) => setNagadNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <PaymentGatewayLogo method="rocket" variant="badge" size="xs" />
                    <label className="text-[11px] font-bold text-purple-700">Rocket (রকেট)</label>
                  </div>
                  {rocketNumber.trim() ? (
                    <span className="text-[10px] text-emerald-600 font-bold">● লাইভ</span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-semibold">খালি</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="01XXXXXXXXX-X (Personal/Agent)"
                  value={rocketNumber}
                  onChange={(e) => setRocketNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between">
            <button
              type="submit"
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              {language === 'bn' ? 'সেটিংস সংরক্ষণ করুন' : 'Save Security Rules'}
            </button>
          </div>

          {/* DANGER ZONE: FACTORY DATA RESET & RESTORE DEMO */}
          <div className="pt-6 border-t border-slate-200">
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-rose-50 via-red-50/60 to-orange-50 border-2 border-rose-200/80 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-200/70">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-rose-600 text-white rounded-2xl shadow-md">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-rose-950 text-sm sm:text-base">
                        {language === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট (রিস্টোর ডেমো ডাটা)' : 'Factory Data Reset (Restore Demo Data)'}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-wider">
                        Admin Only
                      </span>
                    </div>
                    <p className="text-xs text-rose-800 mt-0.5">
                      {language === 'bn'
                        ? 'সিস্টেমের সমস্ত তথ্য মুছে মূল অফিসিয়াল ডেমো ডাটাতে রিস্টোর করুন (শুধুমাত্র অ্যাডমিন অধিকারপ্রাপ্ত)।'
                        : 'Restore default sample ads, users, initial balances and clean cache.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowResetConfirmModal(true)}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2 self-start sm:self-auto transition-all active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{language === 'bn' ? 'ফ্যাক্টরি রিসেট করুন' : 'Execute Factory Reset'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-rose-900 font-medium">
                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-200/60">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'bn' ? 'ডিফল্ট ডেমো ইউজার ও অ্যাডমিন একাউন্ট রিস্টোর' : 'Restores initial demo users & admin'}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-200/60">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'bn' ? 'অফিসিয়াল স্যাম্পল বিজ্ঞাপন ভিডিও রিলোড' : 'Reloads official sample video ads'}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-200/60">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'bn' ? 'ডিপোজিট ও উইথড্রয়াল হিস্টোরি প্রাথমিক অবস্থা' : 'Resets transaction & payout history'}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-200/60">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{language === 'bn' ? 'লোকাল স্টোরেজ ক্যাশ স্বয়ংক্রিয় ক্লিন' : 'Clears and refreshes local browser storage'}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* 7. APP LOGO & BRANDING PICTURE TAB */}
      {adminTab === 'branding' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-200">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                    {language === 'bn' ? 'অ্যাপ লোগো ও ব্র্যান্ডিং পিকচার ব্যবস্থাপনা' : 'App Logo & Branding Picture Control'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'এপসের অফিসিয়াল লোগো, পিকচার ও ব্র্যান্ডিং পরিবর্তন করুন যা সমস্ত ইউজারদের স্ক্রিনে লাইভ আপডেট হবে।'
                      : 'Customize official application logo, brand picture, name and badge displayed across the app.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBrandAppLogoUrl('');
                setBrandAppName('Wall Ad Marketing');
                setBrandAppTagline('ওয়াচ অ্যাড & আর্ন প্ল্যাটফর্ম');
                setBrandAppBadge('PRO BD');
                updateFraudSettings({
                  app_logo_url: '',
                  app_name: 'Wall Ad Marketing',
                  app_tagline: 'ওয়াচ অ্যাড & আর্ন প্ল্যাটফর্ম',
                  app_badge_text: 'PRO BD',
                });
                showToast(language === 'bn' ? 'ডিফল্ট ব্র্যান্ডিং রিসেট হয়েছে' : 'Branding reset to default', 'info');
              }}
              className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ডিফল্ট রিসেট' : 'Reset Default'}</span>
            </button>
          </div>

          {/* LIVE PREVIEW BANNER */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white shadow-md border border-slate-700/60">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'লাইভ প্রিভিউ (ইউজাররা যেভাবে অ্যাপে দেখবে)' : 'Live App Header Preview'}</span>
            </div>
            <div className="flex items-center gap-3.5 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 max-w-md">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 shadow-md bg-slate-950 flex items-center justify-center shrink-0">
                <img
                  src={brandAppLogoUrl || appLogo}
                  alt="App Logo"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = appLogo;
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-base text-white tracking-tight truncate">
                    {brandAppName || 'Wall Ad Marketing'}
                  </h4>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500 text-white">
                    {brandAppBadge || 'PRO BD'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium truncate">
                  {brandAppTagline || 'ওয়াচ অ্যাড & আর্ন প্ল্যাটফর্ম'}
                </p>
              </div>
            </div>
          </div>

          {/* LOGO PICTURE SELECTION & UPLOAD */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-teal-600" />
                <span>{language === 'bn' ? '১. অ্যাপের লোগো পিকচার নির্বাচন বা ফাইল আপলোড করুন' : '1. Select Ready Logo Preset or Upload Image'}</span>
              </label>

              {/* Ready Presets */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-3">
                {APP_LOGO_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setBrandAppLogoUrl(preset.url)}
                    className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col items-center gap-2 group ${
                      brandAppLogoUrl === preset.url || (!brandAppLogoUrl && preset.url === appLogo)
                        ? 'border-teal-600 bg-teal-50/70 shadow-xs ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 bg-white shadow-xs flex items-center justify-center">
                      <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700 text-center leading-tight">
                      {preset.label}
                    </span>
                    {(brandAppLogoUrl === preset.url || (!brandAppLogoUrl && preset.url === appLogo)) && (
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-full">
                        ✓ {language === 'bn' ? 'নির্বাচিত' : 'Active'}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Direct File Upload & URL Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Upload from device */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-teal-600" />
                      <span>{language === 'bn' ? 'ডিভাইস থেকে লোগো আপলোড' : 'Upload from Device'}</span>
                    </span>
                    <span className="text-[10px] text-slate-400">PNG, JPG, WebP</span>
                  </div>
                  <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white hover:bg-slate-100 border border-dashed border-slate-300 hover:border-teal-500 rounded-xl cursor-pointer transition-colors text-xs font-bold text-slate-700">
                    <Camera className="w-4 h-4 text-teal-600" />
                    <span>{logoUploadLoading ? 'আপলোড হচ্ছে...' : language === 'bn' ? 'লোগো ফাইল সিলেক্ট করুন' : 'Choose Logo Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 3 * 1024 * 1024) {
                          showToast(language === 'bn' ? 'ছবির সাইজ ৩MB এর কম হতে হবে' : 'Image size must be under 3MB', 'error');
                          return;
                        }
                        setLogoUploadLoading(true);
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const result = event.target?.result as string;
                          setBrandAppLogoUrl(result);
                          setLogoUploadLoading(false);
                          showToast(language === 'bn' ? 'লোগো ছবি লোড হয়েছে' : 'Logo image loaded', 'success');
                        };
                        reader.onerror = () => {
                          showToast('Failed to load image', 'error');
                          setLogoUploadLoading(false);
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                {/* Direct Image URL */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-teal-600" />
                    <span>{language === 'bn' ? 'অথবা লোগো ছবির সরাসরি URL লিংক দিন' : 'Or Paste Custom Image URL'}</span>
                  </span>
                  <input
                    type="url"
                    placeholder="https://example.com/my-app-logo.png"
                    value={brandAppLogoUrl}
                    onChange={(e) => setBrandAppLogoUrl(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-teal-600"
                  />
                </div>
              </div>
            </div>

            {/* BRANDING TEXT FIELDS */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800 mb-2.5">
                {language === 'bn' ? '২. অ্যাপের নাম, ট্যাগলাইন ও ব্যাজ টেক্সট' : '2. App Name, Tagline & Badge Text'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {language === 'bn' ? 'অ্যাপের নাম (App Name)' : 'App Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandAppName}
                    onChange={(e) => setBrandAppName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {language === 'bn' ? 'ট্যাগলাইন / সাবটাইটেল' : 'Tagline / Subtitle'}
                  </label>
                  <input
                    type="text"
                    value={brandAppTagline}
                    onChange={(e) => setBrandAppTagline(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {language === 'bn' ? 'ব্যাজ টেক্সট (যেমন: PRO BD)' : 'Badge Label'}
                  </label>
                  <input
                    type="text"
                    value={brandAppBadge}
                    onChange={(e) => setBrandAppBadge(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* APK & APP DOWNLOAD SETTINGS */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'bn' ? '৩. মোবাইল অ্যাপস ডাউনলোড ও APK সেটিংস' : '3. Mobile App Download & APK Settings'}</span>
                  </label>
                  <p className="text-[11px] text-slate-500">
                    {language === 'bn'
                      ? 'ইউজারদের জন্য সরাসরি অ্যাপ ডাউনলোড বা গুগল ড্রাইভ/মিডিয়াফায়ার APK লিংক ও ডাউনলোড ব্যানার কনফিগার করুন।'
                      : 'Configure APK download link, file version, size and in-app banner for all users.'}
                  </p>
                </div>

                {/* Banner Toggle Switch */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs font-bold text-slate-700">
                    {language === 'bn' ? 'ডাউনলোড ব্যানার দেখান' : 'Show Download Banner'}
                  </span>
                  <input
                    type="checkbox"
                    checked={showDownloadBanner}
                    onChange={(e) => setShowDownloadBanner(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {language === 'bn' ? 'কাস্টম APK ডাউনলোড লিংক (ঐচ্ছিক)' : 'Direct APK Download Link (Optional)'}
                  </label>
                  <input
                    type="url"
                    placeholder="e.g. https://drive.google.com/... or https://mediafire.com/.../app.apk"
                    value={apkDownloadUrl}
                    onChange={(e) => setApkDownloadUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-emerald-600"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {language === 'bn'
                      ? 'খালি রাখলে ইউজাররা সরাসরি ১-ক্লিকে PWA ওয়েব অ্যাপ হিসেবে ফোনে ইনস্টল করতে পারবে।'
                      : 'Leave blank to use 1-click PWA installer on mobile.'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {language === 'bn' ? 'ভার্সন (Version)' : 'Version'}
                    </label>
                    <input
                      type="text"
                      value={apkVersion}
                      onChange={(e) => setApkVersion(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {language === 'bn' ? 'সাইজ (Size)' : 'Size'}
                    </label>
                    <input
                      type="text"
                      value={apkSizeMb}
                      onChange={(e) => setApkSizeMb(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SAVE BUTTON */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  updateFraudSettings({
                    app_name: brandAppName.trim() || 'Wall Ad Marketing',
                    app_tagline: brandAppTagline.trim(),
                    app_logo_url: brandAppLogoUrl.trim(),
                    app_badge_text: brandAppBadge.trim() || 'PRO BD',
                    apk_download_url: apkDownloadUrl.trim(),
                    apk_version: apkVersion.trim() || 'v2.4.0 Pro',
                    apk_size_mb: apkSizeMb.trim() || '4.8 MB',
                    show_download_banner: showDownloadBanner,
                  });
                  showToast(
                    language === 'bn'
                      ? 'অ্যাপের লোগো, ব্র্যান্ডিং ও APK সেটিংস সফলভাবে সেভ হয়েছে!'
                      : 'App logo, branding & APK settings saved successfully!',
                    'success'
                  );
                }}
                className="px-6 py-3 bg-gradient-to-r from-teal-700 to-slate-900 hover:from-teal-600 hover:to-slate-800 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-emerald-300" />
                <span>{language === 'bn' ? 'সকল ব্র্যান্ডিং ও APK সেটিংস সংরক্ষণ করুন' : 'Save All Branding & APK Settings'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER PROFILE PICTURE / AVATAR MODAL */}
      {selectedUserForAvatar && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-lg shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-teal-50 text-teal-700 rounded-xl border border-teal-100">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">
                    {language === 'bn' ? 'ইউজার প্রোফাইল ছবি / পিকচার এডিটর' : 'User Avatar / Profile Picture Editor'}
                  </h4>
                  <div className="text-xs text-slate-500">
                    <span className="font-bold text-slate-800">{selectedUserForAvatar.name}</span> •{' '}
                    <span className="font-mono">{selectedUserForAvatar.phone}</span> ({selectedUserForAvatar.role})
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserForAvatar(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Current Image & Live Preview */}
            <div className="flex items-center gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-teal-500 bg-white shadow-sm shrink-0 flex items-center justify-center">
                {userAvatarInputUrl ? (
                  <img
                    src={userAvatarInputUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80';
                    }}
                  />
                ) : (
                  <span className="text-2xl font-extrabold text-slate-600">
                    {selectedUserForAvatar.name.charAt(0) || 'U'}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800">
                  {language === 'bn' ? 'ছবির লাইভ প্রিভিউ' : 'Live Avatar Preview'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {userAvatarInputUrl
                    ? language === 'bn'
                      ? 'ছবি নির্বাচিত হয়েছে। নিচে সেভ বাটনে ক্লিক করুন।'
                      : 'Picture selected. Click save below.'
                    : language === 'bn'
                    ? 'কোনো ছবি সেট করা নেই (ডিফল্ট ইনিশিয়াল দেখাবে)'
                    : 'No custom picture set (default initials)'}
                </div>
                {userAvatarInputUrl && (
                  <button
                    type="button"
                    onClick={() => setUserAvatarInputUrl('')}
                    className="text-[10.5px] font-bold text-rose-600 hover:text-rose-800 mt-1 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{language === 'bn' ? 'ছবি মুছুন' : 'Remove picture'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* PRESET AVATARS */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {language === 'bn' ? 'রেডিমেড প্রোফাইল ছবি থেকে বাছাই করুন:' : 'Choose from Ready Avatar Presets:'}
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setUserAvatarInputUrl(preset.url)}
                    className={`p-1.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      userAvatarInputUrl === preset.url
                        ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20'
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

            {/* UPLOAD FROM DEVICE */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-teal-600" />
                <span>{language === 'bn' ? 'অথবা নিজের ডিভাইস / ফোন থেকে ছবি আপলোড করুন:' : 'Or Upload Picture from Device:'}</span>
              </label>
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-white hover:bg-slate-100 border border-dashed border-slate-300 hover:border-teal-500 rounded-xl cursor-pointer transition-colors text-xs font-bold text-slate-700">
                <Camera className="w-4 h-4 text-teal-600" />
                <span>{avatarUploadLoading ? 'আপলোড হচ্ছে...' : language === 'bn' ? 'ডিভাইস থেকে ফাইল নির্বাচন করুন' : 'Select Picture from Device'}</span>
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
                    setAvatarUploadLoading(true);
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const result = event.target?.result as string;
                      setUserAvatarInputUrl(result);
                      setAvatarUploadLoading(false);
                      showToast(language === 'bn' ? 'ছবি লোড হয়েছে' : 'Image loaded', 'success');
                    };
                    reader.onerror = () => {
                      showToast('Failed to load image', 'error');
                      setAvatarUploadLoading(false);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </div>

            {/* DIRECT URL INPUT */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'bn' ? 'অথবা সরাসরি ছবির URL লিংক দিন:' : 'Or Paste Direct Image URL:'}
              </label>
              <input
                type="url"
                placeholder="https://example.com/my-photo.jpg"
                value={userAvatarInputUrl}
                onChange={(e) => setUserAvatarInputUrl(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-teal-600 focus:bg-white"
              />
            </div>

            {/* ACTION BUTTONS */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUserForAvatar(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUserAvatar(selectedUserForAvatar.id, userAvatarInputUrl.trim());
                  setSelectedUserForAvatar(null);
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language === 'bn' ? 'ইউজারের ছবি সেভ করুন' : 'Save User Picture'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BALANCE ADJUSTMENT MODAL */}
      {selectedUserForBal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {language === 'bn' ? 'ইউজার ব্যালেন্স সমন্বয়' : 'Manual Balance Adjustment'}
                </h4>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  {selectedUserForBal.name} ({selectedUserForBal.phone})
                </div>
              </div>
              <button
                onClick={() => setSelectedUserForBal(null)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdjustBalanceSubmit} className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAdjType('add')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 ${
                    adjType === 'add' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'যোগ করুন (+)' : 'Add (+)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAdjType('deduct')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 ${
                    adjType === 'deduct' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                  <span>{language === 'bn' ? 'কর্তন করুন (-)' : 'Deduct (-)'}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'টাকার পরিমাণ (৳)' : 'Amount (BDT)'}
                </label>
                <input
                  type="number"
                  step="1"
                  required
                  placeholder="100"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'সমন্বয়ের কারণ / নোট' : 'Reason / Reference'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. VIP bonus, correction"
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserForBal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl"
                >
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT AD & VIDEO LINK MODAL */}
      {editingAd && (
        <div
          id="admin-edit-ad-modal"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-2xl shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-100">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">
                    {language === 'bn' ? 'বিজ্ঞাপন ও ভিডিও লিংক পরিবর্তন করুন' : 'Edit Ad & Video Link'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    ID: <span className="font-mono">{editingAd.id}</span> • Sponsor: {editingAd.advertiser_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingAd(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editVideoUrl.trim()) {
                  showToast(language === 'bn' ? 'ভিডিও লিংক প্রদান করুন' : 'Enter video URL', 'error');
                  return;
                }
                const parsed = parseVideoUrl(editVideoUrl);
                const finalThumb =
                  editThumbnail.trim() ||
                  parsed.autoThumbnail ||
                  'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&auto=format&fit=crop&q=80';

                updateAd(editingAd.id, {
                  title: editTitle.trim() || editingAd.title,
                  video_url: editVideoUrl.trim(),
                  thumbnail: finalThumb,
                  category: editCategory,
                  reward: parseFloat(editReward) || editingAd.reward,
                  duration_seconds: parseInt(editDuration, 10) || editingAd.duration_seconds,
                  cta_url: editCtaUrl.trim() || undefined,
                  cta_text: editCtaText.trim() || undefined,
                });
                setEditingAd(null);
              }}
              className="space-y-4 text-xs"
            >
              {/* VIDEO URL INPUT & PRESET SAMPLES */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-teal-600" />
                    <span>{language === 'bn' ? 'ভিডিও লিংক (YouTube / MP4 / Vimeo)' : 'Video Link (YouTube / MP4 / Vimeo)'}</span>
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {parseVideoUrl(editVideoUrl).type.toUpperCase()} Link Detected
                  </span>
                </div>

                <input
                  id="admin-edit-video-url-input"
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=... or https://example.com/video.mp4"
                  value={editVideoUrl}
                  onChange={(e) => {
                    const newUrl = e.target.value;
                    setEditVideoUrl(newUrl);
                    const parsed = parseVideoUrl(newUrl);
                    if (parsed.autoThumbnail && (!editThumbnail || editThumbnail.includes('unsplash') || editThumbnail.includes('youtube'))) {
                      setEditThumbnail(parsed.autoThumbnail);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-teal-600 focus:bg-white transition-all shadow-2xs"
                />

                {/* Quick Presets for Demo / Instant Video Links */}
                <div className="pt-1">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{language === 'bn' ? 'দ্রুত স্যাম্পল লিংক ইনসার্ট করুন:' : 'Insert Quick Sample Video:'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_PROMO_VIDEOS.map((sample) => (
                      <button
                        key={sample.title}
                        type="button"
                        onClick={() => {
                          setEditVideoUrl(sample.url);
                          setEditThumbnail(sample.thumbnail);
                          if (!editTitle || editTitle === editingAd.title) {
                            setEditTitle(sample.title);
                          }
                          setEditCategory(sample.category);
                          setEditDuration(sample.duration.toString());
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:border-teal-200 text-slate-700 hover:text-teal-800 rounded-lg text-[10.5px] font-medium border border-slate-200 transition-colors"
                      >
                        {sample.tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* LIVE VIDEO PREVIEW BOX */}
              {editVideoUrl && (
                <div className="rounded-2xl bg-slate-900 border border-slate-800 p-3 text-white space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-bold text-teal-400 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5" />
                      {language === 'bn' ? 'লাইভ প্রিভিউ' : 'Live Player Preview'}
                    </span>
                    <span>{parseVideoUrl(editVideoUrl).type} format</span>
                  </div>
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-48 mx-auto">
                    {parseVideoUrl(editVideoUrl).type === 'youtube' ? (
                      <iframe
                        src={parseVideoUrl(editVideoUrl).embedUrl}
                        title="Preview"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      />
                    ) : (
                      <video
                        src={editVideoUrl}
                        controls
                        className="w-full h-full object-contain"
                        poster={editThumbnail}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* TITLE & CATEGORY */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'বিজ্ঞাপনের শিরোনাম' : 'Advertisement Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-teal-600"
                  >
                    <option value="YouTube">🔴 {language === 'bn' ? 'ইউটিউব (YouTube)' : 'YouTube'}</option>
                    <option value="Facebook">🔵 {language === 'bn' ? 'ফেসবুক (Facebook)' : 'Facebook'}</option>
                    <option value="TikTok">⚫ {language === 'bn' ? 'টিকটক (TikTok)' : 'TikTok'}</option>
                    <option value="Instagram">🟣 {language === 'bn' ? 'ইনস্টাগ্রাম (Instagram)' : 'Instagram'}</option>
                    <option value="LinkedIn">🔷 {language === 'bn' ? 'লিংকডইন (LinkedIn)' : 'LinkedIn'}</option>
                  </select>
                </div>
              </div>

              {/* THUMBNAIL URL */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'থাম্বনেইল ইমেজ লিংক (ঐচ্ছিক)' : 'Thumbnail Image URL (Optional)'}
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/thumbnail.jpg"
                  value={editThumbnail}
                  onChange={(e) => setEditThumbnail(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-teal-600"
                />
              </div>

              {/* REWARD & DURATION */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'প্রতি ভিউ রিওয়ার্ড (৳)' : 'Reward per view (৳)'}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={editReward}
                    onChange={(e) => setEditReward(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'কাউন্টডাউন সময় (সেকেন্ড)' : 'Duration (seconds)'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    required
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* CTA LINK & BUTTON TEXT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ভিজিট / CTA লিংক' : 'Website / Call To Action URL'}
                  </label>
                  <input
                    type="url"
                    placeholder="https://mywebsite.com/offer"
                    value={editCtaUrl}
                    onChange={(e) => setEditCtaUrl(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'CTA বাটন টেক্সট' : 'Button Label'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Visit Website / কিনুন"
                    value={editCtaText}
                    onChange={(e) => setEditCtaText(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAd(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-600 hover:to-emerald-600 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{language === 'bn' ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save Video Link Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSERT NEW VIDEO AD MODAL */}
      {showAddAdModal && (
        <div
          id="admin-insert-ad-modal"
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-2xl shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-100">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">
                    {language === 'bn' ? 'সরাসরি নতুন ভিডিও বিজ্ঞাপন যোগ করুন' : 'Insert New Video Ad (Admin)'}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {language === 'bn'
                      ? 'অ্যাডমিন থেকে যেকোনো ভিডিও লিংক প্রবেশ করিয়ে তাৎক্ষণিক লাইভ ক্যাম্পেইন তৈরি করুন।'
                      : 'Insert any YouTube or MP4 link to launch an instant live advertisement.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddAdModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAdVideoUrl.trim()) {
                  showToast('Enter a valid video URL', 'error');
                  return;
                }
                const parsed = parseVideoUrl(newAdVideoUrl);
                const finalThumb =
                  newAdThumbnail.trim() ||
                  parsed.autoThumbnail ||
                  'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80';

                const reward = parseFloat(newAdReward) || 2.5;
                const budget = parseFloat(newAdBudget) || 1000;
                const duration = parseInt(newAdDuration, 10) || 15;
                const maxViews = Math.floor(budget / reward);

                const newAdItem: Advertisement = {
                  id: 'ad-admin-' + Date.now(),
                  advertiser_id: 'admin',
                  advertiser_name: 'Admin Official Promo',
                  title: newAdTitle.trim() || 'Featured Brand Video',
                  description: 'Watch this sponsored brand video and earn instant rewards.',
                  video_url: newAdVideoUrl.trim(),
                  thumbnail: finalThumb,
                  reward,
                  total_budget: budget,
                  budget_spent: 0,
                  total_views: 0,
                  completed_views: 0,
                  max_views: maxViews,
                  duration_seconds: duration,
                  category: newAdCategory,
                  status: 'active', // Direct live from admin
                  target_audience: 'Bangladesh',
                  cta_url: newAdCta.trim() || newAdVideoUrl.trim(),
                  cta_text: language === 'bn' ? 'বিস্তারিত দেখুন' : 'Visit Website',
                  created_at: new Date().toISOString().replace('T', ' ').slice(0, 19),
                };

                // Add to state via updateAd / ads array
                updateAd(newAdItem.id, newAdItem);
                setShowAddAdModal(false);
                showToast(
                  language === 'bn'
                    ? 'নতুন বিজ্ঞাপন সফলভাবে যুক্ত এবং লাইভ করা হয়েছে!'
                    : 'New video ad inserted and published live!',
                  'success'
                );
              }}
              className="space-y-4 text-xs"
            >
              {/* VIDEO URL & PRESETS */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-rose-600" />
                  <span>{language === 'bn' ? 'ভিডিও লিংক (YouTube / MP4 / WebM)' : 'Video Link (YouTube / MP4 / WebM)'}</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://www.youtube.com/watch?v=... or https://domain.com/video.mp4"
                  value={newAdVideoUrl}
                  onChange={(e) => {
                    const url = e.target.value;
                    setNewAdVideoUrl(url);
                    const parsed = parseVideoUrl(url);
                    if (parsed.autoThumbnail && !newAdThumbnail) {
                      setNewAdThumbnail(parsed.autoThumbnail);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-rose-600 focus:bg-white"
                />

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SAMPLE_PROMO_VIDEOS.map((sample) => (
                    <button
                      key={sample.title}
                      type="button"
                      onClick={() => {
                        setNewAdVideoUrl(sample.url);
                        setNewAdThumbnail(sample.thumbnail);
                        setNewAdTitle(sample.title);
                        setNewAdCategory(sample.category);
                        setNewAdDuration(sample.duration.toString());
                      }}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-rose-50 hover:border-rose-200 text-slate-700 hover:text-rose-800 rounded-lg text-[10.5px] font-medium border border-slate-200 transition-colors"
                    >
                      + {sample.tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* TITLE & CATEGORY */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'বিজ্ঞাপনের নাম / টাইটেল' : 'Ad Title'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bangladesh Tech Showcase 2026"
                    value={newAdTitle}
                    onChange={(e) => setNewAdTitle(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={newAdCategory}
                    onChange={(e) => setNewAdCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value="YouTube">🔴 {language === 'bn' ? 'ইউটিউব (YouTube)' : 'YouTube'}</option>
                    <option value="Facebook">🔵 {language === 'bn' ? 'ফেসবুক (Facebook)' : 'Facebook'}</option>
                    <option value="TikTok">⚫ {language === 'bn' ? 'টিকটক (TikTok)' : 'TikTok'}</option>
                    <option value="Instagram">🟣 {language === 'bn' ? 'ইনস্টাগ্রাম (Instagram)' : 'Instagram'}</option>
                    <option value="LinkedIn">🔷 {language === 'bn' ? 'লিংকডইন (LinkedIn)' : 'LinkedIn'}</option>
                  </select>
                </div>
              </div>

              {/* BUDGET, REWARD, DURATION */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'মোট বাজেট (৳)' : 'Budget (৳)'}
                  </label>
                  <input
                    type="number"
                    step="100"
                    min="100"
                    required
                    value={newAdBudget}
                    onChange={(e) => setNewAdBudget(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'রিওয়ার্ড (৳)' : 'Reward (৳)'}
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={newAdReward}
                    onChange={(e) => setNewAdReward(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'কাউন্টডাউন (সেকেন্ড)' : 'Duration (s)'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="120"
                    required
                    value={newAdDuration}
                    onChange={(e) => setNewAdDuration(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAdModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'bn' ? 'বিজ্ঞাপন লাইভ করুন' : 'Insert & Publish Ad'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FACTORY DATA RESET CONFIRMATION MODAL */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3.5 pb-3 border-b border-rose-100">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
                <RotateCcw className="w-6 h-6 animate-spin-reverse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {language === 'bn' ? 'ফ্যাক্টরি ডাটা রিসেট' : 'Factory Data Reset'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-wider">
                    Admin Only
                  </span>
                </div>
                <p className="text-xs text-rose-600 font-semibold">
                  {language === 'bn' ? 'সতর্কতা: সমস্ত ডাটা প্রাথমিক ডেমো অবস্থায় ফিরবে' : 'Warning: All data will revert to initial demo'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200/80 space-y-2 text-xs text-slate-700">
              <div className="font-bold text-rose-950 mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>{language === 'bn' ? 'এই অপারেশনটি নিশ্চিত করলে যা যা ঘটবে:' : 'The following will occur:'}</span>
              </div>
              <ul className="space-y-1.5 list-disc list-inside text-rose-900/90 font-medium">
                <li>{language === 'bn' ? 'সমস্ত ব্যবহারকারী ও এডভার্টাইজার অ্যাকাউন্ট রিসেট হবে।' : 'All user and advertiser balances & profiles reset.'}</li>
                <li>{language === 'bn' ? 'বিজ্ঞাপন ক্যাম্পেইন প্রাথমিক ডেমো ভিডিও তালিকায় রিস্টোর হবে।' : 'Sample video campaigns will be reloaded.'}</li>
                <li>{language === 'bn' ? 'ডিপোজিট, উইথড্রয়াল ও ট্রানজাকশন হিস্টোরি ফ্রেশ হবে।' : 'Deposit, withdrawal, and transaction logs clear.'}</li>
                <li>{language === 'bn' ? 'ব্রাউজার লোকাল স্টোরেজ সম্পূর্ণ ক্লিন হয়ে যাবে।' : 'Local browser storage and cache reset.'}</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirmModal(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল করুন' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirmModal(false);
                  resetAllData();
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'bn' ? 'হ্যাঁ, ফ্যাক্টরি রিসেট সম্পন্ন করুন' : 'Confirm & Restore Default'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER REMOVE / DELETE CONFIRMATION MODAL */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3.5 pb-3 border-b border-rose-100">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 border border-rose-200">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {language === 'bn' ? 'ইউজার অ্যাকাউন্ট ডিলিট করুন' : 'Delete User Account'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-rose-600 text-white uppercase tracking-wider">
                    Admin
                  </span>
                </div>
                <p className="text-xs text-rose-600 font-semibold">
                  {language === 'bn' ? 'সতর্কতা: এই প্রক্রিয়াটি অপরিবর্তনীয়' : 'Warning: This action cannot be undone'}
                </p>
              </div>
            </div>

            {/* Target User Info Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                {userToDelete.avatar ? (
                  <img src={userToDelete.avatar} alt={userToDelete.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-slate-600 text-sm">{userToDelete.name.charAt(0) || 'U'}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <div className="font-extrabold text-slate-900 text-sm truncate">{userToDelete.name}</div>
                  <span className="capitalize px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 text-slate-700">
                    {userToDelete.role}
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-mono flex items-center gap-2 mt-0.5">
                  <span>{userToDelete.phone}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">৳{userToDelete.balance.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200/80 space-y-2 text-xs text-rose-900">
              <div className="font-bold text-rose-950 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>
                  {language === 'bn'
                    ? 'আপনি কি নিশ্চিতভাবে এই ইউজারকে মুছে ফেলতে চান?'
                    : 'Are you sure you want to permanently remove this user?'}
                </span>
              </div>
              <ul className="space-y-1 list-disc list-inside text-rose-800 text-[11.5px]">
                <li>{language === 'bn' ? 'ইউজারের সমস্ত ব্যালেন্স ও প্রোফাইল মুছে যাবে।' : 'User profile & balances will be erased.'}</li>
                <li>{language === 'bn' ? 'ইউজারের সাথে জড়িত বিজ্ঞাপন ও লেনদেন রেকর্ড ক্লিন হবে।' : 'Linked campaigns & pending records cleared.'}</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                {language === 'bn' ? 'বাতিল করুন' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (userToDelete) {
                    deleteUser(userToDelete.id);
                    setUserToDelete(null);
                  }
                }}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{language === 'bn' ? 'হ্যাঁ, ইউজার রিমুভ করুন' : 'Delete User Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
