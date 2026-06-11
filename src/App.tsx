import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { TooltipProvider } from './components/ui/tooltip';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { RfpHub } from './pages/RfpHub';
import { Compliance } from './pages/Compliance';
import { ProposalEditor } from './pages/ProposalEditor';
import { WinPredictor } from './pages/WinPredictor';
import { Capabilities } from './pages/Capabilities';

// Initialize TanStack React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="rfps" element={<RfpHub />} />
              <Route path="compliance" element={<Compliance />} />
              <Route path="proposal" element={<ProposalEditor />} />
              <Route path="predictor" element={<WinPredictor />} />
              <Route path="capabilities" element={<Capabilities />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0f172a',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'Outfit, sans-serif',
              borderRadius: '8px',
              border: '1px solid #334155',
            },
          }}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
