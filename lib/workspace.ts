import { seedWorkspace, WorkspaceData } from "../app/data";
import { getChatGPTUser } from "../app/chatgpt-auth";
import { getMongoDb } from "../db/mongo";

export async function getCurrentWorkspaceId() {
  const user = await getChatGPTUser();
  return user?.email.toLowerCase() ?? "demo-workspace";
}

export async function ensureWorkspaceTables() {
  // MongoDB dynamically initializes collections on insertion, no tables setup required.
}

export async function loadWorkspace(requestedWorkspaceId?: string): Promise<WorkspaceData> {
  const db = await getMongoDb();
  const workspaceId = requestedWorkspaceId ?? await getCurrentWorkspaceId();
  
  const row = await db.collection("workspace_state").findOne({ _id: workspaceId as any });
  if (row && typeof row.payload === "string") {
    return normalizeWorkspace(JSON.parse(row.payload) as Partial<WorkspaceData>);
  }
  
  await saveWorkspace(structuredClone(seedWorkspace), workspaceId);
  return seedWorkspace;
}

function normalizeWorkspace(input: Partial<WorkspaceData>): WorkspaceData {
  return {
    workspace: { ...seedWorkspace.workspace, ...(input.workspace ?? {}) },
    brief: { ...seedWorkspace.brief, ...(input.brief ?? {}) },
    themes: input.themes ?? structuredClone(seedWorkspace.themes),
    ideas: input.ideas ?? structuredClone(seedWorkspace.ideas),
    posts: input.posts ?? structuredClone(seedWorkspace.posts),
    contacts: input.contacts ?? structuredClone(seedWorkspace.contacts),
    sources: input.sources ?? structuredClone(seedWorkspace.sources),
  };
}

export async function saveWorkspace(data: WorkspaceData, requestedWorkspaceId?: string) {
  const db = await getMongoDb();
  const workspaceId = requestedWorkspaceId ?? await getCurrentWorkspaceId();
  
  await db.collection("workspace_state").updateOne(
    { _id: workspaceId as any },
    {
      $set: {
        payload: JSON.stringify(data),
        updatedAt: Date.now()
      }
    },
    { upsert: true }
  );
}

export async function recordUpload(
  input: { id: string; objectKey: string; filename: string; contentType: string; size: number },
  requestedWorkspaceId?: string
) {
  const db = await getMongoDb();
  const workspaceId = requestedWorkspaceId ?? await getCurrentWorkspaceId();
  
  await db.collection("uploaded_assets").updateOne(
    { _id: input.id as any },
    {
      $set: {
        workspaceId,
        objectKey: input.objectKey,
        filename: input.filename,
        contentType: input.contentType,
        size: input.size,
        createdAt: Date.now()
      }
    },
    { upsert: true }
  );
}
