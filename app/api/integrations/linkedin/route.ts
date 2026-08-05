import { NextResponse } from "next/server";
import { getLinkedInConnection } from "../../../../lib/linkedin";
import { getCurrentWorkspaceId, ensureWorkspaceTables } from "../../../../lib/workspace";
import { getMongoDb } from "../../../../db/mongo";

export const dynamic = "force-dynamic";

export async function GET() {
  const workspaceId = await getCurrentWorkspaceId();
  const connection = await getLinkedInConnection(workspaceId);
  return NextResponse.json({
    appConfigured: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET && process.env.LINKEDIN_REDIRECT_URI),
    encryptionConfigured: Boolean(process.env.TOKEN_ENCRYPTION_KEY && process.env.TOKEN_ENCRYPTION_KEY.length >= 24),
    connected: Boolean(connection && connection.expiresAt > Date.now()),
    expired: Boolean(connection && connection.expiresAt <= Date.now()),
    memberName: connection?.memberName ?? null,
    memberUrn: connection?.memberUrn ?? null,
    memberPicture: connection?.memberPicture ?? null,
    memberEmail: connection?.memberEmail ?? null,
    organizationUrn: connection?.organizationUrn ?? null,
    scopes: connection?.scopes.split(" ").filter(Boolean) ?? [],
    expiresAt: connection?.expiresAt ?? null,
    apiVersion: process.env.LINKEDIN_API_VERSION ?? "202606",
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    openaiModel: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
  });
}

export async function POST(request: Request) {
  const workspaceId = await getCurrentWorkspaceId();
  const input = await request.json() as { organizationUrn?: string; disconnect?: boolean };
  await ensureWorkspaceTables();
  const db = await getMongoDb();
  
  if (input.disconnect) {
    await db.collection("linkedin_connections").deleteOne({ _id: workspaceId as any });
    return NextResponse.json({ connected: false });
  }
  
  const organizationUrn = input.organizationUrn?.trim() ?? "";
  if (organizationUrn && !/^urn:li:(organization|organizationBrand):\d+$/.test(organizationUrn)) {
    return NextResponse.json({ error: "Use a valid organization URN, for example urn:li:organization:123456" }, { status: 400 });
  }
  
  const result = await db.collection("linkedin_connections").updateOne(
    { _id: workspaceId as any },
    {
      $set: {
        organizationUrn: organizationUrn || null,
        updatedAt: Date.now()
      }
    }
  );
  
  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Connect LinkedIn before selecting a company page." }, { status: 409 });
  }
  
  return GET();
}
