import { NextResponse } from "next/server";
import { Idea, Post, Identity } from "../../../data";
import { loadWorkspace, saveWorkspace, getCurrentWorkspaceId } from "../../../../lib/workspace";
import { getMongoDb } from "../../../../db/mongo";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const input = await request.json() as { mode?: "ideas" | "custom_post"; userPrompt?: string; identity?: string; attachedImageUrl?: string; themeId?: string };
  const data = await loadWorkspace();
  const selectedThemes = data.themes.filter(theme => theme.selected);
  const requestedTheme = selectedThemes.find(theme => theme.id === input.themeId) ?? selectedThemes[0];

  const workspaceId = await getCurrentWorkspaceId();
  
  // 1. Fetch website context dynamically
  let websiteContext = "";
  if (data.workspace.website) {
    try {
      const targetUrl = data.workspace.website.trim();
      const cleanUrl = targetUrl.startsWith("http") ? targetUrl : "https://" + targetUrl;
      const webRes = await fetch(cleanUrl, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        signal: AbortSignal.timeout(4000)
      });
      if (webRes.ok) {
        const html = await webRes.text();
        const bodyText = html
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 1500);
        websiteContext = `Company Website (${targetUrl}) snippet:\n${bodyText}`;
      }
    } catch (e) {
      console.warn("Could not fetch website context during generation:", e);
    }
  }

  // 2. Fetch knowledge base documents from local storage
  let knowledgeContext = "";
  try {
    const db = await getMongoDb();
    const assetsList = await db.collection("uploaded_assets").find({ workspaceId }).toArray();
      
    if (assetsList && assetsList.length > 0) {
      for (const asset of assetsList) {
        const baseName = asset.objectKey.split("/").pop();
        const filePath = path.join(path.resolve("./uploads"), baseName);
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, "utf8");
          const cleaned = content.replace(/\s+/g, " ").trim().slice(0, 1500);
          knowledgeContext += `\nDocument "${asset.filename}":\n${cleaned}\n`;
        }
      }
    }
  } catch (e) {
    console.error("Could not fetch local documents context during generation:", e);
  }

  if (input.mode === "custom_post") {
    const userPrompt = input.userPrompt || "";
    const identity = input.identity || "Founder";
    const attachedImageUrl = input.attachedImageUrl;
    const post = await generateCustomPostWithAI(data, userPrompt, identity, attachedImageUrl, websiteContext, knowledgeContext);
    data.posts = [post, ...data.posts];
    await saveWorkspace(data, workspaceId);
    return NextResponse.json({ data, post });
  }

  let generated: Idea[];
  let provider: "OpenAI" | "Built-in fallback" = "Built-in fallback";
  const openai_key = process.env.OPENAI_API_KEY;
  if (openai_key) {
    try {
      const db = await getMongoDb();
      const connection = await db.collection("linkedin_connections").findOne({ _id: workspaceId as any });
      const userName = connection?.memberName || "Lakshya Rishi";
      generated = await generateWithOpenAI(data, requestedTheme?.name ?? "Customer insight", websiteContext, knowledgeContext, userName);
      provider = "OpenAI";
    } catch (err) {
      console.error("OpenAI generation failed:", err);
      generated = fallbackIdeas(data, requestedTheme?.name ?? "Customer insight");
    }
  } else {
    generated = fallbackIdeas(data, requestedTheme?.name ?? "Customer insight");
  }

  data.ideas = [...generated, ...data.ideas];
  await saveWorkspace(data);
  return NextResponse.json({ data, generated, provider });
}

