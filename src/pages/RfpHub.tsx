import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  UploadCloud, 
  FileText, 
  Loader2, 
  AlertCircle, 
  Eye, 
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useRfpStore } from '../store/rfpStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'react-hot-toast';

export const RfpHub: React.FC = () => {
  const { rfps, activeRfpId, setActiveRfpId, simulateUploadAndParse } = useRfpStore();
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parsingFileName, setParsingFileName] = useState<string>('');
  
  const activeRfp = rfps.find(r => r.id === activeRfpId);

  // File Drop Handle
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx') && !file.name.endsWith('.txt')) {
      toast.error('Unsupported file format. Please upload PDF, DOCX, or TXT.');
      return;
    }

    setIsParsing(true);
    setParsingFileName(file.name);
    toast.loading(`AI is parsing & analyzing ${file.name}...`, { id: 'parsing-toast' });

    try {
      await simulateUploadAndParse(file);
      toast.success('RFP document parsed and compliance mapped successfully!', { id: 'parsing-toast' });
    } catch (err) {
      toast.error('Failed to parse document.', { id: 'parsing-toast' });
    } finally {
      setIsParsing(false);
    }
  }, [simulateUploadAndParse]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    }
  });

  return (
    <div className="space-y-6">
      {/* Intro section */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">RFP Document Hub</h2>
        <p className="text-sm text-neutral-500">Upload RFPs and let Llama 3.2 parse requirements, schedule milestones, and inspect critical terms.</p>
      </div>

      {/* Main split dashboard view */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Upload Widget & Saved Document List */}
        <div className="lg:col-span-1 space-y-6">
          {/* Upload Widget */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Upload New RFP</CardTitle>
              <CardDescription>Drag and drop proposal files to extract metadata.</CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                {...getRootProps()} 
                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                  isDragActive 
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/10' 
                    : 'border-neutral-300 hover:border-primary-500 dark:border-neutral-800 dark:hover:border-neutral-700'
                }`}
              >
                <input {...getInputProps()} />
                {isParsing ? (
                  <div className="py-4 flex flex-col items-center space-y-3">
                    <Loader2 className="h-10 w-10 text-primary-500 animate-spin" />
                    <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 font-sans">AI Extraction In Progress...</div>
                    <div className="text-[10px] text-neutral-400 truncate max-w-[180px]">{parsingFileName}</div>
                  </div>
                ) : (
                  <div className="py-4 flex flex-col items-center space-y-3">
                    <div className="p-3 bg-neutral-100 dark:bg-neutral-800 rounded-full text-neutral-500 dark:text-neutral-400">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <div className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                      <span className="text-primary-600 font-semibold dark:text-primary-400">Click to upload</span> or drag & drop
                    </div>
                    <div className="text-[10px] text-neutral-400 font-sans">Supports PDF, DOCX, TXT (Max 20MB)</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Document list */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Document Registry</CardTitle>
              <CardDescription>Select a document to inspect details.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-[350px] overflow-y-auto">
                {rfps.map((rfp) => (
                  <button
                    key={rfp.id}
                    onClick={() => setActiveRfpId(rfp.id)}
                    className={`w-full flex items-center justify-between p-4 text-left transition-all ${
                      rfp.id === activeRfpId
                        ? 'bg-neutral-100 dark:bg-neutral-800'
                        : 'bg-transparent hover:bg-neutral-50 dark:hover:bg-neutral-900/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3 truncate">
                      <div className={`p-2 rounded-lg ${
                        rfp.id === activeRfpId 
                          ? 'bg-primary-600 text-white shadow-sm' 
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500'
                      }`}>
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate font-sans">
                          {rfp.title}
                        </div>
                        <div className="text-[10px] text-neutral-400 truncate mt-0.5 font-sans">
                          {rfp.clientName}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-400 shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: PDF Preview / Extracted Requirements */}
        <div className="lg:col-span-2 space-y-6">
          {activeRfp ? (
            <div className="grid gap-6 md:grid-cols-2">
              {/* Document Preview Panel */}
              <Card className="flex flex-col h-[520px]">
                <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800 flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-sm font-semibold flex items-center space-x-2">
                      <Eye className="h-4 w-4 text-neutral-500" />
                      <span>RFP Document Reader</span>
                    </CardTitle>
                    <CardDescription className="text-[11px] truncate max-w-[200px]">
                      {activeRfp.title}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="font-sans text-[10px] bg-neutral-50 dark:bg-neutral-800 border-neutral-200">
                    PDF Preview (Mocked)
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1 bg-neutral-100 dark:bg-neutral-950 p-6 overflow-y-auto flex flex-col justify-between">
                  {/* Styled Mock PDF page representation */}
                  <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md rounded-lg p-6 flex-1 flex flex-col text-neutral-700 dark:text-neutral-300">
                    {/* PDF Header mockup */}
                    <div className="border-b border-neutral-100 dark:border-neutral-800 pb-3 flex justify-between items-center text-[10px] text-neutral-400 font-sans uppercase font-medium">
                      <span>RFP-SOL-{activeRfp.id.toUpperCase()}</span>
                      <span>Page 1 of 4</span>
                    </div>

                    {/* PDF Title */}
                    <div className="mt-4 text-sm font-bold text-neutral-800 dark:text-white font-sans uppercase">
                      REQUEST FOR PROPOSAL - SECTION 3 & 4
                    </div>
                    <div className="text-[9px] text-neutral-400 font-sans mt-0.5">
                      Client: {activeRfp.clientName}
                    </div>

                    {/* Mock PDF Content text */}
                    <div className="mt-4 flex-1 text-xs space-y-3 leading-relaxed select-text font-serif">
                      <p>
                        <strong>3.0 GENERAL SYSTEM OVERVIEW</strong>
                      </p>
                      <p>
                        The contractor shall design, develop, deploy, and maintain an enterprise platform for telemetry aggregation. The vendor must show compliance with security guidelines, local processing rules, and operational stability SLA targets.
                      </p>
                      <p>
                        <strong>3.1 SECURITY CONTROLS</strong>
                      </p>
                      <p className="bg-primary-50/50 dark:bg-primary-950/20 border-l-2 border-primary-500 p-2 font-sans text-[11px] rounded-r-md">
                        <em>Extract Ref Sec 3.1.2:</em> The platform must enforce multi-factor authentication (MFA) and integrate directly with federal PIV/CAC card infrastructure for single sign-on.
                      </p>
                      <p>
                        <strong>4.0 TECHNICAL SCOPE OF WORK</strong>
                      </p>
                      <p className="bg-primary-50/50 dark:bg-primary-950/20 border-l-2 border-primary-500 p-2 font-sans text-[11px] rounded-r-md">
                        <em>Extract Ref Sec 4.2.1:</em> The vendor should provide machine learning utilities capable of ingestion of real-time smart grid sensor telemetry.
                      </p>
                    </div>

                    {/* PDF Footer mockup */}
                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 text-[10px] text-neutral-400 font-sans text-center">
                      CONFIDENTIAL - GOVERNED BY NDA
                    </div>
                  </div>

                  {/* Document stats badge */}
                  <div className="mt-4 flex items-center justify-between text-xs text-neutral-500">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="font-sans">Deadline: {activeRfp.deadline}</span>
                    </div>
                    <div className="font-sans font-semibold text-primary-600 dark:text-primary-400">
                      Budget: {activeRfp.budget}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Requirement Extractions List */}
              <Card className="flex flex-col h-[520px]">
                <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800 flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-sm font-semibold flex items-center space-x-2">
                      <Layers className="h-4 w-4 text-neutral-500" />
                      <span>Extracted Requirements</span>
                    </CardTitle>
                    <CardDescription className="text-[11px]">
                      AI-identified terms to assess.
                    </CardDescription>
                  </div>
                  <Badge variant="primary" className="font-sans text-[10px]">
                    {activeRfp.complianceSummary.total} Total
                  </Badge>
                </CardHeader>
                <CardContent className="flex-1 p-0 overflow-y-auto">
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {activeRfp.extractedRequirements.map((req) => (
                      <div key={req.id} className="p-4 space-y-2 hover:bg-neutral-50/50 dark:hover:bg-neutral-850/20 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider font-sans bg-primary-50 dark:bg-primary-950 px-2 py-0.5 rounded">
                            {req.section}
                          </span>
                          <Badge 
                            variant={
                              req.status === 'Compliant' ? 'success' :
                              req.status === 'Partial' ? 'warning' :
                              'destructive'
                            }
                            className="font-sans text-[9px] scale-90 origin-right"
                          >
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-neutral-800 dark:text-neutral-200 font-sans leading-relaxed">
                          {req.text}
                        </p>
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-1">
                          <span className="font-sans truncate max-w-[130px]">Assignee: {req.assignedTo.split(' ')[0]}</span>
                          <span className="font-sans text-neutral-500 bg-neutral-100 dark:bg-neutral-850 px-1.5 py-0.2 rounded uppercase tracking-widest text-[8px] font-bold">
                            {req.category}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="h-[520px] flex items-center justify-center text-center">
              <CardContent className="space-y-3">
                <AlertCircle className="h-10 w-10 text-neutral-300 mx-auto" />
                <div className="text-sm font-semibold text-neutral-500 font-sans">No Document Loaded</div>
                <div className="text-xs text-neutral-400 font-sans">Please select an RFP from the registry or upload a new one.</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
