"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { Contact, Identity, Post, Theme, WorkspaceData, seedWorkspace } from "./data";

type Tab = "Overview" | "Strategy" | "Content" | "Calendar" | "Performance" | "Contacts" | "Knowledge";

const navItems: { label: Tab; mark: string }[] = [
  { label: "Overview", mark: "⌂" },
  { label: "Strategy", mark: "◇" },
  { label: "Content", mark: "▤" },
  { label: "Calendar", mark: "□" },
  { label: "Performance", mark: "↗" },
  { label: "Contacts", mark: "◎" },
  { label: "Knowledge", mark: "≡" },
];

function formatNumber(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(value >= 10000 ? 1 : 2)}k` : String(value);
}

function IdentityBadge({ identity }: { identity: Identity }) {
  return <span className={`identity-badge ${identity.toLowerCase()}`}>{identity === "Founder" ? "AG" : "N"} {identity}</span>;
}

function StatusPill({ status }: { status: Post["status"] }) {
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

function AppHeader({ title, onCreate }: { title: string; onCreate: () => void }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Northstar Labs</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-actions">
        <span className="mode-pill"><span /> Demo workspace</span>
        <button className="icon-button" aria-label="Notifications">2</button>
        <button className="primary-button" onClick={onCreate}><b>＋</b> Create post</button>
      </div>
    </header>
  );
}

function Sidebar({ tab, setTab, setupProgress }: { tab: Tab; setTab: (tab: Tab) => void; setupProgress: number }) {
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => setTab("Overview")} aria-label="Go to overview">
        <span className="brand-mark"><i /><i /><i /></span>
        <span>SignalLayer</span>
      </button>
      <nav aria-label="Main navigation">
        {navItems.map((item) => (
          <button key={item.label} className={tab === item.label ? "active" : ""} onClick={() => setTab(item.label)}>
            <span className="nav-mark">{item.mark}</span>{item.label}
            {item.label === "Content" && <small>2</small>}
            {item.label === "Contacts" && <small className="warm">2</small>}
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <div className="setup-card">
        <div className="setup-row"><span>Workspace setup</span><b>{setupProgress}%</b></div>
        <div className="progress-track"><span style={{ width: `${setupProgress}%` }} /></div>
        <p>Connect LinkedIn to enable live publishing and analytics.</p>
        <button onClick={() => setTab("Knowledge")}>Complete setup →</button>
      </div>
      <div className="profile-row">
        <span className="avatar">AG</span>
        <span><b>Aditi Gupta</b><small>Founder workspace</small></span>
        <button aria-label="Workspace menu">···</button>
      </div>
    </aside>
  );
}

function Overview({ data, setTab, approvePost, requestRevision }: { data: WorkspaceData; setTab: (t: Tab) => void; approvePost: (id: string) => void; requestRevision: (id: string) => void }) {
  const pending = data.posts.filter((post) => post.status === "Needs approval");
  const published = data.posts.filter((post) => post.status === "Published");
  const totalImpressions = published.reduce((sum, p) => sum + (p.metrics?.impressions ?? 0), 0);
  const totalReactions = published.reduce((sum, p) => sum + (p.metrics?.reactions ?? 0), 0);
  const totalComments = published.reduce((sum, p) => sum + (p.metrics?.comments ?? 0), 0);
  const featured = pending[0];
  return (
    <div className="page-stack overview-page">
      <section className="welcome-row">
        <div><h2>Good morning, Aditi.</h2><p>Your content engine is on track. Two posts need your review.</p></div>
        <div className="date-chip">Jul 11 – Jul 17 <span>⌄</span></div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card"><span className="metric-icon blue">↗</span><div><p>Impressions</p><strong>{formatNumber(totalImpressions)}</strong><small className="up">↑ 24.8% <em>vs last week</em></small></div></article>
        <article className="metric-card"><span className="metric-icon coral">♥</span><div><p>Reactions</p><strong>{totalReactions}</strong><small className="up">↑ 18.2% <em>vs last week</em></small></div></article>
        <article className="metric-card"><span className="metric-icon green">◌</span><div><p>Comments</p><strong>{totalComments}</strong><small className="up">↑ 31.4% <em>vs last week</em></small></div></article>
        <article className="metric-card"><span className="metric-icon violet">◎</span><div><p>Qualified contacts</p><strong>{data.contacts.filter(c => c.stage !== "Not a lead").length}</strong><small><em>from {published.length} published posts</em></small></div></article>
      </section>

      <section className="main-grid">
        <article className="panel approval-panel">
          <div className="panel-heading">
            <div><span className="section-kicker">Approval queue</span><h3>{pending.length} posts are waiting for you</h3></div>
            <button className="text-button" onClick={() => setTab("Content")}>Review all →</button>
          </div>
          {featured ? (
            <div className="featured-post">
              <div className="post-meta"><IdentityBadge identity={featured.identity} /><span>{featured.format}</span><span>{featured.theme}</span></div>
              <h4>{featured.title}</h4>
              <p className="post-excerpt">{featured.body}</p>
              <div className="why-box"><b>✦ Why this post</b><p>{featured.why}</p></div>
              <div className="approval-actions">
                <span>Planned for <b>{featured.scheduledFor}</b></span>
                <button className="secondary-button" onClick={() => requestRevision(featured.id)}>Request changes</button>
                <button className="primary-button compact" onClick={() => approvePost(featured.id)}>Approve & schedule</button>
              </div>
            </div>
          ) : <div className="empty-state"><b>All caught up.</b><p>Your next content batch is ready to generate.</p></div>}
        </article>

        <aside className="right-stack">
          <article className="panel cadence-panel">
            <div className="panel-heading tight"><div><span className="section-kicker">This week</span><h3>Publishing rhythm</h3></div><span className="health-dot">On track</span></div>
            <div className="cadence-row"><IdentityBadge identity="Founder" /><div className="mini-progress"><span style={{ width: "66%" }} /></div><b>2 / 3</b></div>
            <div className="cadence-row"><IdentityBadge identity="Company" /><div className="mini-progress company"><span style={{ width: "50%" }} /></div><b>1 / 2</b></div>
            <button className="full-text-button" onClick={() => setTab("Calendar")}>View calendar <span>→</span></button>
          </article>
          <article className="panel insight-panel">
            <span className="section-kicker">✦ Weekly insight</span>
            <h3>Document posts are earning attention.</h3>
            <p>Your document posts received <b>2.1× more saves</b> than text posts across the last 30 days.</p>
            <button onClick={() => setTab("Performance")}>See the evidence →</button>
          </article>
        </aside>
      </section>

      <section className="bottom-grid">
        <article className="panel upcoming-panel">
          <div className="panel-heading"><div><span className="section-kicker">Coming up</span><h3>Next on your calendar</h3></div><button className="text-button" onClick={() => setTab("Calendar")}>Open calendar →</button></div>
          {data.posts.filter(p => p.status === "Scheduled").map((post, index) => (
            <div className="upcoming-row" key={post.id}>
              <div className="date-box"><b>{index === 0 ? "16" : "18"}</b><span>JUL</span></div>
              <div className="upcoming-content"><IdentityBadge identity={post.identity} /><h4>{post.title}</h4><p>{post.theme} · {post.format}</p></div>
              <div className="upcoming-time"><b>{post.scheduledFor.split("·")[1]}</b><span>Scheduled</span></div>
            </div>
          ))}
        </article>
        <article className="panel contacts-preview">
          <div className="panel-heading"><div><span className="section-kicker">Conversation signals</span><h3>People worth reviewing</h3></div><button className="text-button" onClick={() => setTab("Contacts")}>View all →</button></div>
          {data.contacts.slice(0, 2).map(contact => (
            <div className="mini-contact" key={contact.id}><span className="avatar alt">{contact.initials}</span><div><b>{contact.name}</b><p>{contact.comment}</p></div><span className={`intent intent-${contact.intent.toLowerCase()}`}>{contact.intent}</span></div>
          ))}
        </article>
      </section>
    </div>
  );
}

function Strategy({ data, toggleTheme }: { data: WorkspaceData; toggleTheme: (id: string) => void }) {
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Strategy version 3</span><h2>Your next two weeks, with reasons.</h2><p>Select the themes SignalLayer should turn into founder and company content.</p></div><button className="secondary-button">Review strategy history</button></section>
      <div className="strategy-layout">
        <section className="theme-grid">
          {data.themes.map(theme => <ThemeCard key={theme.id} theme={theme} toggleTheme={toggleTheme} />)}
        </section>
        <aside className="panel strategy-summary">
          <span className="section-kicker">Selected plan</span><h3>{data.themes.filter(t => t.selected).length} active themes</h3>
          <div className="mix-visual">{data.themes.filter(t => t.selected).map((t, i) => <span key={t.id} style={{ background: t.color, width: `${i === 0 ? 31 : 23}%` }} />)}</div>
          {data.themes.filter(t => t.selected).map(theme => <div className="theme-legend" key={theme.id}><i style={{ background: theme.color }} /><span>{theme.name}</span><b>{theme.fit}</b></div>)}
          <hr />
          <h4>Recommended cadence</h4>
          <div className="recommend-row"><IdentityBadge identity="Founder" /><span>3 posts / week</span></div>
          <div className="recommend-row"><IdentityBadge identity="Company" /><span>2 posts / week</span></div>
          <button className="primary-button full">Approve this strategy</button>
        </aside>
      </div>
    </div>
  );
}

function ThemeCard({ theme, toggleTheme }: { theme: Theme; toggleTheme: (id: string) => void }) {
  return (
    <article className={`theme-card ${theme.selected ? "selected" : ""}`}>
      <button className="theme-toggle" onClick={() => toggleTheme(theme.id)} aria-label={`${theme.selected ? "Remove" : "Select"} ${theme.name}`}>{theme.selected ? "✓" : "+"}</button>
      <div className="theme-score" style={{ color: theme.color }}><span>{theme.score}</span><small>relevance</small></div>
      <IdentityBadge identity={theme.fit === "Company" ? "Company" : "Founder"} />
      {theme.fit === "Both" && <span className="both-label">+ company</span>}
      <h3>{theme.name}</h3><p>{theme.description}</p>
      <div className="evidence"><b>Why now</b><span>{theme.evidence}</span></div>
    </article>
  );
}

function Content({ data, approvePost, requestRevision }: { data: WorkspaceData; approvePost: (id: string) => void; requestRevision: (id: string) => void }) {
  const [filter, setFilter] = useState<"All" | Identity>("All");
  const visible = data.posts.filter(post => filter === "All" || post.identity === filter);
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Content workspace</span><h2>Every post, from idea to evidence.</h2><p>Review the voice, reasoning and source context before anything is published.</p></div><div className="segmented">{(["All", "Founder", "Company"] as const).map(x => <button className={filter === x ? "active" : ""} onClick={() => setFilter(x)} key={x}>{x}</button>)}</div></section>
      <div className="content-list">
        {visible.map(post => (
          <article className="panel content-card" key={post.id}>
            <div className="content-card-head"><div className="post-meta"><IdentityBadge identity={post.identity} /><span>{post.format}</span><span>{post.theme}</span></div><StatusPill status={post.status} /></div>
            <div className="content-card-grid">
              <div><h3>{post.title}</h3><p className="full-body">{post.body}</p><div className="hashtag-row">{post.hashtags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
              <div className="why-panel"><span className="section-kicker">✦ Strategy note</span><p>{post.why}</p><small>Planned: <b>{post.scheduledFor}</b></small></div>
            </div>
            {post.status === "Needs approval" && <div className="content-actions"><button className="secondary-button" onClick={() => requestRevision(post.id)}>Request changes</button><button className="primary-button compact" onClick={() => approvePost(post.id)}>Approve & schedule</button></div>}
          </article>
        ))}
      </div>
    </div>
  );
}

function Calendar({ data }: { data: WorkspaceData }) {
  const days = ["MON 14", "TUE 15", "WED 16", "THU 17", "FRI 18"];
  const scheduled = data.posts.filter(p => p.status === "Scheduled" || p.status === "Needs approval");
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Two-week plan</span><h2>A balanced rhythm, not a content treadmill.</h2><p>Founder and company posts are spaced to avoid repetition and approval fatigue.</p></div><div className="date-chip">July 14 – 18 <span>⌄</span></div></section>
      <section className="calendar-board panel">
        {days.map((day, index) => <div className="calendar-day" key={day}><div className="calendar-day-head"><span>{day.split(" ")[0]}</span><b>{day.split(" ")[1]}</b></div>{scheduled[index] ? <article className={`calendar-post ${scheduled[index].identity.toLowerCase()}`}><IdentityBadge identity={scheduled[index].identity} /><span>{scheduled[index].scheduledFor.split("·")[1]}</span><h4>{scheduled[index].title}</h4><p>{scheduled[index].format} · {scheduled[index].theme}</p><StatusPill status={scheduled[index].status} /></article> : <button className="add-slot">＋ Add idea</button>}</div>)}
      </section>
      <section className="calendar-note"><span>✦</span><div><b>Cadence recommendation</b><p>Keep Thursday open. Your Wednesday founder post needs room to collect discussion before Friday's company follow-up.</p></div><button>Use recommendation</button></section>
    </div>
  );
}

function Performance({ data }: { data: WorkspaceData }) {
  const published = data.posts.filter(p => p.status === "Published");
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Performance</span><h2>Learn from patterns, not vanity metrics.</h2><p>Every result is tied back to its theme, format, voice and original hypothesis.</p></div><button className="secondary-button">Last 30 days⌄</button></section>
      <section className="performance-hero panel"><div><span className="section-kicker">Weekly strategy review</span><h3>One clear win. One test worth running.</h3><p><b>Win:</b> Document posts earned 2.1× more saves than text posts. <b>Test:</b> Move one company education post to Tuesday morning, where reach is 28% above your baseline.</p></div><button className="primary-button compact">Approve recommendations</button></section>
      <section className="performance-grid">
        <article className="panel chart-panel"><div className="panel-heading"><div><span className="section-kicker">Impressions</span><h3>Audience attention</h3></div><b className="chart-total">29.7k <small>↑ 24.8%</small></b></div><div className="chart"><span className="chart-line" /><i style={{ left: "7%", bottom: "20%" }} /><i style={{ left: "28%", bottom: "32%" }} /><i style={{ left: "50%", bottom: "42%" }} /><i style={{ left: "72%", bottom: "58%" }} /><i style={{ left: "92%", bottom: "74%" }} /></div><div className="chart-labels"><span>Jun 12</span><span>Jun 19</span><span>Jun 26</span><span>Jul 3</span><span>Jul 10</span></div></article>
        <article className="panel format-panel"><span className="section-kicker">Format effectiveness</span><h3>Save rate by format</h3><div className="bar-row"><span>Document</span><div><i style={{ width: "92%" }} /></div><b>3.8%</b></div><div className="bar-row"><span>Text</span><div><i style={{ width: "44%" }} /></div><b>1.8%</b></div><div className="bar-row"><span>Image</span><div><i style={{ width: "35%" }} /></div><b>1.4%</b></div><small>Based on 14 posts · sufficient sample</small></article>
      </section>
      <section className="panel post-table"><div className="panel-heading"><div><span className="section-kicker">Post analysis</span><h3>Published content</h3></div></div><div className="table-head"><span>Post</span><span>Impressions</span><span>Reactions</span><span>Comments</span><span>Saves</span></div>{published.map(post => <div className="table-row" key={post.id}><span><IdentityBadge identity={post.identity} /><b>{post.title}</b><small>{post.format} · {post.theme}</small></span><b>{formatNumber(post.metrics?.impressions ?? 0)}</b><b>{post.metrics?.reactions}</b><b>{post.metrics?.comments}</b><b>{post.metrics?.saves}</b></div>)}</section>
    </div>
  );
}

function Contacts({ data, updateContact }: { data: WorkspaceData; updateContact: (id: string, stage: Contact["stage"]) => void }) {
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Conversation signals</span><h2>Comments that may become conversations.</h2><p>SignalLayer suggests commercial intent. You decide who belongs in your contacts.</p></div><button className="secondary-button" onClick={() => exportContacts(data.contacts)}>Export CSV</button></section>
      <section className="panel contacts-table">
        <div className="contacts-head"><span>Person</span><span>Signal</span><span>Source</span><span>Stage</span></div>
        {data.contacts.map(contact => <div className="contact-row" key={contact.id}><div className="person-cell"><span className="avatar alt">{contact.initials}</span><span><b>{contact.name}</b><small>{contact.role} · {contact.company}</small></span></div><div className="signal-cell"><div><span className={`intent intent-${contact.intent.toLowerCase()}`}>{contact.intent} intent</span><span className="sentiment">{contact.sentiment}</span></div><p>“{contact.comment}”</p></div><div className="source-cell"><small>COMMENTED ON</small><b>{contact.source}</b></div><select value={contact.stage} onChange={e => updateContact(contact.id, e.target.value as Contact["stage"])}><option>New</option><option>Reviewing</option><option>Qualified</option><option>Not a lead</option></select></div>)}
      </section>
      <p className="privacy-note">SignalLayer stores only information returned through approved LinkedIn permissions. No profile scraping or external enrichment.</p>
    </div>
  );
}

function exportContacts(contacts: Contact[]) {
  const rows = [["Name", "Role", "Company", "Intent", "Sentiment", "Stage", "Source", "Comment"], ...contacts.map(c => [c.name, c.role, c.company, c.intent, c.sentiment, c.stage, c.source, c.comment])];
  const csv = rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a"); link.href = url; link.download = "signallayer-contacts.csv"; link.click(); URL.revokeObjectURL(url);
}

function Knowledge({ data, uploadSource }: { data: WorkspaceData; uploadSource: (file: File) => void }) {
  const [dragging, setDragging] = useState(false);
  const handle = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (file) uploadSource(file); };
  return (
    <div className="page-stack">
      <section className="section-intro"><div><span className="section-kicker">Business knowledge</span><h2>The truth your content is allowed to use.</h2><p>Review positioning, voice and sources. SignalLayer never invents customer stories or founder experiences.</p></div><button className="primary-button compact">Approve brief</button></section>
      <section className="knowledge-grid">
        <article className="panel brief-panel"><div className="panel-heading"><div><span className="section-kicker">Approved brief</span><h3>Northstar Labs</h3></div><button className="text-button">Edit</button></div><label>Positioning</label><p>{data.brief.positioning}</p><label>Primary audience</label><p>{data.brief.audience}</p><div className="voice-columns"><div><IdentityBadge identity="Founder" /><p>{data.brief.founderVoice}</p></div><div><IdentityBadge identity="Company" /><p>{data.brief.companyVoice}</p></div></div><label>Approved proof</label><div className="chip-list">{data.brief.proof.map(item => <span key={item}>✓ {item}</span>)}</div><label>Blocked language</label><div className="chip-list blocked">{data.brief.banned.map(item => <span key={item}>{item}</span>)}</div></article>
        <aside className="panel sources-panel"><div className="panel-heading"><div><span className="section-kicker">Sources</span><h3>{data.sources.length} connected</h3></div></div><label className={`upload-zone ${dragging ? "dragging" : ""}`} onDragEnter={() => setDragging(true)} onDragLeave={() => setDragging(false)}><input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md" onChange={handle} /><b>＋ Add a knowledge source</b><span>PDF, DOCX, PPTX, TXT or Markdown</span></label>{data.sources.map(source => <div className="source-row" key={source.id}><span className="file-mark">{source.type.slice(0, 1)}</span><div><b>{source.name}</b><small>{source.type}</small></div><span className="source-status">✓ {source.status}</span></div>)}<hr /><div className="connection-card"><span className="linkedin-mark">in</span><div><b>LinkedIn connection</b><small>Demo data is active</small></div><button>Configure</button></div><p className="connection-help">Live publishing requires a LinkedIn developer app and approved Community Management permissions.</p></aside>
      </section>
    </div>
  );
}

function CreateDrawer({ open, close, createPost, themes }: { open: boolean; close: () => void; createPost: (post: Partial<Post>) => void; themes: Theme[] }) {
  const [identity, setIdentity] = useState<Identity>("Founder");
  const [format, setFormat] = useState<Post["format"]>("Text");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  if (!open) return null;
  const submit = (event: FormEvent) => { event.preventDefault(); createPost({ identity, format, title: title || "A new point of view", body: body || "Draft this idea using the approved voice and business brief.", theme: themes.find(t => t.selected)?.name }); close(); setTitle(""); setBody(""); };
  return <div className="drawer-backdrop" onMouseDown={close}><aside className="create-drawer" onMouseDown={e => e.stopPropagation()}><div className="drawer-head"><div><span className="section-kicker">New content brief</span><h2>Create a post</h2></div><button onClick={close}>×</button></div><form onSubmit={submit}><label>Publishing identity</label><div className="segmented wide"><button type="button" className={identity === "Founder" ? "active" : ""} onClick={() => setIdentity("Founder")}>Founder</button><button type="button" className={identity === "Company" ? "active" : ""} onClick={() => setIdentity("Company")}>Company</button></div><label>Format</label><div className="format-grid">{(["Text", "Image", "Document", "Multi-image"] as const).map(item => <button type="button" className={format === item ? "active" : ""} onClick={() => setFormat(item)} key={item}>{item}</button>)}</div><label htmlFor="idea">Working idea</label><input id="idea" value={title} onChange={e => setTitle(e.target.value)} placeholder="What should this post help the audience understand?" /><label htmlFor="context">Context or source note</label><textarea id="context" value={body} onChange={e => setBody(e.target.value)} placeholder="Add a customer question, founder story, product update or source…" /><div className="generation-note"><span>✦</span><p>SignalLayer will ground this draft in your approved brief and selected themes, then run brand and claims checks.</p></div><button className="primary-button full" type="submit">Generate approval draft</button></form></aside></div>;
}

export function SignalLayerApp() {
  const [data, setData] = useState<WorkspaceData>(seedWorkspace);
  const [tab, setTab] = useState<Tab>("Overview");
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { fetch("/api/workspace").then(async r => r.ok ? await r.json() as WorkspaceData : Promise.reject()).then(setData).catch(() => undefined).finally(() => setLoaded(true)); }, []);
  const persist = async (action: string, payload: unknown) => { try { const response = await fetch("/api/workspace", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, payload }) }); if (response.ok) setData(await response.json()); } catch { /* optimistic state remains available */ } };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const approvePost = (id: string) => { setData(current => ({ ...current, posts: current.posts.map(p => p.id === id ? { ...p, status: "Scheduled" } : p) })); persist("approvePost", { id }); notify("Post approved and scheduled."); };
  const requestRevision = (id: string) => { setData(current => ({ ...current, posts: current.posts.map(p => p.id === id ? { ...p, status: "Revision requested" } : p) })); persist("requestRevision", { id }); notify("Revision requested. The draft is held."); };
  const toggleTheme = (id: string) => { setData(current => ({ ...current, themes: current.themes.map(t => t.id === id ? { ...t, selected: !t.selected } : t) })); persist("toggleTheme", { id }); };
  const updateContact = (id: string, stage: Contact["stage"]) => { setData(current => ({ ...current, contacts: current.contacts.map(c => c.id === id ? { ...c, stage } : c) })); persist("updateContact", { id, stage }); notify(`Contact moved to ${stage}.`); };
  const createPost = (input: Partial<Post>) => { const post: Post = { id: `p-${Date.now()}`, identity: input.identity ?? "Founder", format: input.format ?? "Text", theme: input.theme ?? "Voice of customer", title: input.title ?? "New post", body: input.body ?? "New draft", status: "Needs approval", scheduledFor: "Unscheduled", why: "Created from your approved brief and current theme mix. Add source context before approval.", hashtags: [] }; setData(current => ({ ...current, posts: [post, ...current.posts] })); persist("createPost", post); setTab("Content"); notify("Approval draft created."); };
  const uploadSource = async (file: File) => { const optimistic = { id: `s-${Date.now()}`, name: file.name, type: file.type.includes("pdf") ? "PDF" : "Document", status: "Processing" }; setData(current => ({ ...current, sources: [optimistic, ...current.sources] })); const form = new FormData(); form.append("file", file); try { const response = await fetch("/api/uploads", { method: "POST", body: form }); if (response.ok) setData(await response.json()); } catch { /* retains processing state for demo */ } notify(`${file.name} added to knowledge sources.`); };

  const current = useMemo(() => {
    if (tab === "Overview") return <Overview data={data} setTab={setTab} approvePost={approvePost} requestRevision={requestRevision} />;
    if (tab === "Strategy") return <Strategy data={data} toggleTheme={toggleTheme} />;
    if (tab === "Content") return <Content data={data} approvePost={approvePost} requestRevision={requestRevision} />;
    if (tab === "Calendar") return <Calendar data={data} />;
    if (tab === "Performance") return <Performance data={data} />;
    if (tab === "Contacts") return <Contacts data={data} updateContact={updateContact} />;
    return <Knowledge data={data} uploadSource={uploadSource} />;
  }, [tab, data]);

  return <div className={`app-shell ${loaded ? "loaded" : ""}`}><Sidebar tab={tab} setTab={setTab} setupProgress={data.workspace.setupProgress} /><main><AppHeader title={tab} onCreate={() => setDrawer(true)} />{current}</main><CreateDrawer open={drawer} close={() => setDrawer(false)} createPost={createPost} themes={data.themes} />{toast && <div className="toast"><span>✓</span>{toast}</div>}</div>;
}
