import { useState } from 'react';
import { 
  HelpCircle, 
  User, 
  Edit3, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  Layers
} from 'lucide-react';
import { useRfpStore, type ExtractedRequirement } from '../store/rfpStore';
import { useCapabilityStore } from '../store/capabilityStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'react-hot-toast';

export const Compliance: React.FC = () => {
  const { rfps, activeRfpId, updateRequirement } = useRfpStore();
  const { capabilities } = useCapabilityStore();
  const activeRfp = rfps.find(r => r.id === activeRfpId);

  // Modal editing states
  const [selectedReq, setSelectedReq] = useState<ExtractedRequirement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editStatus, setEditStatus] = useState<ExtractedRequirement['status']>('Compliant');
  const [editComments, setEditComments] = useState<string>('');
  const [editAssignee, setEditAssignee] = useState<string>('');
  const [editCapId, setEditCapId] = useState<string>('');

  if (!activeRfp) {
    return (
      <Card className="p-8 text-center">
        <CardContent className="space-y-3 pt-6">
          <HelpCircle className="h-10 w-10 text-neutral-300 mx-auto" />
          <div className="text-sm font-semibold text-neutral-500 font-sans">No Active Proposal Selected</div>
          <div className="text-xs text-neutral-400 font-sans">Select a document in the sidebar or upload an RFP to map compliance.</div>
        </CardContent>
      </Card>
    );
  }

  const handleOpenEdit = (req: ExtractedRequirement) => {
    setSelectedReq(req);
    setEditStatus(req.status);
    setEditComments(req.comments);
    setEditAssignee(req.assignedTo);
    setEditCapId(req.matchedCapabilityId || '');
    setIsModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedReq) return;

    updateRequirement(activeRfp.id, selectedReq.id, {
      status: editStatus,
      comments: editComments,
      assignedTo: editAssignee,
      matchedCapabilityId: editCapId || null
    });

    toast.success(`Updated Section ${selectedReq.section} evaluation successfully.`);
    setIsModalOpen(false);
    setSelectedReq(null);
  };

  // Get status icon
  const getStatusIcon = (status: ExtractedRequirement['status']) => {
    switch (status) {
      case 'Compliant':
        return <CheckCircle className="h-4 w-4 text-success mr-1.5 shrink-0" />;
      case 'Partial':
        return <AlertTriangle className="h-4 w-4 text-warning-dark dark:text-warning mr-1.5 shrink-0" />;
      case 'Non-Compliant':
        return <XCircle className="h-4 w-4 text-error mr-1.5 shrink-0" />;
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Intro section */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">Compliance Matrix Assessor</h2>
        <p className="text-sm text-neutral-500">Cross-reference RFP specifications against corporate capabilities and assign responsibility owners.</p>
      </div>

      {/* Compliance Overview Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-neutral-50/50 dark:bg-neutral-900/40">
          <CardContent className="pt-6">
            <div className="text-xs text-neutral-500 uppercase tracking-wider font-semibold font-sans">Total Parsed Requirements</div>
            <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
              {activeRfp.complianceSummary.total}
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-success/5 border-success/10">
          <CardContent className="pt-6">
            <div className="text-xs text-success-dark dark:text-success uppercase tracking-wider font-semibold font-sans">Fully Compliant</div>
            <div className="text-2xl font-bold text-success-dark dark:text-white mt-1">
              {activeRfp.complianceSummary.compliant}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-warning/5 border-warning/10">
          <CardContent className="pt-6">
            <div className="text-xs text-warning-dark dark:text-warning uppercase tracking-wider font-semibold font-sans">Partially Compliant</div>
            <div className="text-2xl font-bold text-warning-dark dark:text-white mt-1">
              {activeRfp.complianceSummary.partial}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-error/5 border-error/10">
          <CardContent className="pt-6">
            <div className="text-xs text-error-dark dark:text-error uppercase tracking-wider font-semibold font-sans">Non-Compliant</div>
            <div className="text-2xl font-bold text-error-dark dark:text-white mt-1">
              {activeRfp.complianceSummary.nonCompliant}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Matrix Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Requirements Mapping</CardTitle>
          <CardDescription>Verify matching credentials, override assessment results, and attach technical reasoning comments.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">Section</TableHead>
                <TableHead className="w-[80px]">Type</TableHead>
                <TableHead className="max-w-xs">RFP Target Specification</TableHead>
                <TableHead className="w-[150px]">Match Status</TableHead>
                <TableHead>Matched Capability Credential</TableHead>
                <TableHead className="w-[130px]">Assignee</TableHead>
                <TableHead className="w-[90px] text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeRfp.extractedRequirements.map((req) => {
                const matchedCap = capabilities.find(c => c.id === req.matchedCapabilityId);
                return (
                  <TableRow key={req.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors">
                    {/* Section Identifier */}
                    <TableCell className="font-semibold text-xs font-sans text-primary-600 dark:text-primary-400">
                      {req.section}
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <Badge variant="outline" className="text-[9px] uppercase tracking-wider font-sans bg-neutral-50 dark:bg-neutral-800">
                        {req.category}
                      </Badge>
                    </TableCell>

                    {/* Text */}
                    <TableCell className="text-xs leading-relaxed max-w-xs select-text font-sans">
                      {req.text}
                    </TableCell>

                    {/* Status badge */}
                    <TableCell>
                      <div className="flex items-center text-xs font-semibold font-sans">
                        {getStatusIcon(req.status)}
                        <span className={
                          req.status === 'Compliant' ? 'text-success' :
                          req.status === 'Partial' ? 'text-warning-dark dark:text-warning' :
                          'text-error'
                        }>
                          {req.status}
                        </span>
                      </div>
                    </TableCell>

                    {/* Linked Capability */}
                    <TableCell className="text-xs max-w-xs truncate font-sans text-neutral-600 dark:text-neutral-400">
                      {matchedCap ? (
                        <div className="flex items-center space-x-1.5 text-primary-700 dark:text-primary-300 font-medium bg-primary-50/55 dark:bg-primary-950/20 px-2 py-1 rounded-md max-w-fit truncate">
                          <Layers className="h-3.5 w-3.5 shrink-0 text-primary-500" />
                          <span className="truncate">{matchedCap.title}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-400 italic">No corporate link - AI searching...</span>
                      )}
                    </TableCell>

                    {/* Assigned To */}
                    <TableCell className="text-xs text-neutral-500 font-sans">
                      <div className="flex items-center space-x-1.5 truncate">
                        <User className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                        <span className="truncate">{req.assignedTo}</span>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <Button 
                        onClick={() => handleOpenEdit(req)}
                        variant="ghost" 
                        size="sm" 
                        className="h-8 p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span className="sr-only">Edit Mapping</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Assessor Override Dialog Dialog */}
      {selectedReq && (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold font-sans">Override Assessor Mapping</DialogTitle>
              <DialogDescription className="text-xs">
                Manually adjust compliance details for Section {selectedReq.section}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* Req Info Text */}
              <div className="bg-neutral-50 dark:bg-neutral-850 p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 text-xs">
                <div className="font-semibold text-neutral-500 uppercase tracking-wider font-sans text-[10px]">Specification Requirements</div>
                <div className="mt-1 text-neutral-800 dark:text-neutral-200 font-sans leading-relaxed">
                  {selectedReq.text}
                </div>
              </div>

              {/* Status Picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 font-sans block">Compliance Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Compliant', 'Partial', 'Non-Compliant'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEditStatus(status)}
                      className={`py-2 px-3 border rounded-lg text-xs font-semibold font-sans flex items-center justify-center transition-all cursor-pointer ${
                        editStatus === status
                          ? status === 'Compliant' ? 'bg-success-light/40 border-success text-success-dark font-bold' :
                            status === 'Partial' ? 'bg-warning-light/40 border-warning text-warning-dark font-bold' :
                            'bg-error-light/40 border-error text-error-dark font-bold'
                          : 'bg-transparent border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-400'
                      }`}
                    >
                      {getStatusIcon(status)}
                      <span>{status}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Matched Capability Dropdown linking capabilityStore */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 font-sans block">Link Corporate Capability</label>
                <select
                  value={editCapId}
                  onChange={(e) => setEditCapId(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-800 bg-surface rounded-lg p-2 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans"
                >
                  <option value="">-- No Capability Linked --</option>
                  {capabilities.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.category}] {c.title.length > 50 ? `${c.title.substring(0, 47)}...` : c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Owner Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 font-sans block">Assigned Owner</label>
                <input
                  type="text"
                  value={editAssignee}
                  onChange={(e) => setEditAssignee(e.target.value)}
                  className="w-full border border-neutral-300 dark:border-neutral-800 bg-surface rounded-lg p-2 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans"
                  placeholder="Employee Name"
                />
              </div>

              {/* Comments Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 font-sans block">Assessor Notes / Comments</label>
                <textarea
                  value={editComments}
                  onChange={(e) => setEditComments(e.target.value)}
                  className="w-full h-20 border border-neutral-300 dark:border-neutral-800 bg-surface rounded-lg p-2 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans"
                  placeholder="Justify mapping or describe mitigations..."
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="font-sans text-xs">
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} className="font-sans text-xs">
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
