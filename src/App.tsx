/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { UserDashboard } from './components/UserDashboard';
import { WalletView } from './components/WalletView';
import { AdvertiserDashboard } from './components/AdvertiserDashboard';
import { AdminPanel } from './components/AdminPanel';
import { ReferralView } from './components/ReferralView';
import { AuthModal } from './components/AuthModal';
import { SplashScreen } from './components/SplashScreen';
import { NotificationToasts } from './components/NotificationToasts';
import {
  Home,
  PlaySquare,
  Wallet,
  Users,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ActiveTab } from './types';

const MainLayout: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, language, ads } = useApp();
  const [showSplash, setShowSplash] = useState(true);

  const activeAdsCount = ads.filter((a) => a.status === 'active').length;

  const desktopNavItems: { id: ActiveTab; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }>; badge?: number | string; role?: string }[] = [
    { id: 'home', labelBn: 'হোম & ড্যাশবোর্ড', labelEn: 'Home & Feed', icon: Home },
    { id: 'ads', labelBn: 'বিজ্ঞাপন (Watch & Earn)', labelEn: 'Watch & Earn', icon: PlaySquare, badge: activeAdsCount },
    { id: 'wallet', labelBn: 'ওয়ালেট (উইথড্র/ডিপোজিট)', labelEn: 'Wallet (Cash Out)', icon: Wallet },
    { id: 'referrals', labelBn: 'রেফারাল ও বোনাস', labelEn: 'Referrals & Bonus', icon: Users },
  ];

  if (currentUser?.role === 'advertiser' || currentUser?.role === 'admin') {
    desktopNavItems.push({
      id: 'advertiser',
      labelBn: 'বিজ্ঞাপন ক্যাম্পেইন',
      labelEn: 'Advertiser Hub',
      icon: Megaphone,
    });
  }

  if (currentUser?.role === 'admin') {
    desktopNavItems.push({
      id: 'admin',
      labelBn: 'মাস্টার অ্যাডমিন',
      labelEn: 'Admin Master',
      icon: ShieldCheck,
      badge: 'PRO',
    });
  }

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 flex flex-col lg:flex-row gap-6">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-4">
          <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-1.5 sticky top-20">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? 'মেনু নেভিগেশন' : 'Navigation Menu'}
            </div>

            {desktopNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || (item.id === 'ads' && activeTab === 'ads');
              return (
                <button
                  key={item.id}
                  id={`desktop-sidebar-nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span>{language === 'bn' ? item.labelBn : item.labelEn}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? 'bg-white text-emerald-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Quick stats mini card */}
            <div className="mt-4 pt-4 border-t border-slate-100 px-3">
              <div className="text-[11px] text-slate-500 font-semibold mb-1">
                {language === 'bn' ? 'আজকের লিমিট প্রগ্রেস' : 'Daily Goal'}
              </div>
              <div className="flex justify-between text-xs font-bold text-slate-900 mb-1">
                <span>৳{currentUser?.today_earnings.toFixed(1)}</span>
                <span className="text-slate-400">৳600.0</span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full"
                  style={{ width: `${Math.min(100, ((currentUser?.today_earnings || 0) / 600) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Viewport Content */}
        <main className="flex-1 min-w-0">
          {(activeTab === 'home' || activeTab === 'ads') && <UserDashboard />}
          {activeTab === 'wallet' && <WalletView />}
          {activeTab === 'referrals' && <ReferralView />}
          {activeTab === 'advertiser' && <AdvertiserDashboard />}
          {activeTab === 'admin' && <AdminPanel />}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Modals & Global Toasts */}
      <AuthModal />
      <NotificationToasts />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
