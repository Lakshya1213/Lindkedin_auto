export type Identity = "Founder" | "Company";
export type PostStatus = "Needs approval" | "Scheduled" | "Published" | "Revision requested";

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
  };
  brief: {
    positioning: string;
    audience: string;
    founderVoice: string;
    companyVoice: string;
    proof: string[];
    banned: string[];
  };
  themes: Theme[];
  posts: Post[];
  contacts: Contact[];
  sources: { id: string; name: string; type: string; status: string }[];
};

export const seedWorkspace: WorkspaceData = {
  workspace: {
    name: "Northstar Labs",
    website: "northstarlabs.ai",
    industry: "B2B AI software",
    timezone: "Asia/Kolkata",
    setupProgress: 78,
    briefApproved: true,
    linkedinMode: "Demo",
  },
  brief: {
    positioning: "Northstar helps revenue teams turn scattered customer conversations into clear, actionable market intelligence.",
    audience: "Founders and revenue leaders at B2B software companies with 20–200 employees.",
    founderVoice: "Direct, thoughtful and experience-led. Short sentences. Specific lessons over sweeping claims.",
    companyVoice: "Clear, useful and evidence-first. Product detail supported by customer outcomes.",
    proof: ["34% faster insight-to-action cycle", "Used by 42 revenue teams", "SOC 2 Type II"],
    banned: ["revolutionary", "game-changing", "guaranteed growth"],
  },
  themes: [
    {
      id: "t1",
      name: "Voice of customer",
      description: "Turn real customer language into better product and revenue decisions.",
      score: 94,
      selected: true,
      evidence: "18 support questions + your top-performing founder post",
      fit: "Both",
      color: "#3559e0",
    },
    {
      id: "t2",
      name: "Founder field notes",
      description: "Honest lessons from building an AI product with revenue teams.",
      score: 91,
      selected: true,
      evidence: "Strong founder authority + 1.7× median saves",
      fit: "Founder",
      color: "#db6b3f",
    },
    {
      id: "t3",
      name: "AI without the theatre",
      description: "Practical guidance for evaluating and deploying AI responsibly.",
      score: 88,
      selected: true,
      evidence: "Current buyer concern + new industry report",
      fit: "Both",
      color: "#5f8c70",
    },
    {
      id: "t4",
      name: "Revenue intelligence",
      description: "Frameworks for finding the signal hidden across calls, tickets and CRM notes.",
      score: 84,
      selected: true,
      evidence: "Core product relevance + sales objection frequency",
      fit: "Company",
      color: "#9a68b5",
    },
    {
      id: "t5",
      name: "Building trust in AI",
      description: "How teams can create adoption through transparency and control.",
      score: 76,
      selected: false,
      evidence: "Relevant but similar to an active theme",
      fit: "Founder",
      color: "#ad8c34",
    },
  ],
  posts: [
    {
      id: "p1",
      identity: "Founder",
      format: "Text",
      theme: "Founder field notes",
      title: "The customer interview mistake I repeated for two years",
      body: "For two years, I ended every customer interview with the same question: “What features should we build next?”\n\nIt felt customer-centric. It was actually outsourcing product strategy.\n\nThe useful signal came when we stopped asking for solutions and started replaying the moment the problem appeared...",
      status: "Needs approval",
      scheduledFor: "Mon · 9:10 AM",
      why: "Your audience saves specific operating lessons. This uses a verified founder story and supports the Voice of Customer theme without mentioning the product too early.",
      hashtags: ["#VoiceOfCustomer", "#ProductStrategy"],
    },
    {
      id: "p2",
      identity: "Company",
      format: "Document",
      theme: "Revenue intelligence",
      title: "7 signals your customer feedback system is broken",
      body: "A seven-page document post using the approved Signal Notes template. Each page pairs a common failure mode with a practical diagnostic.",
      status: "Needs approval",
      scheduledFor: "Tue · 11:30 AM",
      why: "Diagnostic checklists have driven 2.1× more saves than announcement posts. The document format gives each signal room to be useful.",
      hashtags: ["#RevenueOperations", "#CustomerIntelligence"],
    },
    {
      id: "p3",
      identity: "Founder",
      format: "Image",
      theme: "AI without the theatre",
      title: "A simple test for an AI feature",
      body: "If you cannot explain what happens when the model is wrong, you do not have a feature yet. You have a demo.",
      status: "Scheduled",
      scheduledFor: "Wed · 9:10 AM",
      why: "A concise, defensible point of view that matches your approved voice and opens a conversation around responsible deployment.",
      hashtags: ["#ResponsibleAI"],
    },
    {
      id: "p4",
      identity: "Company",
      format: "Multi-image",
      theme: "Voice of customer",
      title: "From 600 conversations to three decisions",
      body: "How one revenue team found repeated churn risk across calls, support tickets and CRM notes—without another dashboard.",
      status: "Scheduled",
      scheduledFor: "Fri · 12:20 PM",
      why: "The customer outcome is approved proof. A process-led adaptation keeps it distinct from the founder's personal lesson post.",
      hashtags: ["#CustomerExperience", "#B2BSaaS"],
    },
    {
      id: "p5",
      identity: "Founder",
      format: "Text",
      theme: "Founder field notes",
      title: "Small sample, strong signal",
      body: "You do not need 1,000 customer calls to find a pattern. You need enough context to understand when the pattern matters.",
      status: "Published",
      scheduledFor: "Jul 8 · 9:05 AM",
      why: "Follow-up to a recurring sales question.",
      hashtags: ["#FounderLessons"],
      metrics: { impressions: 18420, reactions: 416, comments: 38, saves: 129 },
    },
    {
      id: "p6",
      identity: "Company",
      format: "Document",
      theme: "Revenue intelligence",
      title: "The revenue signal map",
      body: "A practical map of the five places customer intelligence gets lost.",
      status: "Published",
      scheduledFor: "Jul 5 · 11:32 AM",
      why: "Core educational asset.",
      hashtags: ["#RevOps"],
      metrics: { impressions: 11280, reactions: 244, comments: 19, saves: 206 },
    },
  ],
  contacts: [
    {
      id: "c1",
      name: "Rohan Mehta",
      role: "VP Revenue Operations",
      company: "Cloudframe",
      comment: "This is exactly the problem we're trying to solve across Gong and Zendesk. Is there a way to see the workflow?",
      intent: "High",
      sentiment: "Interested",
      stage: "New",
      source: "Small sample, strong signal",
      initials: "RM",
    },
    {
      id: "c2",
      name: "Maya Chen",
      role: "Head of Customer Success",
      company: "TandemHQ",
      comment: "How do you separate a loud anecdote from a pattern worth acting on?",
      intent: "Medium",
      sentiment: "Question",
      stage: "Reviewing",
      source: "The revenue signal map",
      initials: "MC",
    },
    {
      id: "c3",
      name: "Arjun Rao",
      role: "Co-founder",
      company: "Metricly",
      comment: "The distinction between more data and better context is spot on.",
      intent: "Low",
      sentiment: "Supportive",
      stage: "Not a lead",
      source: "Small sample, strong signal",
      initials: "AR",
    },
  ],
  sources: [
    { id: "s1", name: "northstarlabs.ai", type: "Website", status: "Synced" },
    { id: "s2", name: "Product narrative.pdf", type: "PDF", status: "Indexed" },
    { id: "s3", name: "Customer stories.docx", type: "Document", status: "Indexed" },
    { id: "s4", name: "Brand system.pdf", type: "Brand guide", status: "Indexed" },
  ],
};