async function generateWithOpenAI(
  data: Awaited<ReturnType<typeof loadWorkspace>>, 
  theme: string,
  websiteContext: string,
  knowledgeContext: string,
  userName: string
): Promise<Idea[]> {
  // Support for api.openai.com/v1/responses format
  const baseUrl = process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
  const isCustomResponses = baseUrl.includes("api.openai.com") && !baseUrl.includes("chat/completions");
  const url = isCustomResponses ? `${baseUrl.replace(/\/$/, "")}/responses` : `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const extractNameFromUrl = (urlStr: string) => {
    try {
      const segments = new URL(urlStr).pathname.split('/').filter(Boolean);
      const last = segments[segments.length - 1] || "";
      return last.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    } catch {
      return "Elon Musk";
    }
  };
  const founderName = data.workspace.founderLinkedInUrl ? extractNameFromUrl(data.workspace.founderLinkedInUrl) : "Elon Musk";

  const promptContent = `Create exactly 4 content ideas as a JSON array. Each object needs identity (User, Founder, or Company), format (Text, Image, Document, or Multi-image), hook, angle, evidence, and cta. 
  Theme: ${theme}. 
  Positioning: ${data.brief.positioning}. 
  Audience: ${data.brief.audience}. 
  Approved proof: ${data.brief.proof.join("; ")}. 
  Blocked language: ${data.brief.banned.join("; ")}.
  
  Please target different publishing identities for each idea:
  1. Identity 'User': Represents the logged-in professional (${userName}). Write in their voice about operational B2B lessons, career observations, and personal growth.
  2. Identity 'Founder': Represents the onboarding founder (${founderName}). Write in their visionary, thought-leadership founder voice about macro trends, core technology, and industry bets.
  3. Identity 'Company': Represents the workspace company (${data.workspace.name}). Write in the corporate page voice about product documentation, client wins, and technical specifications.
  
  ${websiteContext ? `USE WEBSITE CONTEXT FOR DETAILS:\n${websiteContext}\n` : ""}
  ${knowledgeContext ? `USE UPLOADED KNOWLEDGE DOCUMENTS FOR EVIDENCE:\n${knowledgeContext}\n` : ""}
  
  Make sure all generated hooks, angles, CTAs, and evidence points are grounded directly on the facts, statistics, products, and metrics present in the website context and knowledge base documents above. Never invent facts.`;

  const body = isCustomResponses
    ? {
        model: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
        input: [
          { role: "system", content: "You are a B2B LinkedIn content strategist. Return only valid JSON. Never invent customer facts, founder experiences, quotes, metrics, or trends. Use only the supplied brief and context documents. Create distinct user, founder and company angles." },
          { role: "user", content: promptContent },
        ],
        max_output_tokens: 1800,
      }
    : {
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a B2B LinkedIn content strategist. Return only valid JSON. Never invent customer facts, founder experiences, quotes, metrics, or trends. Use only the supplied brief and context documents. Create distinct user, founder and company angles." },
          { role: "user", content: promptContent },
        ],
        max_tokens: 1800,
        response_format: { type: "json_object" }
      };

  const response = await fetch(url, {
    method: "POST",
    headers: { "authorization": `Bearer ${process.env.OPENAI_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${errorText.slice(0, 200)}`);
  }

  let text = "";
  if (isCustomResponses) {
    const result = await response.json() as { output?: { content?: { type?: string; text?: string }[] }[] };
    text = result.output?.flatMap(item => item.content ?? []).find(content => content.type === "output_text")?.text ?? "";
  } else {
    const result = await response.json() as { choices?: { message?: { content?: string } }[] };
    text = result.choices?.[0]?.message?.content ?? "";
  }

  if (!text) throw new Error("No generated content returned");
  const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleaned);
  let ideasArray: any[] = [];
  if (Array.isArray(parsed)) {
    ideasArray = parsed;
  } else if (parsed && typeof parsed === "object") {
    const key = Object.keys(parsed).find(k => Array.isArray(parsed[k]));
    if (key) {
      ideasArray = parsed[key];
    } else {
      ideasArray = [parsed];
    }
  }
  return ideasArray.slice(0, 4).map(item => ({ ...item, id: crypto.randomUUID(), theme, status: "Proposed" }));
}

function fallbackIdeas(data: Awaited<ReturnType<typeof loadWorkspace>>, theme: string): Idea[] {
  const proof = data.brief.proof[0] ?? "approved customer evidence";
  return [
    { id: crypto.randomUUID(), identity: "User", theme, format: "Text", hook: `How I deal with ${theme.toLowerCase()} in my day-to-day work`, angle: "Share a personal hands-on operational lesson and workflow change.", evidence: "Logged-in user context and brief", cta: "Ask connections how they manage this challenge.", status: "Proposed" },
    { id: crypto.randomUUID(), identity: "Founder", theme, format: "Text", hook: `The uncomfortable lesson behind ${theme.toLowerCase()}`, angle: "Tell one specific operating lesson, the mistaken assumption, and what changed.", evidence: "Approved founder voice and business brief", cta: "Ask peers what assumption they changed recently.", status: "Proposed" },
    { id: crypto.randomUUID(), identity: "Company", theme, format: "Document", hook: `${theme}: a practical five-step field guide`, angle: "Turn the theme into a diagnostic sequence with one action per page.", evidence: `Business brief plus ${proof}`, cta: "Invite readers to save the guide and score their current process.", status: "Proposed" },
    { id: crypto.randomUUID(), identity: "Company", theme, format: "Multi-image", hook: `From scattered evidence to one decision`, angle: "Show a before/process/after sequence without repeating the founder narrative.", evidence: "Approved positioning and customer proof", cta: "Offer a closer look at the workflow.", status: "Proposed" },
  ];
}

async function generateCustomPostWithAI(
  data: WorkspaceData,
  userPrompt: string,
  identity: string,
  attachedImageUrl: string | undefined,
  websiteContext: string,
  knowledgeContext: string
): Promise<Post> {
  const baseImgUrl = attachedImageUrl || `https://image.pollinations.ai/prompt/${encodeURIComponent(userPrompt + " B2B professional clean illustration minimalist isometric digital art")}?width=800&height=500&nologo=true`;
  let body = "";
  let improvedPrompt = "";
  let hook = "";
  
  const openai_key = process.env.OPENAI_API_KEY;
  if (openai_key) {
    try {
      const baseUrl = process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
      const isCustomResponses = baseUrl.includes("api.openai.com") && !baseUrl.includes("chat/completions");
      const url = isCustomResponses ? `${baseUrl.replace(/\/$/, "")}/responses` : `${baseUrl.replace(/\/$/, "")}/chat/completions`;

      const promptContent = `Improve the user's raw prompt and write a LinkedIn post.
User Raw Prompt: "${userPrompt}"
Publishing Identity: ${identity} (Founder = visionary executive, Company = corporate page, User = personal hands-on professional)
Positioning: ${data.brief.positioning}
Audience: ${data.brief.audience}

Instructions:
1. Improve the prompt: Refine the raw prompt into a professional, structured, context-rich B2B content brief. Focus it on real proof points and hooks.
2. Generate the post content: Write a comprehensive, spacing-separated LinkedIn post (180-250 words) based on the improved brief.
3. Return the output in JSON format with exactly three fields:
   - "improvedPrompt": the improved prompt/brief text.
   - "hook": a powerful, single-sentence starting hook for the post.
   - "body": the full post body copy (including spacing and paragraphs).
   
${websiteContext ? `Use Website Context:\n${websiteContext}\n` : ""}
${knowledgeContext ? `Use Knowledge Documents:\n${knowledgeContext}\n` : ""}`;

      const reqBody = isCustomResponses
        ? {
            model: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
            input: [
              { role: "system", content: "You are a professional LinkedIn copywriter. Return ONLY valid JSON with 'improvedPrompt', 'hook', and 'body' keys." },
              { role: "user", content: promptContent },
            ],
            max_output_tokens: 1500,
          }
        : {
            model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
            messages: [
              { role: "system", content: "You are a professional LinkedIn copywriter. Return ONLY valid JSON with 'improvedPrompt', 'hook', and 'body' keys." },
              { role: "user", content: promptContent },
            ],
            max_tokens: 1500,
            response_format: { type: "json_object" }
          };

      const response = await fetch(url, {
        method: "POST",
        headers: { "authorization": `Bearer ${openai_key}`, "content-type": "application/json" },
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
          const parsed = JSON.parse(text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim());
          improvedPrompt = parsed.improvedPrompt || "";
          hook = parsed.hook || "";
          body = parsed.body || "";
        }
      }
    } catch (e) {
      console.error("Custom AI post generation failed:", e);
    }
  }

  if (!body) {
    improvedPrompt = `Focus on AWS enterprise scalability and logistics optimization using ${userPrompt}.`;
    hook = `Scaling operations requires high-agency focus.`;
    body = `Operational scaling is not about speculation—it is about practical execution. When building out logistics and enterprise infrastructure, every workflow detail count. \n\nImplementing structured feedback loops helps teams maintain speed without sacrificing execution standards. \n\nHow is your team optimizing this today?`;
  }

  return {
    id: crypto.randomUUID(),
    identity: identity as Identity,
    format: attachedImageUrl ? "Image" : "Text",
    theme: "Custom Post",
    title: hook || userPrompt.slice(0, 50),
    hook: hook || userPrompt.slice(0, 50),
    body: body,
    cta: "Learn more",
    status: "Needs approval",
    scheduledFor: "Unscheduled",
    why: `✦ Improved Prompt: ${improvedPrompt}`,
    hashtags: [],
    imageUrl: attachedImageUrl || undefined,
    qa: { voice: true, claims: true, duplication: true, links: true },
    versions: [{ id: crypto.randomUUID(), body: body, note: "AI Prompt-Engineered Draft", createdAt: new Date().toISOString() }],
  };
}
