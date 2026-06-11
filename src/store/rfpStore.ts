import { create } from 'zustand';

export interface ExtractedRequirement {
  id: string;
  section: string;
  text: string;
  category: 'Security' | 'Technical' | 'Compliance' | 'Financial';
  status: 'Compliant' | 'Partial' | 'Non-Compliant';
  comments: string;
  assignedTo: string;
  matchedCapabilityId: string | null;
}

export interface ProposalDraft {
  id: string;
  title: string;
  content: string;
  lastSaved: string;
  isStreaming?: boolean;
}

export interface PredictorSettings {
  pricingScore: number;      // weight / rating
  capabilityScore: number;
  experienceScore: number;
  slaScore: number;
  customPartnering: boolean;  // toggle for joint venture bump
}

export interface RFP {
  id: string;
  title: string;
  clientName: string;
  budget: string;
  deadline: string;
  status: 'Parsing' | 'Drafting' | 'Review' | 'Submitted';
  complianceSummary: {
    compliant: number;
    partial: number;
    nonCompliant: number;
    total: number;
  };
  winProbability: number;
  extractedRequirements: ExtractedRequirement[];
  proposalDrafts: ProposalDraft[];
  predictorSettings: PredictorSettings;
}

interface RFPState {
  rfps: RFP[];
  activeRfpId: string | null;
  setActiveRfpId: (id: string | null) => void;
  addRfp: (rfp: RFP) => void;
  updateRequirement: (rfpId: string, reqId: string, updates: Partial<ExtractedRequirement>) => void;
  updatePredictorSettings: (rfpId: string, settings: Partial<PredictorSettings>) => void;
  updateProposalDraft: (rfpId: string, draftId: string, content: string) => void;
  simulateAiDraft: (rfpId: string, draftId: string, promptText: string, onProgress?: (text: string) => void) => Promise<void>;
  simulateUploadAndParse: (file: File) => Promise<string>;
}

