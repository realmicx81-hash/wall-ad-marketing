import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import appLogo from '../assets/logo.jpg';
import {
  Sparkles,
  Phone,
  Lock,
  User,
  Gift,
  KeyRound,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    showAuthModal,
    setShowAuthModal,
    login,
    register,
    users,
    switchUser,
    language,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [referralCode, setReferralCode] = useState('');

  // Simulated OTP verification step
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [simulatedOtp, setSimulatedOtp] = useState('5829');
  const [enteredOtp, setEnteredOtp] = useState('');

  if (!showAuthModal) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      showToast(language === 'bn' ? 'মোবাইল নম্বর দিন' : 'Enter mobile number', 'error');
      return;
    }
    login(phone.trim(), password);
  };

  const handleRegisterInitiate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast(language === 'bn' ? 'সব তথ্য পূরণ করুন' : 'Fill all fields', 'error');
      return;
    }
    // Generate 4-digit demo OTP
    const genOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setSimulatedOtp(genOtp);
    setShowOtpScreen(true);
    showToast(
      language === 'bn'
        ? `এসএমএস ওটিপি কোড: ${genOtp} পাঠানো হয়েছে`
        : `SMS OTP Code: ${genOtp} sent to your phone`,
      'info'
    );
  };

  const handleVerifyOtpAndRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp.trim() !== simulatedOtp) {
      showToast(language === 'bn' ? 'ভুল ওটিপি কোড! আবার চেষ্টা করুন।' : 'Invalid OTP code!', 'error');
      return;
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const res = register(cleanName, cleanPhone, password, referralCode);
    if (res.success) {
      setShowOtpScreen(false);
      setName('');
      setPhone('');
      setPassword('');
      setReferralCode('');
      setEnteredOtp('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
        <button
          onClick={() => setShowAuthModal(false)}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
        >
          ✕
        </button>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400 shadow-lg shadow-amber-500/20 mx-auto mb-3 bg-slate-950">
            <img src={appLogo} alt="Wall Ad Marketing Logo" className="w-full h-full object-cover" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            {language === 'bn' ? 'Wall Ad Marketing' : 'Wall Ad Marketing'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'bn' ? 'ভিডিও বিজ্ঞাপন দেখে রিয়েল টাকা আয় করুন' : 'Watch Ads & Earn Real Money'}
          </p>
        </div>

        {/* OTP Screen */}
        {showOtpScreen ? (
          <form onSubmit={handleVerifyOtpAndRegister} className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center">
              <div className="text-xs font-bold text-emerald-900 mb-1">
                {language === 'bn' ? 'মোবাইল নম্বর যাচাইকরণ (OTP)' : 'Phone Verification (OTP)'}
              </div>
              <p className="text-xs text-emerald-800">
                {language === 'bn' ? `${phone} নম্বরে পাঠানো কোডটি লিখুন:` : `Enter the verification code sent to ${phone}:`}
              </p>
              <div className="mt-2 inline-block px-3 py-1 bg-white border border-emerald-300 rounded-xl font-mono text-base font-extrabold text-emerald-700">
                {simulatedOtp}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'bn' ? '৪ ডিজিটের ওটিপি কোড' : '4-Digit OTP Code'}
              </label>
              <input
                type="text"
                maxLength={4}
                required
                autoFocus
                placeholder="1234"
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-center text-xl font-mono font-bold tracking-widest text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-md transition-all active:scale-98"
            >
              {language === 'bn' ? 'যাচাই ও অ্যাকাউন্ট সম্পন্ন করুন' : 'Verify & Create Account'}
            </button>

            <button
              type="button"
              onClick={() => setShowOtpScreen(false)}
              className="w-full text-center text-xs text-slate-500 hover:underline py-1"
            >
              {language === 'bn' ? 'নম্বর পরিবর্তন করুন' : 'Change Phone Number'}
            </button>
          </form>
        ) : (
          <div>
            {/* Mode Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {language === 'bn' ? 'লগইন (Login)' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {language === 'bn' ? 'রেজিস্ট্রেশন (Register)' : 'Sign Up'}
              </button>
            </div>

            {mode === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {language === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="01712345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {language === 'bn' ? 'পাসওয়ার্ড / পিন' : 'Password / PIN'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      placeholder="••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-98"
                >
                  {language === 'bn' ? 'লগইন করুন' : 'Sign In'}
                </button>
              </form>
            ) : (
              /* REGISTRATION FORM */
              <form onSubmit={handleRegisterInitiate} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'আপনার পূর্ণ নাম *' : 'Full Name *'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tanvir Ahmed"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'মোবাইল নম্বর (১১ ডিজিট) *' : 'Mobile Number (11 digits) *'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'পাসওয়ার্ড / পিন *' : 'Password / PIN *'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      placeholder="password123"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {language === 'bn' ? 'রেফারাল কোড (ঐচ্ছিক - ৳১০ বোনাস)' : 'Referral Code (Optional - ৳10 Bonus)'}
                  </label>
                  <div className="relative">
                    <Gift className="w-4 h-4 text-amber-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. TANVIR2026"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase text-slate-900 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-98"
                >
                  {language === 'bn' ? 'ওটিপি পাঠান ও অ্যাকাউন্ট খুলুন' : 'Send OTP & Sign Up'}
                </button>
              </form>
            )}

            {/* Quick One-Click Demo Logins */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-500 text-center mb-2">
                {language === 'bn' ? 'অথবা ১-ক্লিকে ডেমো একাউন্টে প্রবেশ করুন:' : 'Or test with 1-click demo profiles:'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {users.slice(0, 3).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      switchUser(u.id);
                      setShowAuthModal(false);
                    }}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-center transition-colors"
                  >
                    <div className="text-[10px] font-bold text-slate-900 truncate">{u.name.split(' ')[0]}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-500">{u.role}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
