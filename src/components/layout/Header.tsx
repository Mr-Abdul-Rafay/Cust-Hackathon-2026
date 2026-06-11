import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Wifi, 
  WifiOff, 
  Bell
} from 'lucide-react';
import { useRfpStore } from '../../store/rfpStore';
import { Badge } from '../ui/badge';

export const Header: React.FC = () => {
  const location = useLocation();
  const { rfps, activeRfpId } = useRfpStore();
  const activeRfp = rfps.find(r => r.id === activeRfpId);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  // Check if FastAPI is running (hackathon local check)
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch('http://localhost:8000/health', { method: 'GET' });
        if (res.ok) {
          setIsBackendConnected(true);
        } else {
          setIsBackendConnected(false);
        }
      } catch (err) {
        setIsBackendConnected(false);
      }
    };
    checkBackend();
    const timer = setInterval(checkBackend, 10000);
    return () => clearInterval(timer);
  }, []);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Executive Analytics Dashboard';
      case '/rfps':
        return 'RFP Document Hub';
      case '/compliance':
        return 'Compliance Matrix Assessor';
      case '/proposal':
        return 'AI Proposal Editor';
      case '/predictor':
        return 'Win Probability Simulator';
      case '/capabilities':
        return 'Credentials & Capabilities Library';
      default:
        return 'AI Bid Response Engine';
    }
  };

  return (
    <header className="h-16 bg-surface border-b border-neutral-200 px-6 flex items-center justify-between shrink-0 dark:bg-neutral-900 dark:border-neutral-800">
      {/* Title Area */}
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-neutral-900 dark:text-white font-sans m-0">
          {getPageTitle()}
        </h1>
        
        {activeRfp && (
          <>
            <span className="text-neutral-300 dark:text-neutral-700">|</span>
            <div className="hidden md:flex items-center space-x-2">
              <span className="text-xs text-neutral-500 font-sans">Active Bid:</span>
              <Badge variant="outline" className="max-w-[200px] truncate bg-neutral-50 dark:bg-neutral-800 font-sans border-neutral-200 dark:border-neutral-700">
                {activeRfp.title}
              </Badge>
            </div>
          </>
        )}
      </div>

      {/* Action / Status Area */}
      <div className="flex items-center space-x-4">
        {/* Backend Connection Indicator */}
        <div className="flex items-center">
          {isBackendConnected ? (
            <Badge variant="success" className="flex items-center space-x-1 py-1 px-2.5 font-sans">
              <Wifi className="h-3.5 w-3.5 text-white mr-1" />
              <span>FastAPI Connected</span>
            </Badge>
          ) : (
            <Badge variant="warning" className="flex items-center space-x-1 py-1 px-2.5 font-sans bg-warning-light text-warning-dark dark:bg-amber-950/45 border-amber-300">
              <WifiOff className="h-3.5 w-3.5 text-warning-dark dark:text-warning mr-1" />
              <span className="hidden sm:inline">Local Demo Mode (Mock API)</span>
              <span className="sm:hidden">Demo Mode</span>
            </Badge>
          )}
        </div>

        {/* Global Notifications Indicator */}
        <button className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white transition-all cursor-pointer relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-error animate-ping"></span>
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-error"></span>
        </button>

        {/* User Info / Profile avatar */}
        <div className="flex items-center space-x-2 border-l border-neutral-200 dark:border-neutral-800 pl-4">
          <div className="h-8 w-8 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs border border-primary-200 font-sans">
            BM
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 leading-tight font-sans">Bid Manager</div>
            <div className="text-[10px] text-neutral-500 font-sans">procure-admin@corp.internal</div>
          </div>
        </div>
      </div>
    </header>
  );
};