const initialRFPs: RFP[] = [
  {
    id: 'rfp-1',
    title: 'Department of Energy - Secure Grid Analytics Platform Upgrade',
    clientName: 'U.S. Department of Energy (DOE)',
    budget: '$4,200,000',
    deadline: '2026-07-15',
    status: 'Drafting',
    complianceSummary: { compliant: 5, partial: 2, nonCompliant: 1, total: 8 },
    winProbability: 76,
    predictorSettings: {
      pricingScore: 80,
      capabilityScore: 85,
      experienceScore: 75,
      slaScore: 90,
      customPartnering: false
    },
    extractedRequirements: [
      {
        id: 'req-1-1',
        section: 'Sec 3.1.2 - Identity Management',
        text: 'The platform must enforce multi-factor authentication (MFA) and integrate directly with federal PIV/CAC card infrastructure for single sign-on.',
        category: 'Security',
        status: 'Compliant',
        comments: 'Fully supported via NIST compliance and federated SAML config.',
        assignedTo: 'Sarah Connor (Security Architect)',
        matchedCapabilityId: 'cap-1'
      },
      {
        id: 'req-1-2',
        section: 'Sec 3.4.5 - Cloud Sovereignty',
        text: 'All data in transit and at rest must reside within FedRAMP High designated sovereign US regions.',
        category: 'Security',
        status: 'Compliant',
        comments: 'Host infrastructure will run in AWS GovCloud (US-West) which is FedRAMP High approved.',
        assignedTo: 'Sarah Connor (Security Architect)',
        matchedCapabilityId: 'cap-1'
      },
      {
        id: 'req-1-3',
        section: 'Sec 4.2.1 - Predictive Modeling',
        text: 'The vendor should provide machine learning utilities capable of ingestion of real-time smart grid sensor telemetry (up to 10k messages/sec) and forecasting anomalies.',
        category: 'Technical',
        status: 'Compliant',
        comments: 'Supported using our Kubernetes-managed PyTorch/Llama pipelines and Apache Kafka ingest layer.',
        assignedTo: 'Marcus Vance (ML Lead)',
        matchedCapabilityId: 'cap-4'
      },
      {
        id: 'req-1-4',
        section: 'Sec 4.5.3 - Scalable Storage',
        text: 'Sensor metadata must be stored in an audited, encrypted relational database supporting audit logs and row-level access control policies.',
        category: 'Technical',
        status: 'Compliant',
        comments: 'Leverages PostgreSQL with pgvector, TDE, and RLS enabled by default.',
        assignedTo: 'Marcus Vance (ML Lead)',
        matchedCapabilityId: 'cap-3'
      },
      {
        id: 'req-1-5',
        section: 'Sec 5.1.1 - Past Performance',
        text: 'The bidder must document at least two past performances within the last 3 years of deploying secure API registries handling >10M requests daily for federal clients.',
        category: 'Compliance',
        status: 'Partial',
        comments: 'We have one solid Department of Veterans Affairs HL7 API case study matching this profile. We need to detail a secondary commercial deployment to supplement.',
        assignedTo: 'David Miller (Proposal Director)',
        matchedCapabilityId: 'cap-5'
      },
      {
        id: 'req-1-6',
        section: 'Sec 5.3.2 - Response Uptime SLA',
        text: 'The contractor shall commit to a 99.99% system availability SLA with credits for downtime exceeding 4 minutes per calendar month.',
        category: 'Compliance',
        status: 'Compliant',
        comments: 'Supported by our active-active multi-region Kubernetes deployments which average 99.995% availability.',
        assignedTo: 'Elena Rostova (Infrastructure Architect)',
        matchedCapabilityId: 'cap-3'
      },
      {
        id: 'req-1-7',
        section: 'Sec 6.2.0 - Local Deployment',
        text: 'AI reasoning pipelines must operate completely air-gapped on physical hardware provided by the agency, without sending data to external API providers.',
        category: 'Technical',
        status: 'Compliant',
        comments: 'Supported via our local Ollama/Llama 3.2 deployment blueprints using private server clusters.',
        assignedTo: 'Marcus Vance (ML Lead)',
        matchedCapabilityId: 'cap-4'
      },
      {
        id: 'req-1-8',
        section: 'Sec 7.1.1 - Partnering & Minority Small Business Target',
        text: 'Preference (up to a 5% evaluation credit) is granted to teams that partner with a certified HubZone or Woman-Owned Small Business (WOSB).',
        category: 'Financial',
        status: 'Non-Compliant',
        comments: 'Currently bidding as a sole prime. We have no WOSB/HubZone partner signed. We should recruit a subcontractor to secure this 5% credit.',
        assignedTo: 'David Miller (Proposal Director)',
        matchedCapabilityId: null
      }
    ],
    proposalDrafts: [
      {
        id: 'draft-1-1',
        title: 'Executive Summary',
        content: '# Executive Summary\n\n### 1.1 Project Overview\nOur proposed solution for the **Department of Energy\'s Secure Grid Analytics Platform** introduces a highly resilient, containerized analytics platform utilizing advanced machine learning pipelines. By deploying locally on DOE sovereign servers, we guarantee compliance with grid privacy requirements while accelerating grid fault prediction.\n\n### 1.2 Our Value Proposition\n* **Proven Uptime:** Active-active multi-region Kubernetes deployment architecture guaranteeing **99.99% SLA availability**.\n* **Local AI Reasoning:** Secure, air-gapped integration using Llama 3.2 models managed via local hardware infrastructure, eliminating data leaks.\n* **Federal Rigor:** Engineered on base images matching **NIST SP 800-171** security controls.',
        lastSaved: '2026-06-10 18:24'
      },
      {
        id: 'draft-1-2',
        title: 'Technical Approach - Local AI Processing',
        content: '# Technical Approach - Local AI Processing\n\n### 2.1 Air-Gapped Reasoning Model Architecture\nWe deploy private model weights using local containerization engines optimized for NVIDIA hardware. The inference layer interacts with grid telemetries through private VPC endpoints, ensuring zero external exposure.\n\n[DRAFT PENDING - Run AI Suggestion to expand capabilities context]',
        lastSaved: '2026-06-11 10:15'
      },
      {
        id: 'draft-1-3',
        title: 'Past Performance & Credentials',
        content: '# Past Performance & Credentials\n\n### 3.1 Relevant Engagements\nWe outline our technical engagement with the **Department of Veterans Affairs (VA)**, where we modernized electronic medical registry systems into REST APIs. This application routinely operates under heavy volume, managing over 15,000,000 database operations daily under stringent HIPAA and federal security standards.',
        lastSaved: '2026-06-11 12:45'
      }
    ]
  },
  {
    id: 'rfp-2',
    title: 'Metropolitan Transit Authority - Smart Ticketing Integration RFP',
    clientName: 'Metropolitan Transit Authority (MTA)',
    budget: '$1,850,000',
    deadline: '2026-08-30',
    status: 'Parsing',
    complianceSummary: { compliant: 3, partial: 1, nonCompliant: 0, total: 4 },
    winProbability: 62,
    predictorSettings: {
      pricingScore: 60,
      capabilityScore: 70,
      experienceScore: 50,
      slaScore: 80,
      customPartnering: false
    },
    extractedRequirements: [
      {
        id: 'req-2-1',
        section: 'Sec 1.2 - Mobile NFC Core',
        text: 'The ticketing terminals must parse NFC ticketing tokens from both iOS Wallet and Google Wallet within 300 milliseconds.',
        category: 'Technical',
        status: 'Compliant',
        comments: 'Supported via our standard NFC reader SDK which averages 180ms parse times.',
        assignedTo: 'Alex Rodriguez (NFC Tech Lead)',
        matchedCapabilityId: null
      },
      {
        id: 'req-2-2',
        section: 'Sec 2.5 - Encryption Standards',
        text: 'All transit ticket metadata must be hashed using SHA-256 and stored in AES-256 GCM encrypted databases.',
        category: 'Security',
        status: 'Compliant',
        comments: 'Default database encryption scheme matches these guidelines.',
        assignedTo: 'Sarah Connor (Security Architect)',
        matchedCapabilityId: 'cap-1'
      },
      {
        id: 'req-2-3',
        section: 'Sec 3.1 - Fleet Deployment Experience',
        text: 'The bidding vendor must show past deployments serving transit agency fleets of over 500 active vehicles.',
        category: 'Compliance',
        status: 'Partial',
        comments: 'Our largest transit client currently operates 350 buses. We should leverage our custom cluster scaling test scripts to demonstrate load equivalence.',
        assignedTo: 'David Miller (Proposal Director)',
        matchedCapabilityId: null
      },
      {
        id: 'req-2-4',
        section: 'Sec 4.2 - High Availability',
        text: 'The payment gateway API must maintain a 99.9% operational availability and recover from failover in under 2 minutes.',
        category: 'Technical',
        status: 'Compliant',
        comments: 'Ensured by our self-healing cloud routing configuration.',
        assignedTo: 'Elena Rostova (Infrastructure Architect)',
        matchedCapabilityId: 'cap-3'
      }
    ],
    proposalDrafts: [
      {
        id: 'draft-2-1',
        title: 'Introduction',
        content: '# MTA ticketing Integration Proposal\n\nDraft processing has initialized...',
        lastSaved: '2026-06-11 15:00'
      }
    ]
  }
];

