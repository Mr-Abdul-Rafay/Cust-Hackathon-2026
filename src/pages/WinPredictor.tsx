import { 
  HelpCircle, 
  DollarSign, 
  ShieldCheck, 
  Briefcase, 
  Clock, 
  Users,
  Target,
  BarChart2,
  AlertCircle
} from 'lucide-react';
import { useRfpStore } from '../store/rfpStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Slider } from '../components/ui/slider';
import { Switch } from '../components/ui/switch';
import { VictoryPie } from 'victory';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend
} from 'recharts';

export const WinPredictor: React.FC = () => {
  const { rfps, activeRfpId, updatePredictorSettings } = useRfpStore();
  const activeRfp = rfps.find(r => r.id === activeRfpId);

  if (!activeRfp) {
    return (
      <Card className="p-8 text-center">
        <CardContent className="space-y-3 pt-6">
          <HelpCircle className="h-10 w-10 text-neutral-300 mx-auto" />
          <div className="text-sm font-semibold text-neutral-500 font-sans">No Active Proposal Selected</div>
          <div className="text-xs text-neutral-400 font-sans">Select a document in the sidebar or upload an RFP to simulate win probability.</div>
        </CardContent>
      </Card>
    );
  }

  const { predictorSettings, winProbability } = activeRfp;

  // Radar chart data comparison
  const radarData = [
    { subject: 'Pricing Strategy', us: predictorSettings.pricingScore, average: 70 },
    { subject: 'Technical Capability', us: predictorSettings.capabilityScore, average: 65 },
    { subject: 'Past Experience', us: predictorSettings.experienceScore, average: 60 },
    { subject: 'SLA Commitments', us: predictorSettings.slaScore, average: 75 },
    { subject: 'Compliance Alignment', us: Math.round((activeRfp.complianceSummary.compliant / (activeRfp.complianceSummary.total || 1)) * 100), average: 80 },
  ];

  // Helper to adjust settings in Zustand store
  const handleSliderChange = (key: keyof typeof predictorSettings, value: number[]) => {
    updatePredictorSettings(activeRfp.id, { [key]: value[0] });
  };

  const handleToggleChange = (checked: boolean) => {
    updateRfpSettings({ customPartnering: checked });
  };

  // Safe wrapper for typescript
  const updateRfpSettings = (updates: any) => {
    updatePredictorSettings(activeRfp.id, updates);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Intro section */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">Win Probability Simulator</h2>
        <p className="text-sm text-neutral-500">Run what-if scenario simulations to evaluate how changes in pricing, terms, or partner structures affect win rate probability.</p>
      </div>

      {/* Main Grid: Victory Gauge + What-if Sliders */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Victory Gauge */}
        <Card className="lg:col-span-1 flex flex-col items-center">
          <CardHeader className="w-full text-center">
            <CardTitle className="text-sm font-semibold flex items-center justify-center space-x-2">
              <Target className="h-4 w-4 text-primary-500" />
              <span>Overall Win Forecast</span>
            </CardTitle>
            <CardDescription className="text-xs">Based on current parameters weighting.</CardDescription>
          </CardHeader>
          <CardContent className="w-full flex-1 flex flex-col items-center justify-center relative min-h-[300px]">
            {/* Victory Gauge Donut */}
            <div className="w-60 h-60 relative flex items-center justify-center">
              <VictoryPie
                standalone={true}
                width={240}
                height={240}
                data={[
                  { x: "Win", y: winProbability },
                  { x: "Gap", y: 100 - winProbability }
                ]}
                innerRadius={72}
                colorScale={["#4f46e5", "#e2e8f0"]}
                labels={() => null}
              />
              {/* Central Text Labels */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-extrabold text-neutral-900 dark:text-white font-sans tracking-tight">
                  {winProbability}%
                </span>
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-1 font-sans">
                  Win Probability
                </span>
              </div>
            </div>

            {/* Qualitative Rating Badge */}
            <div className="mt-4 pb-4">
              <Badge 
                variant={winProbability >= 75 ? 'success' : winProbability >= 55 ? 'primary' : 'warning'}
                className="font-sans text-xs py-1 px-3"
              >
                {winProbability >= 75 ? 'Highly Competitive Tier' : winProbability >= 55 ? 'Viable Candidate Tier' : 'High Risk / Retarget Bid'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Middle & Right Column: What-if Sliders */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Simulation Parameters</CardTitle>
            <CardDescription>Adjust proposal weights to forecast evaluating committee response grades.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Slider 1: Pricing */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <span className="flex items-center space-x-1.5 font-sans">
                  <DollarSign className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Pricing Competitiveness Score</span>
                </span>
                <span className="font-mono text-primary-600 dark:text-primary-400">{predictorSettings.pricingScore}/100</span>
              </div>
              <Slider
                value={[predictorSettings.pricingScore]}
                onValueChange={(val) => handleSliderChange('pricingScore', val)}
                max={100}
                step={5}
              />
              <span className="text-[10px] text-neutral-400 block font-sans">Higher values represent offering lower rates relative to benchmarks.</span>
            </div>

            {/* Slider 2: Capability */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <span className="flex items-center space-x-1.5 font-sans">
                  <ShieldCheck className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Technical Capability Mapping</span>
                </span>
                <span className="font-mono text-primary-600 dark:text-primary-400">{predictorSettings.capabilityScore}/100</span>
              </div>
              <Slider
                value={[predictorSettings.capabilityScore]}
                onValueChange={(val) => handleSliderChange('capabilityScore', val)}
                max={100}
                step={5}
              />
              <span className="text-[10px] text-neutral-400 block font-sans">Derived from linked credentials and capability checklists.</span>
            </div>

            {/* Slider 3: Experience */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <span className="flex items-center space-x-1.5 font-sans">
                  <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Past Experience Credentials</span>
                </span>
                <span className="font-mono text-primary-600 dark:text-primary-400">{predictorSettings.experienceScore}/100</span>
              </div>
              <Slider
                value={[predictorSettings.experienceScore]}
                onValueChange={(val) => handleSliderChange('experienceScore', val)}
                max={100}
                step={5}
              />
              <span className="text-[10px] text-neutral-400 block font-sans">Weights corresponding to government references and case studies list.</span>
            </div>

            {/* Slider 4: SLAs */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <span className="flex items-center space-x-1.5 font-sans">
                  <Clock className="h-3.5 w-3.5 text-neutral-400" />
                  <span>Support SLAs & Commitments</span>
                </span>
                <span className="font-mono text-primary-600 dark:text-primary-400">{predictorSettings.slaScore}/100</span>
              </div>
              <Slider
                value={[predictorSettings.slaScore]}
                onValueChange={(val) => handleSliderChange('slaScore', val)}
                max={100}
                step={5}
              />
              <span className="text-[10px] text-neutral-400 block font-sans">Evaluates SLA thresholds (e.g. system uptime guarantees).</span>
            </div>

            {/* Toggle Switch: Partnering Subcontractor */}
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-850 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 flex items-center space-x-1.5 font-sans">
                  <Users className="h-4 w-4 text-neutral-400" />
                  <span>HubZone / Minority Joint Venture Partnership</span>
                </span>
                <span className="text-[10px] text-neutral-400 block font-sans">Partnering grants automatic +5% evaluation bonus under federal guidelines.</span>
              </div>
              <Switch
                checked={predictorSettings.customPartnering}
                onCheckedChange={handleToggleChange}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Assessment Breakdown Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recharts Radar chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center space-x-2">
              <BarChart2 className="h-4 w-4 text-neutral-500" />
              <span>Bid Capability Breakdown vs Competitors</span>
            </CardTitle>
            <CardDescription>Compares our proposal criteria scoring weights against industry historical average.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={9} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} fontSize={8} stroke="#94a3b8" />
                <Radar name="Our Bid" dataKey="us" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.4} />
                <Radar name="Competitor Avg" dataKey="average" stroke="#94a3b8" fill="#cbd5e1" fillOpacity={0.2} />
                <RechartsTooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 11 }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Strategic Analysis Recommendations */}
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-neutral-500" />
              <span>AI Strategic Recommendations</span>
            </CardTitle>
            <CardDescription>Real-time optimization checklist analyzed by Llama 3.2.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3.5">
            {predictorSettings.pricingScore < 70 && (
              <div className="flex items-start space-x-3 p-3 bg-error-light/30 border border-error-light rounded-lg text-xs leading-relaxed font-sans text-neutral-800 dark:bg-red-950/20 dark:border-red-900 dark:text-red-200">
                <AlertCircle className="h-4 w-4 text-error shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Pricing Score Below Threshold</div>
                  <div className="mt-0.5 text-neutral-600 dark:text-neutral-400">Our pricing strategy is currently rated high risk. Re-evaluate subassembly pricing rates to increase competitiveness.</div>
                </div>
              </div>
            )}
            
            {activeRfp.complianceSummary.nonCompliant > 0 && (
              <div className="flex items-start space-x-3 p-3 bg-warning-light/30 border border-warning-light rounded-lg text-xs leading-relaxed font-sans text-neutral-800 dark:bg-amber-950/25 dark:border-amber-900 dark:text-amber-200">
                <AlertCircle className="h-4 w-4 text-warning-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Unresolved Compliance Alerts</div>
                  <div className="mt-0.5 text-neutral-600 dark:text-neutral-400">There are {activeRfp.complianceSummary.nonCompliant} non-compliant terms. Review the compliance matrix and draft mitigations or associate proper certifications.</div>
                </div>
              </div>
            )}

            {!predictorSettings.customPartnering && (
              <div className="flex items-start space-x-3 p-3 bg-info-light/30 border border-info-light rounded-lg text-xs leading-relaxed font-sans text-neutral-800 dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-200">
                <AlertCircle className="h-4 w-4 text-info-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Partnering Opportunity Identified</div>
                  <div className="mt-0.5 text-neutral-600 dark:text-neutral-400">You can gain a 5% pricing/eval credit by subcontracting with a WOSB/HubZone partner. Click the switch toggle above to simulate impact.</div>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3 p-3 bg-success-light/35 border border-success-light rounded-lg text-xs leading-relaxed font-sans text-neutral-800 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-200">
              <Target className="h-4 w-4 text-success shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Strong Technical Validation</div>
                <div className="mt-0.5 text-neutral-600 dark:text-neutral-400">Our container virtualization credentials and local Ollama pipeline mapping provides maximum capability coverage matching Sections 3 & 4.</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
