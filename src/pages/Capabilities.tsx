import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar,
  Filter
} from 'lucide-react';
import { useCapabilityStore, type Capability } from '../store/capabilityStore';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { toast } from 'react-hot-toast';

// Zod Schema for validation
const capabilitySchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  category: z.enum(['Technical', 'Compliance', 'Past Performance', 'Security', 'Team']),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' })
});

type CapabilityFormValues = z.infer<typeof capabilitySchema>;

export const Capabilities: React.FC = () => {
  const { capabilities, addCapability, deleteCapability, updateCapability } = useCapabilityStore();
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingCap, setEditingCap] = useState<Capability | null>(null);

  // React Hook Form Configuration
  const { 
    register, 
    handleSubmit, 
    reset, 
    formState: { errors } 
  } = useForm<CapabilityFormValues>({
    resolver: zodResolver(capabilitySchema),
    defaultValues: {
      title: '',
      category: 'Technical',
      description: ''
    }
  });

  const categories = ['All', 'Technical', 'Compliance', 'Past Performance', 'Security', 'Team'];

  const filteredCapabilities = capabilities.filter(cap => 
    filterCategory === 'All' || cap.category === filterCategory
  );

  const handleOpenAddDialog = () => {
    setEditingCap(null);
    reset({
      title: '',
      category: 'Technical',
      description: ''
    });
    setIsDialogOpen(true);
  };

  const handleOpenEditDialog = (cap: Capability) => {
    setEditingCap(cap);
    reset({
      title: cap.title,
      category: cap.category,
      description: cap.description
    });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: CapabilityFormValues) => {
    if (editingCap) {
      updateCapability(editingCap.id, data);
      toast.success('Capability credential updated successfully.');
    } else {
      addCapability(data);
      toast.success('New capability credential added to libraries database.');
    }
    setIsDialogOpen(false);
    reset();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}" from libraries registry?`)) {
      deleteCapability(id);
      toast.success('Credential deleted successfully.');
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Intro section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white font-sans m-0">Credentials & Capabilities Library</h2>
          <p className="text-sm text-neutral-500">Manage your company past performance case studies, employees resumes, and security certifications used to justify RFP compliance.</p>
        </div>
        <Button onClick={handleOpenAddDialog} className="font-sans flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Add New Capability</span>
        </Button>
      </div>

      {/* Category filters */}
      <div className="flex items-center space-x-2 border-b border-neutral-200 dark:border-neutral-800 pb-4 overflow-x-auto">
        <Filter className="h-4 w-4 text-neutral-500 mr-2 shrink-0" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer font-sans whitespace-nowrap ${
              filterCategory === cat
                ? 'bg-primary-600 border-primary-650 text-white shadow-sm'
                : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Capabilities List Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCapabilities.map((cap) => (
          <Card key={cap.id} className="flex flex-col justify-between hover:shadow-premium-hover transition-all">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <Badge 
                  variant={
                    cap.category === 'Security' ? 'destructive' :
                    cap.category === 'Compliance' ? 'success' :
                    cap.category === 'Past Performance' ? 'info' :
                    cap.category === 'Team' ? 'secondary' :
                    'primary'
                  }
                  className="font-sans text-[9px] uppercase tracking-wider"
                >
                  {cap.category}
                </Badge>
                <div className="flex space-x-1">
                  <button 
                    onClick={() => handleOpenEditDialog(cap)}
                    className="p-1 rounded text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 transition-all cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(cap.id, cap.title)}
                    className="p-1 rounded text-neutral-400 hover:bg-neutral-100 hover:text-error dark:hover:bg-neutral-800 transition-all cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <CardTitle className="text-sm font-semibold text-neutral-900 dark:text-white mt-3 leading-snug line-clamp-2">
                {cap.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between pt-0">
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-5 select-text font-sans">
                {cap.description}
              </p>
              
              <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-850 flex items-center justify-between text-[10px] text-neutral-400">
                <span className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span className="font-sans">Updated: {cap.lastUpdated}</span>
                </span>
                <span className="font-sans font-bold uppercase tracking-wider text-[8px] bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.2 rounded">
                  ID: {cap.id.toUpperCase()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredCapabilities.length === 0 && (
          <div className="col-span-full py-12 text-center text-neutral-400 font-sans text-xs">
            No capability credentials found matching this filter category.
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold font-sans">
              {editingCap ? 'Modify Capability Credential' : 'Add Corporate Capability'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Fill in details to feed into the AI compliance indexing model database.
            </DialogDescription>
          </DialogHeader>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-500 font-sans block">Credential Title / Name</label>
              <input
                type="text"
                {...register('title')}
                className={`w-full border rounded-lg p-2.5 text-xs text-neutral-850 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white dark:bg-neutral-900 ${
                  errors.title ? 'border-error' : 'border-neutral-300 dark:border-neutral-800'
                }`}
                placeholder="e.g. SOC 2 Type II System Compliance Security Policies"
              />
              {errors.title && (
                <span className="text-[10px] text-error font-sans block font-semibold">{errors.title.message}</span>
              )}
            </div>

            {/* Category selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-500 font-sans block">Classification Category</label>
              <select
                {...register('category')}
                className="w-full border border-neutral-300 dark:border-neutral-800 bg-surface rounded-lg p-2 text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 font-sans dark:bg-neutral-900"
              >
                <option value="Technical">Technical (Development/Infra)</option>
                <option value="Compliance">Compliance (ISO/Audit Standards)</option>
                <option value="Security">Security (Cyber/FedRAMP/Controls)</option>
                <option value="Past Performance">Past Performance (Case Studies)</option>
                <option value="Team">Team (Staff Resumes/Experience)</option>
              </select>
            </div>

            {/* Description textarea */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-500 font-sans block">Capability Proof Detail (Context)</label>
              <textarea
                {...register('description')}
                className={`w-full h-32 border rounded-lg p-2.5 text-xs text-neutral-805 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white dark:bg-neutral-900 ${
                  errors.description ? 'border-error' : 'border-neutral-300 dark:border-neutral-800'
                }`}
                placeholder="Describe your credentials or past performance details in depth. The Ollama engine will extract terms here to match compliance checklist specifications."
              />
              {errors.description && (
                <span className="text-[10px] text-error font-sans block font-semibold">{errors.description.message}</span>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="font-sans text-xs">
                Cancel
              </Button>
              <Button type="submit" className="font-sans text-xs">
                {editingCap ? 'Save Changes' : 'Register Credential'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
