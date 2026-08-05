import { Post } from "../app/data";
import { decryptToken } from "./token-crypto";
import { getMongoDb } from "../db/mongo";

export type LinkedInConnection = {
  workspaceId: string;
  accessTokenEncrypted: string;
  refreshTokenEncrypted: string | null;
  memberUrn: string;
  memberName: string | null;
  memberPicture: string | null;
  memberEmail: string | null;
  organizationUrn: string | null;
  scopes: string;
  expiresAt: number;
};

export async function getLinkedInConnection(workspaceId: string) {
  const db = await getMongoDb();
  const row = await db.collection("linkedin_connections").findOne({ _id: workspaceId as any });
  if (!row) return null;
  return {
    workspaceId: row._id as any,
    accessTokenEncrypted: row.accessTokenEncrypted,
    refreshTokenEncrypted: row.refreshTokenEncrypted,
    memberUrn: row.memberUrn,
    memberName: row.memberName,
    memberPicture: row.memberPicture,
    memberEmail: row.memberEmail,
    organizationUrn: row.organizationUrn,
    scopes: row.scopes,
    expiresAt: row.expiresAt
  } satisfies LinkedInConnection;
}

export async function publishLinkedInPost(connection: LinkedInConnection, post: Post) {
  if (connection.expiresAt <= Date.now()) throw new Error("LinkedIn authorization has expired. Reconnect the account.");
  const author = post.identity === "Founder" ? connection.memberUrn : connection.organizationUrn;
  if (!author) throw new Error("Select an eligible LinkedIn company page before publishing company content.");
  if (post.format !== "Text") throw new Error(`${post.format} publishing needs an approved media asset. Upload or render the final asset before publishing.`);
  const token = await decryptToken(connection.accessTokenEncrypted);
  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      "authorization": `Bearer ${token}`,
      "content-type": "application/json",
      "Linkedin-Version": process.env.LINKEDIN_API_VERSION ?? "202606",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify({
      author,
      commentary: [post.body, post.hashtags.join(" ")].filter(Boolean).join("\n\n"),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`LinkedIn rejected the post (${response.status}): ${detail.slice(0, 300)}`);
  }
  return response.headers.get("x-restli-id") ?? "published-without-returned-urn";
}
