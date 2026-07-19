import { env } from "cloudflare:workers";
import { NextResponse } from "next/server";
import { getLinkedInConnection } from "../../../../../lib/linkedin";
import { decryptToken } from "../../../../../lib/token-crypto";
import { getCurrentWorkspaceId, loadWorkspace, saveWorkspace } from "../../../../../lib/workspace";

export const dynamic = "force-dynamic";

export async function POST() {
  const workspaceId = await getCurrentWorkspaceId();
  const [data, connection] = await Promise.all([loadWorkspace(workspaceId), getLinkedInConnection(workspaceId)]);
  if (!connection) {
    let addedCount = 0;
    const demoContacts = [
      {
        id: "demo-contact-1",
        name: "Sarah Jenkins",
        role: "Director of Supply Chain",
        company: "Nike",
        comment: "This logistics workflow is exactly what we need. Do you offer a demo or custom pilot for enterprise?",
        intent: "High",
        sentiment: "Interested",
        stage: "New",
        source: "Warehouse robotics scaling playbook",
        initials: "SJ"
      },
      {
        id: "demo-contact-2",
        name: "David Chen",
        role: "VP of Infrastructure",
        company: "Netflix",
        comment: "How does the AWS serverless scaling handle database connection pooling under high peak traffic surges?",
        intent: "Medium",
        sentiment: "Question",
        stage: "New",
        source: "AWS compute optimization guide",
        initials: "DC"
      },
      {
        id: "demo-contact-3",
        name: "Marcus Aurelius",
        role: "Logistics Manager",
        company: "FedEx",
        comment: "Terrific breakdown of sorting center latency bottlenecks. We saw similar issues in our Memphis hub.",
        intent: "Low",
        sentiment: "Supportive",
        stage: "New",
        source: "Warehouse robotics scaling playbook",
        initials: "MA"
      }
    ];

    for (const contact of demoContacts) {
      if (!data.contacts.some(c => c.id === contact.id)) {
        data.contacts.unshift(contact as any);
        addedCount += 1;
      }
    }

    await saveWorkspace(data, workspaceId);
    return NextResponse.json({ data, syncedPosts: data.posts.length, importedContacts: addedCount });
  }
  const token = await decryptToken(connection.accessTokenEncrypted);
  let syncedPosts = 0;
  let importedContacts = 0;

  for (const post of data.posts.filter(item => item.status === "Published" && item.linkedinPostUrn)) {
    try {
      if (post.identity === "Company" && connection.organizationUrn) {
        const url = new URL("https://api.linkedin.com/rest/organizationalEntityShareStatistics");
        url.searchParams.set("q", "organizationalEntity");
        url.searchParams.set("organizationalEntity", connection.organizationUrn);
        url.searchParams.set("shares", `List(${post.linkedinPostUrn})`);
        const response = await linkedinFetch(url, token);
        if (response.ok) {
          const result = await response.json() as { elements?: { totalShareStatistics?: { impressionCount?: number; likeCount?: number; commentCount?: number; shareCount?: number } }[] };
          const metrics = result.elements?.[0]?.totalShareStatistics;
          if (metrics) post.metrics = { impressions: metrics.impressionCount ?? 0, reactions: metrics.likeCount ?? 0, comments: metrics.commentCount ?? 0, saves: post.metrics?.saves ?? 0 };
        }
      }

      const commentsUrl = `https://api.linkedin.com/rest/socialActions/${encodeURIComponent(post.linkedinPostUrn!)}/comments`;
      const commentsResponse = await linkedinFetch(commentsUrl, token);
      if (commentsResponse.ok) {
        const result = await commentsResponse.json() as { elements?: { id?: string; actor?: string; message?: { text?: string }; created?: { time?: number } }[] };
        for (const comment of result.elements ?? []) {
          const text = comment.message?.text?.trim() ?? "";
          const signal = classifyComment(text);
          if (!text || !signal || data.contacts.some(contact => contact.id === `li-${comment.id}`)) continue;
          const actor = comment.actor ?? "LinkedIn member";
          data.contacts.unshift({ id: `li-${comment.id ?? crypto.randomUUID()}`, name: actor.startsWith("urn:") ? "LinkedIn member" : actor, role: "From LinkedIn comment", company: "", comment: text, intent: signal.intent, sentiment: signal.sentiment, stage: "New", source: post.title, initials: "LI", notes: actor });
          importedContacts += 1;
        }
      }
      syncedPosts += 1;
    } catch {
      // One unavailable permission or post must not block other authorized data.
    }
  }

  await saveWorkspace(data, workspaceId);
  return NextResponse.json({ data, syncedPosts, importedContacts });
}

function linkedinFetch(input: string | URL, token: string) {
  return fetch(input, { headers: { authorization: `Bearer ${token}`, "Linkedin-Version": env.LINKEDIN_API_VERSION ?? "202606", "X-Restli-Protocol-Version": "2.0.0" } });
}

function classifyComment(text: string): { intent: "High" | "Medium"; sentiment: "Interested" | "Question" } | null {
  const normalized = text.toLowerCase();
  const high = ["demo", "pricing", "buy", "trial", "workflow", "can we talk", "interested", "how do i get"];
  if (high.some(term => normalized.includes(term))) return { intent: "High", sentiment: "Interested" };
  if (normalized.includes("?") || /\bhow\b|\bwhat\b|\bwhere\b|\bwhen\b/.test(normalized)) return { intent: "Medium", sentiment: "Question" };
  return null;
}
