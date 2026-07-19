import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";
import { Theme } from "../../../data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { url, name } = await request.json() as { url?: string; name?: string };
    
    let profileName = name && name !== "Aditi Gupta" ? name : "Aditi Gupta";
    if (profileName === "Aditi Gupta" && url) {
      try {
        const segments = new URL(url).pathname.split("/").filter(Boolean);
        const last = segments[segments.length - 1] || "";
        if (last && last !== "in") {
          profileName = last
            .split("-")
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
        }
      } catch {}
    }

    let result;
    if (env.OPENAI_API_KEY) {
      try {
        result = await generateLinkedinThemesWithAI(profileName, url || "");
      } catch (aiErr) {
        console.error("AI Linkedin theme generation failed, falling back:", aiErr);
        result = fallbackThemesFromLinkedin(profileName, url || "");
      }
    } else {
      result = fallbackThemesFromLinkedin(profileName, url || "");
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Linkedin scrape handler error:", error);
    return NextResponse.json({ error: "Failed to parse LinkedIn profile" }, { status: 500 });
  }
}

async function generateLinkedinThemesWithAI(name: string, url: string) {
  const system = "You are a professional LinkedIn growth consultant. Output a JSON block matching the requested schema. Return ONLY valid JSON.";
  const user = `Generate exactly 4 personal branding content themes for this professional on LinkedIn.
Name: ${name}
Profile URL: ${url}

Format each theme to match this TypeScript type:
{
  id: string (t1, t2, t3, t4),
  name: string (theme name),
  description: string (theme description),
  score: number (1-100 relevance score),
  selected: boolean (set true for the first 2-3 themes),
  evidence: string (why this theme fits this person's personal brand on LinkedIn),
  fit: "Founder" | "Both",
  color: string (hex color code suitable for the brand/aesthetic)
}

Output structure:
{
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
        max_output_tokens: 1000,
      }
    : {
        model: env.OPENAI_MODEL ?? "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        max_tokens: 1000,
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
  return JSON.parse(cleaned) as { themes: Theme[] };
}

function fallbackThemesFromLinkedin(name: string, url: string) {
  const themes: Theme[] = [
    {
      id: "t-li-1",
      name: `${name}'s Leadership Lessons`,
      description: `Sharing practical takeaways on scaling teams, building operational culture, and personal growth.`,
      score: 93,
      selected: true,
      evidence: `Extracted from LinkedIn profile context for ${name}.`,
      fit: "Founder",
      color: "#3559e0",
    },
    {
      id: "t-li-2",
      name: "Founder-Led Growth",
      description: "How keeping a direct line to customers helps refine product strategy and accelerate revenue.",
      score: 87,
      selected: true,
      evidence: `Optimized for B2B networking on LinkedIn.`,
      fit: "Both",
      color: "#db6b3f",
    },
    {
      id: "t-li-3",
      name: "Industry Diagnostics & Audits",
      description: "Step-by-step guides on auditing workflows, checking pipelines, and identifying operational leaks.",
      score: 82,
      selected: false,
      evidence: `Derived from professional service frameworks.`,
      fit: "Both",
      color: "#5f8c70",
    },
    {
      id: "t-li-4",
      name: "Building in Public",
      description: `Behind-the-scenes stories of launching services, testing assumptions, and growing a brand.`,
      score: 78,
      selected: false,
      evidence: "High engagement builder content for personal networks",
      fit: "Founder",
      color: "#9a68b5",
    },
  ];

  return { themes };
}
