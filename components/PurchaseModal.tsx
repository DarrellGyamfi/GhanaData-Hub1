import React, { useState, useEffect } from 'react';
import { Bundle, PurchaseStatus } from '../types';
import { X, Loader2, CheckCircle2, AlertCircle, Smartphone, Receipt, Wifi } from 'lucide-react';

interface PurchaseModalProps {
  bundle: Bundle | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (details: { bundle: Bundle, id: string }) => void;
}

const PurchaseModal: React.FC<PurchaseModalProps> = ({ bundle, isOpen, onClose, onSuccess }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState<PurchaseStatus>(PurchaseStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState('');
  const [transactionId, setTransactionId] = useState<string | null>(null);
  
  // USSD Simulation State
  const [showUSSD, setShowUSSD] = useState(false);
  const [ussdStep, setUssdStep] = useState(0);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setPhoneNumber('');
      setStatus(PurchaseStatus.IDLE);
      setErrorMsg('');
      setTransactionId(null);
      setShowUSSD(false);
      setUssdStep(0);
    }
  }, [isOpen]);

  if (!isOpen || !bundle) return null;

  const handlePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (phoneNumber.length < 10) {
      setErrorMsg('Please enter a valid 10-digit number');
      return;
    }

    setStatus(PurchaseStatus.PROCESSING);
    setErrorMsg('');

    // Step 1: Simulate network delay before USSD prompt
    setTimeout(() => {
        setShowUSSD(true);
    }, 2000);
  };

  const handleUSSDApprove = () => {
      // Step 2: User approves USSD
      setUssdStep(1); // Show "Processing..." inside USSD
      
      setTimeout(() => {
          setShowUSSD(false); // Close USSD
          // Finalize Transaction
          const tid = 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase();
          setTransactionId(tid);
          setStatus(PurchaseStatus.SUCCESS);
          if (onSuccess) {
              onSuccess({ bundle, id: tid });
          }
      }, 1500);
  };

  const handleUSSDCancel = () => {
      setShowUSSD(false);
      setStatus(PurchaseStatus.ERROR);
      setErrorMsg('Transaction cancelled by user.');
  };

  const isProcessing = status === PurchaseStatus.PROCESSING;
  const isSuccess = status === PurchaseStatus.SUCCESS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* USSD Overlay (Simulated Phone Screen) */}
      {showUSSD && (
          <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-300">
              <div className="bg-[#e0e0e0] dark:bg-[#1a1a1a] rounded-lg shadow-2xl w-full max-w-[320px] border-4 border-slate-800 dark:border-slate-600 overflow-hidden font-mono">
                  {/* Phone Status Bar */}
                  <div className="bg-slate-800 text-white px-2 py-1 text-xs flex justify-between items-center">
                      <span>{bundle.network}</span>
                      <div className="flex gap-1">
                          <Wifi className="w-3 h-3" />
                          <span>100%</span>
                      </div>
                  </div>
                  
                  {/* USSD Content */}
                  <div className="bg-[#002f6c] dark:bg-[#000] p-6 text-white min-h-[300px] flex flex-col justify-center relative">
                      {ussdStep === 0 ? (
                          <>
                            <p className="mb-4 text-sm leading-relaxed">
                                Payment Prompt<br/>
                                Authorize payment of GHS {bundle.price.toFixed(2)} to GHANADATA HUB for {bundle.name}?<br/>
                                Ref: {bundle.name.substring(0,5)}...
                            </p>
                            <div className="space-y-2 text-sm">
                                <p>1. Yes</p>
                                <p>2. No</p>
                            </div>
                            <div className="mt-8 border-b border-white/30 pb-1 mb-4 w-1/2">
                                <span className="animate-pulse">1|</span>
                            </div>
                            <div className="flex gap-2 mt-auto">
                                <button 
                                    onClick={handleUSSDCancel}
                                    className="flex-1 bg-slate-600 text-white py-2 rounded text-xs font-bold uppercase"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleUSSDApprove}
                                    className="flex-1 bg-white text-[#002f6c] py-2 rounded text-xs font-bold uppercase"
                                >
                                    Send
                                </button>
                            </div>
                          </>
                      ) : (
                          <div className="text-center">
                              <p className="mb-2">Processing...</p>
                              <p className="text-xs text-gray-300">Please wait for confirmation.</p>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Main Modal Content */}
      <div className={`relative w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-2xl overflow-hidden transform transition-all scale-100 ${showUSSD ? 'blur-sm scale-95 opacity-50' : ''}`}>
        
        {/* Header */}
        <div className="bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-6 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">
            {isSuccess ? 'Receipt' : 'Complete Purchase'}
          </h2>
          <button onClick={onClose} title="Close Modal" className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500 dark:text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
            {isSuccess ? (
                <div className="flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Transaction Successful!</h3>
                    <p className="text-slate-600 dark:text-slate-300 mb-6 text-center">
                        You've received an SMS confirmation. Enjoy your data!
                    </p>
                    
                    {/* Receipt Details */}
                    <div className="w-full bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-700 rounded-xl p-4 mb-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
                        
                        <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-600 border-dashed">
                            <span className="text-sm text-slate-500 dark:text-slate-400">Bundle</span>
                            <span className="font-semibold text-slate-900 dark:text-white">{bundle.name} ({bundle.dataAmount})</span>
                        </div>
                        
                        <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-200 dark:border-slate-600 border-dashed">
                             <span className="text-sm text-slate-500 dark:text-slate-400">Amount Paid</span>
                             <span className="font-bold text-slate-900 dark:text-white">GH₵{bundle.price.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between items-center">
                             <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                                <Receipt className="w-4 h-4 mr-2 opacity-70" />
                                <span>Transaction ID</span>
                             </div>
                             <div className="flex items-center">
                                <span className="font-mono font-bold text-slate-700 dark:text-slate-200 text-sm mr-2">{transactionId}</span>
                             </div>
                        </div>
                    </div>

                    <button 
                        onClick={onClose}
                        className="w-full py-3 bg-slate-900 dark:bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
                    >
                        Done
                    </button>
                </div>
            ) : (
                <form onSubmit={handlePurchase}>
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700">
                            <div>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Package</p>
                                <p className="font-bold text-slate-900 dark:text-white">{bundle.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-slate-500 dark:text-slate-400">Amount</p>
                                <p className="font-bold text-indigo-600 dark:text-indigo-400 text-lg">GH₵{bundle.price.toFixed(2)}</p>
                            </div>
                        </div>

                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Enter MoMo Number
                        </label>
                        <div className="relative">
                            <Smartphone className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                            <input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                placeholder="024XXXXXXX"
                                disabled={isProcessing}
                                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-lg text-slate-900 dark:text-white"
                                autoFocus
                            />
                        </div>
                        {errorMsg && (
                            <div className="flex items-center mt-2 text-red-500 text-sm">
                                <AlertCircle className="w-4 h-4 mr-1" />
                                {errorMsg}
                            </div>
                        )}
                        <p className="mt-3 text-xs text-slate-400">
                            A payment prompt will be sent to your phone.
                        </p>
                    </div>

                    <button 
                        type="submit"
                        disabled={isProcessing || !phoneNumber}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-xl font-bold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                <span>Waiting for approval...</span>
                            </>
                        ) : (
                            'Pay with Mobile Money'
                        )}
                    </button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};

export default PurchaseModal;