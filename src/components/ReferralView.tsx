import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import appLogo from '../assets/logo.jpg';
import {
  Users,
  Copy,
  Check,
  Share2,
  Gift,
  Coins,
  TrendingUp,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  QrCode,
} from 'lucide-react';

export const ReferralView: React.FC = () => {
  const { currentUser, referrals, language, showToast, fraudSettings } = useApp();
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!currentUser) return null;

  const myReferrals = referrals.filter((r) => r.referrer_id === currentUser.id);
  const totalReferralBonus = myReferrals.reduce((acc, r) => acc + r.commission_earned, 0);

  const referralUrl = `${window.location.origin}?ref=${currentUser.referral_code}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.referral_code);
    setCopiedCode(true);
    showToast(language === 'bn' ? 'রেফারাল কোড কপি হয়েছে!' : 'Referral code copied!', 'info');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopiedLink(true);
    showToast(language === 'bn' ? 'রেফারাল লিংক কপি হয়েছে!' : 'Referral link copied!', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const shareText = language === 'bn'
    ? `📱 ${fraudSettings.app_name || 'Wall Ad Marketing'} অ্যাপে ভিডিও বিজ্ঞাপন দেখে ঘরে বসেই বিকাশ/নগদে টাকা আয় করুন! আমার রেফারাল কোড: ${currentUser.referral_code} ব্যবহার করে পাবেন ইনস্ট্যান্ট ১০ টাকা সাইনআপ বোনাস! জয়েন লিংক: ${referralUrl}`
    : `📱 Watch video ads and earn real money with ${fraudSettings.app_name || 'Wall Ad Marketing'}! Use my referral code: ${currentUser.referral_code} for instant ৳10 signup bonus: ${referralUrl}`;

  const handleShareWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const handleShareTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Referral Hero Card with App Logo */}
      <div className="rounded-3xl bg-gradient-to-br from-teal-800 via-emerald-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl border border-teal-500/30 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Header with Logo */}
        <div className="flex items-center justify-between gap-3 mb-4 pb-4 border-b border-white/15">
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/15 text-teal-100 border border-white/20">
            <Gift className="w-3.5 h-3.5 text-amber-300" />
            <span>10% {language === 'bn' ? 'কমিশন' : 'Commission'}</span>
          </span>
        </div>

        <div className="max-w-xl space-y-3">
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            {language === 'bn'
              ? 'বন্ধুদের রেফার করুন ও প্রতি ভিডিওতে পান ১০% লাইফটাইম কমিশন!'
              : 'Invite Friends & Earn 10% Lifetime Commission!'}
          </h2>

          <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
            {language === 'bn'
              ? 'আপনার রেফারাল কোড দিয়ে কেউ একাউন্ট খুললেই সে পাবে ৳১০ ইনস্ট্যান্ট ওয়েলকাম বোনাস, এবং আপনি পাবেন সাথে সাথে ৳৫ ও তার আজীবন প্রতিটি বিজ্ঞাপন দেখার ওপর ১০% কমিশন।'
              : 'Your friend gets a ৳10 welcome bonus, you receive ৳5 instant bonus plus 10% commission on every ad they watch!'}
          </p>
        </div>

        {/* Share Boxes */}
        <div className="mt-6 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Referral Code Box */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-teal-200">
                {language === 'bn' ? 'আপনার ইউনিক রেফারাল কোড' : 'Your Referral Code'}
              </div>
              <div className="text-xl font-mono font-extrabold text-amber-300 tracking-wider">
                {currentUser.referral_code}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="py-2 px-3 bg-white text-teal-900 hover:bg-teal-50 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? (language === 'bn' ? 'কপি হয়েছে' : 'Copied') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
              </button>
              <button
                onClick={handleCopyLink}
                className="py-2 px-3 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                {copiedLink ? <Check className="w-4 h-4 text-white" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? (language === 'bn' ? 'লিংক কপি' : 'Copied') : (language === 'bn' ? 'লিংক' : 'Link')}</span>
              </button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleShareWhatsApp}
              className="flex-1 py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>WhatsApp Share</span>
            </button>
            <button
              onClick={handleShareTelegram}
              className="flex-1 py-3 px-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Share2 className="w-4 h-4" />
              <span>Telegram Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Referral KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'মোট রেফার্ড বন্ধু' : 'Total Invited'}</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{myReferrals.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? 'সক্রিয় সদস্য' : 'Active users'}</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'মোট রেফারাল আয়' : 'Referral Earnings'}</span>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-700">৳{totalReferralBonus.toFixed(2)}</div>
          <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? 'ওয়ালেটে যোগকৃত' : 'Credited to wallet'}</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'কমিশন হার' : 'Commission Rate'}</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">10%</div>
          <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? 'আজীবন বৈধতা' : 'Lifetime active'}</div>
        </div>
      </div>

      {/* Referral Tree / List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-base">
          {language === 'bn' ? 'আপনার রেফারাল নেটওয়ার্ক' : 'Your Referred Network'}
        </h3>

        {myReferrals.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            {language === 'bn' ? 'এখনো কোনো বন্ধুকে রেফার করেননি। রেফারাল লিংক শেয়ার করে আয় শুরু করুন!' : 'No referrals yet. Share your code to earn bonuses!'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {myReferrals.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{r.referred_user_name}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {r.referred_user_phone} • {r.created_at}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-emerald-700 font-mono text-sm">
                    +৳{r.commission_earned.toFixed(2)}
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                    {r.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
