import React from 'react';
import { User, Transaction } from '../types';
import { X, Calendar, CreditCard, History, LogOut, Smartphone } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  transactions: Transaction[];
  onLogout: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, transactions, onLogout }) => {
  if (!isOpen || !user) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getNetworkColor = (network: string) => {
     const n = network.toLowerCase();
     if (n.includes('mtn')) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
     if (n.includes('telecel')) return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
     if (n.includes('airteltigo')) return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
     return 'bg-gray-100 text-gray-800 dark:bg-slate-700 dark:text-slate-300';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden transform transition-all scale-100 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-6 flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-3">
             <div className="h-12 w-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xl border border-indigo-200 dark:border-indigo-800">
                {user.name.charAt(0).toUpperCase()}
             </div>
             <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">{user.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
              <button 
                onClick={onLogout}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
              >
                 <LogOut className="w-4 h-4" />
                 <span className="hidden sm:inline">Logout</span>
              </button>
              <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500 dark:text-slate-400">
                <X className="w-5 h-5" />
              </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
            <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Purchase History</h3>
            </div>

            {transactions.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                        <CreditCard className="w-8 h-8 text-slate-400" />
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 font-medium">No purchases yet</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500">Your transaction history will appear here.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {transactions.map((txn) => (
                        <div key={txn.id} className="bg-white dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700 p-4 rounded-xl hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${getNetworkColor(txn.network)}`}>
                                    <Smartphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-slate-900 dark:text-white">{txn.bundleName}</h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${txn.status === 'Success' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'}`}>
                                            {txn.status}
                                        </span>
                                    </div>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {formatDate(txn.date)}
                                        </span>
                                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                            ID: {txn.id}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="text-right pl-14 sm:pl-0">
                                <p className="text-lg font-bold text-slate-900 dark:text-white">GH₵{txn.price.toFixed(2)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;