import { NextResponse } from "next/server";
import { ensureWorkspaceTables, getCurrentWorkspaceId } from "../../../../../lib/workspace";
import { getMongoDb } from "../../../../../db/mongo";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const client_id = process.env.LINKEDIN_CLIENT_ID;
  const client_secret = process.env.LINKEDIN_CLIENT_SECRET;
  const redirect_uri = process.env.LINKEDIN_REDIRECT_URI;
  const token_key = process.env.TOKEN_ENCRYPTION_KEY;

  if (!client_id || !client_secret || !redirect_uri || !token_key) {
    return NextResponse.redirect(new URL("/?integration=linkedin-unconfigured", request.url));
  }
  
  await ensureWorkspaceTables();
  const workspaceId = await getCurrentWorkspaceId();
  const state = crypto.randomUUID();
  
  const db = await getMongoDb();
  await db.collection("oauth_states").deleteMany({ expiresAt: { $lt: Date.now() } });
  await db.collection("oauth_states").insertOne({
    _id: state as any,
    workspaceId,
    expiresAt: Date.now() + 10 * 60 * 1000
  });

  const authorize = new URL("https://www.linkedin.com/oauth/v2/authorization");
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("client_id", client_id);
  authorize.searchParams.set("redirect_uri", redirect_uri);
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("scope", process.env.LINKEDIN_SCOPES ?? "openid profile email w_member_social");
  
  return NextResponse.redirect(authorize);
}
