import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  FileCheck, 
  PenTool, 
  TrendingUp, 
  Briefcase,
  Cpu,
  Layers
} from 'lucide-react';
import { useRfpStore } from '../../store/rfpStore';

export const Sidebar: React.FC = () => {
  const { rfps, activeRfpId, setActiveRfpId } = useRfpStore();

  const navigation = [
    { name: 'Dashboard', to: '/', icon: LayoutDashboard },
    { name: 'RFP Document Hub', to: '/rfps', icon: FileText },
    { name: 'Compliance Matrix', to: '/compliance', icon: FileCheck },
    { name: 'Proposal Workspace', to: '/proposal', icon: PenTool },
    { name: 'Win Predictor', to: '/predictor', icon: TrendingUp },
    { name: 'Capabilities Library', to: '/capabilities', icon: Briefcase },
  ];

  return (
    <aside className="w-64 bg-neutral-900 text-white flex flex-col h-screen border-r border-neutral-800 shrink-0">
      {/* Brand Logo */}
      <div className="h-16 flex items-center px-6 border-b border-neutral-800 space-x-2.5">
        <div className="bg-primary-600 p-1.5 rounded-lg flex items-center justify-center">
          <Cpu className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="font-bold text-base tracking-tight font-sans text-white">BidFlow AI</span>
          <span className="text-[10px] text-primary-400 block font-medium uppercase tracking-widest -mt-0.5">Response Engine</span>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-2 mb-2">
          Management
        </div>
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary-600 text-white shadow-premium'
                  : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="font-sans">{item.name}</span>
          </NavLink>
        ))}

        {/* Active RFP Quick Switcher */}
        <div className="pt-6 border-t border-neutral-800 mt-6">
          <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider px-2 mb-3 flex items-center justify-between">
            <span>Active Bid Document</span>
            <Layers className="h-3 w-3" />
          </div>
          <div className="space-y-1.5">
            {rfps.map((rfp) => (
              <button
                key={rfp.id}
                onClick={() => setActiveRfpId(rfp.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all border ${
                  rfp.id === activeRfpId
                    ? 'bg-neutral-800 border-neutral-700 text-white font-medium'
                    : 'bg-transparent border-transparent text-neutral-400 hover:bg-neutral-850 hover:text-neutral-200'
                }`}
              >
                <div className="truncate font-sans font-medium">{rfp.title}</div>
                <div className="flex items-center justify-between mt-1 text-[10px] text-neutral-500">
                  <span className="truncate">{rfp.clientName}</span>
                  <span className={`px-1.5 py-0.2 rounded-full font-bold ${
                    rfp.status === 'Parsing' ? 'bg-amber-950 text-amber-400' :
                    rfp.status === 'Submitted' ? 'bg-emerald-950 text-emerald-400' :
                    'bg-indigo-950 text-indigo-400'
                  }`}>
                    {rfp.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-neutral-800 bg-neutral-950 text-[11px] text-neutral-500 flex flex-col space-y-1">
        <div className="flex items-center justify-between">
          <span>Ollama Status:</span>
          <span className="flex items-center space-x-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-neutral-400 font-medium font-sans">Llama 3.2</span>
          </span>
        </div>
        <div className="text-[10px] text-neutral-600 font-sans">Enterprise Hackathon v1.0.0</div>
      </div>
    </aside>
  );
};
