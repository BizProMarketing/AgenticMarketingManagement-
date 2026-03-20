export type CampaignStatus = 'planning' | 'awaiting_approval' | 'executing' | 'completed';

export interface Campaign {
  id: string;
  goal: string;
  status: CampaignStatus;
  createdAt: any;
  createdBy: string;
  plan?: string; // JSON string of execution plan
  research?: string; // Research findings
  variants?: string; // JSON string of A/B variants
  brandDNA?: string; // JSON string of brand guidelines
  agentPersona?: string; // 'growth_hacker' | 'brand_guardian' | 'data_analyst'
  workflowNodes?: string; // JSON string of workflow steps
  collaborators?: string[]; // Array of user emails
  connectedEmails?: string[]; // Array of connected lead-gen emails
  landingPage?: string; // JSON string of landing page copy and layout
  postMortem?: string; // JSON string of campaign analysis
  iterations?: string; // JSON string of suggested improvements
}

export interface AgentLog {
  id: string;
  campaignId: string;
  agentName: string;
  thoughtProcess: string;
  actionTaken?: string;
  timestamp: any;
}

export interface Approval {
  id: string;
  campaignId: string;
  approvedBy: string;
  timestamp: any;
  plan: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: 'admin' | 'user';
  subscriptionTier?: 'basic' | 'trial' | 'premium' | 'pro';
  trialEndsAt?: any;
}
