import React, { useState, useEffect } from 'react';
import { X, Smartphone, Loader2, Wifi, Phone, Moon, RefreshCw } from 'lucide-react';

interface CheckBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface BalanceData {
  mainData: string;
  nightData: string;
  airtime: string;
  expiry: string;
}

const CheckBalanceModal: React.FC<CheckBalanceModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'INPUT' | 'LOADING' | 'RESULT'>('INPUT');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [balance, setBalance] = useState<BalanceData | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('INPUT');
      setPhoneNumber('');
      setBalance(null);
    }
  }, [isOpen]);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) return;

    setStep('LOADING');

    // Simulate USSD network delay
    setTimeout(() => {
      setBalance({
        mainData: `${(Math.random() * 50 + 1).toFixed(2)} GB`,
        nightData: `${(Math.random() * 10).toFixed(2)} GB`,
        airtime: `GH₵ ${(Math.random() * 20).toFixed(2)}`,
        expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
      });
      setStep('RESULT');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Check Balance</h2>
          <button 
            onClick={onClose} 
            title="Close"
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500 dark:text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {step === 'INPUT' && (
            <form onSubmit={handleCheck} className="animate-in fade-in slide-in-from-bottom-4 duration-300">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Enter Phone Number
              </label>
              <div className="relative mb-6">
                <Smartphone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="024XXXXXXX"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-lg text-slate-900 dark:text-white"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={phoneNumber.length < 10}
                title="Check your current balance"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Check Status
              </button>
            </form>
          )}

          {step === 'LOADING' && (
            <div className="flex flex-col items-center justify-center py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="relative mb-4">
                <div className="absolute inset-0 bg-indigo-500 rounded-full opacity-20 animate-ping"></div>
                <div className="relative bg-indigo-100 dark:bg-indigo-900/40 p-4 rounded-full">
                    <Loader2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Connecting to Network...</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">USSD code running...</p>
            </div>
          )}

          {step === 'RESULT' && balance && (
            <div className="space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="p-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg">
                <div className="flex items-center space-x-2 mb-1 opacity-90">
                    <Wifi className="w-4 h-4" />
                    <span className="text-sm font-medium">Main Data Bundle</span>
                </div>
                <div className="text-3xl font-extrabold tracking-tight mb-2">
                    {balance.mainData}
                </div>
                <div className="text-xs bg-white/20 inline-block px-2 py-1 rounded">
                    Expires: {balance.expiry}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center space-x-2 mb-2 text-slate-500 dark:text-slate-400">
                        <Moon className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase">Night Data</span>
                    </div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                        {balance.nightData}
                    </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex items-center space-x-2 mb-2 text-slate-500 dark:text-slate-400">
                        <Phone className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase">Airtime</span>
                    </div>
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                        {balance.airtime}
                    </div>
                </div>
              </div>

              <button
                onClick={() => setStep('INPUT')}
                className="w-full mt-4 py-3 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Check Another Number
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckBalanceModal;