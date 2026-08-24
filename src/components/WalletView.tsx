import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PaymentMethod } from '../types';
import { PaymentGatewayLogo } from './PaymentGatewayLogo';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Coins,
  History,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Building2,
  Gift,
  Settings,
} from 'lucide-react';

export const WalletView: React.FC = () => {
  const {
    currentUser,
    fraudSettings,
    language,
    requestWithdrawal,
    requestDeposit,
    getUserTransactions,
    withdrawals,
    deposits,
    setActiveTab,
    showToast,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'withdraw' | 'deposit' | 'history'>('withdraw');

  // Withdraw state
  const [wdrMethod, setWdrMethod] = useState<PaymentMethod>('bkash');
  const [wdrAccountType, setWdrAccountType] = useState<'personal' | 'agent'>('personal');
  const [wdrAccountNumber, setWdrAccountNumber] = useState(currentUser?.phone || '');
  const [wdrAmount, setWdrAmount] = useState<string>('150');

  // Deposit state
  const [depMethod, setDepMethod] = useState<PaymentMethod>('bkash');
  const [depAmount, setDepAmount] = useState<string>('500');
  const [depTrxId, setDepTrxId] = useState<string>('');
  const [depSenderNumber, setDepSenderNumber] = useState(currentUser?.phone || '');
  const [depNote, setDepNote] = useState<string>('');
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  if (!currentUser) return null;

  const parsedWdrAmount = parseFloat(wdrAmount) || 0;
  const wdrFee = Number(((parsedWdrAmount * fraudSettings.withdrawal_fee_percent) / 100).toFixed(2));
  const wdrFinalAmount = Math.max(0, Number((parsedWdrAmount - wdrFee).toFixed(2)));

  const handleCopyNumber = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(num);
    showToast(language === 'bn' ? 'নম্বর কপি হয়েছে!' : 'Number copied!', 'info');
    setTimeout(() => setCopiedNumber(null), 2000);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedWdrAmount < fraudSettings.min_withdrawal_amount) {
      showToast(
        language === 'bn'
          ? `সর্বনিম্ন উত্তোলনের পরিমাণ ৳${fraudSettings.min_withdrawal_amount}`
          : `Minimum withdrawal is ৳${fraudSettings.min_withdrawal_amount}`,
        'error'
      );
      return;
    }
    if (parsedWdrAmount > currentUser.balance) {
      showToast(
        language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient available balance!',
        'error'
      );
      return;
    }
    if (!wdrAccountNumber.trim() || wdrAccountNumber.length < 11) {
      showToast(
        language === 'bn' ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন' : 'Enter valid 11-digit phone number',
        'error'
      );
      return;
    }

    const res = requestWithdrawal(parsedWdrAmount, wdrMethod, wdrAccountNumber, wdrAccountType);
    if (res.success) {
      setWdrAmount('');
    }
  };

  const getAdminNumber = (method: PaymentMethod) => {
    if (!fraudSettings.admin_deposit_numbers) return '';
    switch (method) {
      case 'bkash':
        return fraudSettings.admin_deposit_numbers.bkash || '';
      case 'nagad':
        return fraudSettings.admin_deposit_numbers.nagad || '';
      case 'rocket':
        return fraudSettings.admin_deposit_numbers.rocket || '';
      default:
        return '';
    }
  };

  const currentAdminNumber = getAdminNumber(depMethod);
  const isGatewayConfigured = Boolean(currentAdminNumber && currentAdminNumber.trim());

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGatewayConfigured) {
      showToast(
        language === 'bn'
          ? `এডমিন এখনো ${depMethod.toUpperCase()} নম্বর যুক্ত করেননি। দয়া করে এডমিন প্যানেল থেকে নম্বর সেট করুন।`
          : `Admin has not added ${depMethod.toUpperCase()} number yet.`,
        'error'
      );
      return;
    }
    const parsedDepAmount = parseFloat(depAmount) || 0;
    if (parsedDepAmount <= 0) {
      showToast(language === 'bn' ? 'সঠিক টাকার পরিমাণ লিখুন' : 'Enter valid amount', 'error');
      return;
    }
    if (!depTrxId.trim() || depTrxId.length < 6) {
      showToast(
        language === 'bn' ? 'সঠিক ট্রানজেকশন আইডি (TrxID) দিন' : 'Enter valid Transaction ID (TrxID)',
        'error'
      );
      return;
    }
    if (!depSenderNumber.trim()) {
      showToast(
        language === 'bn' ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন তা দিন' : 'Enter sender mobile number',
        'error'
      );
      return;
    }

    const res = requestDeposit(parsedDepAmount, depMethod, depTrxId, depSenderNumber, depNote);
    if (res.success) {
      setDepTrxId('');
      setDepNote('');
    }
  };

  const userTransactions = getUserTransactions(currentUser.id);
  const userWithdrawals = withdrawals.filter((w) => w.user_id === currentUser.id);
  const userDeposits = deposits.filter((d) => d.user_id === currentUser.id);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Wallet Balance Header */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Available Balance */}
        <div className="rounded-3xl bg-emerald-600 text-white p-5 shadow-lg border border-emerald-500 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              {language === 'bn' ? 'উত্তোলনযোগ্য ব্যালেন্স' : 'Available Balance'}
            </span>
            <Wallet className="w-5 h-5 text-emerald-200" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold tracking-tight">৳{currentUser.balance.toFixed(2)}</div>
            <p className="text-[11px] text-emerald-100 mt-0.5">
              {language === 'bn' ? 'ইনস্ট্যান্ট উইথড্র করার উপযোগী' : 'Ready for withdrawal'}
            </p>
          </div>
        </div>

        {/* Pending Balance */}
        <div className="rounded-3xl bg-amber-500 text-white p-5 shadow-lg border border-amber-400 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-100">
              {language === 'bn' ? 'পেন্ডিং ব্যালেন্স' : 'Pending Balance'}
            </span>
            <Clock className="w-5 h-5 text-amber-200" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold tracking-tight">৳{currentUser.pending_balance.toFixed(2)}</div>
            <p className="text-[11px] text-amber-100 mt-0.5">
              {language === 'bn' ? 'অ্যাডমিন রিভিউতে আছে' : 'Processing withdrawals'}
            </p>
          </div>
        </div>

        {/* Total Lifetime Earnings */}
        <div className="rounded-3xl bg-slate-900 text-white p-5 shadow-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? 'সর্বমোট আয়' : 'Total Lifetime Earned'}
            </span>
            <Coins className="w-5 h-5 text-amber-400" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-extrabold tracking-tight">৳{currentUser.total_earnings.toFixed(2)}</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {language === 'bn' ? 'বিজ্ঞাপন ও রেফারাল থেকে' : 'From ads & referrals'}
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
        <button
          id="tab-btn-withdraw"
          onClick={() => setActiveSubTab('withdraw')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeSubTab === 'withdraw'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowUpRight className="w-4 h-4 text-emerald-600" />
          <span>{language === 'bn' ? 'টাকা উত্তোলন (Withdraw)' : 'Withdraw Funds'}</span>
        </button>

        <button
          id="tab-btn-deposit"
          onClick={() => setActiveSubTab('deposit')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeSubTab === 'deposit'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          <span>{language === 'bn' ? 'ডিপোজিট (Deposit)' : 'Add Funds'}</span>
        </button>

        <button
          id="tab-btn-history"
          onClick={() => setActiveSubTab('history')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeSubTab === 'history'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4 text-slate-500" />
          <span>{language === 'bn' ? 'লেনদেন হিস্ট্রি' : 'Ledger History'}</span>
        </button>
      </div>

      {/* 1. WITHDRAW TAB */}
      {activeSubTab === 'withdraw' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {language === 'bn' ? 'টাকা উত্তোলন ফর্ম' : 'Withdrawal Request'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'bn'
                ? 'বিকাশ, নগদ বা রকেটে টাকা তুলতে নিচের তথ্য পূরণ করুন। অ্যাডমিন ভেরিফিকেশনের পর পেমেন্ট পাঠানো হবে।'
                : 'Select your preferred MFS gateway and enter your account number to request payout.'}
            </p>
          </div>

          <form onSubmit={handleWithdrawSubmit} className="space-y-5">
            {/* Gateway Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                {language === 'bn' ? 'পেমেন্ট মেথড নির্বাচন করুন' : 'Select Payout Gateway'}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'bkash', name: 'বিকাশ (bKash)', color: 'border-pink-500/40 bg-pink-50/40 text-pink-900' },
                  { id: 'nagad', name: 'নগদ (Nagad)', color: 'border-orange-500/40 bg-orange-50/40 text-orange-900' },
                  { id: 'rocket', name: 'রকেট (Rocket)', color: 'border-purple-500/40 bg-purple-50/40 text-purple-900' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setWdrMethod(item.id as PaymentMethod)}
                    className={`py-3 px-3 rounded-2xl border-2 text-xs sm:text-sm font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                      wdrMethod === item.id
                        ? `${item.color} ring-2 ring-emerald-500/30 scale-[1.02]`
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Account Type Selection */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700">{language === 'bn' ? 'অ্যাকাউন্ট টাইপ:' : 'Account Type:'}</span>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                <input
                  type="radio"
                  name="wdrAccountType"
                  value="personal"
                  checked={wdrAccountType === 'personal'}
                  onChange={() => setWdrAccountType('personal')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span>{language === 'bn' ? 'পার্সোনাল (Personal)' : 'Personal'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                <input
                  type="radio"
                  name="wdrAccountType"
                  value="agent"
                  checked={wdrAccountType === 'agent'}
                  onChange={() => setWdrAccountType('agent')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span>{language === 'bn' ? 'এজেন্ট (Agent)' : 'Agent'}</span>
              </label>
            </div>

            {/* Account Number Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'bn' ? `${wdrMethod.toUpperCase()} অ্যাকাউন্ট নম্বর (১১ ডিজিট)` : `${wdrMethod.toUpperCase()} Account Number`}
              </label>
              <input
                id="wdr-account-number-input"
                type="tel"
                placeholder="01XXXXXXXXX"
                value={wdrAccountNumber}
                onChange={(e) => setWdrAccountNumber(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                required
              />
            </div>

            {/* Withdrawal Amount */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'bn' ? 'উত্তোলনের পরিমাণ (টাকা ৳)' : 'Withdrawal Amount (BDT)'}
                </label>
                <span className="text-[11px] text-slate-500">
                  {language === 'bn' ? `সর্বনিম্ন ৳${fraudSettings.min_withdrawal_amount}` : `Min ৳${fraudSettings.min_withdrawal_amount}`}
                </span>
              </div>
              <input
                id="wdr-amount-input"
                type="number"
                min={fraudSettings.min_withdrawal_amount}
                max={currentUser.balance}
                step="1"
                placeholder="100"
                value={wdrAmount}
                onChange={(e) => setWdrAmount(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                required
              />

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-2 mt-2">
                {[100, 200, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setWdrAmount(amt.toString())}
                    className="py-1 px-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors"
                  >
                    ৳{amt}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setWdrAmount(currentUser.balance.toFixed(0))}
                  className="py-1 px-3 bg-emerald-100 hover:bg-emerald-200 rounded-xl text-xs font-bold text-emerald-800 transition-colors"
                >
                  {language === 'bn' ? 'সব (Max)' : 'Max'}
                </button>
              </div>
            </div>

            {/* Fee & Final Payout breakdown calculation */}
            {parsedWdrAmount > 0 && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>{language === 'bn' ? 'অনুরোধকৃত পরিমাণ:' : 'Requested Amount:'}</span>
                  <span className="font-bold">৳{parsedWdrAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{language === 'bn' ? `সার্ভিস চার্জ (${fraudSettings.withdrawal_fee_percent}%):` : `Processing fee (${fraudSettings.withdrawal_fee_percent}%):`}</span>
                  <span>-৳{wdrFee.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-slate-900 font-bold text-sm">
                  <span>{language === 'bn' ? 'আপনার একাউন্টে যাবে:' : 'Net Received:'}</span>
                  <span className="text-emerald-700">৳{wdrFinalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              id="wdr-submit-btn"
              type="submit"
              disabled={currentUser.balance < fraudSettings.min_withdrawal_amount}
              className={`w-full py-3.5 px-6 font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 ${
                currentUser.balance >= fraudSettings.min_withdrawal_amount
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-98'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{language === 'bn' ? 'উইথড্র রিকোয়েস্ট পাঠান' : 'Submit Payout Request'}</span>
            </button>
          </form>

          {/* Pending / Recent user withdrawals */}
          {userWithdrawals.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                {language === 'bn' ? 'আপনার পূর্ববর্তী উইথড্রয়াল স্ট্যাটাস' : 'Your Withdrawal Requests'}
              </h4>
              <div className="space-y-2">
                {userWithdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="uppercase">{w.method}</span>
                        <span className="font-mono text-slate-600">({w.account_number})</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">{w.created_at}</div>
                      {w.payout_trx_id && (
                        <div className="text-[11px] text-emerald-700 font-mono font-bold mt-0.5">
                          TrxID: {w.payout_trx_id}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">৳{w.amount.toFixed(2)}</div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          w.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : w.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. DEPOSIT TAB */}
      {activeSubTab === 'deposit' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-6">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {language === 'bn' ? 'ওয়ালেটে টাকা ডিপোজিট' : 'Deposit Funds (bKash / Nagad / Rocket)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'bn'
                ? 'ক্যাম্পেইন রান করা বা প্রিমিয়াম ব্যালেন্স বুস্ট করতে নিচের নম্বরে টাকা পাঠিয়ে TrxID সাবমিট করুন।'
                : 'Send funds to the designated number and submit your Transaction ID for validation.'}
            </p>
          </div>

          {/* Gateway Selector */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'bkash', name: 'bKash (বিকাশ)', color: 'border-pink-500/40 bg-pink-50/40 text-pink-900' },
              { id: 'nagad', name: 'Nagad (নগদ)', color: 'border-orange-500/40 bg-orange-50/40 text-orange-900' },
              { id: 'rocket', name: 'Rocket (রকেট)', color: 'border-purple-500/40 bg-purple-50/40 text-purple-900' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDepMethod(item.id as PaymentMethod)}
                className={`py-3 px-3 rounded-2xl border-2 text-xs sm:text-sm font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  depMethod === item.id
                    ? `${item.color} ring-2 ring-emerald-500/30 scale-[1.02]`
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          {/* Deposit Instruction Card with 1-Click Copy or Unset Notice */}
          {isGatewayConfigured ? (
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 uppercase tracking-wider">
                <CreditCard className="w-4 h-4 text-emerald-700" />
                <span>{language === 'bn' ? 'পেমেন্ট নির্দেশিকা' : 'Payment Steps'}</span>
              </div>

              <p className="text-xs text-emerald-800 leading-relaxed">
                {language === 'bn'
                  ? `আপনার ${depMethod.toUpperCase()} অ্যাপ থেকে নিচের নম্বরে Send Money / Payment করুন এবং প্রাপ্ত TrxID নিচে ফরমটিতে পূরণ করুন:`
                  : `Send Money / Payment to the number below from your ${depMethod.toUpperCase()} app and enter TrxID below:`}
              </p>

              <div className="flex items-center justify-between bg-white border border-emerald-300 rounded-xl p-3.5 shadow-2xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-emerald-700 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>{depMethod.toUpperCase()} {language === 'bn' ? 'অফিসিয়াল ডিপোজিট নম্বর' : 'Official Deposit Number'}</span>
                  </div>
                  <div className="text-sm sm:text-base font-mono font-extrabold text-slate-900 mt-0.5">
                    {currentAdminNumber}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyNumber(currentAdminNumber)}
                  className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                >
                  {copiedNumber === currentAdminNumber ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'কপি হয়েছে' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{language === 'bn' ? 'কপি করুন' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50/90 border border-amber-300/80 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                    {language === 'bn'
                      ? `এডমিন এখনো ${depMethod.toUpperCase()} ডিপোজিট নম্বর যুক্ত করেননি`
                      : `Admin has not added ${depMethod.toUpperCase()} deposit number yet`}
                  </h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {language === 'bn'
                      ? `এডমিন প্যানেলে নম্বর যুক্ত করার পর সাথে সাথে এখানে অফিসিয়াল নম্বরটি ভেসে উঠবে এবং ইউজাররা ডিপোজিট করতে পারবে।`
                      : `Once the admin inputs their official payment number in the Admin Panel, it will immediately show here.`}
                  </p>
                </div>
              </div>

              {currentUser.role === 'admin' && (
                <div className="pt-2 border-t border-amber-200/80 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-amber-800">
                    {language === 'bn' ? 'আপনি অ্যাডমিন হিসেবে লগইন আছেন:' : 'You are logged in as Admin:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('admin')}
                    className="py-1.5 px-3 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>{language === 'bn' ? 'এডমিন প্যানেলে নম্বর সেট করুন' : 'Configure in Admin Panel'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Deposit Form */}
          <form onSubmit={handleDepositSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {language === 'bn' ? 'ডিপোজিটের পরিমাণ (টাকা ৳)' : 'Deposit Amount (৳)'}
                </label>
                <input
                  id="dep-amount-input"
                  type="number"
                  min="50"
                  placeholder="500"
                  value={depAmount}
                  onChange={(e) => setDepAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {language === 'bn' ? 'যে নম্বর থেকে পাঠিয়েছেন' : 'Sender Mobile Number'}
                </label>
                <input
                  id="dep-sender-input"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={depSenderNumber}
                  onChange={(e) => setDepSenderNumber(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'bn' ? 'ট্রানজেকশন আইডি (TrxID)' : 'Transaction ID (TrxID)'}
              </label>
              <input
                id="dep-trxid-input"
                type="text"
                placeholder="e.g. BK9A87X21M"
                value={depTrxId}
                onChange={(e) => setDepTrxId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-base font-mono font-bold uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'bn' ? 'নোট / অতিরিক্ত তথ্য (ঐচ্ছিক)' : 'Note / Reference (Optional)'}
              </label>
              <input
                type="text"
                placeholder={language === 'bn' ? 'যেমন: ক্যাম্পেইন বাজেট টপ-আপ' : 'e.g. Campaign budget refill'}
                value={depNote}
                onChange={(e) => setDepNote(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              id="dep-submit-btn"
              type="submit"
              disabled={!isGatewayConfigured}
              className={`w-full py-3.5 px-6 font-bold text-sm rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 ${
                isGatewayConfigured
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-98 cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>
                {isGatewayConfigured
                  ? language === 'bn'
                    ? 'ডিপোজিট ভেরিফিকেশনের জন্য পাঠান'
                    : 'Submit Deposit for Verification'
                  : language === 'bn'
                  ? 'এডমিন নম্বর সেট না করায় ডিপোজিট বন্ধ রয়েছে'
                  : 'Deposit disabled until admin adds number'}
              </span>
            </button>
          </form>

          {/* User Deposits history */}
          {userDeposits.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                {language === 'bn' ? 'আপনার ডিপোজিট হিস্ট্রি' : 'Deposit Requests History'}
              </h4>
              <div className="space-y-2">
                {userDeposits.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="uppercase">{d.method}</span>
                        <span className="font-mono text-slate-600">TrxID: {d.transaction_id}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">{d.created_at}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-700">+৳{d.amount.toFixed(2)}</div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          d.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : d.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. TRANSACTION HISTORY TAB */}
      {activeSubTab === 'history' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {language === 'bn' ? 'সকল লেনদেনের বিবরণ' : 'Full Transaction Ledger'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'bn' ? 'বিজ্ঞাপন দেখা, রেফারাল আয়, ডিপোজিট ও উইথড্রয়ের পূর্ণাঙ্গ হিসাব।' : 'Audit log of all earnings, deposits, withdrawals and bonuses.'}
              </p>
            </div>
          </div>

          {userTransactions.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              {language === 'bn' ? 'এখনো কোনো লেনদেন হয়নি' : 'No transactions recorded yet'}
            </div>
          ) : (
            <div className="space-y-2">
              {userTransactions.map((tx) => {
                const isPositive = tx.amount > 0;
                const isBonus = tx.type === 'daily_bonus';
                return (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-start gap-3 truncate">
                      <div
                        className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${
                          isBonus
                            ? 'bg-amber-100 text-amber-700'
                            : isPositive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isBonus ? (
                          <Gift className="w-4 h-4 text-amber-600" />
                        ) : isPositive ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                          {tx.description}
                          {isBonus && (
                            <span className="px-1.5 py-0.2 rounded-full text-[9.5px] font-bold bg-amber-100 text-amber-800">
                              BONUS
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">{tx.created_at}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-extrabold ${
                          isPositive ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {isPositive ? '+' : ''}৳{tx.amount.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {language === 'bn' ? 'ব্যালেন্স:' : 'Bal:'} ৳{tx.balance_after.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
