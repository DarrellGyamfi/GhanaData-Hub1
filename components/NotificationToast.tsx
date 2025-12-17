import React, { useEffect, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';

interface NotificationToastProps {
  message: string;
  sender: string;
  isVisible: boolean;
  onClose: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ message, sender, isVisible, onClose }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      const sound = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3'); // Simple notification beep
      sound.volume = 0.5;
      sound.play().catch(() => {}); // Ignore autoplay errors

      const timer = setTimeout(() => {
        handleClose();
      }, 6000); // Auto hide after 6s
      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [isVisible]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300); // Wait for animation
  };

  if (!isVisible && !show) return null;

  return (
    <div 
        className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-[90%] max-w-sm transition-all duration-500 ease-out ${show ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0'}`}
    >
      <div className="bg-white/90 dark:bg-slate-800/95 backdrop-blur-md text-slate-900 dark:text-white rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden cursor-pointer" onClick={handleClose}>
        <div className="p-3 flex items-start gap-3">
          <div className="bg-green-500 p-2 rounded-full shrink-0">
            <MessageSquare className="w-5 h-5 text-white" fill="currentColor" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-center mb-0.5">
                <p className="text-sm font-bold text-slate-900 dark:text-white">{sender}</p>
                <span className="text-xs text-slate-500">now</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-snug line-clamp-3">
                {message}
            </p>
          </div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-700/50 px-3 py-1.5 flex justify-center">
            <div className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default NotificationToast;