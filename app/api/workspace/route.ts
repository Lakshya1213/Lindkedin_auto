import { NextResponse } from "next/server";
import { Contact, Post, WorkspaceData } from "../../data";
import { loadWorkspace, saveWorkspace } from "../../../lib/workspace";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await loadWorkspace());
}

export async function POST(request: Request) {
  const input = await request.json() as { action?: string; payload?: Record<string, unknown> };
  const data = await loadWorkspace();
  const payload = input.payload ?? {};

  switch (input.action) {
    case "approvePost":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, status: "Scheduled" } : post);
      break;
    case "requestRevision":
      data.posts = data.posts.map(post => post.id === payload.id ? { ...post, status: "Revision requested" } : post);
      break;
    case "toggleTheme":
      data.themes = data.themes.map(theme => theme.id === payload.id ? { ...theme, selected: !theme.selected } : theme);
      break;
    case "updateContact":
      data.contacts = data.contacts.map(contact => contact.id === payload.id ? { ...contact, stage: payload.stage as Contact["stage"] } : contact);
      break;
    case "createPost":
      data.posts = [payload as unknown as Post, ...data.posts];
      break;
    case "replace":
      Object.assign(data, payload as unknown as WorkspaceData);
      break;
    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  await saveWorkspace(data);
  return NextResponse.json(data);
}
