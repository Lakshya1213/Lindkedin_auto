import { env } from "cloudflare:workers";
import { seedWorkspace, WorkspaceData } from "../app/data";

const WORKSPACE_ID = "demo-workspace";

export async function ensureWorkspaceTables() {
  const db = env.DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS workspace_state (
      id TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS uploaded_assets (
      id TEXT PRIMARY KEY,
      workspace_id TEXT NOT NULL,
      object_key TEXT NOT NULL,
      filename TEXT NOT NULL,
      content_type TEXT NOT NULL,
      size INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS uploaded_assets_workspace_idx ON uploaded_assets(workspace_id)"),
  ]);
}

export async function loadWorkspace(): Promise<WorkspaceData> {
  await ensureWorkspaceTables();
  const row = await env.DB.prepare("SELECT payload FROM workspace_state WHERE id = ?")
    .bind(WORKSPACE_ID)
    .first<{ payload: string }>();
  if (row?.payload) return JSON.parse(row.payload) as WorkspaceData;
  await saveWorkspace(seedWorkspace);
  return seedWorkspace;
}

export async function saveWorkspace(data: WorkspaceData) {
  await ensureWorkspaceTables();
  await env.DB.prepare(`INSERT INTO workspace_state (id, payload, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at`)
    .bind(WORKSPACE_ID, JSON.stringify(data), Date.now())
    .run();
}

export async function recordUpload(input: { id: string; objectKey: string; filename: string; contentType: string; size: number }) {
  await ensureWorkspaceTables();
  await env.DB.prepare(`INSERT INTO uploaded_assets (id, workspace_id, object_key, filename, content_type, size, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(input.id, WORKSPACE_ID, input.objectKey, input.filename, input.contentType, input.size, Date.now())
    .run();
}
