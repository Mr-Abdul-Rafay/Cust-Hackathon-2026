import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  CheckCircle, 
  TrendingUp, 
  Calendar,
  ArrowRight,
  UploadCloud
} from 'lucide-react';
import { useRfpStore } from '../store/rfpStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { rfps, setActiveRfpId } = useRfpStore();
  const navigate = useNavigate();

  // Metrics calculations
  const totalBids = rfps.length;
  const activeBids = rfps.filter(r => r.status !== 'Submitted').length;
  const avgWinProb = Math.round(rfps.reduce((acc, r) => acc + r.winProbability, 0) / (totalBids || 1));
  
  // Total compliance counts
  const totalReqs = rfps.reduce((acc, r) => acc + r.complianceSummary.total, 0);
  const compliantReqs = rfps.reduce((acc, r) => acc + r.complianceSummary.compliant, 0);
  const complianceRate = Math.round((compliantReqs / (totalReqs || 1)) * 100);

  // Pipeline chart data
  const pipelineData = [
    { name: 'Parsing Documents', count: rfps.filter(r => r.status === 'Parsing').length },
    { name: 'AI Copywriting', count: rfps.filter(r => r.status === 'Drafting').length },
    { name: 'Human Review', count: rfps.filter(r => r.status === 'Review').length },
    { name: 'Submitted Bids', count: rfps.filter(r => r.status === 'Submitted').length },
  ];

  // Requirements breakdown data
  const complianceCategoryData = [
    { name: 'Compliant', value: compliantReqs, color: '#10b981' },
    { name: 'Partial', value: rfps.reduce((acc, r) => acc + r.complianceSummary.partial, 0), color: '#f59e0b' },
    { name: 'Non-Compliant', value: rfps.reduce((acc, r) => acc + r.complianceSummary.nonCompliant, 0), color: '#ef4444' }
  ];

  const handleSelectRfp = (id: string, path: string) => {
    setActiveRfpId(id);
    navigate(path);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Intro section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">Welcome back, Bid Team</h2>
          <p className="text-sm text-neutral-500">Here is the latest intelligence report for your active procurement proposals.</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={() => navigate('/capabilities')} className="font-sans">
            Manage Credentials
          </Button>
          <Button onClick={() => navigate('/rfps')} className="font-sans flex items-center space-x-2">
            <UploadCloud className="h-4 w-4" />
            <span>Upload New RFP</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 */}
        <Card className="hover:shadow-premium-hover transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-sans">Active Proposals</CardTitle>
            <div className="bg-primary-50 dark:bg-primary-950 p-2 rounded-lg text-primary-600 dark:text-primary-400">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white">{activeBids} <span className="text-xs font-normal text-neutral-500">/ {totalBids} total</span></div>
            <div className="mt-2 text-xs text-neutral-500">
              <span className="text-success font-semibold">100%</span> auto-compliance parsed
            </div>
          </CardContent>
        </Card>

        {/* KPI 2 */}
        <Card className="hover:shadow-premium-hover transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-sans">Avg. Win Probability</CardTitle>
            <div className="bg-success-light dark:bg-success-dark/20 p-2 rounded-lg text-success-dark dark:text-success">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white">{avgWinProb}%</div>
            <Progress value={avgWinProb} className="mt-3" indicatorClassName="bg-success" />
          </CardContent>
        </Card>

        {/* KPI 3 */}
        <Card className="hover:shadow-premium-hover transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-sans">Compliance Rate</CardTitle>
            <div className="bg-info-light dark:bg-info-dark/20 p-2 rounded-lg text-info-dark dark:text-info">
              <CheckCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white">{complianceRate}%</div>
            <div className="mt-2 text-xs text-neutral-500">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">{compliantReqs}</span> of {totalReqs} requirements met
            </div>
          </CardContent>
        </Card>

        {/* KPI 4 */}
        <Card className="hover:shadow-premium-hover transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-sans">Pending Deadlines</CardTitle>
            <div className="bg-warning-light dark:bg-warning-dark/20 p-2 rounded-lg text-warning-dark dark:text-warning">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white">
              {rfps.filter(r => r.status !== 'Submitted').length} Bids
            </div>
            <div className="mt-2 text-xs text-neutral-500">
              Nearest deadline in <span className="text-warning-dark dark:text-warning font-semibold">34 days</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Chart 1 - Pipeline Bar Chart */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-neutral-800 dark:text-white">Proposal Pipeline Stage</CardTitle>
            <CardDescription>Visual breakdown of current proposal drafts by status.</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 11 }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart 2 - Pie chart of requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-neutral-800 dark:text-white">Global Compliance Assessment</CardTitle>
            <CardDescription>Aggregate compliance match status across all RFPs.</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex flex-col justify-between items-center relative">
            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={complianceCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {complianceCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="w-full flex justify-around text-xs mt-2 border-t border-neutral-100 dark:border-neutral-800 pt-3">
              {complianceCategoryData.map((c) => (
                <div key={c.name} className="flex flex-col items-center">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">{c.value}</span>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }}></span>
                    <span className="text-[10px] text-neutral-400 font-sans">{c.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* RFP Projects List Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-neutral-900 dark:text-white">Active Bid Engagements</CardTitle>
            <CardDescription>Comprehensive tracking for all registered requests for proposals.</CardDescription>
          </div>
          <Button variant="ghost" onClick={() => navigate('/rfps')} size="sm" className="font-sans text-xs flex items-center space-x-1">
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/60 text-neutral-500 text-[10px] uppercase font-semibold tracking-wider font-sans">
                  <th className="p-4">RFP Target Title</th>
                  <th className="p-4">Client</th>
                  <th className="p-4">Target Budget</th>
                  <th className="p-4">Submission Deadline</th>
                  <th className="p-4">Process Status</th>
                  <th className="p-4">Win Prob.</th>
                  <th className="p-4 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {rfps.map((rfp) => (
                  <tr key={rfp.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    <td className="p-4 font-semibold text-neutral-800 dark:text-white font-sans text-xs max-w-xs truncate">
                      {rfp.title}
                    </td>
                    <td className="p-4 text-xs text-neutral-500 font-sans">{rfp.clientName}</td>
                    <td className="p-4 text-xs font-semibold font-sans">{rfp.budget}</td>
                    <td className="p-4 text-xs text-neutral-500 font-sans">
                      {new Date(rfp.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="p-4">
                      <Badge 
                        variant={
                          rfp.status === 'Parsing' ? 'warning' :
                          rfp.status === 'Drafting' ? 'primary' :
                          rfp.status === 'Review' ? 'info' :
                          'success'
                        }
                        className="font-sans text-[10px]"
                      >
                        {rfp.status === 'Parsing' ? 'Parsing Document' :
                         rfp.status === 'Drafting' ? 'AI Writing' :
                         rfp.status === 'Review' ? 'Internal Review' :
                         'Submitted'}
                      </Badge>
                    </td>
                    <td className="p-4 font-semibold font-sans text-xs">
                      <span className={
                        rfp.winProbability >= 75 ? 'text-success' :
                        rfp.winProbability >= 55 ? 'text-info-dark dark:text-info' :
                        'text-warning-dark'
                      }>
                        {rfp.winProbability}%
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end space-x-1.5">
                        <Button 
                          onClick={() => handleSelectRfp(rfp.id, '/compliance')}
                          variant="ghost" 
                          size="sm" 
                          className="text-xs h-7 py-1 px-2 font-sans text-neutral-600 hover:text-primary-600 hover:bg-primary-50 dark:text-neutral-400 dark:hover:bg-primary-950/20"
                        >
                          Check Compliance
                        </Button>
                        <Button 
                          onClick={() => handleSelectRfp(rfp.id, '/proposal')}
                          variant="outline" 
                          size="sm" 
                          className="text-xs h-7 py-1 px-2 font-sans border-neutral-200 dark:border-neutral-800"
                        >
                          Draft Proposal
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
