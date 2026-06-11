import { create } from 'zustand';

export interface Capability {
  id: string;
  title: string;
  category: 'Technical' | 'Compliance' | 'Past Performance' | 'Security' | 'Team';
  description: string;
  lastUpdated: string;
}

interface CapabilityState {
  capabilities: Capability[];
  addCapability: (capability: Omit<Capability, 'id' | 'lastUpdated'>) => void;
  updateCapability: (id: string, capability: Partial<Capability>) => void;
  deleteCapability: (id: string) => void;
}

const initialCapabilities: Capability[] = [
  {
    id: 'cap-1',
    title: 'NIST SP 800-171 & Cybersecurity Maturity Model Certification (CMMC) Level 2 Compliance',
    category: 'Security',
    description: 'Full alignment with DFARS 252.204-7012. Our secure cloud infrastructure is audited annually and achieves Level 2 CMMC certification for handling Controlled Unclassified Information (CUI). Complete incident response and security logging pipelines.',
    lastUpdated: '2026-04-12'
  },
  {
    id: 'cap-2',
    title: 'ISO 9001:2015 & ISO 27001:2022 Certified Quality and Security Management System',
    category: 'Compliance',
    description: 'Certified processes for project delivery, threat modeling, data classification, and continuous risk assessment. Every delivery team operates under strict change control, automated QA auditing, and zero-trust data boundaries.',
    lastUpdated: '2026-05-01'
  },
  {
    id: 'cap-3',
    title: 'High-Performance Kubernetes Multi-Cloud Deployment & Operations',
    category: 'Technical',
    description: 'Deep engineering experience building high-availability, containerized microservices across AWS (EKS), GCP (GKE), and on-premise environments. Includes automated CI/CD pipelines, GitOps configurations via ArgoCD, and Istio service mesh implementations.',
    lastUpdated: '2026-03-25'
  },
  {
    id: 'cap-4',
    title: 'Custom Large Language Model Fine-tuning, RAG, and Local Deployment Solutions',
    category: 'Technical',
    description: 'Proven capability to train, quantize, and deploy local open-weight models (Llama, Mistral) on dedicated hardware. Specialization in high-recall Retrieval-Augmented Generation (RAG) with vector databases (Qdrant, pgvector) and strict enterprise context filtering.',
    lastUpdated: '2026-05-15'
  },
  {
    id: 'cap-5',
    title: 'U.S. Department of Veterans Affairs - Healthcare API Modernization (Case Study)',
    category: 'Past Performance',
    description: 'Successfully re-architected legacy electronic medical record integrations into HL7 FHIR standard compliant REST APIs. Handled over 15M transactions per day, reducing latency by 42% and achieving 99.99% uptime SLA.',
    lastUpdated: '2026-01-10'
  },
  {
    id: 'cap-6',
    title: 'Dedicated AI & Machine Learning Engineering Practice',
    category: 'Team',
    description: 'A dedicated team of 15 senior ML engineers, data scientists, and MLOps professionals, including 6 PhD graduates. Capabilities include custom model optimization, pipeline scheduling, model evaluation, and compliance auditing.',
    lastUpdated: '2026-06-02'
  }
];

export const useCapabilityStore = create<CapabilityState>((set) => ({
  capabilities: initialCapabilities,
  addCapability: (cap) => set((state) => ({
    capabilities: [
      ...state.capabilities,
      {
        ...cap,
        id: `cap-${Date.now()}`,
        lastUpdated: new Date().toISOString().split('T')[0]
      }
    ]
  })),
  updateCapability: (id, updatedCap) => set((state) => ({
    capabilities: state.capabilities.map((cap) => 
      cap.id === id ? { ...cap, ...updatedCap, lastUpdated: new Date().toISOString().split('T')[0] } : cap
    )
  })),
  deleteCapability: (id) => set((state) => ({
    capabilities: state.capabilities.filter((cap) => cap.id !== id)
  }))
}));
