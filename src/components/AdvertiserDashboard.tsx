import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Advertisement, AdStatus } from '../types';
import {
  Megaphone,
  PlusCircle,
  TrendingUp,
  Coins,
  Eye,
  CheckCircle2,
  Clock,
  Play,
  Pause,
  Trash2,
  ExternalLink,
  Sparkles,
  BarChart3,
  Layers,
} from 'lucide-react';
import { CategoryLogo } from './CategoryBrand';

export const AdvertiserDashboard: React.FC = () => {
  const {
    currentUser,
    ads,
    createCampaign,
    updateCampaignStatus,
    deleteCampaign,
    language,
    setActiveTab,
    showToast,
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form fields for new campaign
  const [campTitle, setCampTitle] = useState('');
  const [campDesc, setCampDesc] = useState('');
  const [campVideoUrl, setCampVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
  const [campThumbnail, setCampThumbnail] = useState('https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80');
  const [campCategory, setCampCategory] = useState<Advertisement['category']>('YouTube');
  const [campBudget, setCampBudget] = useState<string>('2000');
  const [campReward, setCampReward] = useState<string>('4.00');
  const [campMaxViews, setCampMaxViews] = useState<string>('500');
  const [campDuration, setCampDuration] = useState<string>('15');
  const [campTargetAudience, setCampTargetAudience] = useState('All Bangladesh');
  const [campCtaUrl, setCampCtaUrl] = useState('https://example.com');
  const [campCtaText, setCampCtaText] = useState('ভিজিট করুন / Install');

  if (!currentUser) return null;

  // Filter campaigns owned by this user (or all if admin)
  const myCampaigns = currentUser.role === 'admin'
    ? ads
    : ads.filter((a) => a.advertiser_id === currentUser.id);

  const totalAllocatedBudget = myCampaigns.reduce((acc, c) => acc + c.total_budget, 0);
  const totalBudgetSpent = myCampaigns.reduce((acc, c) => acc + c.budget_spent, 0);
  const totalCompletedViews = myCampaigns.reduce((acc, c) => acc + c.completed_views, 0);
  const totalRawViews = myCampaigns.reduce((acc, c) => acc + c.total_views, 0);

  // Sample video templates
  const sampleVideos = [
    {
      name: 'Tech & Gadgets',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumb: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'E-commerce Sale',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      thumb: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Food & App Delivery',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      thumb: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80',
    },
    {
      name: 'Education / Online Course',
      url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
      thumb: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    },
  ];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const budget = parseFloat(campBudget) || 0;
    const reward = parseFloat(campReward) || 0;
    const maxViews = parseInt(campMaxViews, 10) || 100;
    const duration = parseInt(campDuration, 10) || 15;

    if (!campTitle.trim()) {
      showToast(language === 'bn' ? 'ক্যাম্পেইনের নাম লিখুন' : 'Enter campaign title', 'error');
      return;
    }
    if (budget <= 0) {
      showToast(language === 'bn' ? 'সঠিক বাজেট নির্ধারণ করুন' : 'Enter valid budget', 'error');
      return;
    }
    if (reward <= 0) {
      showToast(language === 'bn' ? 'প্রতি ভিউ রিওয়ার্ড নির্ধারণ করুন' : 'Enter reward per view', 'error');
      return;
    }
    if (currentUser.balance < budget) {
      showToast(
        language === 'bn'
          ? `আপনার ব্যালেন্স কম (৳${currentUser.balance.toFixed(2)})! প্রয়োজনীয় বাজেট ৳${budget}`
          : `Insufficient balance! You need ৳${budget}`,
        'error'
      );
      return;
    }

    const res = createCampaign({
      title: campTitle.trim(),
      description: campDesc.trim() || 'Exciting verified video marketing campaign.',
      video_url: campVideoUrl,
      thumbnail: campThumbnail,
      reward,
      total_budget: budget,
      max_views: maxViews,
      duration_seconds: duration,
      category: campCategory,
      target_audience: campTargetAudience,
      cta_url: campCtaUrl,
      cta_text: campCtaText,
    });

    if (res.success) {
      setShowCreateModal(false);
      setCampTitle('');
      setCampDesc('');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header & New Campaign Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {language === 'bn' ? 'বিজ্ঞাপনদাতা ড্যাশবোর্ড' : 'Advertiser Campaign Manager'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'bn'
                  ? 'আপনার ভিডিও বিজ্ঞাপন ক্যাম্পেইন পরিচালনা করুন ও লাইভ ভিউ অ্যানালিটিক্স দেখুন।'
                  : 'Manage video campaigns, track views, target audience, and analyze ROI.'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="adv-deposit-funds-btn"
            onClick={() => setActiveTab('wallet')}
            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
          >
            {language === 'bn' ? 'বাজেট রিফিল (+ডিপোজিট)' : '+ Refill Budget'}
          </button>
          <button
            id="adv-create-campaign-btn"
            onClick={() => setShowCreateModal(true)}
            className="py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{language === 'bn' ? 'নতুন ক্যাম্পেইন তৈরি করুন' : 'Create Campaign'}</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'মোট বাজেট' : 'Total Budget'}</span>
            <Coins className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">৳{totalAllocatedBudget.toFixed(2)}</div>
          <div className="text-[11px] text-slate-400 mt-1">{myCampaigns.length} {language === 'bn' ? 'টি ক্যাম্পেইন' : 'campaigns'}</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'ব্যয়িত বাজেট' : 'Budget Spent'}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700">৳{totalBudgetSpent.toFixed(2)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {language === 'bn' ? 'অবশিষ্ট:' : 'Remaining:'} ৳{(totalAllocatedBudget - totalBudgetSpent).toFixed(2)}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'সম্পূর্ণ ভিউজ' : 'Completed Views'}</span>
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalCompletedViews}</div>
          <div className="text-[11px] text-slate-400 mt-1">{language === 'bn' ? '১০০% ভেরিফাইড ওয়াচ' : '100% Verified'}</div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase mb-1">
            <span>{language === 'bn' ? 'মোট ইমপ্রেশন' : 'Total Impressions'}</span>
            <Eye className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalRawViews}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            CTR: {totalRawViews > 0 ? ((totalCompletedViews / totalRawViews) * 100).toFixed(1) : '0'}%
          </div>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base">
            {language === 'bn' ? 'সকল ক্যাম্পেইনের তালিকা' : 'Active & Past Campaigns'}
          </h3>
        </div>

        {myCampaigns.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            {language === 'bn' ? 'আপনার কোনো ক্যাম্পেইন নেই। "নতুন ক্যাম্পেইন তৈরি করুন" বাটনে ক্লিক করুন।' : 'No campaigns yet. Click Create Campaign above.'}
          </div>
        ) : (
          <div className="space-y-3">
            {myCampaigns.map((camp) => {
              const viewProgress = Math.min(100, Math.round((camp.completed_views / camp.max_views) * 100));
              const budgetProgress = Math.min(100, Math.round((camp.budget_spent / camp.total_budget) * 100));

              return (
                <div
                  key={camp.id}
                  id={`campaign-card-${camp.id}`}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  {/* Left: Thumbnail & Info */}
                  <div className="flex items-start sm:items-center gap-3.5 max-w-md">
                    <img
                      src={camp.thumbnail}
                      alt={camp.title}
                      className="w-20 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded flex items-center gap-1 ${
                            camp.category === 'YouTube'
                              ? 'bg-red-100 text-red-700'
                              : camp.category === 'Facebook'
                              ? 'bg-blue-100 text-blue-700'
                              : camp.category === 'TikTok'
                              ? 'bg-slate-900 text-white'
                              : camp.category === 'Instagram'
                              ? 'bg-pink-100 text-pink-700'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          <CategoryLogo category={camp.category} className="w-3 h-3" />
                          <span>{camp.category}</span>
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            camp.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : camp.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : camp.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {camp.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{camp.title}</h4>
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                        {language === 'bn' ? 'রিওয়ার্ড/ভিউ:' : 'Reward/view:'} ৳{camp.reward.toFixed(2)} • {camp.duration_seconds}s
                      </p>
                    </div>
                  </div>

                  {/* Middle: Progress bars */}
                  <div className="w-full md:w-64 space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                        <span>{language === 'bn' ? 'সম্পূর্ণ ভিউ:' : 'Views:'}</span>
                        <span className="font-bold font-mono">
                          {camp.completed_views} / {camp.max_views} ({viewProgress}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${viewProgress}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-slate-600 mb-0.5">
                        <span>{language === 'bn' ? 'বাজেট ব্যয়:' : 'Budget spent:'}</span>
                        <span className="font-bold font-mono">
                          ৳{camp.budget_spent.toFixed(0)} / ৳{camp.total_budget.toFixed(0)} ({budgetProgress}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${budgetProgress}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    {camp.status === 'active' && (
                      <button
                        onClick={() => updateCampaignStatus(camp.id, 'paused')}
                        className="p-2 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl text-xs font-semibold transition-colors"
                        title="Pause campaign"
                      >
                        <Pause className="w-4 h-4" />
                      </button>
                    )}
                    {camp.status === 'paused' && (
                      <button
                        onClick={() => updateCampaignStatus(camp.id, 'active')}
                        className="p-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold transition-colors"
                        title="Resume campaign"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteCampaign(camp.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE CAMPAIGN MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200 space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {language === 'bn' ? 'নতুন বিজ্ঞাপন ক্যাম্পেইন তৈরি করুন' : 'Create New Ad Campaign'}
                </h3>
                <p className="text-xs text-slate-500">
                  {language === 'bn'
                    ? 'তথ্য সাবমিট করলে অ্যাডমিন রিভিউয়ের পর ক্যাম্পেইন লাইভ হবে।'
                    : 'Submitted campaigns go live once approved by platform admin.'}
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-xl"
              >
                ✕
              </button>
            </div>

            {/* Fast Video Preset Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {language === 'bn' ? 'ডেমো ভিডিও টেমপ্লেট নির্বাচন করুন (অথবা নিচে URL দিন):' : 'Select Video Template Preset:'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {sampleVideos.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCampVideoUrl(s.url);
                      setCampThumbnail(s.thumb);
                      setCampTitle(s.name + ' Campaign BD');
                    }}
                    className={`p-2 rounded-xl border text-left text-xs transition-all ${
                      campVideoUrl === s.url
                        ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold ring-2 ring-purple-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <img src={s.thumb} alt="" className="w-full h-12 object-cover rounded-lg mb-1" />
                    <div className="truncate">{s.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাম্পেইনের নাম / শিরোনাম *' : 'Campaign Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Daraz 11.11 Mega Sale"
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={campCategory}
                    onChange={(e) => setCampCategory(e.target.value as Advertisement['category'])}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-purple-600"
                  >
                    <option value="YouTube">🔴 {language === 'bn' ? 'ইউটিউব (YouTube)' : 'YouTube'}</option>
                    <option value="Facebook">🔵 {language === 'bn' ? 'ফেসবুক (Facebook)' : 'Facebook'}</option>
                    <option value="TikTok">⚫ {language === 'bn' ? 'টিকটক (TikTok)' : 'TikTok'}</option>
                    <option value="Instagram">🟣 {language === 'bn' ? 'ইনস্টাগ্রাম (Instagram)' : 'Instagram'}</option>
                    <option value="LinkedIn">🔷 {language === 'bn' ? 'লিংকডইন (LinkedIn)' : 'LinkedIn'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {language === 'bn' ? 'বিজ্ঞাপনের বিবরণ' : 'Description'}
                </label>
                <textarea
                  rows={2}
                  placeholder="Tell users what is special about this offer..."
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'ভিডিও URL (MP4 / Web Video)' : 'Video URL'}
                  </label>
                  <input
                    type="url"
                    required
                    value={campVideoUrl}
                    onChange={(e) => setCampVideoUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-purple-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'থাম্বনেইল ইমেজ URL' : 'Thumbnail URL'}
                  </label>
                  <input
                    type="url"
                    required
                    value={campThumbnail}
                    onChange={(e) => setCampThumbnail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>

              {/* Financials: Budget, Reward, Target Views */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
                <div>
                  <label className="block text-[11px] font-bold text-purple-900 mb-1">
                    {language === 'bn' ? 'মোট বাজেট (৳)' : 'Total Budget (৳)'}
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    required
                    value={campBudget}
                    onChange={(e) => setCampBudget(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-purple-900 mb-1">
                    {language === 'bn' ? 'প্রতি ভিউ রিওয়ার্ড (৳)' : 'Reward / View (৳)'}
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.25"
                    required
                    value={campReward}
                    onChange={(e) => setCampReward(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-purple-900 mb-1">
                    {language === 'bn' ? 'সর্বোচ্চ ভিউজ' : 'Max Views'}
                  </label>
                  <input
                    type="number"
                    min="50"
                    step="50"
                    required
                    value={campMaxViews}
                    onChange={(e) => setCampMaxViews(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-purple-900 mb-1">
                    {language === 'bn' ? 'সময়সীমা (সেকেন্ড)' : 'Duration (sec)'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    required
                    value={campDuration}
                    onChange={(e) => setCampDuration(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-purple-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Call to action URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'কল-টু-অ্যাকশন লিংক (CTA Link)' : 'CTA Destination Link'}
                  </label>
                  <input
                    type="url"
                    value={campCtaUrl}
                    onChange={(e) => setCampCtaUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'টার্গেট অডিয়েন্স' : 'Target Audience'}
                  </label>
                  <input
                    type="text"
                    value={campTargetAudience}
                    onChange={(e) => setCampTargetAudience(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
                >
                  {language === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
                >
                  {language === 'bn' ? 'সাবমিট করুন (Submit for Review)' : 'Submit Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
