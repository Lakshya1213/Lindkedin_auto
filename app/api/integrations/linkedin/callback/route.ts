import { NextResponse } from "next/server";
import { encryptToken } from "../../../../../lib/token-crypto";
import { ensureWorkspaceTables } from "../../../../../lib/workspace";
import { getMongoDb } from "../../../../../db/mongo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("error")) return NextResponse.redirect(new URL("/?integration=linkedin-denied", request.url));
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  
  const client_id = process.env.LINKEDIN_CLIENT_ID;
  const client_secret = process.env.LINKEDIN_CLIENT_SECRET;
  const redirect_uri = process.env.LINKEDIN_REDIRECT_URI;
  
  if (!code || !state || !client_id || !client_secret || !redirect_uri) {
    return NextResponse.redirect(new URL("/?integration=linkedin-invalid", request.url));
  }
  
  await ensureWorkspaceTables();
  const db = await getMongoDb();
  
  const saved = await db.collection("oauth_states").findOne({ _id: state as any });
  await db.collection("oauth_states").deleteOne({ _id: state as any });
  
  if (!saved || typeof saved.expiresAt !== "number" || saved.expiresAt < Date.now()) {
    return NextResponse.redirect(new URL("/?integration=linkedin-expired", request.url));
  }

  const tokenResponse = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ 
      grant_type: "authorization_code", 
      code, 
      client_id, 
      client_secret, 
      redirect_uri 
    }),
  });
  
  if (!tokenResponse.ok) return NextResponse.redirect(new URL("/?integration=linkedin-token-failed", request.url));
  
  const token = await tokenResponse.json() as { access_token: string; expires_in: number; refresh_token?: string; scope?: string };
  const profileResponse = await fetch("https://api.linkedin.com/v2/userinfo", { headers: { authorization: `Bearer ${token.access_token}` } });
  
  if (!profileResponse.ok) return NextResponse.redirect(new URL("/?integration=linkedin-profile-failed", request.url));
  
  const profile = await profileResponse.json() as { sub: string; name?: string; picture?: string; email?: string };
  
  await db.collection("linkedin_connections").updateOne(
    { _id: saved.workspaceId as any },
    {
      $set: {
        accessTokenEncrypted: await encryptToken(token.access_token),
        refreshTokenEncrypted: token.refresh_token ? await encryptToken(token.refresh_token) : null,
        memberUrn: `urn:li:person:${profile.sub}`,
        memberName: profile.name ?? null,
        memberPicture: profile.picture ?? null,
        memberEmail: profile.email ?? null,
        organizationUrn: null,
        scopes: token.scope ?? process.env.LINKEDIN_SCOPES ?? "",
        expiresAt: Date.now() + token.expires_in * 1000,
        updatedAt: Date.now()
      }
    },
    { upsert: true }
  );
  
  return NextResponse.redirect(new URL("/?integration=linkedin-connected", request.url));
}
