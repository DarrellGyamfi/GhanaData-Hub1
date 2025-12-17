import React from 'react';
import { Bundle, NetworkType } from '../types';
import { Check, Wifi, GraduationCap, Moon, Star, Zap, Eye, Heart } from 'lucide-react';

interface BundleCardProps {
  bundle: Bundle;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (bundle: Bundle) => void;
}

const BundleCard: React.FC<BundleCardProps> = ({ bundle, isFavorite, onToggleFavorite, onSelect }) => {
  const getNetworkColor = (network: NetworkType) => {
    switch (network) {
      case NetworkType.MTN: return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800';
      case NetworkType.TELECEL: return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800';
      case NetworkType.AIRTELTIGO: return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getButtonColor = (network: NetworkType) => {
    switch (network) {
      case NetworkType.MTN: return 'bg-yellow-500 hover:bg-yellow-600 text-white group-hover:bg-yellow-600';
      case NetworkType.TELECEL: return 'bg-red-600 hover:bg-red-700 text-white group-hover:bg-red-700';
      case NetworkType.AIRTELTIGO: return 'bg-blue-600 hover:bg-blue-700 text-white group-hover:bg-blue-700';
      default: return 'bg-gray-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600 group-hover:bg-slate-800 dark:group-hover:bg-slate-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Student Deals': return <GraduationCap className="w-4 h-4 mr-2 text-indigo-500 dark:text-indigo-400" />;
      case 'Night Owl': return <Moon className="w-4 h-4 mr-2 text-purple-600 dark:text-purple-400" />;
      case 'Special': return <Star className="w-4 h-4 mr-2 text-yellow-500 dark:text-yellow-400" />;
      case 'Big Time': return <Zap className="w-4 h-4 mr-2 text-blue-500 dark:text-blue-400" />;
      default: return <Check className="w-4 h-4 mr-2 text-green-500 dark:text-green-400" />;
    }
  };

  return (
    <div className="relative group bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-slate-100 dark:border-slate-700 flex flex-col h-full">
      {bundle.popular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md z-10">
          BEST SELLER
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4">
        <span className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wide border ${getNetworkColor(bundle.network)}`}>
          {bundle.network}
        </span>
        
        <div className="flex items-center gap-2">
            <div className="relative">
                <Wifi className="w-5 h-5 text-slate-400 dark:text-slate-500 transition-opacity duration-300 group-hover:opacity-0" />
                <button 
                    className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-all duration-300 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-full p-1 -m-1"
                    title="Quick View"
                    onClick={(e) => {
                        e.stopPropagation();
                        // Optional: handle quick view logic
                    }}
                >
                    <Eye className="w-5 h-5" />
                </button>
            </div>
            
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(bundle.id);
                }}
                className={`p-1 rounded-full transition-all duration-200 ${
                  isFavorite 
                    ? 'text-red-500 bg-red-50 dark:bg-red-900/30' 
                    : 'text-slate-300 dark:text-slate-600 hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
                title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
        </div>
      </div>

      <div className="mb-2">
        <h3 className="text-lg font-medium text-slate-600 dark:text-slate-300">{bundle.name}</h3>
        <div className="flex items-baseline mt-1">
          <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{bundle.dataAmount}</span>
        </div>
      </div>

      <div className="space-y-3 mb-6 flex-grow">
        <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
          <Check className="w-4 h-4 mr-2 text-green-500 dark:text-green-400" />
          <span>Validity: {bundle.validity}</span>
        </div>
        <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
          {getCategoryIcon(bundle.category)}
          <span>Category: {bundle.category}</span>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
        <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-slate-500 dark:text-slate-400">Price</span>
            <span className="text-xl font-bold text-slate-900 dark:text-white">GH₵{bundle.price.toFixed(2)}</span>
        </div>
        <button 
          onClick={() => onSelect(bundle)}
          title="Click to purchase this bundle"
          className={`w-full py-3 rounded-xl font-semibold shadow-sm transition-all duration-300 active:scale-95 group-hover:scale-[1.03] group-hover:shadow-lg ${getButtonColor(bundle.network)}`}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

export default BundleCard;