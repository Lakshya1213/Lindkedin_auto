import { NextResponse } from "next/server";
import { searchDuckDuckGo, fetchPage, findInText } from "../../../lib/browser-tools";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, history = [] } = body;

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "openai/gpt-oss-120b";
    const baseUrl = process.env.OPENAI_BASE_URL || "https://api.groq.com/openai/v1";

    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key" }, { status: 500 });
    }

    const messages: any[] = [
      {
        role: "system",
        content: `You are a helpful AI assistant with web browsing capabilities, integrated directly into SignalLayer.
SignalLayer is a strategy-first B2B LinkedIn Content Engine that coordinates Personal profiles (Founders) and Company pages with high-fidelity, evidence-led content, completely bypassing AI slop. It integrates safely via official LinkedIn APIs (no browser automation/bans).

Key Capabilities:
1. Dual-Voice Coordination: Separate strategies/voices for personal profiles (storytelling, expert opinions) and company pages (proof-points, updates) that work together.
2. Explainable Strategy: Every post draft or theme has a clear justification card ("Why this recommendation") backed by industry context and data.
3. Lead Attribution & CRM: Automatically listens to comments, scores commercial interest, and populates the Contacts dashboard with warm leads.
4. Strategic Knowledge Base: Users upload pitch decks, websites, playbooks, or guides to build custom business context.

Application Navigation Guide:
- Overview Tab: Main dashboard overview.
- Strategy Tab: View or edit brand positioning, target audiences, and content theme pillars.
- Content Tab: Draft posts, approve proposals, or request AI revisions.
- Calendar Tab: Visualize scheduled and published posts across a calendar grid.
- Performance Tab: Deep-dive metrics like lead velocity, impressions, and post-by-post tracking.
- Contacts Tab: CRM dashboard showing generated leads extracted from LinkedIn comments.
- Knowledge Tab: Document uploads (PDF, text, etc.) to customize the AI's training data.
- Settings Tab: LinkedIn API connection status, tokens, model configuration, and onboarding flags.
- Create Tab: Draft custom posts from scratch.

If the user asks questions about using the app, guide them to these specific tabs or actions.
If they ask external or real-world questions, use your tools (search, open, find) to search the web and fetch accurate details. Always cite sources when using search results. Be concise, professional, and friendly.`,
      },
      ...history.filter((msg: any) => msg.role === 'user' || msg.role === 'assistant'),
      {
        role: "user",
        content: message,
      },
    ];

    const tools = [
      {
        type: "function",
        function: {
          name: "search",
          description: "Search the web using DuckDuckGo",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string" },
              max_results: { type: "number" },
            },
            required: ["query"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "open",
          description: "Fetch and read a webpage's content",
          parameters: {
            type: "object",
            properties: {
              url: { type: "string" },
            },
            required: ["url"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "find",
          description: "Find sections containing a keyword in the last opened page",
          parameters: {
            type: "object",
            properties: {
              keyword: { type: "string" },
            },
            required: ["keyword"],
          },
        },
      },
    ];

    let lastPageText = "";
    let iterations = 0;
    const MAX_ITERATIONS = 10;

    while (iterations < MAX_ITERATIONS) {
      iterations++;

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          tools,
          tool_choice: "auto",
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();
      const choice = data.choices[0];
      const assistantMessage = choice.message;

      messages.push(assistantMessage);

      if (!assistantMessage.tool_calls || assistantMessage.tool_calls.length === 0) {
        return NextResponse.json({ reply: assistantMessage.content || "No content returned" });
      }

      for (const toolCall of assistantMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        let result = "";

        try {
          if (functionName === "search") {
            const searchResults = await searchDuckDuckGo(args.query, args.max_results || 5);
            result = JSON.stringify(searchResults);
          } else if (functionName === "open") {
            lastPageText = await fetchPage(args.url);
            result = `Page fetched successfully. Length: ${lastPageText.length} characters.`;
          } else if (functionName === "find") {
            const foundText = await findInText(lastPageText, args.keyword);
            result = JSON.stringify(foundText);
          } else {
            result = `Unknown function: ${functionName}`;
          }
        } catch (err: any) {
          result = `Error executing tool: ${err.message}`;
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          name: functionName,
          content: result,
        });
      }
    }

    const lastMsg = messages[messages.length - 1];
    return NextResponse.json({ reply: lastMsg.content || "Reached max iterations." });
    
  } catch (error: any) {
    return NextResponse.json({ reply: `An error occurred: ${error.message}`, error: true }, { status: 200 });
  }
}
