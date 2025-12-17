import React, { useState, useMemo, useEffect } from 'react';
import { MOCK_BUNDLES, NETWORKS } from './constants';
import { Bundle, NetworkType, User, Transaction } from './types';
import BundleCard from './components/BundleCard';
import PurchaseModal from './components/PurchaseModal';
import SupportModal from './components/SupportModal';
import AuthModal from './components/AuthModal';
import CheckBalanceModal from './components/CheckBalanceModal';
import ChatBot from './components/ChatBot';
import NotificationToast from './components/NotificationToast';
import ProfileModal from './components/ProfileModal';
import { getRecommendedBundles } from './services/geminiService';
import { Search, Zap, ShieldCheck, Heart, Moon, Sun, User as UserIcon, LogOut, Filter, Database, Clock, Sparkles } from 'lucide-react';

// Helper for data size comparison (GB)
const parseDataToGB = (dataStr: string): number => {
  const normalized = dataStr.toLowerCase().replace(/\s/g, '');
  const value = parseFloat(normalized);
  if (normalized.includes('tb')) return value * 1024;
  if (normalized.includes('gb')) return value;
  if (normalized.includes('mb')) return value / 1024;
  return value;
};

const App: React.FC = () => {
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkType | 'ALL'>('ALL');
  const [selectedBundle, setSelectedBundle] = useState<Bundle | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCheckBalanceOpen, setIsCheckBalanceOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Notification State
  const [notification, setNotification] = useState<{message: string, sender: string, visible: boolean}>({
      message: '',
      sender: '',
      visible: false
  });

  // New Filter State
  const [dataRange, setDataRange] = useState<'ALL' | 'SMALL' | 'MEDIUM' | 'LARGE' | 'HUGE'>('ALL');
  const [validityFilter, setValidityFilter] = useState<'ALL' | 'NO_EXPIRY' | 'TIMED'>('ALL');

  // Recommendation State
  const [recommendations, setRecommendations] = useState<Bundle[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('ghanaData_theme');
      return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('ghanaData_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('ghanaData_theme', 'light');
    }
  }, [isDarkMode]);

  // User State
  const [user, setUser] = useState<User | null>(() => {
    try {
        const savedUser = localStorage.getItem('ghanaData_user');
        return savedUser ? JSON.parse(savedUser) : null;
    } catch {
        return null;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Load transactions when user changes
  useEffect(() => {
    if (user) {
        try {
            const savedTxns = localStorage.getItem(`ghanaData_transactions_${user.email}`);
            setTransactions(savedTxns ? JSON.parse(savedTxns) : []);
        } catch {
            setTransactions([]);
        }
    } else {
        setTransactions([]);
    }
  }, [user]);

  // Save transactions when they change
  useEffect(() => {
    if (user) {
        localStorage.setItem(`ghanaData_transactions_${user.email}`, JSON.stringify(transactions));
    }
  }, [transactions, user]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('ghanaData_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    setIsProfileModalOpen(false);
    localStorage.removeItem('ghanaData_user');
  };

  // Fetch Recommendations
  useEffect(() => {
    const fetchRecs = async () => {
        setLoadingRecommendations(true);
        // Determine context
        const hour = new Date().getHours();
        let context = "general user looking for value";
        
        if (user) {
            context = `${user.name} looking for top deals`;
        } else {
            if (hour >= 0 && hour < 5) context = "night owl user needing midnight data";
            else if (hour >= 9 && hour < 17) context = "worker or student needing day bundles";
            else context = "evening streamer looking for entertainment bundles";
        }

        const ids = await getRecommendedBundles(context);
        if (ids && ids.length > 0) {
            const recs = MOCK_BUNDLES.filter(b => ids.includes(b.id));
            setRecommendations(recs);
        } else {
            // Fallback if AI fails: Pick 3 popular ones
            setRecommendations(MOCK_BUNDLES.filter(b => b.popular).slice(0, 3));
        }
        setLoadingRecommendations(false);
    };
    
    fetchRecs();
  }, [user]);

  // Favorites State (dependent on User)
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites when user changes
  useEffect(() => {
    const storageKey = user ? `ghanaData_favorites_${user.email}` : 'ghanaData_favorites_guest';
    try {
        const saved = localStorage.getItem(storageKey);
        setFavorites(saved ? JSON.parse(saved) : []);
    } catch {
        setFavorites([]);
    }
  }, [user]);

  // Save favorites when favorites list changes
  useEffect(() => {
    const storageKey = user ? `ghanaData_favorites_${user.email}` : 'ghanaData_favorites_guest';
    localStorage.setItem(storageKey, JSON.stringify(favorites));
  }, [favorites, user]);

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
        prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const filteredBundles = useMemo(() => {
    return MOCK_BUNDLES.filter(bundle => {
      // 1. Network Filter
      const matchesNetwork = selectedNetwork === 'ALL' || bundle.network === selectedNetwork;
      
      // 2. Search Filter
      const matchesSearch = bundle.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            bundle.dataAmount.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 3. Favorites Filter
      const matchesFavorite = showFavoritesOnly ? favorites.includes(bundle.id) : true;
      
      // 4. Data Range Filter
      const sizeGB = parseDataToGB(bundle.dataAmount);
      let matchesData = true;
      if (dataRange === 'SMALL') matchesData = sizeGB < 20;
      else if (dataRange === 'MEDIUM') matchesData = sizeGB >= 20 && sizeGB < 100;
      else if (dataRange === 'LARGE') matchesData = sizeGB >= 100 && sizeGB < 500;
      else if (dataRange === 'HUGE') matchesData = sizeGB >= 500;

      // 5. Validity Filter
      let matchesValidity = true;
      if (validityFilter === 'NO_EXPIRY') matchesValidity = bundle.validity.toLowerCase().includes('no expiry');
      else if (validityFilter === 'TIMED') matchesValidity = !bundle.validity.toLowerCase().includes('no expiry');
      
      return matchesNetwork && matchesSearch && matchesFavorite && matchesData && matchesValidity;
    });
  }, [selectedNetwork, searchTerm, showFavoritesOnly, favorites, dataRange, validityFilter]);

  const handleBuyClick = (bundle: Bundle) => {
    setSelectedBundle(bundle);
    setIsModalOpen(true);
  };

  const handlePurchaseSuccess = (details: { bundle: Bundle, id: string }) => {
      // Record transaction if user is logged in
      if (user) {
          const newTransaction: Transaction = {
              id: details.id,
              bundleName: `${details.bundle.name} (${details.bundle.dataAmount})`,
              network: details.bundle.network,
              price: details.bundle.price,
              date: new Date().toISOString(),
              status: 'Success'
          };
          setTransactions(prev => [newTransaction, ...prev]);
      }

      // Trigger SMS Toast
      setNotification({
          visible: true,
          sender: details.bundle.network,
          message: `Payment Received. You have successfully purchased ${details.bundle.name} (${details.bundle.dataAmount}). Your new data balance will reflect shortly. Ref: ${details.id}`
      });
  };

  const clearFilters = () => {
    setSearchTerm(''); 
    setSelectedNetwork('ALL');
    setShowFavoritesOnly(false);
    setDataRange('ALL');
    setValidityFilter('ALL');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      
      {/* Toast Notification */}
      <NotificationToast 
        message={notification.message}
        sender={notification.sender}
        isVisible={notification.visible}
        onClose={() => setNotification(prev => ({ ...prev, visible: false }))}
      />

      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
                <div className="bg-indigo-600 p-2 rounded-lg">
                    <Zap className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Ghana<span className="text-indigo-600 dark:text-indigo-400">Data</span></h1>
            </div>
            {/* Simple nav hidden on small mobile */}
            <nav className="hidden md:flex space-x-8 text-sm font-medium text-slate-600 dark:text-slate-300">
                <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Bundles</a>
                <a 
                  href="#" 
                  onClick={(e) => { e.preventDefault(); setIsCheckBalanceOpen(true); }}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Check Balance
                </a>
                <a 
                  href="#" 
                  onClick={(e) => { e.preventDefault(); setIsSupportOpen(true); }}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  Support
                </a>
            </nav>
            <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                  className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                
                {user ? (
                   <div className="flex items-center space-x-3">
                      <button 
                         onClick={() => setIsProfileModalOpen(true)}
                         className="hidden sm:flex flex-col items-end hover:opacity-70 transition-opacity focus:outline-none"
                      >
                         <span className="text-sm font-bold text-slate-900 dark:text-white leading-none">{user.name}</span>
                         <span className="text-xs text-slate-500 dark:text-slate-400">Member</span>
                      </button>
                      <button 
                        onClick={() => setIsProfileModalOpen(true)}
                        className="h-9 w-9 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800 hover:scale-105 transition-transform"
                      >
                         {user.name.charAt(0).toUpperCase()}
                      </button>
                      <button 
                        onClick={handleLogout}
                        title="Logout"
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                         <LogOut className="w-5 h-5" />
                      </button>
                   </div>
                ) : (
                  <button 
                    onClick={() => setIsAuthModalOpen(true)}
                    title="Login to your account"
                    className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-slate-800 px-4 py-2 rounded-lg transition-colors border border-transparent dark:border-slate-700 flex items-center gap-2"
                  >
                    <UserIcon className="w-4 h-4" />
                    Login
                  </button>
                )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
            Data that doesn't <br className="hidden sm:block"/>break the bank.
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-8">
            Get the cheapest non-expiry and special data bundles for MTN, Telecel, and AirtelTigo. Instant delivery via Mobile Money.
          </p>
          
          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-sm text-slate-500 dark:text-slate-400 font-medium">
            <div className="flex items-center"><ShieldCheck className="w-4 h-4 mr-1 text-green-500"/> Secure Payment</div>
            <div className="flex items-center"><Zap className="w-4 h-4 mr-1 text-yellow-500"/> Instant Delivery</div>
            <div className="flex items-center"><Heart className="w-4 h-4 mr-1 text-red-500"/> 24/7 Support</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        
        {/* Controls */}
        <div className="flex flex-col gap-6 mb-10">
            
            {/* Primary Controls: Network & Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Network Selector Tabs */}
                <div role="group" aria-label="Network Filter" className="flex flex-col sm:flex-row gap-4 w-full md:w-auto overflow-x-auto">
                    <div className="flex p-1 bg-slate-200/50 dark:bg-slate-800/50 rounded-xl overflow-x-auto no-scrollbar">
                        <button
                            onClick={() => setSelectedNetwork('ALL')}
                            aria-pressed={selectedNetwork === 'ALL'}
                            className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${selectedNetwork === 'ALL' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                        >
                            All Networks
                        </button>
                        {NETWORKS.map(net => (
                            <button
                                key={net.id}
                                onClick={() => setSelectedNetwork(net.id)}
                                aria-pressed={selectedNetwork === net.id}
                                className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all whitespace-nowrap flex items-center ${selectedNetwork === net.id ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                            >
                                <span className={`w-2 h-2 rounded-full mr-2 ${net.color}`}></span>
                                {net.label}
                            </button>
                        ))}
                    </div>
                    
                    {/* Favorites Toggle */}
                    <button
                        onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                        aria-pressed={showFavoritesOnly}
                        aria-label={showFavoritesOnly ? "Show all bundles" : "Show only favorite bundles"}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center justify-center border ${showFavoritesOnly ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                    >
                        <Heart className={`w-4 h-4 mr-2 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                        Favorites {favorites.length > 0 && `(${favorites.length})`}
                    </button>
                </div>

                {/* Search */}
                <div className="relative w-full md:w-64" title="Search by bundle name or amount">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                        type="text" 
                        aria-label="Search bundles"
                        placeholder="Search bundles..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400 transition-shadow shadow-sm"
                    />
                </div>
            </div>

            {/* Secondary Filters */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                    <Filter className="w-4 h-4" />
                    <span className="hidden sm:inline">Filters:</span>
                </div>
                
                {/* Data Range Select */}
                <div className="relative group" title="Filter by data size">
                     <Database className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-indigo-500" />
                     <select 
                        aria-label="Filter by data range"
                        value={dataRange}
                        onChange={(e) => setDataRange(e.target.value as any)}
                        className="pl-9 pr-8 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
                     >
                        <option value="ALL" title="Show all available data bundles">Any Data Size</option>
                        <option value="SMALL" title="Best for light usage (Emails, WhatsApp, Light Browsing)">Small (&lt; 20GB)</option>
                        <option value="MEDIUM" title="Great for regular usage (Streaming, Social Media, Remote Work)">Medium (20-100GB)</option>
                        <option value="LARGE" title="Ideal for heavy usage (4K Streaming, Large Downloads, Gaming)">Large (100-500GB)</option>
                        <option value="HUGE" title="Maximum data for power users and businesses">Huge (500GB+)</option>
                     </select>
                     <div className="absolute right-3 top-3 pointer-events-none">
                        <svg className="w-2.5 h-2.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                     </div>
                </div>

                {/* Validity Select */}
                <div className="relative group" title="Filter by validity period">
                     <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-indigo-500" />
                     <select 
                        aria-label="Filter by validity period"
                        value={validityFilter}
                        onChange={(e) => setValidityFilter(e.target.value as any)}
                        className="pl-9 pr-8 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
                     >
                        <option value="ALL" title="Show bundles with any validity period">Any Validity</option>
                        <option value="NO_EXPIRY" title="Data that never expires until you exhaust it">No Expiry</option>
                        <option value="TIMED" title="Bundles valid for a specific time (e.g., Midnight to 5AM)">Night / Timed</option>
                     </select>
                     <div className="absolute right-3 top-3 pointer-events-none">
                        <svg className="w-2.5 h-2.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                     </div>
                </div>

                {(dataRange !== 'ALL' || validityFilter !== 'ALL' || searchTerm || selectedNetwork !== 'ALL' || showFavoritesOnly) && (
                    <button 
                        onClick={clearFilters}
                        title="Reset all applied filters"
                        className="text-xs font-semibold text-red-500 hover:text-red-600 dark:hover:text-red-400 ml-auto sm:ml-2 px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                        Reset Filters
                    </button>
                )}
            </div>
        </div>

        {/* AI Recommendations */}
        <div className="mb-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex items-center gap-2 mb-6">
                <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-2 rounded-lg shadow-lg shadow-purple-200 dark:shadow-none">
                    <Sparkles className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        {user ? `Picks for you, ${user.name}` : 'AI Recommended Deals'}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Curated by Gemini based on trending value and usage patterns.
                    </p>
                </div>
            </div>

            {loadingRecommendations ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-64 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 animate-pulse">
                            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
                            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
                            <div className="h-24 bg-slate-100 dark:bg-slate-700/50 rounded mb-4"></div>
                            <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded mt-auto"></div>
                        </div>
                    ))}
                </div>
            ) : recommendations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations.map(bundle => (
                        <BundleCard 
                            key={`rec-${bundle.id}`} 
                            bundle={bundle} 
                            isFavorite={favorites.includes(bundle.id)}
                            onToggleFavorite={toggleFavorite}
                            onSelect={handleBuyClick} 
                        />
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-700">
                     <p className="text-slate-500">We're analyzing the best deals for you. Check back shortly!</p>
                </div>
            )}
        </div>

        {/* Bundle Grid */}
        {filteredBundles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBundles.map(bundle => (
                <BundleCard 
                    key={bundle.id} 
                    bundle={bundle} 
                    isFavorite={favorites.includes(bundle.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={handleBuyClick} 
                />
            ))}
            </div>
        ) : (
            <div className="text-center py-20">
                <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Filter className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    No bundles found
                </h3>
                <p className="text-slate-500 dark:text-slate-400">
                    Your current filters didn't return any results.
                </p>
                <button 
                    onClick={clearFilters}
                    className="mt-4 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                >
                    Clear all filters
                </button>
            </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 py-10 mt-10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500 dark:text-slate-400">
            <p>&copy; {new Date().getFullYear()} GhanaData Hub. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-slate-900 dark:hover:text-white">Terms</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-white">Privacy</a>
                <a 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); setIsSupportOpen(true); }}
                    className="hover:text-slate-900 dark:hover:text-white"
                >
                    Contact
                </a>
            </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <PurchaseModal 
        bundle={selectedBundle} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handlePurchaseSuccess}
      />

      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
      />

      <CheckBalanceModal 
        isOpen={isCheckBalanceOpen}
        onClose={() => setIsCheckBalanceOpen(false)}
      />

      <ProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={user}
        transactions={transactions}
        onLogout={handleLogout}
      />
      
      <ChatBot />
    </div>
  );
};

export default App;