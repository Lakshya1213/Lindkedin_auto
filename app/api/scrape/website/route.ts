import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";
import { Theme } from "../../../data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { url } = await request.json() as { url?: string };
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    let targetUrl = url.trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "https://" + targetUrl;
    }

    let html = "";
    try {
      const response = await fetch(targetUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        html = await response.text();
      }
    } catch (err) {
      console.warn("Scraping website failed, running with minimal metadata:", err);
    }

    const meta = extractPageMeta(html);

    let result;
    if (env.OPENAI_API_KEY) {
      try {
        result = await generateThemesWithAI(targetUrl, meta);
      } catch (aiErr) {
        console.error("AI theme generation failed, falling back:", aiErr);
        result = fallbackThemesFromWebsite(targetUrl, meta);
      }
    } else {
      result = fallbackThemesFromWebsite(targetUrl, meta);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Scrape handler error:", error);
    return NextResponse.json({ error: "Failed to parse website" }, { status: 500 });
  }
}

function extractPageMeta(html: string) {
  if (!html) return { title: "", description: "", siteName: "", bodyText: "" };
  
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : "";

  const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i) ||
                    html.match(/<meta[^>]+content="([^"]+)"[^>]+name="description"/i) ||
                    html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i);
  const description = descMatch ? descMatch[1].trim() : "";

  const siteNameMatch = html.match(/<meta[^>]+property="og:site_name"[^>]+content="([^"]+)"/i);
  const siteName = siteNameMatch ? siteNameMatch[1].trim() : "";

  const bodyText = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 3000);

  return { title, description, siteName, bodyText };
}

async function generateThemesWithAI(url: string, meta: ReturnType<typeof extractPageMeta>) {
  const system = "You are a professional B2B marketing assistant. Analyze company website information and output a JSON block matching the requested schema. Return ONLY valid JSON.";
  const user = `Analyze this company website details:
URL: ${url}
Title: ${meta.title}
Site Name: ${meta.siteName}
Description: ${meta.description}
Page text snippet: ${meta.bodyText}

Generate:
1. "name": The actual company/brand name.
2. "industry": The primary industry of the company (e.g. AI SaaS, FinTech, Healthcare).
3. "positioning": A strong B2B positioning brief statement.
4. "audience": Who they target primarily on LinkedIn.
5. "themes": Exactly 4 content themes for LinkedIn. Format each theme to match this TypeScript type:
{
  id: string (t1, t2, t3, t4),
  name: string (theme name),
  description: string (theme description),
  score: number (1-100 relevance score),
  selected: boolean (set true for the first 2-3 themes),
  evidence: string (why this theme fits the website evidence),
  fit: "Founder" | "Company" | "Both",
  color: string (hex color code suitable for the brand/aesthetic)
}

Output structure:
{
  "name": "...",
  "industry": "...",
  "positioning": "...",
  "audience": "...",
  "themes": [...]
}`;

  const apiKey = env.OPENAI_API_KEY;
  const baseUrl = (env as Record<string, string>).OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1";
  const isCustomResponses = baseUrl.includes("api.openai.com") && !baseUrl.includes("chat/completions");
  const endpoint = isCustomResponses ? `${baseUrl.replace(/\/$/, "")}/responses` : `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const body = isCustomResponses
    ? {
        model: env.OPENAI_MODEL ?? "gpt-5.4-mini",
        input: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_output_tokens: 1500,
      }
    : {
        model: env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: 1500,
        response_format: { type: "json_object" }
      };

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "authorization": `Bearer ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI request failed: ${errorText}`);
  }

  let text = "";
  if (isCustomResponses) {
    const result = await response.json() as { output?: { content?: { type?: string; text?: string }[] }[] };
    text = result.output?.flatMap(item => item.content ?? []).find(content => content.type === "output_text")?.text ?? "";
  } else {
    const result = await response.json() as { choices?: { message?: { content?: string } }[] };
    text = result.choices?.[0]?.message?.content ?? "";
  }

  if (!text) throw new Error("No response content from OpenAI");
  const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned) as { name: string; industry: string; positioning: string; audience: string; themes: Theme[] };
}

function fallbackThemesFromWebsite(url: string, meta: ReturnType<typeof extractPageMeta>) {
  let name = "Company";
  try {
    const host = new URL(url).hostname.replace("www.", "");
    name = host.split(".")[0];
    name = name.charAt(0).toUpperCase() + name.slice(1);
  } catch {}

  const title = meta.title || `${name} Website`;
  const desc = meta.description || `Professional platforms for B2B scale.`;
  
  const positioning = `High-impact solutions scaling operations for ${name} client partners.`;
  const audience = `Senior executives, department heads, and managers focused on optimization.`;

  const themes: Theme[] = [
    {
      id: "t-web-1",
      name: `${name} Product Innovation`,
      description: `Deep dives into how ${name} resolves core client pain points and streamlines workflows.`,
      score: 95,
      selected: true,
      evidence: title ? `Extracted from title: "${title.slice(0, 60)}"` : "Direct brand association",
      fit: "Company",
      color: "#3559e0",
    },
    {
      id: "t-web-2",
      name: "Industry Standards & Trends",
      description: "Analyzing changing regulations, tech trends, and tactical approaches in the B2B sector.",
      score: 88,
      selected: true,
      evidence: desc ? `Based on description: "${desc.slice(0, 60)}"` : "Secondary market fit",
      fit: "Both",
      color: "#db6b3f",
    },
    {
      id: "t-web-3",
      name: "Founder Insights",
      description: `Lessons learned by the founder while building ${name} and adapting to client needs.`,
      score: 80,
      selected: false,
      evidence: "Founder-led B2B growth best practice",
      fit: "Founder",
      color: "#5f8c70",
    },
    {
      id: "t-web-4",
      name: "Operational Excellence",
      description: "Improving speed, delivery quality, and scalability metrics for growing organizations.",
      score: 75,
      selected: false,
      evidence: "General operational optimization trends",
      fit: "Both",
      color: "#9a68b5",
    },
  ];

  return { name, industry: "Business Services", positioning, audience, themes };
}
