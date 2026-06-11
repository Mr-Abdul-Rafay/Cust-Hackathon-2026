import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  HelpCircle, 
  Sparkles, 
  Download, 
  Save, 
  Eye, 
  Edit2, 
  Send,
  Loader2,
  FileText
} from 'lucide-react';
import { useRfpStore } from '../store/rfpStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from 'react-hot-toast';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

export const ProposalEditor: React.FC = () => {
  const { rfps, activeRfpId, updateProposalDraft, simulateAiDraft } = useRfpStore();
  const activeRfp = rfps.find(r => r.id === activeRfpId);

  const [activeDraftId, setActiveDraftId] = useState<string>('');
  const [editorMode, setEditorMode] = useState<'edit' | 'preview'>('edit');
  
  // AI Copilot prompt state
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);

  const activeDraft = activeRfp?.proposalDrafts.find(d => d.id === activeDraftId) || activeRfp?.proposalDrafts[0];

  // Initialize draft selection
  useEffect(() => {
    if (activeRfp && activeRfp.proposalDrafts.length > 0 && !activeDraftId) {
      setActiveDraftId(activeRfp.proposalDrafts[0].id);
    }
  }, [activeRfp, activeDraftId]);

  if (!activeRfp || !activeDraft) {
    return (
      <Card className="p-8 text-center">
        <CardContent className="space-y-3 pt-6">
          <HelpCircle className="h-10 w-10 text-neutral-300 mx-auto" />
          <div className="text-sm font-semibold text-neutral-500 font-sans">No Active Proposal Selected</div>
          <div className="text-xs text-neutral-400 font-sans">Select a document in the sidebar or upload an RFP to edit proposal drafts.</div>
        </CardContent>
      </Card>
    );
  }

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateProposalDraft(activeRfp.id, activeDraft.id, e.target.value);
  };

  const handleApplyTemplate = (promptText: string) => {
    setCustomPrompt(promptText);
  };

  // Run AI Drafting Simulation
  const handleAiDraft = async () => {
    const prompt = customPrompt.trim();
    if (!prompt) {
      toast.error('Please input a prompt instructions or select a template.');
      return;
    }

    setIsAiGenerating(true);
    toast.loading('Llama 3.2 is generating response sections...', { id: 'ai-toast' });

    try {
      await simulateAiDraft(activeRfp.id, activeDraft.id, prompt, () => {
        // Since store handles streaming updates internally, UI will automatically update.
      });
      toast.success('AI suggestion successfully merged into draft!', { id: 'ai-toast' });
      setCustomPrompt('');
    } catch (err) {
      toast.error('AI draft generation failed.', { id: 'ai-toast' });
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Export proposal sections to Word DOCX
  const handleExportDocx = async () => {
    toast.loading('Exporting proposal to DOCX file...', { id: 'export-toast' });

    try {
      const docChildren: Paragraph[] = [];

      // Add main Title Page
      docChildren.push(
        new Paragraph({
          text: `PROPOSAL RESPONSE: ${activeRfp.title.toUpperCase()}`,
          heading: HeadingLevel.TITLE,
          spacing: { after: 120, before: 240 }
        }),
        new Paragraph({
          text: `Client: ${activeRfp.clientName}`,
          heading: HeadingLevel.HEADING_2,
          spacing: { after: 240 }
        }),
        new Paragraph({
          children: [
            new TextRun({
              text: `Generated on: ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`,
              italics: true
            })
          ],
          spacing: { after: 480 }
        })
      );

      // Iterate over each draft section and insert content
      activeRfp.proposalDrafts.forEach((draft) => {
        docChildren.push(
          new Paragraph({
            text: draft.title,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 }
          })
        );

        // Simple line parser for markdown-like display
        const lines = draft.content.split('\n');
        lines.forEach(line => {
          if (!line.trim()) return;
          if (line.startsWith('#')) return; // ignore duplicates titles

          docChildren.push(
            new Paragraph({
              text: line.replace(/^[*\s\-]+/, '').replace(/\*\*/g, ''), // clean bullets / bold formatting
              spacing: { after: 120 }
            })
          );
        });
      });

      const doc = new Document({
        sections: [{
          properties: {},
          children: docChildren
        }]
      });

      const blob = await Packer.toBlob(doc);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeRfp.title.replace(/\s+/g, '_')}_Proposal.docx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('Proposal exported successfully!', { id: 'export-toast' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to export DOCX.', { id: 'export-toast' });
    }
  };

  const templates = [
    {
      name: 'Expand Technical Scope',
      prompt: 'Draft an expansive technical architecture description matching Section 4.2 capabilities, listing high-availability containers and security protocols.'
    },
    {
      name: 'Integrate Quality ISO',
      prompt: 'Incorporate corporate compliance credentials, referencing our ISO 9001 and ISO 27001 certifications as evidence of continuous delivery standards.'
    },
    {
      name: 'Draft SLA Guarantees',
      prompt: 'Flesh out our response to Section 5 uptime SLA guidelines, guaranteeing 99.99% availability and describing redundancy architectures.'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Intro section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">AI Proposal Workspace</h2>
          <p className="text-sm text-neutral-500">Draft responses, test template inputs, and trigger streaming Llama 3.2 suggestions.</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleExportDocx} className="font-sans flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export to Word</span>
          </Button>
          <Button onClick={() => toast.success('Workspace autosaved to registry.')} className="font-sans flex items-center space-x-2">
            <Save className="h-4 w-4" />
            <span>Save Drafts</span>
          </Button>
        </div>
      </div>

      {/* Main workspace layout */}
      <div className="grid gap-6 lg:grid-cols-4 items-start">
        {/* Left column: Draft Sections List */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-sans">Proposal Outline</CardTitle>
            <CardDescription className="text-[10px]">Select section to edit.</CardDescription>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {activeRfp.proposalDrafts.map((draft) => (
              <button
                key={draft.id}
                onClick={() => setActiveDraftId(draft.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-all ${
                  draft.id === activeDraftId
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/20 dark:text-primary-300 font-medium'
                    : 'bg-transparent text-neutral-600 hover:bg-neutral-50 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-900/50'
                }`}
              >
                <div className="truncate flex items-center space-x-2">
                  <FileText className={`h-4 w-4 shrink-0 ${draft.id === activeDraftId ? 'text-primary-600' : 'text-neutral-400'}`} />
                  <span className="truncate text-xs font-sans">{draft.title}</span>
                </div>
                {draft.isStreaming && <Loader2 className="h-3 w-3 animate-spin text-primary-600 shrink-0 ml-1" />}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Middle: Markdown Editor & Previewer */}
        <Card className="lg:col-span-2 min-h-[500px] flex flex-col">
          <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800 flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-sm font-semibold font-sans">{activeDraft.title}</CardTitle>
              <CardDescription className="text-[10px]">Last Saved: {activeDraft.lastSaved}</CardDescription>
            </div>
            
            {/* Toggle Modes */}
            <div className="flex bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg">
              <button
                onClick={() => setEditorMode('edit')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer flex items-center space-x-1 ${
                  editorMode === 'edit'
                    ? 'bg-white text-neutral-800 shadow-sm dark:bg-neutral-900 dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                <Edit2 className="h-3 w-3" />
                <span className="font-sans">Editor</span>
              </button>
              <button
                onClick={() => setEditorMode('preview')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer flex items-center space-x-1 ${
                  editorMode === 'preview'
                    ? 'bg-white text-neutral-800 shadow-sm dark:bg-neutral-900 dark:text-white'
                    : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                <Eye className="h-3 w-3" />
                <span className="font-sans">Preview</span>
              </button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex flex-col relative min-h-[400px]">
            {editorMode === 'edit' ? (
              <textarea
                value={activeDraft.content}
                onChange={handleContentChange}
                disabled={activeDraft.isStreaming}
                className="w-full flex-1 p-6 resize-none focus:outline-none bg-transparent font-mono text-sm leading-relaxed text-neutral-800 dark:text-neutral-250 select-text outline-none border-0 min-h-[380px]"
                placeholder="# Input Title here..."
              />
            ) : (
              <div className="w-full flex-1 p-6 overflow-y-auto prose dark:prose-invert prose-sm font-sans max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-headings:font-sans select-text">
                <ReactMarkdown>{activeDraft.content}</ReactMarkdown>
              </div>
            )}
            {activeDraft.isStreaming && (
              <div className="absolute inset-0 bg-neutral-50/20 backdrop-blur-[1px] dark:bg-neutral-950/20 flex items-center justify-center pointer-events-none">
                <Badge variant="primary" className="flex items-center space-x-2 py-1.5 px-3 shadow-md animate-pulse">
                  <Sparkles className="h-3.5 w-3.5 text-primary-600 dark:text-primary-400 mr-1" />
                  <span>Streaming Llama Weights...</span>
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right column: AI Copilot Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3 border-b border-neutral-100 dark:border-neutral-800">
            <CardTitle className="text-sm font-semibold flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-primary-500" />
              <span>Llama Co-Writer</span>
            </CardTitle>
            <CardDescription className="text-[10px]">Contextual response drafting tool.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Custom Prompt Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-sans block">AI Instructions</label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Instruct Llama: e.g. Draft Section 2.1 incorporating our VA HL7 credentials..."
                className="w-full h-24 border border-neutral-300 dark:border-neutral-800 bg-surface rounded-lg p-2.5 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans"
              />
              <Button
                onClick={handleAiDraft}
                disabled={isAiGenerating}
                className="w-full text-xs font-sans flex items-center justify-center space-x-2"
              >
                {isAiGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Writing Section...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Draft Section with Llama</span>
                  </>
                )}
              </Button>
            </div>

            {/* Prompt Template Library */}
            <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-sans block">Llama Templates</span>
              <div className="space-y-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.name}
                    onClick={() => handleApplyTemplate(tpl.prompt)}
                    className="w-full text-left p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-850/30 transition-all block font-sans"
                  >
                    <div className="font-semibold text-neutral-800 dark:text-white flex items-center space-x-1.5">
                      <FileText className="h-3.5 w-3.5 text-primary-500" />
                      <span>{tpl.name}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                      {tpl.prompt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
