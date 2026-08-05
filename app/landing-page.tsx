"use client";

import React, { useState, useEffect } from "react";

type ThemeSuggestion = {
  title: string;
  relevance: number;
  persona: string;
  whyNow: string;
};

type LandingPageProps = {
  onSignInClick: () => void;
  onExploreDemoClick: () => void;
};

export function LandingPage({ onSignInClick, onExploreDemoClick }: LandingPageProps) {
  // Brand Strategy Scanner states
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [industry, setIndustry] = useState("SaaS");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [scanResults, setScanResults] = useState<ThemeSuggestion[] | null>(null);

  // Pricing states
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("yearly");

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Brand scanning steps simulation
  const scanStepsList = [
    "Crawling sitemap and parsing home page content...",
    "Extracting core brand voice, color palette, and visual assets...",
    "Analyzing LinkedIn positioning against industry playbook...",
    "Generating 90-day explainable strategy themes..."
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isScanning) {
      setScanStep(0);
      setScanResults(null);
      interval = setInterval(() => {
        setScanStep((prev) => {
          if (prev >= scanStepsList.length - 1) {
            clearInterval(interval);
            setTimeout(() => {
              setIsScanning(false);
              // Show mocked results
              const suggestions = getMockSuggestions(websiteUrl || "yourbusiness.com", industry);
              setScanResults(suggestions);
            }, 800);
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  const handleStartScan = (e: React.FormEvent) => {
    e.preventDefault();
    setIsScanning(true);
  };

  const getMockSuggestions = (url: string, ind: string): ThemeSuggestion[] => {
    const domain = url.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0];
    const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    
    if (ind === "SaaS") {
      return [
        {
          title: "The Product Philosophy Gap",
          relevance: 97,
          persona: "Founder Profile",
          whyNow: `Founders in SaaS who share the contrarian 'why' behind building ${capitalize(domain.split(".")[0])} get 2.4x higher bookmark rates than feature lists.`
        },
        {
          title: "Interactive Interactive Workflows",
          relevance: 93,
          persona: "Company Page",
          whyNow: "Your website highlights deep workflow value. Short-form step-by-step PDF slide decks are driving 40% more comments under the current algorithm."
        },
        {
          title: "Customer Velocity Wins",
          relevance: 91,
          persona: "Both Channels",
          whyNow: "Social proof builds compounding credibility. Highlighting speed-to-value case studies establishes immediate trust with technical buyers."
        }
      ];
    } else if (ind === "Agency") {
      return [
        {
          title: "Tearing Down B2B Operational Slop",
          relevance: 98,
          persona: "Founder Profile",
          whyNow: "Opinion-based breakdowns of agency systems position you as an industry builder. Your competitor context relies heavily on standard templates."
        },
        {
          title: "Behind-the-Scenes Deliverables",
          relevance: 94,
          persona: "Company Page",
          whyNow: "Showing the raw work-in-progress deliverables builds extreme transparency. LinkedIn posts with custom images outperform stock graphics by 300%."
        },
        {
          title: "Client ROI Diagnostics",
          relevance: 89,
          persona: "Founder Profile",
          whyNow: "Sharing exact diagnostic frameworks you use for audits establishes high credibility, encouraging direct inquiries."
        }
      ];
    } else if (ind === "Consulting") {
      return [
        {
          title: "Industry Macro Trends",
          relevance: 95,
          persona: "Founder Profile",
          whyNow: "B2B buyers hire advisors who can translate macro complexity. Authoritative essays build trust that drives direct messaging conversations."
        },
        {
          title: "Framework Walkthroughs",
          relevance: 92,
          persona: "Company Page",
          whyNow: "Visual diagram templates explaining strategic shifts receive 3.1x more organic LinkedIn shares than text-only thought pieces."
        },
        {
          title: "Micro-Advisory Case Studies",
          relevance: 90,
          persona: "Both Channels",
          whyNow: "Telling the story of how you solved a highly specific, complex bottleneck for a client builds repeatable authority."
        }
      ];
    } else {
      return [
        {
          title: "The Strategic Blueprint",
          relevance: 96,
          persona: "Founder Profile",
          whyNow: `Establishing a distinct personal voice for ${capitalize(domain.split(".")[0])} creates defensible positioning in ${ind} sectors.`
        },
        {
          title: "Proof-Based Capabilities",
          relevance: 91,
          persona: "Company Page",
          whyNow: "Highlighting physical outcomes, metrics, and customer testimonials establishes institutional authority."
        },
        {
          title: "Lessons from Scaling",
          relevance: 88,
          persona: "Founder Profile",
          whyNow: "Vulnerability and hard-won operational insights drive authentic engagement signals and connection requests."
        }
      ];
    }
  };

  const faqData = [
    {
      q: "How does SignalLayer protect my personal LinkedIn account from bans?",
      a: "Unlike browser extension scrapers or automated outreach tools that violate LinkedIn's terms of service, SignalLayer connects exclusively via the official, secure LinkedIn Partner API. We do not perform automated connection requests, comment-spamming, or private messaging. Your account is 100% safe."
    },
    {
      q: "What is the difference between the Founder Profile and Company Page strategies?",
      a: "A great LinkedIn presence requires two distinct styles. Your founder profile uses a conversational, story-led voice sharing expertise, opinions, and personal lessons. Your company page focuses on product updates, structural proof, customer case studies, and employer brand. SignalLayer keeps these coordinated under a single theme plan so they reinforce each other without duplicate content."
    },
    {
      q: "How does the 'Explainable Strategy' layer work?",
      a: "Every theme suggestion, scheduled post, or weekly recommendation is accompanied by a 'Why this' explanation card. SignalLayer reads your site data and active leads' comments, looks at what works, and justifies its choices. You are never left wondering why the AI suggested a particular post or theme."
    },
    {
      q: "Can I edit the generated content before it goes live?",
      a: "Absolutely. SignalLayer enforces a strict 'Human-in-the-Loop' workflow. In the MVP state, nothing is published without your explicit authorization. You can edit any post, request adjustments from the AI agent, or schedule it for a custom date and time."
    }
  ];

  return (
    <div style={{ 
      background: "#0a0a0d", 
      color: "#f3f4f6", 
      fontFamily: "'Outfit', 'Inter', system-ui, sans-serif",
      minHeight: "100vh",
      overflowX: "hidden"
    }}>
      {/* Dynamic Background Glows */}
      <div style={{ position: "absolute", top: "-10%", left: "5%", width: "40vw", height: "40vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(49,88,228,0.12) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "absolute", top: "40%", right: "0%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(132,98,166,0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      
      {/* Navigation */}
      <header style={{ 
        position: "sticky", 
        top: 0, 
        zIndex: 50, 
        backdropFilter: "blur(12px)", 
        background: "rgba(10, 10, 13, 0.75)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)"
      }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "space-between" }}>
          <a href="#" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "#ffffff" }}>
            <span style={{ 
              display: "flex", 
              gap: "3px", 
              alignItems: "flex-end", 
              transform: "skew(-8deg)", 
              background: "#3158e4", 
              padding: "6px 8px", 
              borderRadius: "4px" 
            }}>
              <span style={{ display: "block", width: "4px", height: "8px", background: "#ffffff", borderRadius: "1px" }} />
              <span style={{ display: "block", width: "4px", height: "14px", background: "#ffffff", borderRadius: "1px" }} />
              <span style={{ display: "block", width: "4px", height: "19px", background: "#ffffff", borderRadius: "1px" }} />
            </span>
            <span style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-0.5px" }}>SignalLayer</span>
          </a>
          
          <nav style={{ display: "flex", gap: "28px", alignItems: "center" }} className="hidden md:flex">
            <a href="#features" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"} onMouseLeave={(e) => e.currentTarget.style.color = "#9ca3af"}>Features</a>
            <a href="#scanner" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"} onMouseLeave={(e) => e.currentTarget.style.color = "#9ca3af"}>Brand Scanner</a>
            <a href="#how-it-works" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"} onMouseLeave={(e) => e.currentTarget.style.color = "#9ca3af"}>How It Works</a>
            <a href="#pricing" style={{ fontSize: "14px", color: "#9ca3af", textDecoration: "none", transition: "color 0.2s" }} onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"} onMouseLeave={(e) => e.currentTarget.style.color = "#9ca3af"}>Pricing</a>
          </nav>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <button 
              type="button"
              onClick={onExploreDemoClick}
              style={{ 
                background: "transparent", 
                border: "1px solid rgba(255, 255, 255, 0.15)", 
                borderRadius: "8px", 
                padding: "8px 16px", 
                fontSize: "13px", 
                fontWeight: "600",
                color: "#e5e7eb",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.3)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)"; }}
            >
              Try Demo
            </button>
            <button 
              type="button"
              onClick={onSignInClick}
              style={{ 
                background: "#3158e4", 
                border: "none", 
                borderRadius: "8px", 
                padding: "8px 18px", 
                fontSize: "13px", 
                fontWeight: "700",
                color: "#ffffff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "background 0.2s",
                boxShadow: "0 4px 14px rgba(49, 88, 228, 0.3)"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#2547c4"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#3158e4"}
            >
              <span style={{ background: "#ffffff", color: "#3158e4", width: "16px", height: "16px", borderRadius: "2px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "bold" }}>in</span>
              Connect LinkedIn
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "80px 24px 100px", position: "relative", zIndex: 1 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "48px", alignItems: "center" }} className="lg:grid-cols-12">
          {/* Hero Left Content */}
          <div className="lg:col-span-6" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <span style={{ 
              background: "rgba(49, 88, 228, 0.1)", 
              border: "1px solid rgba(49, 88, 228, 0.2)", 
              color: "#6f8cff", 
              alignSelf: "flex-start", 
              padding: "6px 12px", 
              borderRadius: "20px", 
              fontSize: "12px", 
              fontWeight: "700",
              letterSpacing: "0.5px"
            }}>
              ✦ STRATEGY-FIRST LINKEDIN ENGINE
            </span>
            
            <h1 style={{ 
              fontSize: "56px", 
              lineHeight: "1.08", 
              fontWeight: "900", 
              letterSpacing: "-1.5px", 
              margin: 0,
              background: "linear-gradient(135deg, #ffffff 30%, #aebdf8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent"
            }}>
              Coordinated B2B Content. <br />
              <span style={{ background: "linear-gradient(135deg, #6f8cff, #bf7fff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Zero AI Slop.</span>
            </h1>

            <p style={{ fontSize: "18px", lineHeight: "1.6", color: "#9ca3af", margin: 0 }}>
              SignalLayer scans your business context, designs a dual-voice blueprint (founder + company page), and produces evidence-led posts. Human-approved, compliant, and optimized for qualified sales conversations.
            </p>

            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginTop: "8px" }}>
              <button 
                type="button"
                onClick={onSignInClick}
                style={{ 
                  background: "#ffffff", 
                  color: "#0a0a0d", 
                  border: "none", 
                  borderRadius: "8px", 
                  padding: "14px 28px", 
                  fontSize: "15px", 
                  fontWeight: "700", 
                  cursor: "pointer", 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "8px",
                  transition: "transform 0.2s, box-shadow 0.2s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(255,255,255,0.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <span style={{ background: "#3158e4", color: "#ffffff", width: "18px", height: "18px", borderRadius: "2px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "bold" }}>in</span>
                Get Started with LinkedIn
              </button>
              <button 
                type="button"
                onClick={onExploreDemoClick}
                style={{ 
                  background: "rgba(255,255,255,0.04)", 
                  color: "#ffffff", 
                  border: "1px solid rgba(255, 255, 255, 0.12)", 
                  borderRadius: "8px", 
                  padding: "14px 28px", 
                  fontSize: "15px", 
                  fontWeight: "600", 
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}
              >
                Explore Demo Workspace →
              </button>
            </div>

            {/* Quick Metrics */}
            <div style={{ display: "flex", gap: "40px", marginTop: "24px", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "24px" }}>
              <div>
                <span style={{ fontSize: "28px", fontWeight: "800", color: "#ffffff" }}>2.4x</span>
                <p style={{ fontSize: "12px", color: "#6b7280", margin: "4px 0 0" }}>Average Lead Velocity</p>
              </div>
              <div>
                <span style={{ fontSize: "28px", fontWeight: "800", color: "#ffffff" }}>30m</span>
                <p style={{ fontSize: "12px", color: "#6b7280", margin: "4px 0 0" }}>Weekly Review Time</p>
              </div>
              <div>
                <span style={{ fontSize: "28px", fontWeight: "800", color: "#ffffff" }}>100%</span>
                <p style={{ fontSize: "12px", color: "#6b7280", margin: "4px 0 0" }}>API-Compliant Delivery</p>
              </div>
            </div>
          </div>

          {/* Hero Right Mockup Card */}
          <div className="lg:col-span-6" style={{ display: "flex", justifyContent: "center", perspective: "1500px" }}>
            <div style={{ 
              background: "#12121a", 
              border: "1px solid rgba(255,255,255,0.08)", 
              borderRadius: "16px", 
              padding: "24px", 
              width: "100%",
              maxWidth: "520px",
              boxShadow: "0 25px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
              position: "relative",
              transform: "perspective(1200px) rotateY(-15deg) rotateX(10deg) rotateZ(2deg)",
              transition: "transform 0.5s ease-out, box-shadow 0.5s ease-out, border-color 0.5s ease-out",
              transformStyle: "preserve-3d"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "perspective(1200px) rotateY(-6deg) rotateX(4deg) rotateZ(0deg) translateY(-8px)";
              e.currentTarget.style.boxShadow = "0 30px 60px rgba(49, 88, 228, 0.2), 0 20px 50px rgba(0, 0, 0, 0.5)";
              e.currentTarget.style.borderColor = "rgba(49, 88, 228, 0.25)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "perspective(1200px) rotateY(-15deg) rotateX(10deg) rotateZ(2deg)";
              e.currentTarget.style.boxShadow = "0 25px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.05)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
            }}
            >
              {/* Card top banner decoration */}
              <div style={{ position: "absolute", top: 0, left: "10%", right: "10%", height: "1px", background: "linear-gradient(90deg, transparent, rgba(111, 140, 255, 0.4), transparent)" }} />
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444" }} />
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#f59e0b" }} />
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981" }} />
                </div>
                <span style={{ 
                  background: "rgba(111, 140, 255, 0.12)", 
                  color: "#89a0ff", 
                  fontSize: "11px", 
                  fontWeight: "700", 
                  padding: "4px 10px", 
                  borderRadius: "20px" 
                }}>
                  ✦ AI Planner Draft
                </span>
              </div>

              {/* Mock post header */}
              <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "14px" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "#d7a77f", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#3c241b", fontSize: "12px" }}>AG</div>
                <div>
                  <h4 style={{ margin: 0, fontSize: "13px", fontWeight: "700", color: "#ffffff" }}>Aditi Gupta</h4>
                  <p style={{ margin: 0, fontSize: "10px", color: "#6b7280" }}>Founder & CEO @ SignalLayer</p>
                </div>
                <span style={{ 
                  marginLeft: "auto", 
                  background: "rgba(255, 255, 255, 0.05)", 
                  padding: "2px 8px", 
                  borderRadius: "10px", 
                  fontSize: "9px", 
                  color: "#9ca3af",
                  border: "1px solid rgba(255,255,255,0.05)"
                }}>
                  Founder Voice
                </span>
              </div>

              {/* Mock post code */}
              <div style={{ background: "#0a0a0f", borderRadius: "8px", padding: "16px", border: "1px solid rgba(255,255,255,0.04)", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", gap: "6px" }}>
                  <span style={{ background: "#3158e4", color: "#ffffff", padding: "3px 8px", borderRadius: "10px", fontSize: "9px", fontWeight: "bold" }}>PDF Slide Deck</span>
                  <span style={{ background: "rgba(255,255,255,0.08)", color: "#aeb4bc", padding: "3px 8px", borderRadius: "10px", fontSize: "9px" }}>Growth Pillars</span>
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "#d1d5db", lineHeight: "1.6" }}>
                  Most B2B SaaS tools optimize for content volume. They flood channels with generic AI drafts. <br />
                  <br />
                  But the algorithm rewards authentic perspective. Here is our 4-step framework to transition from content slop to a repeatable qualified pipeline...
                </p>
              </div>

              {/* Why This Post box */}
              <div style={{ 
                marginTop: "16px", 
                borderLeft: "3px solid #6f8cff", 
                background: "rgba(111, 140, 255, 0.04)", 
                padding: "10px 14px", 
                borderRadius: "0 8px 8px 0"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                  <span style={{ fontSize: "11px" }}>✦</span>
                  <b style={{ fontSize: "11px", color: "#89a0ff", fontWeight: "700" }}>WHY THIS RECOMMENDATION</b>
                </div>
                <p style={{ margin: 0, fontSize: "11px", color: "#9ca3af", lineHeight: "1.4" }}>
                  Website scan detected high interest in your "Playbook" doc. Slide deck PDFs have 3.1x higher share rates for target SaaS buyers on Tuesdays at 9 AM.
                </p>
              </div>

              {/* Action buttons preview */}
              <div style={{ display: "flex", gap: "10px", marginTop: "20px", justifyContent: "flex-end" }}>
                <button type="button" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "6px", padding: "6px 12px", fontSize: "11px", color: "#d1d5db", cursor: "default" }}>Request edits</button>
                <button type="button" style={{ background: "#3158e4", border: "none", borderRadius: "6px", padding: "6px 14px", fontSize: "11px", color: "#ffffff", fontWeight: "bold", cursor: "default" }}>Approve & Schedule</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Strategy Scanner Playground */}
      <section id="scanner" style={{ background: "#0e0e15", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "100px 24px" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center", display: "flex", flexDirection: "column", gap: "16px" }}>
          <span style={{ color: "#6f8cff", fontSize: "13px", fontWeight: "700", letterSpacing: "1.5px" }}>BRAND STRATEGY PLAYGROUND</span>
          <h2 style={{ fontSize: "36px", fontWeight: "800", letterSpacing: "-1px", margin: 0 }}>Scan Your Website. Get instant themes.</h2>
          <p style={{ fontSize: "16px", color: "#9ca3af", maxWidth: "600px", margin: "0 auto 24px" }}>
            Test-drive the engine. Enter your company website and industry vertical to generate 3 strategic topics designed to drive qualified engagement.
          </p>

          <form onSubmit={handleStartScan} style={{ 
            background: "#151522", 
            border: "1px solid rgba(255,255,255,0.08)", 
            padding: "16px", 
            borderRadius: "12px", 
            display: "flex", 
            flexWrap: "wrap", 
            gap: "12px",
            alignItems: "center"
          }}>
            <div style={{ flex: "1 1 240px", display: "flex", gap: "8px", background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "6px 12px", alignItems: "center" }}>
              <span style={{ color: "#4b5563", fontSize: "14px" }}>https://</span>
              <input 
                type="text" 
                placeholder="company.com" 
                required
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                disabled={isScanning}
                style={{ 
                  background: "transparent", 
                  border: "none", 
                  outline: "none", 
                  color: "#ffffff", 
                  width: "100%",
                  fontSize: "14px"
                }}
              />
            </div>

            <div style={{ flex: "0 1 180px", display: "flex", background: "rgba(0,0,0,0.25)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "8px 12px" }}>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                disabled={isScanning}
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#ffffff",
                  width: "100%",
                  fontSize: "14px",
                  cursor: "pointer"
                }}
              >
                <option value="SaaS" style={{ background: "#151522" }}>B2B SaaS / Product</option>
                <option value="Agency" style={{ background: "#151522" }}>Agency / Dev Shop</option>
                <option value="Consulting" style={{ background: "#151522" }}>Consulting / Advisory</option>
                <option value="VC / Investing" style={{ background: "#151522" }}>VC & Investing</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isScanning}
              style={{
                background: "#3158e4",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: "700",
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseEnter={(e) => { if (!isScanning) e.currentTarget.style.background = "#2547c4"; }}
              onMouseLeave={(e) => { if (!isScanning) e.currentTarget.style.background = "#3158e4"; }}
            >
              {isScanning ? "Analyzing..." : "Generate Pillars ✦"}
            </button>
          </form>

          {/* Scanner loading simulation */}
          {isScanning && (
            <div style={{ 
              background: "#12121a", 
              border: "1px solid rgba(255,255,255,0.06)", 
              borderRadius: "12px", 
              padding: "32px", 
              marginTop: "24px", 
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              gap: "20px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#89a0ff" }}>Strategist Agent Ingestion Pipeline</span>
                <span style={{ fontSize: "12px", color: "#9ca3af" }}>Step {scanStep + 1} of 4</span>
              </div>
              <div style={{ height: "4px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ 
                  height: "100%", 
                  background: "#3158e4", 
                  width: `${((scanStep + 1) / scanStepsList.length) * 100}%`,
                  transition: "width 0.4s ease"
                }} />
              </div>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <span style={{ 
                  width: "16px", 
                  height: "16px", 
                  borderRadius: "50%", 
                  border: "2px solid #3158e4", 
                  borderTopColor: "transparent",
                  display: "inline-block",
                  animation: "spin 1s linear infinite"
                }} className="spinner" />
                <p style={{ margin: 0, fontSize: "13px", color: "#e5e7eb" }}>
                  {scanStepsList[scanStep]}
                </p>
              </div>
            </div>
          )}

          {/* Scanner results */}
          {scanResults && !isScanning && (
            <div style={{ marginTop: "32px", textAlign: "left", display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", margin: 0 }}>✦ Recommended Content Pillars</h3>
                <span style={{ fontSize: "12px", color: "#10b981", background: "rgba(16,185,129,0.12)", padding: "4px 10px", borderRadius: "20px", fontWeight: "700" }}>Scan Successful</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }} className="md:grid-cols-3">
                {scanResults.map((result, i) => (
                  <div key={i} style={{ 
                    background: "#151522", 
                    border: "1px solid rgba(255,255,255,0.06)", 
                    borderRadius: "12px", 
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                    transition: "transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
                    transformStyle: "preserve-3d"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "perspective(800px) rotateX(4deg) rotateY(-4deg) translateZ(8px) translateY(-5px)";
                    e.currentTarget.style.borderColor = "rgba(49, 88, 228, 0.25)";
                    e.currentTarget.style.boxShadow = "0 20px 35px rgba(49, 88, 228, 0.15), 0 15px 30px rgba(0, 0, 0, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
                    e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.15)";
                  }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", color: "#89a0ff", background: "rgba(111,140,255,0.12)", padding: "2px 8px", borderRadius: "10px", fontWeight: "700" }}>
                        {result.persona}
                      </span>
                      <span style={{ fontSize: "14px", fontWeight: "800", color: "#10b981" }}>{result.relevance}% <small style={{ fontSize: "9px", color: "#6b7280", fontWeight: "450" }}>match</small></span>
                    </div>

                    <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: "#ffffff" }}>{result.title}</h4>
                    <p style={{ margin: 0, fontSize: "11.5px", color: "#9ca3af", lineHeight: "1.5", flex: 1 }}>{result.whyNow}</p>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "16px" }}>
                <button
                  type="button"
                  onClick={onExploreDemoClick}
                  style={{
                    background: "#3158e4",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "12px 24px",
                    fontSize: "14px",
                    fontWeight: "700",
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(49, 88, 228, 0.25)"
                  }}
                >
                  Generate Content from these Themes (Demo)
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" style={{ maxWidth: "1280px", margin: "0 auto", padding: "100px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: "60px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ color: "#6f8cff", fontSize: "13px", fontWeight: "700", letterSpacing: "1.5px" }}>BUILT FOR HIGH CONVERSION</span>
          <h2 style={{ fontSize: "36px", fontWeight: "800", letterSpacing: "-1px", margin: 0 }}>Platform Capabilities</h2>
          <p style={{ fontSize: "16px", color: "#9ca3af", maxWidth: "600px", margin: "0 auto" }}>
            SignalLayer solves the trust and strategy problems inherent in general-purpose content tools.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }} className="md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            transition: "all 0.3s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(49,88,228,0.3)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
          >
            <span style={{ fontSize: "24px" }}>👥</span>
            <h3 style={{ fontSize: "18px", fontWeight: "700", margin: 0, color: "#ffffff" }}>Dual-Voice Coordination</h3>
            <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
              Generates discrete strategies for founder profiles and company pages, ensuring both publish distinct, non-duplicated content that reinforces your brand.
            </p>
          </div>

          {/* Card 2 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            transition: "all 0.3s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(49,88,228,0.3)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
          >
            <span style={{ fontSize: "24px" }}>💡</span>
            <h3 style={{ fontSize: "18px", fontWeight: "700", margin: 0, color: "#ffffff" }}>Explainable Strategy</h3>
            <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
              Every theme, idea, and post proposal is backed by a visible "Why" card mapping the business context and algorithms behind the recommendation.
            </p>
          </div>

          {/* Card 3 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            transition: "all 0.3s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(49,88,228,0.3)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
          >
            <span style={{ fontSize: "24px" }}>🛡️</span>
            <h3 style={{ fontSize: "18px", fontWeight: "700", margin: 0, color: "#ffffff" }}>Safe API Autopilot</h3>
            <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
              Direct integration with official LinkedIn APIs guarantees compliance. No browser automation or scraping that endangers your account.
            </p>
          </div>

          {/* Card 4 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            transition: "all 0.3s"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.borderColor = "rgba(49,88,228,0.3)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; }}
          >
            <span style={{ fontSize: "24px" }}>🎯</span>
            <h3 style={{ fontSize: "18px", fontWeight: "700", margin: 0, color: "#ffffff" }}>Lead Attribution</h3>
            <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
              Monitor and score comment threads. SignalLayer auto-extracts commercial interest signals and adds warm leads to your dashboard contacts spreadsheet.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works / The Four Gates */}
      <section id="how-it-works" style={{ background: "#0e0e15", padding: "100px 24px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "60px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <span style={{ color: "#6f8cff", fontSize: "13px", fontWeight: "700", letterSpacing: "1.5px" }}>SECURE WORKFLOW</span>
            <h2 style={{ fontSize: "36px", fontWeight: "800", letterSpacing: "-1px", margin: 0 }}>The Four Gates of Human Approval</h2>
            <p style={{ fontSize: "16px", color: "#9ca3af", maxWidth: "600px", margin: "0 auto" }}>
              SignalLayer works with you, not around you. Autonomy is earned and fully controlled by you at every stage.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            {/* Step 1 */}
            <div style={{ 
              display: "flex", 
              gap: "24px", 
              background: "#151522", 
              borderRadius: "16px", 
              padding: "24px", 
              border: "1px solid rgba(255,255,255,0.06)" 
            }} className="flex-col md:flex-row">
              <div style={{ 
                width: "48px", 
                height: "48px", 
                borderRadius: "50%", 
                background: "rgba(49, 88, 228, 0.15)", 
                color: "#6f8cff", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                fontWeight: "800",
                fontSize: "18px",
                flexShrink: 0
              }}>01</div>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", margin: "0 0 8px" }}>Gate 1 — Context & Brief Ingestion</h3>
                <p style={{ fontSize: "13.5px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
                  Enter your website, knowledge files, or link your existing profiles. SignalLayer creates a unified <b>Business & Voice Brief</b> mapping product benefits, persona targets, visual palettes, and vocabulary limits. You approve this source brief.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{ 
              display: "flex", 
              gap: "24px", 
              background: "#151522", 
              borderRadius: "16px", 
              padding: "24px", 
              border: "1px solid rgba(255,255,255,0.06)" 
            }} className="flex-col md:flex-row">
              <div style={{ 
                width: "48px", 
                height: "48px", 
                borderRadius: "50%", 
                background: "rgba(132, 98, 166, 0.15)", 
                color: "#c084fc", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                fontWeight: "800",
                fontSize: "18px",
                flexShrink: 0
              }}>02</div>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", margin: "0 0 8px" }}>Gate 2 — The 90-Day Strategy Blueprint</h3>
                <p style={{ fontSize: "13.5px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
                  The engine combines the Brief with industry playbooks to build a 90-day pipeline of content themes. Each theme comes with relevance scoring and macro goals. You customize the theme mix and cadence, then freeze the strategy version.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div style={{ 
              display: "flex", 
              gap: "24px", 
              background: "#151522", 
              borderRadius: "16px", 
              padding: "24px", 
              border: "1px solid rgba(255,255,255,0.06)" 
            }} className="flex-col md:flex-row">
              <div style={{ 
                width: "48px", 
                height: "48px", 
                borderRadius: "50%", 
                background: "rgba(16, 185, 129, 0.15)", 
                color: "#34d399", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                fontWeight: "800",
                fontSize: "18px",
                flexShrink: 0
              }}>03</div>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", margin: "0 0 8px" }}>Gate 3 — Rolling Calendar Approvals</h3>
                <p style={{ fontSize: "13.5px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
                  SignalLayer delivers completed drafts to your dashboard queue. Review the post copy, designed templates, and AI prompts. Tap "Approve & Schedule", "Request Revision" (up to 3 prompt loops), or rewrite snippets manually. Nothing goes live automatically.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div style={{ 
              display: "flex", 
              gap: "24px", 
              background: "#151522", 
              borderRadius: "16px", 
              padding: "24px", 
              border: "1px solid rgba(255,255,255,0.06)" 
            }} className="flex-col md:flex-row">
              <div style={{ 
                width: "48px", 
                height: "48px", 
                borderRadius: "50%", 
                background: "rgba(245, 158, 11, 0.15)", 
                color: "#fbbf24", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center", 
                fontWeight: "800",
                fontSize: "18px",
                flexShrink: 0
              }}>04</div>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#ffffff", margin: "0 0 8px" }}>Gate 4 — Insights & Iterative Revision</h3>
                <p style={{ fontSize: "13.5px", color: "#9ca3af", lineHeight: "1.6", margin: 0 }}>
                  Each week, the performance agent analyzes actual reach, saves, shares, and lead signals. It presents a simple-language strategy review digest proposing specific micro-adjustments (e.g. "+5% founder stories, decrease static guides"). You approve to increment the blueprint.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" style={{ maxWidth: "1280px", margin: "0 auto", padding: "100px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: "48px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ color: "#6f8cff", fontSize: "13px", fontWeight: "700", letterSpacing: "1.5px" }}>PRICING SCHEME</span>
          <h2 style={{ fontSize: "36px", fontWeight: "800", letterSpacing: "-1px", margin: 0 }}>Flexible, Value-Led Plans</h2>
          <p style={{ fontSize: "16px", color: "#9ca3af", maxWidth: "600px", margin: "0 auto 16px" }}>
            Select the posting velocity that matches your pipeline strategy. Cancel or swap tiers anytime.
          </p>

          {/* Monthly/Yearly toggle */}
          <div style={{ display: "flex", alignSelf: "center", background: "#151522", border: "1px solid rgba(255,255,255,0.08)", padding: "4px", borderRadius: "10px" }}>
            <button 
              type="button"
              onClick={() => setBillingPeriod("monthly")}
              style={{
                background: billingPeriod === "monthly" ? "#3158e4" : "transparent",
                color: billingPeriod === "monthly" ? "#ffffff" : "#9ca3af",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer"
              }}
            >
              Monthly
            </button>
            <button 
              type="button"
              onClick={() => setBillingPeriod("yearly")}
              style={{
                background: billingPeriod === "yearly" ? "#3158e4" : "transparent",
                color: billingPeriod === "yearly" ? "#ffffff" : "#9ca3af",
                border: "none",
                borderRadius: "8px",
                padding: "8px 16px",
                fontSize: "13px",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px"
              }}
            >
              Yearly <span style={{ background: "rgba(255,255,255,0.15)", color: "#ffffff", padding: "1px 6px", borderRadius: "10px", fontSize: "9px", fontWeight: "bold" }}>Save 20%</span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "24px" }} className="md:grid-cols-3">
          {/* Plan 1 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            transition: "transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
            transformStyle: "preserve-3d"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "perspective(1000px) rotateX(3deg) rotateY(-3deg) translateZ(8px) translateY(-5px)";
            e.currentTarget.style.borderColor = "rgba(49, 88, 228, 0.25)";
            e.currentTarget.style.boxShadow = "0 25px 45px rgba(0, 0, 0, 0.2), 0 15px 35px rgba(0, 0, 0, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
            e.currentTarget.style.boxShadow = "none";
          }}
          >
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#ffffff", margin: "0 0 4px" }}>Solo Founder</h3>
              <p style={{ fontSize: "13px", color: "#9ca3af", margin: 0 }}>Best for individual professionals establishing their authority.</p>
            </div>
            <div>
              <span style={{ fontSize: "40px", fontWeight: "900", color: "#ffffff" }}>
                ${billingPeriod === "yearly" ? "39" : "49"}
              </span>
              <span style={{ fontSize: "13px", color: "#6b7280" }}> / month</span>
            </div>
            
            <button 
              type="button"
              onClick={onSignInClick}
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "12px", width: "100%", color: "#ffffff", fontWeight: "700", cursor: "pointer" }}
            >
              Choose Plan
            </button>

            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> 1 Connected LinkedIn Profile</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> 3 Posts generated per week</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Explainable "Why" cards</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Full scheduling and queue features</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Lead scoring comments list</li>
            </ul>
          </div>

          {/* Plan 2 - Recommended */}
          <div style={{ 
            background: "#161625", 
            border: "2px solid #3158e4", 
            borderRadius: "16px", 
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            position: "relative",
            boxShadow: "0 10px 30px rgba(49,88,228,0.15)",
            transition: "transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease",
            transformStyle: "preserve-3d"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "perspective(1000px) rotateX(3deg) rotateY(-3deg) translateZ(8px) translateY(-5px)";
            e.currentTarget.style.boxShadow = "0 25px 45px rgba(49, 88, 228, 0.25), 0 15px 35px rgba(0, 0, 0, 0.4)";
            e.currentTarget.style.borderColor = "#4a6eff";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.boxShadow = "0 10px 30px rgba(49,88,228,0.15)";
            e.currentTarget.style.borderColor = "#3158e4";
          }}
          >
            <span style={{ 
              position: "absolute", 
              top: "-12px", 
              left: "50%", 
              transform: "translateX(-50%)", 
              background: "#3158e4", 
              color: "#ffffff", 
              fontSize: "11px", 
              fontWeight: "800", 
              padding: "4px 12px", 
              borderRadius: "12px",
              letterSpacing: "0.5px"
            }}>
              MOST POPULAR
            </span>

            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#ffffff", margin: "0 0 4px" }}>Growth Tectonic</h3>
              <p style={{ fontSize: "13px", color: "#9ca3af", margin: 0 }}>Perfect for founder + brand coordinate channels.</p>
            </div>
            <div>
              <span style={{ fontSize: "40px", fontWeight: "900", color: "#ffffff" }}>
                ${billingPeriod === "yearly" ? "79" : "99"}
              </span>
              <span style={{ fontSize: "13px", color: "#9ca3af" }}> / month</span>
            </div>
            
            <button 
              type="button"
              onClick={onSignInClick}
              style={{ background: "#3158e4", border: "none", borderRadius: "8px", padding: "12px", width: "100%", color: "#ffffff", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 14px rgba(49,88,228,0.3)" }}
            >
              Get Started
            </button>

            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span style={{ color: "#3158e4" }}>✓</span> 1 Founder profile + 1 Company page</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span style={{ color: "#3158e4" }}>✓</span> 5 Posts per week (coordinated)</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span style={{ color: "#3158e4" }}>✓</span> Custom visual templates kit</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span style={{ color: "#3158e4" }}>✓</span> Ingest website, PDFs & custom files</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span style={{ color: "#3158e4" }}>✓</span> Comments-to-lead pipeline & alerts</li>
            </ul>
          </div>

          {/* Plan 3 */}
          <div style={{ 
            background: "#12121a", 
            border: "1px solid rgba(255,255,255,0.06)", 
            borderRadius: "16px", 
            padding: "32px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            transition: "transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
            transformStyle: "preserve-3d"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "perspective(1000px) rotateX(3deg) rotateY(-3deg) translateZ(8px) translateY(-5px)";
            e.currentTarget.style.borderColor = "rgba(49, 88, 228, 0.25)";
            e.currentTarget.style.boxShadow = "0 25px 45px rgba(0, 0, 0, 0.2), 0 15px 35px rgba(0, 0, 0, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.06)";
            e.currentTarget.style.boxShadow = "none";
          }}
          >
            <div>
              <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#ffffff", margin: "0 0 4px" }}>Enterprise Scale</h3>
              <p style={{ fontSize: "13px", color: "#9ca3af", margin: 0 }}>Designed for multiple executive profiles and teams.</p>
            </div>
            <div>
              <span style={{ fontSize: "40px", fontWeight: "900", color: "#ffffff" }}>
                ${billingPeriod === "yearly" ? "159" : "199"}
              </span>
              <span style={{ fontSize: "13px", color: "#6b7280" }}> / month</span>
            </div>
            
            <button 
              type="button"
              onClick={onSignInClick}
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "12px", width: "100%", color: "#ffffff", fontWeight: "700", cursor: "pointer" }}
            >
              Choose Plan
            </button>

            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Up to 5 Executive LinkedIn profiles</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Multiple company page channels</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Unlimited weekly posts generation</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Advanced sentiment lead analysis</li>
              <li style={{ display: "flex", gap: "8px", color: "#d1d5db" }}><span>✓</span> Dedicated account strategist & SLA</li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section style={{ background: "#0e0e15", borderTop: "1px solid rgba(255,255,255,0.05)", padding: "100px 24px" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "48px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <span style={{ color: "#6f8cff", fontSize: "13px", fontWeight: "700", letterSpacing: "1.5px" }}>COMMON INQUIRIES</span>
            <h2 style={{ fontSize: "36px", fontWeight: "800", letterSpacing: "-1px", margin: 0 }}>Frequently Asked Questions</h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {faqData.map((item, index) => (
              <div key={index} style={{ 
                background: "#151522", 
                border: "1px solid rgba(255,255,255,0.06)", 
                borderRadius: "12px", 
                padding: "20px",
                cursor: "pointer"
              }}
              onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "700", color: "#ffffff" }}>{item.q}</h4>
                  <span style={{ fontSize: "18px", color: "#9ca3af" }}>
                    {openFaqIndex === index ? "−" : "+"}
                  </span>
                </div>
                {openFaqIndex === index && (
                  <p style={{ margin: "12px 0 0", fontSize: "13.5px", color: "#9ca3af", lineHeight: "1.6" }}>
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA / Sign In Portal */}
      <section style={{ 
        maxWidth: "1280px", 
        margin: "0 auto", 
        padding: "100px 24px 120px", 
        textAlign: "center",
        position: "relative"
      }}>
        <div style={{ 
          background: "linear-gradient(180deg, #12121a 0%, #151526 100%)", 
          border: "1px solid rgba(255,255,255,0.08)", 
          borderRadius: "24px", 
          padding: "60px 40px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)"
        }}>
          <h2 style={{ fontSize: "40px", fontWeight: "800", letterSpacing: "-1px", margin: "0 0 16px" }}>
            Connect Your Profile & Start Growing
          </h2>
          <p style={{ fontSize: "16px", color: "#9ca3af", maxWidth: "600px", margin: "0 auto 32px" }}>
            Get custom strategized posts based on your brand within 15 minutes. Take absolute control of your B2B LinkedIn presence.
          </p>

          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            <button 
              type="button"
              onClick={onSignInClick}
              style={{ 
                background: "#3158e4", 
                color: "#ffffff", 
                border: "none", 
                borderRadius: "8px", 
                padding: "14px 32px", 
                fontSize: "15px", 
                fontWeight: "700",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                transition: "background 0.2s",
                boxShadow: "0 4px 14px rgba(49, 88, 228, 0.3)"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#2547c4"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#3158e4"}
            >
              <span style={{ background: "#ffffff", color: "#3158e4", width: "18px", height: "18px", borderRadius: "2px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "bold" }}>in</span>
              Sign in with LinkedIn
            </button>
            <button 
              type="button"
              onClick={onExploreDemoClick}
              style={{ 
                background: "rgba(255,255,255,0.04)", 
                color: "#ffffff", 
                border: "1px solid rgba(255, 255, 255, 0.12)", 
                borderRadius: "8px", 
                padding: "14px 32px", 
                fontSize: "15px", 
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}
            >
              Explore Demo Mode
            </button>
          </div>

          <p style={{ fontSize: "12px", color: "#6b7280", margin: "24px 0 0" }}>
            Secure integration with the official LinkedIn API. We never access, copy, or distribute unapproved profile data.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ 
        borderTop: "1px solid rgba(255, 255, 255, 0.08)", 
        background: "#08080a", 
        padding: "40px 24px" 
      }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "14px", fontWeight: "800", color: "#ffffff" }}>SignalLayer</span>
            <span style={{ fontSize: "12px", color: "#4b5563" }}>© 2026 SignalLayer Inc. All rights reserved.</span>
          </div>
          <div style={{ display: "flex", gap: "20px", fontSize: "12px", color: "#9ca3af" }}>
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>Privacy Policy</a>
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>Terms of Service</a>
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>Support Contact</a>
          </div>
        </div>
      </footer>

      {/* Spin Animation Styles */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spinner {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
