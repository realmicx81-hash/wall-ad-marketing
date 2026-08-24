export type UserRole = 'user' | 'advertiser' | 'admin';

export type UserStatus = 'active' | 'suspended' | 'flagged';

export interface User {
  id: string;
  name: string;
  phone: string;
  password?: string;
  role: UserRole;
  referral_code: string;
  referred_by?: string;
  balance: number;
  pending_balance: number;
  total_earnings: number;
  today_earnings: number;
  total_ads_watched: number;
  status: UserStatus;
  created_at: string;
  device_id: string;
  last_active: string;
  avatar?: string;
  notes?: string;
  last_daily_bonus_claim?: string;
  daily_streak?: number;
}

export type AdStatus = 'pending' | 'active' | 'paused' | 'completed' | 'rejected';

export interface Advertisement {
  id: string;
  advertiser_id: string;
  advertiser_name: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail: string;
  reward: number; // in Taka ৳
  total_budget: number;
  budget_spent: number;
  total_views: number;
  completed_views: number;
  max_views: number;
  duration_seconds: number;
  category: 'YouTube' | 'Facebook' | 'TikTok' | 'Instagram' | 'LinkedIn';
  status: AdStatus;
  target_audience?: string;
  cta_url?: string;
  cta_text?: string;
  created_at: string;
}

export interface AdView {
  id: string;
  user_id: string;
  advertisement_id: string;
  ad_title: string;
  watch_time_seconds: number;
  completed: boolean;
  reward: number;
  created_at: string;
  device_id: string;
  ip_address?: string;
}

export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'bank';

export type TransactionStatus = 'pending' | 'approved' | 'rejected';

export interface Deposit {
  id: string;
  user_id: string;
  user_name: string;
  user_phone: string;
  amount: number;
  method: PaymentMethod;
  transaction_id: string;
  sender_number: string;
  status: TransactionStatus;
  notes?: string;
  created_at: string;
  reviewed_at?: string;
}

export interface Withdrawal {
  id: string;
  user_id: string;
  user_name: string;
  user_phone: string;
  method: PaymentMethod;
  account_number: string;
  account_type: 'personal' | 'agent';
  amount: number;
  fee: number;
  final_amount: number;
  status: TransactionStatus;
  payout_trx_id?: string;
  notes?: string;
  created_at: string;
  reviewed_at?: string;
}

export type TransactionType =
  | 'ad_reward'
  | 'daily_bonus'
  | 'referral_bonus'
  | 'deposit'
  | 'withdrawal'
  | 'campaign_payment'
  | 'admin_adjustment'
  | 'refund';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  balance_after: number;
  description: string;
  reference_id?: string;
  created_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referred_user_id: string;
  referred_user_name: string;
  referred_user_phone: string;
  commission_earned: number;
  status: 'active' | 'pending';
  created_at: string;
}

export interface FraudSettings {
  daily_earning_limit: number; // e.g. ৳500
  daily_ads_limit: number; // e.g. 30 ads
  min_watch_percent: number; // e.g. 95%
  enable_captcha_verification: boolean;
  enable_tab_focus_enforcement: boolean;
  min_withdrawal_amount: number; // e.g. ৳100
  withdrawal_fee_percent: number; // e.g. 1.85%
  referral_commission_percent: number; // e.g. 10%
  daily_bonus_amount: number; // e.g. ৳5.00 base daily reward
  admin_deposit_numbers: {
    bkash: string;
    nagad: string;
    rocket: string;
  };
  app_name?: string;
  app_tagline?: string;
  app_logo_url?: string;
  app_badge_text?: string;
  apk_download_url?: string;
  apk_version?: string;
  apk_size_mb?: string;
  show_download_banner?: boolean;
}

export type ActiveTab = 'home' | 'ads' | 'wallet' | 'referrals' | 'advertiser' | 'admin' | 'profile';
