export type Identity = "User" | "Founder" | "Company";
export type PostStatus = "Needs approval" | "Scheduled" | "Published" | "Revision requested";

export type Idea = {
  id: string;
  identity: Identity;
  theme: string;
  format: Post["format"];
  hook: string;
  angle: string;
  evidence: string;
  cta: string;
  status: "Proposed" | "Approved" | "Rejected" | "Produced";
};

export type Theme = {
  id: string;
  name: string;
  description: string;
  score: number;
  selected: boolean;
  evidence: string;
  fit: Identity | "Both";
  color: string;
};

export type Post = {
  id: string;
  identity: Identity;
  format: "Text" | "Image" | "Document" | "Multi-image";
  theme: string;
  title: string;
  body: string;
  status: PostStatus;
  scheduledFor: string;
  why: string;
  hashtags: string[];
  hook?: string;
  cta?: string;
  altText?: string;
  qa?: { voice: boolean; claims: boolean; duplication: boolean; links: boolean };
  versions?: { id: string; body: string; note: string; createdAt: string }[];
  creativeSlides?: { heading: string; copy: string }[];
  imageUrl?: string;
  linkedinPostUrn?: string;
  metrics?: { impressions: number; reactions: number; comments: number; saves: number };
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  company: string;
  comment: string;
  intent: "High" | "Medium" | "Low";
  sentiment: "Interested" | "Question" | "Supportive" | "Neutral";
  stage: "New" | "Reviewing" | "Qualified" | "Not a lead";
  source: string;
  initials: string;
  notes?: string;
};

export type WorkspaceData = {
  workspace: {
    name: string;
    website: string;
    industry: string;
    timezone: string;
    setupProgress: number;
    briefApproved: boolean;
    linkedinMode: "Demo" | "Live";
    onboardingComplete: boolean;
    primaryMarket: string;
    founderLinkedInUrl: string;
    companyLinkedInUrl: string;
    strategyVersion: number;
    strategyApproved: boolean;
  };
  brief: {
    positioning: string;
    audience: string;
    founderVoice: string;
    companyVoice: string;
    proof: string[];
    banned: string[];
    preferredLanguage: string;
    requiredVocabulary: string[];
    founderExamples: string[];
    version: number;
    approvedAt: string | null;
  };
  themes: Theme[];
  ideas: Idea[];
  posts: Post[];
  contacts: Contact[];
  sources: { id: string; name: string; type: string; status: string }[];
};

export const seedWorkspace: WorkspaceData = {
  workspace: {
    name: "",
    website: "",
    industry: "",
    timezone: "Asia/Kolkata",
    setupProgress: 20,
    briefApproved: false,
    linkedinMode: "Demo",
    onboardingComplete: false,
    primaryMarket: "",
    founderLinkedInUrl: "",
    companyLinkedInUrl: "",
    strategyVersion: 1,
    strategyApproved: false,
  },
  brief: {
    positioning: "",
    audience: "",
    founderVoice: "Direct, thoughtful and experience-led. Short sentences.",
    companyVoice: "Clear, useful and evidence-first. Product detail supported by outcomes.",
    proof: [],
    banned: ["revolutionary", "game-changing", "guaranteed growth"],
    preferredLanguage: "English — clear, direct and conversational",
    requiredVocabulary: ["customer signal", "evidence"],
    founderExamples: [],
    version: 1,
    approvedAt: null,
  },
  themes: [
    {
      id: "t1",
      name: "Voice of customer",
      description: "Turn real customer language into better product and revenue decisions.",
      score: 90,
      selected: false,
      evidence: "Customer feedback signals",
      fit: "Both",
      color: "#3559e0",
    },
    {
      id: "t2",
      name: "Founder field notes",
      description: "Honest lessons from building an AI product with teams.",
      score: 85,
      selected: false,
      evidence: "Founder authority + industry benchmark",
      fit: "Founder",
      color: "#db6b3f",
    },
    {
      id: "t3",
      name: "AI without the theatre",
      description: "Practical guidance for evaluating and deploying AI responsibly.",
      score: 80,
      selected: false,
      evidence: "Current buyer concerns",
      fit: "Both",
      color: "#5f8c70",
    },
    {
      id: "t4",
      name: "Revenue intelligence",
      description: "Frameworks for finding the signal hidden across customer touchpoints.",
      score: 75,
      selected: false,
      evidence: "Core product relevance",
      fit: "Company",
      color: "#9a68b5",
    },
  ],
  ideas: [],
  posts: [],
  contacts: [],
  sources: [],
};

