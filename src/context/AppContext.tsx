import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  User,
  Advertisement,
  Deposit,
  Withdrawal,
  Transaction,
  Referral,
  FraudSettings,
  ActiveTab,
  UserRole,
  UserStatus,
  AdStatus,
  PaymentMethod,
  AdView
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_ADS,
  INITIAL_DEPOSITS,
  INITIAL_WITHDRAWALS,
  INITIAL_TRANSACTIONS,
  INITIAL_REFERRALS,
  INITIAL_FRAUD_SETTINGS,
} from '../data/initialData';
import { Language, TRANSLATIONS } from '../utils/translations';
import { soundEffects } from '../services/soundEffects';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  // State
  currentUser: User | null;
  users: User[];
  ads: Advertisement[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  transactions: Transaction[];
  referrals: Referral[];
  adViews: AdView[];
  fraudSettings: FraudSettings;
  activeTab: ActiveTab;
  language: Language;
  t: typeof TRANSLATIONS['bn'];
  activeAdPlaying: Advertisement | null;
  showAuthModal: boolean;
  toasts: Toast[];

  // Actions
  setActiveTab: (tab: ActiveTab) => void;
  setLanguage: (lang: Language) => void;
  setShowAuthModal: (show: boolean) => void;
  setActiveAdPlaying: (ad: Advertisement | null) => void;
  
  // Auth
  login: (phone: string, password?: string) => boolean;
  register: (name: string, phone: string, password?: string, referralCode?: string) => { success: boolean; message: string };
  logout: () => void;
  switchUser: (userId: string) => void;
  switchRole: (role: UserRole) => void;

  // Ads & Bonuses
  completeAdWatch: (adId: string, watchTime: number) => { success: boolean; reward: number; message: string };
  claimDailyBonus: () => { success: boolean; reward: number; streak: number; message: string };
  createCampaign: (data: Omit<Advertisement, 'id' | 'advertiser_id' | 'advertiser_name' | 'budget_spent' | 'total_views' | 'completed_views' | 'status' | 'created_at'>) => { success: boolean; message: string };
  updateAd: (adId: string, updates: Partial<Advertisement>) => void;
  promoteUserVideo: (data: {
    title: string;
    description?: string;
    video_url: string;
    thumbnail?: string;
    category?: Advertisement['category'];
    demo_amount: number;
    reward?: number;
    duration_seconds?: number;
    cta_url?: string;
    cta_text?: string;
    use_demo_balance?: boolean;
  }) => { success: boolean; message: string; adId?: string };
  updateCampaignStatus: (adId: string, status: AdStatus) => void;
  deleteCampaign: (adId: string) => void;

  // Wallet
  requestDeposit: (amount: number, method: PaymentMethod, transactionId: string, senderNumber: string, notes?: string) => { success: boolean; message: string };
  approveDeposit: (depositId: string) => void;
  rejectDeposit: (depositId: string) => void;
  requestWithdrawal: (amount: number, method: PaymentMethod, accountNumber: string, accountType: 'personal' | 'agent') => { success: boolean; message: string };
  approveWithdrawal: (withdrawalId: string, payoutTrxId: string) => void;
  rejectWithdrawal: (withdrawalId: string, reason?: string) => void;

  // Admin & User Profile
  updateUserProfile: (userId: string, updates: { name?: string; phone?: string; avatar?: string }) => void;
  updateUserStatus: (userId: string, status: UserStatus) => void;
  updateUserAvatar: (userId: string, avatarUrl: string) => void;
  adjustUserBalance: (userId: string, amount: number, reason: string) => void;
  deleteUser: (userId: string) => { success: boolean; message: string };
  updateFraudSettings: (settings: Partial<FraudSettings>) => void;
  resetAllData: () => void;

  // Helpers
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  getUserTransactions: (userId: string) => Transaction[];
  getUserReferrals: (userId: string) => Referral[];
  getUserCampaigns: (advertiserId: string) => Advertisement[];
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'wall_ad_marketing_state_v1';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_users');
    if (saved) {
      try {
        const parsed: User[] = JSON.parse(saved);
        return parsed.map((u) => {
          if (u.name.includes('Farhana') || u.name.includes('ফারহানা')) {
            return {
              ...u,
              name: 'এডভার্টাইজার অ্যাকাউন্ট (Advertiser)',
              referral_code: u.referral_code === 'FARHANA99' ? 'ADV2026' : u.referral_code,
              avatar: u.avatar?.includes('1494790108377')
                ? 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80'
                : u.avatar,
            };
          }
          return u;
        });
      } catch {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_current_uid');
    return saved || 'usr-1'; // Tanvir (Regular user demo)
  });

  const [ads, setAds] = useState<Advertisement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_ads');
    if (saved) {
      try {
        const parsed: Advertisement[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map((a) => a.id));
        const missingInitial = INITIAL_ADS.filter((a) => !existingIds.has(a.id));
        if (missingInitial.length > 0) {
          return [...missingInitial, ...parsed];
        }
        return parsed;
      } catch {
        return INITIAL_ADS;
      }
    }
    return INITIAL_ADS;
  });

  const [deposits, setDeposits] = useState<Deposit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_deposits');
    if (saved) {
      try {
        const parsed: Deposit[] = JSON.parse(saved);
        return parsed.map((d) => {
          if (d.user_name?.includes('Farhana') || d.user_name?.includes('ফারহানা')) {
            return { ...d, user_name: 'এডভার্টাইজার অ্যাকাউন্ট (Advertiser)' };
          }
          return d;
        });
      } catch {
        return INITIAL_DEPOSITS;
      }
    }
    return INITIAL_DEPOSITS;
  });

  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_withdrawals');
    return saved ? JSON.parse(saved) : INITIAL_WITHDRAWALS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_txs');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [referrals, setReferrals] = useState<Referral[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_referrals');
    return saved ? JSON.parse(saved) : INITIAL_REFERRALS;
  });

  const [adViews, setAdViews] = useState<AdView[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_adviews');
    return saved ? JSON.parse(saved) : [];
  });

  const [fraudSettings, setFraudSettings] = useState<FraudSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_fraud_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_FRAUD_SETTINGS,
          ...parsed,
          admin_deposit_numbers: {
            ...INITIAL_FRAUD_SETTINGS.admin_deposit_numbers,
            ...(parsed.admin_deposit_numbers || {}),
          },
        };
      } catch {
        return INITIAL_FRAUD_SETTINGS;
      }
    }
    return INITIAL_FRAUD_SETTINGS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [language, setLanguage] = useState<Language>('bn');
  const [activeAdPlaying, setActiveAdPlaying] = useState<Advertisement | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_current_uid', currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_ads', JSON.stringify(ads));
  }, [ads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_deposits', JSON.stringify(deposits));
  }, [deposits]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_withdrawals', JSON.stringify(withdrawals));
  }, [withdrawals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_txs', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_referrals', JSON.stringify(referrals));
  }, [referrals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_adviews', JSON.stringify(adViews));
  }, [adViews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_fraud_settings', JSON.stringify(fraudSettings));
  }, [fraudSettings]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, type, message }]);
    if (type === 'success') {
      soundEffects.playSuccess();
    } else {
      soundEffects.playClick();
    }
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0] || null;
  const t = TRANSLATIONS[language];

  // Auth Operations
  const login = (phone: string, password?: string): boolean => {
    const user = users.find((u) => u.phone === phone);
    if (!user) {
      showToast(language === 'bn' ? 'ব্যবহারকারী পাওয়া যায়নি!' : 'User not found!', 'error');
      return false;
    }
    if (user.status === 'suspended') {
      showToast(language === 'bn' ? 'আপনার একাউন্ট সাসপেন্ড করা হয়েছে।' : 'Your account is suspended.', 'error');
      return false;
    }
    if (password && user.password && user.password !== password) {
      showToast(language === 'bn' ? 'ভুল পাসওয়ার্ড!' : 'Incorrect password!', 'error');
      return false;
    }
    setCurrentUserId(user.id);
    setShowAuthModal(false);
    showToast(language === 'bn' ? `স্বাগতম, ${user.name}!` : `Welcome back, ${user.name}!`, 'success');
    return true;
  };

  const register = (
    name: string,
    phone: string,
    password?: string,
    referralCode?: string
  ): { success: boolean; message: string } => {
    if (!name.trim() || !phone.trim()) {
      return { success: false, message: language === 'bn' ? 'সব তথ্য পূরণ করুন' : 'Please fill all fields' };
    }
    const existing = users.find((u) => u.phone === phone);
    if (existing) {
      return { success: false, message: language === 'bn' ? 'এই ফোন নম্বর দিয়ে আগেই একাউন্ট খোলা হয়েছে' : 'Phone already registered' };
    }

    let referrer: User | undefined;
    if (referralCode) {
      referrer = users.find((u) => u.referral_code.toUpperCase() === referralCode.trim().toUpperCase());
    }

    const newUserId = 'usr-' + Date.now();
    const cleanRefCode = name.replace(/[^a-zA-Z]/g, '').slice(0, 5).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const newUser: User = {
      id: newUserId,
      name: name.trim(),
      phone: phone.trim(),
      password: password || '123456',
      role: 'user',
      referral_code: cleanRefCode,
      referred_by: referrer ? referrer.referral_code : undefined,
      balance: 10.0, // Welcome signup bonus ৳10
      pending_balance: 0,
      total_earnings: 10.0,
      today_earnings: 10.0,
      total_ads_watched: 0,
      status: 'active',
      created_at: now,
      device_id: 'DEV-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      last_active: 'Just now',
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUserId);

    // Initial welcome transaction
    const initialTx: Transaction = {
      id: 'tx-welcome-' + Date.now(),
      user_id: newUserId,
      type: 'referral_bonus',
      amount: 10.0,
      balance_after: 10.0,
      description: language === 'bn' ? 'নতুন সাইনআপ বোনাস (Welcome Bonus)' : 'Signup Welcome Bonus',
      created_at: now,
    };
    setTransactions((prev) => [initialTx, ...prev]);

    // If referred by someone, record referral and reward referrer
    if (referrer) {
      const refBonus = 5.0; // ৳5 for referral
      const newRef: Referral = {
        id: 'ref-' + Date.now(),
        referrer_id: referrer.id,
        referred_user_id: newUserId,
        referred_user_name: newUser.name,
        referred_user_phone: newUser.phone,
        commission_earned: refBonus,
        status: 'active',
        created_at: now,
      };
      setReferrals((prev) => [newRef, ...prev]);

      // Credit referrer
      setUsers((prev) =>
        prev.map((u) =>
          u.id === referrer!.id
            ? {
                ...u,
                balance: u.balance + refBonus,
                total_earnings: u.total_earnings + refBonus,
                today_earnings: u.today_earnings + refBonus,
              }
            : u
        )
      );

      const refTx: Transaction = {
        id: 'tx-ref-' + Date.now(),
        user_id: referrer.id,
        type: 'referral_bonus',
        amount: refBonus,
        balance_after: referrer.balance + refBonus,
        description: `Referral bonus from new registration: ${newUser.name}`,
        reference_id: newUserId,
        created_at: now,
      };
      setTransactions((prev) => [refTx, ...prev]);
    }

    setShowAuthModal(false);
    showToast(
      language === 'bn' ? 'একাউন্ট সফলভাবে তৈরি হয়েছে! ৳১০ ওয়েলকাম বোনাস যোগ হয়েছে।' : 'Account created! ৳10 Welcome bonus added.',
      'success'
    );

    return { success: true, message: 'Account created' };
  };

  const logout = () => {
    // Switch back to demo user 1
    setCurrentUserId('usr-1');
    showToast(language === 'bn' ? 'লগআউট করা হয়েছে' : 'Logged out', 'info');
  };

  const switchUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (target) {
      setCurrentUserId(userId);
      if (target.role === 'admin') setActiveTab('admin');
      else if (target.role === 'advertiser') setActiveTab('advertiser');
      else setActiveTab('home');
      showToast(language === 'bn' ? `ইউজার স্যুইচ করা হয়েছে: ${target.name}` : `Switched to: ${target.name}`, 'info');
    }
  };

  const switchRole = (role: UserRole) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, role } : u))
    );
    if (role === 'admin') setActiveTab('admin');
    else if (role === 'advertiser') setActiveTab('advertiser');
    else setActiveTab('home');
    showToast(language === 'bn' ? `রোল পরিবর্তিত: ${role}` : `Role switched to ${role}`, 'info');
  };

  // Ads Execution
  const completeAdWatch = (adId: string, watchTime: number): { success: boolean; reward: number; message: string } => {
    if (!currentUser) {
      return { success: false, reward: 0, message: 'Please login first' };
    }

    if (currentUser.status === 'suspended') {
      return { success: false, reward: 0, message: 'Account is suspended' };
    }

    // Fraud check 1: Daily limits
    if (currentUser.today_earnings >= fraudSettings.daily_earning_limit) {
      return {
        success: false,
        reward: 0,
        message: language === 'bn' ? `আজকের সর্বোচ্চ আয়ের সীমা (৳${fraudSettings.daily_earning_limit}) পূর্ণ হয়েছে!` : `Daily earning limit reached!`,
      };
    }

    if (currentUser.total_ads_watched >= fraudSettings.daily_ads_limit) {
      return {
        success: false,
        reward: 0,
        message: language === 'bn' ? `আজকের বিজ্ঞাপন দেখার সীমা শেষ!` : `Daily ad limit reached!`,
      };
    }

    const targetAd = ads.find((a) => a.id === adId);
    if (!targetAd) {
      return { success: false, reward: 0, message: 'Ad not found' };
    }

    if (targetAd.status !== 'active') {
      return { success: false, reward: 0, message: 'Ad is not active' };
    }

    const reward = targetAd.reward;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Update user balance
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              balance: Number((u.balance + reward).toFixed(2)),
              today_earnings: Number((u.today_earnings + reward).toFixed(2)),
              total_earnings: Number((u.total_earnings + reward).toFixed(2)),
              total_ads_watched: u.total_ads_watched + 1,
            }
          : u
      )
    );

    // Record ad view
    const newView: AdView = {
      id: 'view-' + Date.now(),
      user_id: currentUser.id,
      advertisement_id: targetAd.id,
      ad_title: targetAd.title,
      watch_time_seconds: watchTime,
      completed: true,
      reward,
      created_at: now,
      device_id: currentUser.device_id,
    };
    setAdViews((prev) => [newView, ...prev]);

    // Update ad metrics and budget spent
    setAds((prev) =>
      prev.map((ad) => {
        if (ad.id === targetAd.id) {
          const newCompleted = ad.completed_views + 1;
          const newSpent = Number((ad.budget_spent + reward).toFixed(2));
          const isDone = newCompleted >= ad.max_views || newSpent >= ad.total_budget;
          return {
            ...ad,
            completed_views: newCompleted,
            total_views: ad.total_views + 1,
            budget_spent: newSpent,
            status: isDone ? 'completed' : ad.status,
          };
        }
        return ad;
      })
    );

    // Record transaction
    const newTx: Transaction = {
      id: 'tx-ad-' + Date.now(),
      user_id: currentUser.id,
      type: 'ad_reward',
      amount: reward,
      balance_after: Number((currentUser.balance + reward).toFixed(2)),
      description: `Watch & Earn Reward: ${targetAd.advertiser_name}`,
      reference_id: targetAd.id,
      created_at: now,
    };
    setTransactions((prev) => [newTx, ...prev]);

    // Referrer commission (e.g. 10% of watched ad reward)
    if (currentUser.referred_by) {
      const referrer = users.find((u) => u.referral_code === currentUser.referred_by);
      if (referrer) {
        const commission = Number(((reward * fraudSettings.referral_commission_percent) / 100).toFixed(2));
        if (commission > 0) {
          setUsers((prev) =>
            prev.map((u) =>
              u.id === referrer.id
                ? {
                    ...u,
                    balance: Number((u.balance + commission).toFixed(2)),
                    total_earnings: Number((u.total_earnings + commission).toFixed(2)),
                  }
                : u
            )
          );

          const commTx: Transaction = {
            id: 'tx-ref-comm-' + Date.now(),
            user_id: referrer.id,
            type: 'referral_bonus',
            amount: commission,
            balance_after: Number((referrer.balance + commission).toFixed(2)),
            description: `10% Referral commission from ${currentUser.name}`,
            reference_id: targetAd.id,
            created_at: now,
          };
          setTransactions((prev) => [commTx, ...prev]);
        }
      }
    }

    soundEffects.playRewardChime();

    return {
      success: true,
      reward,
      message: language === 'bn' ? `রিওয়ার্ড ৳${reward.toFixed(2)} একাউন্টে যোগ হয়েছে!` : `Reward ৳${reward.toFixed(2)} added!`,
    };
  };

  // Daily Login Bonus (24-Hour Reward System)
  const claimDailyBonus = (): {
    success: boolean;
    reward: number;
    streak: number;
    message: string;
  } => {
    if (!currentUser) {
      return {
        success: false,
        reward: 0,
        streak: 0,
        message: language === 'bn' ? 'লগইন করুন' : 'Please login first',
      };
    }

    const now = Date.now();
    const lastClaim = currentUser.last_daily_bonus_claim
      ? new Date(currentUser.last_daily_bonus_claim).getTime()
      : 0;

    const ONE_DAY_MS = 24 * 60 * 60 * 1000;
    const TWO_DAYS_MS = 48 * 60 * 60 * 1000;

    const diff = now - lastClaim;

    if (lastClaim > 0 && diff < ONE_DAY_MS) {
      const remainingMs = ONE_DAY_MS - diff;
      const hours = Math.floor(remainingMs / (1000 * 60 * 60));
      const mins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((remainingMs % (1000 * 60)) / 1000);
      return {
        success: false,
        reward: 0,
        streak: currentUser.daily_streak || 1,
        message:
          language === 'bn'
            ? `আজকের বোনাস ইতোমধ্যে ক্লেইম করেছেন! পরবর্তী ক্লেইম: ${hours} ঘণ্টা ${mins} মিনিট ${secs} সেকেন্ড পর।`
            : `Already claimed today! Next reward available in ${hours}h ${mins}m ${secs}s.`,
      };
    }

    // Determine streak (reset to 1 if more than 48 hours passed)
    let newStreak = 1;
    if (lastClaim > 0 && diff <= TWO_DAYS_MS) {
      newStreak = (currentUser.daily_streak || 0) + 1;
    } else {
      newStreak = 1;
    }

    // Calculate reward based on base bonus and streak bonus
    const baseBonus = fraudSettings.daily_bonus_amount || 5.0;
    let reward = baseBonus;
    if (newStreak === 1) reward = baseBonus;
    else if (newStreak === 2) reward = Number((baseBonus + 1.0).toFixed(2));
    else if (newStreak === 3) reward = Number((baseBonus + 2.0).toFixed(2));
    else if (newStreak === 4) reward = Number((baseBonus + 3.5).toFixed(2));
    else if (newStreak === 5) reward = Number((baseBonus + 5.0).toFixed(2));
    else if (newStreak === 6) reward = Number((baseBonus + 7.5).toFixed(2));
    else reward = Number((baseBonus + 10.0).toFixed(2)); // Day 7+ Mega Streak Jackpot!

    const newBalance = Number((currentUser.balance + reward).toFixed(2));
    const newTodayEarnings = Number((currentUser.today_earnings + reward).toFixed(2));
    const newTotalEarnings = Number((currentUser.total_earnings + reward).toFixed(2));
    const timestamp = new Date().toISOString();

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              balance: newBalance,
              today_earnings: newTodayEarnings,
              total_earnings: newTotalEarnings,
              last_daily_bonus_claim: timestamp,
              daily_streak: newStreak,
            }
          : u
      )
    );

    const tx: Transaction = {
      id: 'tx-bonus-' + Date.now(),
      user_id: currentUser.id,
      type: 'daily_bonus',
      amount: reward,
      balance_after: newBalance,
      description:
        language === 'bn'
          ? `দৈনিক লগইন রিওয়ার্ড বোনাস (দিন ${newStreak} স্ট্রিক)`
          : `Daily Login Bonus (Day ${newStreak} Streak)`,
      created_at: timestamp.replace('T', ' ').slice(0, 19),
    };
    setTransactions((prev) => [tx, ...prev]);

    soundEffects.playRewardChime();

    showToast(
      language === 'bn'
        ? `🎉 অভিনন্দন! দৈনিক বোনাস ৳${reward.toFixed(2)} একাউন্টে যোগ হয়েছে! (দিন ${newStreak} স্ট্রিক)`
        : `🎉 Congratulations! Daily Bonus of ৳${reward.toFixed(2)} added! (Day ${newStreak} Streak)`,
      'success'
    );

    return {
      success: true,
      reward,
      streak: newStreak,
      message:
        language === 'bn'
          ? `দৈনিক বোনাস ৳${reward.toFixed(2)} যোগ হয়েছে!`
          : `Daily Bonus ৳${reward.toFixed(2)} credited!`,
    };
  };

  // Advertiser campaign create
  const createCampaign = (
    data: Omit<Advertisement, 'id' | 'advertiser_id' | 'advertiser_name' | 'budget_spent' | 'total_views' | 'completed_views' | 'status' | 'created_at'>
  ): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Please login' };

    if (currentUser.balance < data.total_budget) {
      return {
        success: false,
        message: language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই! দয়া করে ডিপোজিট করুন।' : 'Insufficient balance! Please deposit first.',
      };
    }

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const newAdId = 'ad-' + Date.now();

    // Deduct budget from advertiser balance
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              balance: Number((u.balance - data.total_budget).toFixed(2)),
            }
          : u
      )
    );

    const newAd: Advertisement = {
      ...data,
      id: newAdId,
      advertiser_id: currentUser.id,
      advertiser_name: currentUser.name,
      budget_spent: 0,
      total_views: 0,
      completed_views: 0,
      status: 'pending', // Requires admin review
      created_at: now,
    };

    setAds((prev) => [newAd, ...prev]);

    const tx: Transaction = {
      id: 'tx-camp-' + Date.now(),
      user_id: currentUser.id,
      type: 'campaign_payment',
      amount: -data.total_budget,
      balance_after: Number((currentUser.balance - data.total_budget).toFixed(2)),
      description: `Campaign budget created: ${data.title} (Pending admin approval)`,
      reference_id: newAdId,
      created_at: now,
    };
    setTransactions((prev) => [tx, ...prev]);

    showToast(
      language === 'bn'
        ? 'ক্যাম্পেইন সাবমিট হয়েছে! অ্যাডমিন পর্যালোচনার পর লাইভ হবে।'
        : 'Campaign submitted for Admin review!',
      'success'
    );

    return { success: true, message: 'Campaign created' };
  };

  const updateAd = (adId: string, updates: Partial<Advertisement>) => {
    setAds((prev) =>
      prev.map((ad) => (ad.id === adId ? { ...ad, ...updates } : ad))
    );
    showToast(
      language === 'bn'
        ? 'বিজ্ঞাপনের তথ্য/ভিডিও লিংক সফলভাবে আপডেট করা হয়েছে!'
        : 'Advertisement details/link successfully updated!',
      'success'
    );
  };

  const promoteUserVideo = (data: {
    title: string;
    description?: string;
    video_url: string;
    thumbnail?: string;
    category?: Advertisement['category'];
    demo_amount: number;
    reward?: number;
    duration_seconds?: number;
    cta_url?: string;
    cta_text?: string;
    use_demo_balance?: boolean;
  }): { success: boolean; message: string; adId?: string } => {
    if (!currentUser) return { success: false, message: 'Please login first' };
    if (!data.video_url.trim()) return { success: false, message: 'Please provide a valid video link' };
    if (!data.title.trim()) return { success: false, message: 'Please enter a video title' };

    const budget = data.demo_amount > 0 ? data.demo_amount : 500;
    const reward = data.reward && data.reward > 0 ? data.reward : 2.5;
    const duration = data.duration_seconds || 15;
    const maxViews = Math.max(10, Math.floor(budget / reward));
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const newAdId = 'ad-user-' + Date.now();

    // If using real balance and not promo demo grant
    if (!data.use_demo_balance) {
      if (currentUser.balance < budget) {
        return {
          success: false,
          message:
            language === 'bn'
              ? `আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই (৳${currentUser.balance.toFixed(2)})। আপনি "ডেমো প্রমোশন ব্যালেন্স" অপশন ব্যবহার করতে পারেন অথবা ডিপোজিট করুন!`
              : `Insufficient wallet balance! Use demo promotion budget option or deposit funds.`,
        };
      }

      // Deduct from real balance
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, balance: Number((u.balance - budget).toFixed(2)) }
            : u
        )
      );

      const tx: Transaction = {
        id: 'tx-camp-' + Date.now(),
        user_id: currentUser.id,
        type: 'campaign_payment',
        amount: -budget,
        balance_after: Number((currentUser.balance - budget).toFixed(2)),
        description: `Video promotion budget: ${data.title}`,
        reference_id: newAdId,
        created_at: now,
      };
      setTransactions((prev) => [tx, ...prev]);
    }

    const defaultThumbnail =
      data.thumbnail ||
      (data.video_url.includes('youtube') || data.video_url.includes('youtu.be')
        ? `https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&auto=format&fit=crop&q=80`
        : 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&auto=format&fit=crop&q=80');

    const newAd: Advertisement = {
      id: newAdId,
      advertiser_id: currentUser.id,
      advertiser_name: currentUser.name,
      title: data.title.trim(),
      description: data.description?.trim() || 'Promoted user video - watch & earn rewards!',
      video_url: data.video_url.trim(),
      thumbnail: defaultThumbnail,
      reward,
      total_budget: budget,
      budget_spent: 0,
      total_views: 0,
      completed_views: 0,
      max_views: maxViews,
      duration_seconds: duration,
      category: data.category || 'YouTube',
      status: 'active', // Instantly active for demo promotion testing!
      target_audience: 'All Bangladesh',
      cta_url: data.cta_url || data.video_url,
      cta_text: data.cta_text || (language === 'bn' ? 'ভিডিও চ্যানেল ভিজিট করুন' : 'Visit Video Channel'),
      created_at: now,
    };

    setAds((prev) => [newAd, ...prev]);

    showToast(
      language === 'bn'
        ? `আপনার ভিডিও সফলভাবে প্রমোট হয়েছে! ৳${budget} ডেমো বাজেট লাইভ করা হয়েছে।`
        : `Your video is now live promoted with ৳${budget} budget!`,
      'success'
    );

    return { success: true, message: 'Video promoted successfully', adId: newAdId };
  };

  const updateCampaignStatus = (adId: string, status: AdStatus) => {
    setAds((prev) => prev.map((a) => (a.id === adId ? { ...a, status } : a)));
    showToast(language === 'bn' ? `ক্যাম্পেইন স্ট্যাটাস আপডেট: ${status}` : `Campaign status: ${status}`, 'info');
  };

  const deleteCampaign = (adId: string) => {
    setAds((prev) => prev.filter((a) => a.id !== adId));
    showToast(language === 'bn' ? 'ক্যাম্পেইন ডিলিট করা হয়েছে' : 'Campaign deleted', 'info');
  };

  // Wallet: Deposits
  const requestDeposit = (
    amount: number,
    method: PaymentMethod,
    transactionId: string,
    senderNumber: string,
    notes?: string
  ): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Login required' };
    if (amount <= 0) return { success: false, message: 'Enter valid amount' };
    if (!transactionId.trim()) return { success: false, message: 'Enter TrxID' };

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const newDep: Deposit = {
      id: 'dep-' + Date.now(),
      user_id: currentUser.id,
      user_name: currentUser.name,
      user_phone: currentUser.phone,
      amount,
      method,
      transaction_id: transactionId.trim().toUpperCase(),
      sender_number: senderNumber.trim(),
      status: 'pending',
      notes,
      created_at: now,
    };

    setDeposits((prev) => [newDep, ...prev]);
    showToast(
      language === 'bn'
        ? 'ডিপোজিট রিকোয়েস্ট জমা দেওয়া হয়েছে! ভেরিফিকেশনের পর ব্যালেন্স যোগ হবে।'
        : 'Deposit requested! Will be credited upon admin verification.',
      'success'
    );
    return { success: true, message: 'Deposit submitted' };
  };

  const approveDeposit = (depositId: string) => {
    const dep = deposits.find((d) => d.id === depositId);
    if (!dep || dep.status !== 'pending') return;

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    setDeposits((prev) =>
      prev.map((d) => (d.id === depositId ? { ...d, status: 'approved', reviewed_at: now } : d))
    );

    setUsers((prev) =>
      prev.map((u) =>
        u.id === dep.user_id
          ? {
              ...u,
              balance: Number((u.balance + dep.amount).toFixed(2)),
            }
          : u
      )
    );

    const targetUser = users.find((u) => u.id === dep.user_id);
    const balanceAfter = (targetUser?.balance || 0) + dep.amount;

    const tx: Transaction = {
      id: 'tx-dep-' + Date.now(),
      user_id: dep.user_id,
      type: 'deposit',
      amount: dep.amount,
      balance_after: Number(balanceAfter.toFixed(2)),
      description: `Deposit Approved via ${dep.method.toUpperCase()} (TrxID: ${dep.transaction_id})`,
      reference_id: dep.id,
      created_at: now,
    };
    setTransactions((prev) => [tx, ...prev]);

    showToast(language === 'bn' ? `ডিপোজিট ৳${dep.amount} সফলভাবে অনুমোদিত হয়েছে!` : `Deposit approved!`, 'success');
  };

  const rejectDeposit = (depositId: string) => {
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    setDeposits((prev) =>
      prev.map((d) => (d.id === depositId ? { ...d, status: 'rejected', reviewed_at: now } : d))
    );
    showToast(language === 'bn' ? 'ডিপোজিট বাতিল করা হয়েছে' : 'Deposit rejected', 'info');
  };

  // Wallet: Withdrawals
  const requestWithdrawal = (
    amount: number,
    method: PaymentMethod,
    accountNumber: string,
    accountType: 'personal' | 'agent'
  ): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'Please login' };

    if (amount < fraudSettings.min_withdrawal_amount) {
      return {
        success: false,
        message: language === 'bn' ? `সর্বনিম্ন উত্তোলনের পরিমাণ ৳${fraudSettings.min_withdrawal_amount}` : `Minimum withdrawal ৳${fraudSettings.min_withdrawal_amount}`,
      };
    }

    if (currentUser.balance < amount) {
      return {
        success: false,
        message: language === 'bn' ? 'উত্তোলনের জন্য পর্যাপ্ত ব্যালেন্স নেই' : 'Insufficient balance',
      };
    }

    if (!accountNumber.trim()) {
      return { success: false, message: 'Enter valid account number' };
    }

    const fee = Number(((amount * fraudSettings.withdrawal_fee_percent) / 100).toFixed(2));
    const finalAmount = Number((amount - fee).toFixed(2));
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Deduct immediately from available and put in pending
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              balance: Number((u.balance - amount).toFixed(2)),
              pending_balance: Number((u.pending_balance + amount).toFixed(2)),
            }
          : u
      )
    );

    const newWdr: Withdrawal = {
      id: 'wdr-' + Date.now(),
      user_id: currentUser.id,
      user_name: currentUser.name,
      user_phone: currentUser.phone,
      method,
      account_number: accountNumber.trim(),
      account_type: accountType,
      amount,
      fee,
      final_amount: finalAmount,
      status: 'pending',
      created_at: now,
    };

    setWithdrawals((prev) => [newWdr, ...prev]);

    const tx: Transaction = {
      id: 'tx-wdr-' + Date.now(),
      user_id: currentUser.id,
      type: 'withdrawal',
      amount: -amount,
      balance_after: Number((currentUser.balance - amount).toFixed(2)),
      description: `Withdrawal Request: ৳${amount} to ${method.toUpperCase()} (${accountNumber})`,
      reference_id: newWdr.id,
      created_at: now,
    };
    setTransactions((prev) => [tx, ...prev]);

    showToast(
      language === 'bn'
        ? `৳${amount} উইথড্র রিকোয়েস্ট সফল হয়েছে! অ্যাডমিন পর্যালোচনা করছে।`
        : 'Withdrawal request submitted for review.',
      'success'
    );

    return { success: true, message: 'Withdrawal requested' };
  };

  const approveWithdrawal = (withdrawalId: string, payoutTrxId: string) => {
    const wdr = withdrawals.find((w) => w.id === withdrawalId);
    if (!wdr || wdr.status !== 'pending') return;

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId
          ? {
              ...w,
              status: 'approved',
              payout_trx_id: payoutTrxId || 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
              reviewed_at: now,
            }
          : w
      )
    );

    // Clear pending balance for user
    setUsers((prev) =>
      prev.map((u) =>
        u.id === wdr.user_id
          ? {
              ...u,
              pending_balance: Math.max(0, Number((u.pending_balance - wdr.amount).toFixed(2))),
            }
          : u
      )
    );

    showToast(language === 'bn' ? `উইথড্র ৳${wdr.amount} অনুমোদিত ও পেমেন্ট সম্পন্ন!` : 'Withdrawal approved & processed!', 'success');
  };

  const rejectWithdrawal = (withdrawalId: string, reason?: string) => {
    const wdr = withdrawals.find((w) => w.id === withdrawalId);
    if (!wdr || wdr.status !== 'pending') return;

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId ? { ...w, status: 'rejected', notes: reason || 'Rejected by admin', reviewed_at: now } : w
      )
    );

    // Refund back to user's available balance
    setUsers((prev) =>
      prev.map((u) =>
        u.id === wdr.user_id
          ? {
              ...u,
              balance: Number((u.balance + wdr.amount).toFixed(2)),
              pending_balance: Math.max(0, Number((u.pending_balance - wdr.amount).toFixed(2))),
            }
          : u
      )
    );

    const targetUser = users.find((u) => u.id === wdr.user_id);
    const balanceAfter = (targetUser?.balance || 0) + wdr.amount;

    const refundTx: Transaction = {
      id: 'tx-refnd-' + Date.now(),
      user_id: wdr.user_id,
      type: 'refund',
      amount: wdr.amount,
      balance_after: Number(balanceAfter.toFixed(2)),
      description: `Withdrawal Refund (Rejected: ${reason || 'Admin review'})`,
      reference_id: wdr.id,
      created_at: now,
    };
    setTransactions((prev) => [refundTx, ...prev]);

    showToast(language === 'bn' ? 'উইথড্র বাতিল ও ব্যালেন্স রিফান্ড করা হয়েছে' : 'Withdrawal rejected & refunded', 'info');
  };

  // Admin & User Profile
  const updateUserProfile = (userId: string, updates: { name?: string; phone?: string; avatar?: string }) => {
    const trimmedName = updates.name ? updates.name.trim() : undefined;
    const trimmedPhone = updates.phone ? updates.phone.trim() : undefined;

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            ...(trimmedName ? { name: trimmedName } : {}),
            ...(trimmedPhone ? { phone: trimmedPhone } : {}),
            ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
          };
        }
        return u;
      })
    );

    // If name changed, sync across ads, deposits, withdrawals and referrals
    if (trimmedName) {
      setAds((prev) =>
        prev.map((a) => (a.advertiser_id === userId ? { ...a, advertiser_name: trimmedName } : a))
      );
      setDeposits((prev) =>
        prev.map((d) => (d.user_id === userId ? { ...d, user_name: trimmedName } : d))
      );
      setWithdrawals((prev) =>
        prev.map((w) => (w.user_id === userId ? { ...w, user_name: trimmedName } : w))
      );
      setReferrals((prev) =>
        prev.map((r) =>
          r.referred_user_id === userId ? { ...r, referred_user_name: trimmedName } : r
        )
      );
    }

    showToast(
      language === 'bn'
        ? 'প্রোফাইল তথ্য সফলভাবে সেভ করা হয়েছে!'
        : 'Profile information saved successfully!',
      'success'
    );
  };

  const updateUserStatus = (userId: string, status: UserStatus) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    showToast(language === 'bn' ? `ইউজার স্ট্যাটাস: ${status}` : `User status updated to ${status}`, 'info');
  };

  const updateUserAvatar = (userId: string, avatarUrl: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, avatar: avatarUrl } : u)));
    showToast(
      language === 'bn' ? 'ইউজারের প্রোফাইল ছবি আপডেট করা হয়েছে' : 'User avatar updated successfully',
      'success'
    );
  };

  const adjustUserBalance = (userId: string, amount: number, reason: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;

    const newBal = Number((target.balance + amount).toFixed(2));
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, balance: newBal } : u)));

    const tx: Transaction = {
      id: 'tx-adj-' + Date.now(),
      user_id: userId,
      type: 'admin_adjustment',
      amount,
      balance_after: newBal,
      description: `Admin balance adjustment: ${reason}`,
      created_at: now,
    };
    setTransactions((prev) => [tx, ...prev]);

    showToast(
      language === 'bn' ? `ইউজার ব্যালেন্স সমন্বয় করা হয়েছে (৳${amount})` : `Balance adjusted by ৳${amount}`,
      'success'
    );
  };

  const deleteUser = (userId: string): { success: boolean; message: string } => {
    if (currentUser?.role !== 'admin') {
      showToast(
        language === 'bn'
          ? '❌ ইউজার মুছে ফেলার ক্ষমতা শুধুমাত্র অ্যাডমিনের জন্য সংরক্ষিত!'
          : '❌ Only administrators can delete users!',
        'error'
      );
      return { success: false, message: 'Unauthorized' };
    }

    const target = users.find((u) => u.id === userId);
    if (!target) {
      showToast(language === 'bn' ? 'ইউজার পাওয়া যায়নি!' : 'User not found!', 'error');
      return { success: false, message: 'User not found' };
    }

    if (target.id === 'usr-admin' || (target.role === 'admin' && users.filter((u) => u.role === 'admin').length <= 1)) {
      showToast(
        language === 'bn'
          ? '❌ প্রধান অ্যাডমিন অ্যাকাউন্ট মুছে ফেলা যাবে না!'
          : '❌ The primary Admin account cannot be deleted!',
        'error'
      );
      return { success: false, message: 'Cannot delete primary admin' };
    }

    if (currentUser?.id === userId) {
      showToast(
        language === 'bn'
          ? '❌ আপনি বর্তমানে লগইন থাকা নিজস্ব অ্যাকাউন্ট রিমুভ করতে পারবেন না!'
          : '❌ You cannot delete your currently active account session!',
        'error'
      );
      return { success: false, message: 'Cannot delete active session user' };
    }

    // Remove user
    setUsers((prev) => prev.filter((u) => u.id !== userId));

    // Cleanup associated data
    setAds((prev) => prev.filter((ad) => ad.advertiser_id !== userId));
    setDeposits((prev) => prev.filter((d) => d.user_id !== userId));
    setWithdrawals((prev) => prev.filter((w) => w.user_id !== userId));
    setTransactions((prev) => prev.filter((t) => t.user_id !== userId));
    setReferrals((prev) => prev.filter((r) => r.referrer_id !== userId && r.referred_user_id !== userId));
    setAdViews((prev) => prev.filter((v) => v.user_id !== userId));

    soundEffects.playClick();
    showToast(
      language === 'bn'
        ? `🗑️ ইউজার "${target.name}" এর অ্যাকাউন্ট সফলভাবে রিমুভ করা হয়েছে!`
        : `🗑️ User account "${target.name}" removed successfully!`,
      'success'
    );
    return { success: true, message: 'User deleted successfully' };
  };

  const updateFraudSettings = (settings: Partial<FraudSettings>) => {
    setFraudSettings((prev) => ({ ...prev, ...settings }));
    showToast(language === 'bn' ? 'নিরাপত্তা সেটিংস সেভ করা হয়েছে' : 'Security settings updated', 'success');
  };

  const resetAllData = () => {
    if (currentUser && currentUser.role !== 'admin') {
      showToast(
        language === 'bn'
          ? '❌ ফ্যাক্টরি ডাটা রিসেট করার ক্ষমতা শুধুমাত্র অ্যাডমিনের জন্য সংরক্ষিত!'
          : '❌ Factory Data Reset is restricted to Admin only!',
        'error'
      );
      return;
    }

    try {
      localStorage.clear();
    } catch {
      // ignore
    }

    setUsers(INITIAL_USERS);
    setCurrentUserId('usr-admin');
    setAds(INITIAL_ADS);
    setDeposits(INITIAL_DEPOSITS);
    setWithdrawals(INITIAL_WITHDRAWALS);
    setTransactions(INITIAL_TRANSACTIONS);
    setReferrals(INITIAL_REFERRALS);
    setAdViews([]);
    setFraudSettings(INITIAL_FRAUD_SETTINGS);
    setActiveTab('admin');

    soundEffects.playSuccess();
    showToast(
      language === 'bn'
        ? '✅ সফলভাবে ফ্যাক্টরি ডাটা রিসেট ও ডিফল্ট ডেমো ডাটা রিস্টোর করা হয়েছে!'
        : '✅ Successfully restored factory default demo data!',
      'success'
    );
  };

  const getUserTransactions = useCallback(
    (userId: string) => transactions.filter((t) => t.user_id === userId),
    [transactions]
  );

  const getUserReferrals = useCallback(
    (userId: string) => referrals.filter((r) => r.referrer_id === userId),
    [referrals]
  );

  const getUserCampaigns = useCallback(
    (advertiserId: string) => ads.filter((a) => a.advertiser_id === advertiserId),
    [ads]
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        ads,
        deposits,
        withdrawals,
        transactions,
        referrals,
        adViews,
        fraudSettings,
        activeTab,
        language,
        t,
        activeAdPlaying,
        showAuthModal,
        toasts,
        setActiveTab,
        setLanguage,
        setShowAuthModal,
        setActiveAdPlaying,
        login,
        register,
        logout,
        switchUser,
        switchRole,
        completeAdWatch,
        claimDailyBonus,
        createCampaign,
        updateAd,
        promoteUserVideo,
        updateCampaignStatus,
        deleteCampaign,
        requestDeposit,
        approveDeposit,
        rejectDeposit,
        requestWithdrawal,
        approveWithdrawal,
        rejectWithdrawal,
        updateUserProfile,
        updateUserStatus,
        updateUserAvatar,
        adjustUserBalance,
        deleteUser,
        updateFraudSettings,
        resetAllData,
        showToast,
        getUserTransactions,
        getUserReferrals,
        getUserCampaigns,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