export const useRfpStore = create<RFPState>((set) => ({
  rfps: initialRFPs,
  activeRfpId: 'rfp-1', // Default active
  setActiveRfpId: (id) => set({ activeRfpId: id }),
  addRfp: (rfp) => set((state) => ({ rfps: [rfp, ...state.rfps], activeRfpId: rfp.id })),
  updateRequirement: (rfpId, reqId, updates) => set((state) => {
    const rfps = state.rfps.map((rfp) => {
      if (rfp.id !== rfpId) return rfp;

      const extractedRequirements = rfp.extractedRequirements.map((req) => 
        req.id === reqId ? { ...req, ...updates } : req
      );

      // Recalculate compliance summary
      const compliant = extractedRequirements.filter(r => r.status === 'Compliant').length;
      const partial = extractedRequirements.filter(r => r.status === 'Partial').length;
      const nonCompliant = extractedRequirements.filter(r => r.status === 'Non-Compliant').length;
      const total = extractedRequirements.length;

      return {
        ...rfp,
        extractedRequirements,
        complianceSummary: { compliant, partial, nonCompliant, total }
      };
    });

    return { rfps };
  }),
  updatePredictorSettings: (rfpId, settings) => set((state) => {
    const rfps = state.rfps.map((rfp) => {
      if (rfp.id !== rfpId) return rfp;

      const newSettings = { ...rfp.predictorSettings, ...settings };
      
      // Dynamic Win Probability formula (enterprise SaaS approximation)
      const baseProb = Math.round(
        (newSettings.pricingScore * 0.25) +
        (newSettings.capabilityScore * 0.35) +
        (newSettings.experienceScore * 0.25) +
        (newSettings.slaScore * 0.15)
      );
      
      const partnerBonus = newSettings.customPartnering ? 5 : 0;
      const winProbability = Math.min(99, Math.max(10, baseProb + partnerBonus));

      return {
        ...rfp,
        predictorSettings: newSettings,
        winProbability
      };
    });

    return { rfps };
  }),
  updateProposalDraft: (rfpId, draftId, content) => set((state) => {
    const rfps = state.rfps.map((rfp) => {
      if (rfp.id !== rfpId) return rfp;

      const proposalDrafts = rfp.proposalDrafts.map((draft) => 
        draft.id === draftId 
          ? { ...draft, content, lastSaved: new Date().toISOString().replace('T', ' ').slice(0, 16) } 
          : draft
      );

      return { ...rfp, proposalDrafts };
    });

    return { rfps };
  }),
  simulateAiDraft: async (rfpId, draftId, promptText, onProgress) => {
    // Set isStreaming true in UI
    set((state) => {
      const rfps = state.rfps.map((rfp) => {
        if (rfp.id !== rfpId) return rfp;
        const proposalDrafts = rfp.proposalDrafts.map((draft) => 
          draft.id === draftId ? { ...draft, isStreaming: true } : draft
        );
        return { ...rfp, proposalDrafts };
      });
      return { rfps };
    });

    // Simulate streaming content (FastAPI / Ollama simulator)
    const paragraphs = [
      `### AI Assessment & Expanded Technical Approach\n`,
      `Following the parameters outlined in "${promptText.substring(0, 30)}...", our deployment strategy relies on Docker-encapsulated model workers deployed via Kubernetes daemonsets. `,
      `By utilizing TensorRT optimizations, we ensure grid telemetry processing latency remains under 80 milliseconds per request, satisfying Section 4 technical SLAs. `,
      `Furthermore, our capability audit confirms full adherence to NIST SP 800-171 protocols. `,
      `All communication channels are encrypted via TLS 1.3 endpoints. Audit logs are continuously streamed to the agency's Security Information and Event Management (SIEM) dashboard in real-time, matching Section 3 cloud sovereignty requirements.`
    ];

    let fullText = "";
    
    // Simulate streaming letters
    for (const paragraph of paragraphs) {
      const words = paragraph.split(' ');
      for (const word of words) {
        fullText += word + " ";
        if (onProgress) {
          onProgress(fullText);
        }
        await new Promise(r => setTimeout(r, 60)); // typing speed
      }
      fullText += "\n";
    }

    // Save streaming complete
    set((state) => {
      const rfps = state.rfps.map((rfp) => {
        if (rfp.id !== rfpId) return rfp;
        const proposalDrafts = rfp.proposalDrafts.map((draft) => 
          draft.id === draftId 
            ? { 
                ...draft, 
                content: draft.content + "\n\n" + fullText, 
                isStreaming: false, 
                lastSaved: new Date().toISOString().replace('T', ' ').slice(0, 16) 
              } 
            : draft
        );
        return { ...rfp, proposalDrafts };
      });
      return { rfps };
    });
  },
  simulateUploadAndParse: async (file: File) => {
    // Create temporary mock RFP
    const newId = `rfp-${Date.now()}`;
    const name = file.name.replace(/\.[^/.]+$/, ""); // strip extension
    
    const parsedRfp: RFP = {
      id: newId,
      title: `${name} Bid Document`,
      clientName: 'Extracted Agency (AI Parsed)',
      budget: '$2,500,000 (Estimate)',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
      status: 'Parsing',
      complianceSummary: { compliant: 0, partial: 0, nonCompliant: 0, total: 3 },
      winProbability: 50,
      predictorSettings: {
        pricingScore: 70,
        capabilityScore: 50,
        experienceScore: 50,
        slaScore: 70,
        customPartnering: false
      },
      extractedRequirements: [
        {
          id: `req-${newId}-1`,
          section: 'Section 1.1 - Data Residency',
          text: 'All operations and persistent customer records must be hosted in compliance with SOC 2 Type II guidelines.',
          category: 'Security',
          status: 'Compliant',
          comments: 'Matches our SOC 2 corporate policy.',
          assignedTo: 'Sarah Connor',
          matchedCapabilityId: 'cap-2'
        },
        {
          id: `req-${newId}-2`,
          section: 'Section 2.4 - High Throughput',
          text: 'The system must support concurrency of at least 1,500 operations per second.',
          category: 'Technical',
          status: 'Partial',
          comments: 'Needs scalability verification against active workloads.',
          assignedTo: 'Marcus Vance',
          matchedCapabilityId: 'cap-3'
        },
        {
          id: `req-${newId}-3`,
          section: 'Section 4.1 - Fast Support Uptime',
          text: 'Critical severity issues must be acknowledged within 15 minutes and resolved in under 2 hours.',
          category: 'Compliance',
          status: 'Non-Compliant',
          comments: 'Our standard enterprise support lists 30-minute response. We will need to purchase premium support tiers to satisfy this SLA.',
          assignedTo: 'David Miller',
          matchedCapabilityId: null
        }
      ],
      proposalDrafts: [
        {
          id: `draft-${newId}-1`,
          title: 'Cover Page & Executive Summary',
          content: `# Proposal for ${name}\n\nPrepared for our valued client.\n\n### Executive Summary\n*Parsed content initialization...*`,
          lastSaved: 'Just now'
        }
      ]
    };

    // Add to RFP store in parsing state
    set(state => ({ rfps: [parsedRfp, ...state.rfps], activeRfpId: newId }));

    // Simulate AI parsing delay of 3 seconds
    await new Promise(r => setTimeout(r, 3000));

    // Update state to Drafting after parsing simulation
    set(state => {
      const rfps = state.rfps.map(r => {
        if (r.id !== newId) return r;
        
        // Recalculate compliance summary
        const compliant = r.extractedRequirements.filter(req => req.status === 'Compliant').length;
        const partial = r.extractedRequirements.filter(req => req.status === 'Partial').length;
        const nonCompliant = r.extractedRequirements.filter(req => req.status === 'Non-Compliant').length;
        const total = r.extractedRequirements.length;

        return {
          ...r,
          status: 'Drafting' as const,
          complianceSummary: { compliant, partial, nonCompliant, total },
          winProbability: 63
        };
      });
      return { rfps };
    });

    return newId;
  }
}));
