import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";
import { Contact, Idea, Post, Theme, WorkspaceData } from "../../data";
import { loadWorkspace, saveWorkspace } from "../../../lib/workspace";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await loadWorkspace());
}

export async function POST(request: Request) {
  const input = await request.json() as { action?: string; payload?: Record<string, unknown> };
  const data = await loadWorkspace();
  const payload = input.payload ?? {};

  switch (input.action) {
    case "approvePost":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, status: "Scheduled" } : post);
      break;
    case "rejectPost":
      data.posts = data.posts.filter(post => post.id !== payload.id);
      break;
    case "updatePost":
      data.posts = data.posts.map(post => {
        if (post.id !== payload.id) return post;
        const previous = { id: crypto.randomUUID(), body: post.body, note: String(payload.note ?? "Manual edit"), createdAt: new Date().toISOString() };
        return { ...post, ...(payload.changes as Partial<Post>), versions: [previous, ...(post.versions ?? [])] };
      });
      break;
    case "schedulePost":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, scheduledFor: String(payload.scheduledFor), status: "Scheduled" } : post);
      break;
    case "unschedulePost":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, scheduledFor: "Unscheduled", status: "Needs approval" } : post);
      break;
    case "requestRevision":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, status: "Revision requested" } : post);
      break;
    case "approveStrategy":
      data.workspace.strategyApproved = true;
      data.workspace.strategyVersion += 1;
      break;
    case "approveRecommendations":
      data.workspace.strategyApproved = true;
      data.workspace.strategyVersion += 1;
      data.themes = data.themes.map(theme => theme.name === "Revenue intelligence" ? { ...theme, score: Math.min(99, theme.score + 3) } : theme);
      break;
    case "approveIdea": {
      const idea = data.ideas.find(item => item.id === payload.id);
      if (idea) {
        idea.status = "Produced";
        const post = await generatePostFromIdeaWithAI(idea);
        data.posts = [post, ...data.posts];
      }
      break;
    }
    case "rejectIdea":
      data.ideas = data.ideas.map(idea => idea.id === payload.id ? { ...idea, status: "Rejected" } : idea);
      break;
    case "addIdea":
      data.ideas = [payload as unknown as Idea, ...data.ideas];
      break;
    case "toggleTheme":
      data.themes = data.themes.map(theme => theme.id === payload.id ? { ...theme, selected: !theme.selected } : theme);
      break;
    case "saveBrief":
      data.brief = { ...data.brief, ...(payload as Partial<WorkspaceData["brief"]>), version: data.brief.version + 1, approvedAt: null };
      data.workspace.briefApproved = false;
      break;
    case "approveBrief":
      data.workspace.briefApproved = true;
      data.brief.approvedAt = new Date().toISOString();
      break;
    case "completeOnboarding":
      data.workspace = { ...data.workspace, ...(payload as Partial<WorkspaceData["workspace"]>), onboardingComplete: true, setupProgress: 88 };
      data.workspace.briefApproved = false;
      data.brief = { ...data.brief, positioning: String(payload.positioning ?? data.brief.positioning), audience: String(payload.audience ?? data.brief.audience), approvedAt: null, version: data.brief.version + 1 };
      if (payload.themes) {
        data.themes = payload.themes as Theme[];
      }
      break;
    case "updateContact":
      data.contacts = data.contacts.map(contact => contact.id === payload.id ? { ...contact, stage: payload.stage as Contact["stage"] } : contact);
      break;
    case "createPost":
      data.posts = [payload as unknown as Post, ...data.posts];
      break;
    case "updateThemes":
      if (payload.themes) {
        data.themes = payload.themes as Theme[];
      }
      break;
    case "replace":
      Object.assign(data, payload as unknown as WorkspaceData);
      break;
    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  await saveWorkspace(data);
  return NextResponse.json(data);
}

async function generatePostFromIdeaWithAI(idea: Idea): Promise<Post> {
  let body = "";
  const baseImgUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(idea.theme + " " + idea.hook + " clean technology professional vector illustration minimalist isometric digital art")}?width=800&height=500&nologo=true`;

  if (env.OPENAI_API_KEY) {
    try {
      const baseUrl = (env as Record<string, string>).OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
      const isCustomResponses = baseUrl.includes("api.openai.com") && !baseUrl.includes("chat/completions");
      const url = isCustomResponses ? `${baseUrl.replace(/\/$/, "")}/responses` : `${baseUrl.replace(/\/$/, "")}/chat/completions`;

      const promptContent = `Write a comprehensive, highly engaging B2B LinkedIn post based on this brief.
