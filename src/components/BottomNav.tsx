import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Home,
  PlaySquare,
  Wallet,
  Users,
  User,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { ActiveTab } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, currentUser, language, ads } = useApp();

  const activeAdsCount = ads.filter((a) => a.status === 'active').length;

  const navItems: { id: ActiveTab; labelBn: string; labelEn: string; icon: React.ComponentType<{ className?: string }>; badge?: number | string; roleRequired?: string }[] = [
    { id: 'home', labelBn: 'হোম', labelEn: 'Home', icon: Home },
    { id: 'ads', labelBn: 'বিজ্ঞাপন', labelEn: 'Watch & Earn', icon: PlaySquare, badge: activeAdsCount },
    { id: 'wallet', labelBn: 'ওয়ালেট', labelEn: 'Wallet', icon: Wallet },
    { id: 'referrals', labelBn: 'রেফারাল', labelEn: 'Referrals', icon: Users },
    { id: 'profile', labelBn: 'প্রোফাইল', labelEn: 'Profile', icon: User },
  ];

  if (currentUser?.role === 'advertiser' || currentUser?.role === 'admin') {
    navItems.push({
      id: 'advertiser',
      labelBn: 'ক্যাম্পেইন',
      labelEn: 'Campaigns',
      icon: Megaphone,
    });
  }

  if (currentUser?.role === 'admin') {
    navItems.push({
      id: 'admin',
      labelBn: 'অ্যাডমিন',
      labelEn: 'Admin Panel',
      icon: ShieldCheck,
      badge: 'PRO',
    });
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] px-2 sm:px-6 shadow-xl lg:hidden">
      <nav className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`bottom-nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive
                  ? 'text-emerald-700 font-bold scale-105'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px] text-emerald-600' : ''}`} />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 px-1 py-0.2 bg-rose-500 text-white font-bold text-[9px] rounded-full min-w-[15px] text-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-medium">
                {language === 'bn' ? item.labelBn : item.labelEn}
              </span>
              {isActive && (
                <div className="w-4 h-1 bg-emerald-600 rounded-full mt-0.5" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