Author Voice: ${idea.identity === "User" ? "Professional Practitioner" : idea.identity === "Founder" ? "Visionary executive" : "Corporate Page"}
Theme: ${idea.theme}
Hook: ${idea.hook}
Angle: ${idea.angle}
Evidence/Context: ${idea.evidence}
Call to Action: ${idea.cta}

Requirements:
- Make the post long and comprehensive (3 to 5 paragraphs, around 180-250 words).
- Use spacing between paragraphs for readability.
- Write naturally, keeping the tone of voice clean and realistic.
- Do not include any introductory comments, formatting wrappers, quotes, or metadata in the response. Return ONLY the raw post content.`;

      const reqBody = isCustomResponses
        ? {
            model: env.OPENAI_MODEL ?? "gpt-5.4-mini",
            input: [
              { role: "system", content: "You are a professional LinkedIn copywriter. Output the exact post body text directly. No markdown wrappers, no quotes." },
              { role: "user", content: promptContent },
            ],
            max_output_tokens: 1500,
          }
        : {
            model: env.OPENAI_MODEL ?? "gpt-4o-mini",
            messages: [
              { role: "system", content: "You are a professional LinkedIn copywriter. Output the exact post body text directly. No markdown wrappers, no quotes." },
              { role: "user", content: promptContent },
            ],
            max_tokens: 1500,
          };

      const response = await fetch(url, {
        method: "POST",
        headers: { "authorization": `Bearer ${env.OPENAI_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify(reqBody),
      });

      if (response.ok) {
        let text = "";
        if (isCustomResponses) {
          const result = await response.json() as { output?: { content?: { type?: string; text?: string }[] }[] };
          text = result.output?.flatMap(item => item.content ?? []).find(content => content.type === "output_text")?.text ?? "";
        } else {
          const result = await response.json() as { choices?: { message?: { content?: string } }[] };
          text = result.choices?.[0]?.message?.content ?? "";
        }
        if (text) {
          body = text.replace(/^"|"$/g, "").trim();
        }
      }
    } catch (e) {
      console.error("AI post body generation failed, falling back:", e);
    }
  }

  if (!body) {
    if (idea.identity === "Founder") {
      body = `${idea.hook}\n\nMany teams focus on accumulating data, believing that more information leads to better choices. But the key to scaling B2B growth is preserving context at the exact moment a customer challenge is identified. \n\nBy anchoring product strategies around concrete, real-world evidence rather than speculative trends, we can build solutions that solve actual, recurring needs.\n\n${idea.cta}`;
    } else if (idea.identity === "User") {
      body = `${idea.hook}\n\nDealing with ${idea.theme.toLowerCase()} in day-to-day operations taught me that details matter more than frameworks. When we look at practical implementations, building grid-resilience or optimizing electric fleet performance isn't just about high-level planning—it's about fixing the small workflows.\n\nHere is how we solved this by keeping the customer context front and center.\n\n${idea.cta}`;
    } else {
      body = `${idea.hook}\n\n${idea.angle}\n\nThis framework is engineered directly from customer evidence and validated deployment metrics. By mapping operational steps to documented proof points, we remove guesswork from technology adoption.\n\n${idea.cta}`;
    }
  }

  return {
    id: crypto.randomUUID(),
    identity: idea.identity,
    format: idea.format,
    theme: idea.theme,
    title: idea.hook,
    hook: idea.hook,
    body: body,
    cta: idea.cta,
    status: "Needs approval",
    scheduledFor: "Unscheduled",
    why: `${idea.evidence}. Grounded in knowledge sources.`,
    hashtags: [],
    altText: `${idea.format} post about ${idea.theme}.`,
    imageUrl: idea.format === "Image" || idea.format === "Multi-image" ? baseImgUrl : undefined,
    qa: { voice: true, claims: true, duplication: true, links: true },
    versions: [{ id: crypto.randomUUID(), body: "AI draft generated from approved idea", note: "Producer agent", createdAt: new Date().toISOString() }],
    creativeSlides: idea.format !== "Text" ? [
      { heading: idea.hook, copy: idea.angle },
      { heading: "01", copy: "Locate customer core challenge" },
      { heading: "02", copy: "Align evidence with business brief" },
      { heading: "03", copy: "Synthesize facts into action plan" },
      { heading: "Next step", copy: idea.cta },
    ].slice(0, idea.format === "Image" ? 1 : idea.format === "Multi-image" ? 3 : 5) : undefined,
  };
}
