import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from "react";
import AdminPanel from "./AdminPanel";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Command, Compass, Download, Globe2, LayoutDashboard,
  Link2, Menu, MoreHorizontal, Network, Plus, Search, Settings, ShieldCheck,
  SlidersHorizontal, Sparkles, Users, X, ZoomIn, ZoomOut, RotateCcw, UserRound,
  Layers3, Clock3, CheckCircle2, CircleDot, Radio, Eye, PanelLeftClose
} from "lucide-react";

type Lang = "en" | "fa";
type Page = "dashboard" | "network" | "people" | "divisions" | "activity" | "settings";

const copy = {
  en: {
    overview: "Overview", dashboard: "Command dashboard", network: "Network operations",
    people: "Personnel", divisions: "Divisions", activity: "Activity log", settings: "Control settings",
    commandCenter: "COMMAND CENTER", operational: "SYSTEM OPERATIONAL", overviewLabel: "OVERVIEW",
    welcome: "Your network, in command.", subtitle: "A clear operational picture of the people and connections that matter.",
    totalPeople: "TOTAL PERSONNEL", activePeople: "ACTIVE MEMBERS", connections: "CONNECTIONS", divisionsCount: "DIVISIONS",
    networkStatus: "Network status", liveOverview: "Live overview", recentActivity: "Recent activity",
    viewAll: "View all", coreCircle: "Core circle", members: "members", networkMap: "Network map",
    openMap: "Open network map", quickActions: "Quick actions", addPerson: "Add person",
    createDivision: "Create division", exportData: "Export overview", search: "Search people, groups...",
    allPersonnel: "All personnel", searchNetwork: "Search network", allGroups: "All divisions",
    filter: "Filter", status: "Status", role: "Role", active: "Active", pending: "Pending",
    archived: "Archived", noPeople: "No people have been added yet.",
    noPeopleHint: "Your network will appear here after you connect the database and add people.",
    noActivity: "No activity recorded yet.", noDivisions: "No divisions created yet.",
    systemReady: "SYSTEM READY", apiConnected: "API connected", databaseConnected: "Database connected",
    privacyFirst: "Privacy-first by design", privateNote: "Private notes stay private.",
    language: "Language", appearance: "Appearance", darkMode: "Dark command", preferences: "Preferences",
    english: "English", persian: "فارسی", owner: "OWNER", demo: "PREVIEW DATA",
    mapHint: "Select a node to inspect its profile. Drag to move around; use controls to zoom.",
    selected: "Selected profile", close: "Close", profile: "Profile", relationship: "Relationship",
    joined: "Joined", group: "Division", noSelection: "Select a person on the map",
    centerMap: "Center map", zoomIn: "Zoom in", zoomOut: "Zoom out",
    searchPlaceholder: "Search by name or role", overviewStats: "Operational metrics",
    activityFeed: "Latest updates", connectionHealth: "Connection health", stable: "Stable",
    publicView: "Public view", ownerConsole: "Owner console", version: "OWN CORE / 0.1.0",
    comingSoon: "Management actions arrive in the next phase.",
    menu: "Menu", navigation: "Navigation", hideMenu: "Collapse sidebar", showMenu: "Open menu"
  },
  fa: {
    overview: "نمای کلی", dashboard: "داشبورد فرماندهی", network: "عملیات شبکه",
    people: "اعضا", divisions: "بخش‌ها", activity: "گزارش فعالیت", settings: "تنظیمات کنترل",
    commandCenter: "مرکز فرماندهی", operational: "سامانه فعال است", overviewLabel: "نمای کلی",
    welcome: "شبکه‌ات، تحت کنترل تو.", subtitle: "نمایی روشن از افراد و ارتباطاتی که برایت اهمیت دارند.",
    totalPeople: "مجموع افراد", activePeople: "اعضای فعال", connections: "ارتباطات", divisionsCount: "بخش‌ها",
    networkStatus: "وضعیت شبکه", liveOverview: "نمای زنده", recentActivity: "فعالیت‌های اخیر",
    viewAll: "مشاهده همه", coreCircle: "حلقه اصلی", members: "عضو", networkMap: "نقشه ارتباطات",
    openMap: "باز کردن نقشه", quickActions: "دسترسی سریع", addPerson: "افزودن فرد",
    createDivision: "ساخت بخش", exportData: "خروجی اطلاعات", search: "جست‌وجوی افراد و گروه‌ها...",
    allPersonnel: "همه افراد", searchNetwork: "جست‌وجو در شبکه", allGroups: "همه بخش‌ها",
    filter: "فیلتر", status: "وضعیت", role: "نقش", active: "فعال", pending: "در انتظار",
    archived: "بایگانی", noPeople: "هنوز فردی اضافه نشده است.",
    noPeopleHint: "بعد از اتصال اطلاعات و افزودن افراد، شبکه‌ات اینجا نمایش داده می‌شود.",
    noActivity: "هنوز فعالیتی ثبت نشده است.", noDivisions: "هنوز بخشی ساخته نشده است.",
    systemReady: "سامانه آماده است", apiConnected: "اتصال API", databaseConnected: "اتصال پایگاه داده",
    privacyFirst: "حریم خصوصی در اولویت", privateNote: "یادداشت‌های خصوصی محفوظ می‌مانند.",
    language: "زبان", appearance: "ظاهر", darkMode: "حالت فرماندهی تیره", preferences: "ترجیحات",
    english: "English", persian: "فارسی", owner: "مالک", demo: "داده نمایشی",
    mapHint: "برای دیدن پروفایل روی یک گره بزن. برای جابه‌جایی نقشه آن را بکش و از کنترل‌ها برای بزرگ‌نمایی استفاده کن.",
    selected: "پروفایل انتخاب‌شده", close: "بستن", profile: "پروفایل", relationship: "نوع ارتباط",
    joined: "تاریخ عضویت", group: "بخش", noSelection: "یک فرد را روی نقشه انتخاب کن",
    centerMap: "مرکز کردن نقشه", zoomIn: "بزرگ‌نمایی", zoomOut: "کوچک‌نمایی",
    searchPlaceholder: "جست‌وجو بر اساس نام یا نقش", overviewStats: "شاخص‌های عملیاتی",
    activityFeed: "آخرین رویدادها", connectionHealth: "سلامت ارتباط", stable: "پایدار",
    publicView: "نمای عمومی", ownerConsole: "پنل مالک", version: "هسته OWN / ۰.۱.۰",
    comingSoon: "امکانات مدیریتی در فاز بعدی فعال می‌شوند.",
    menu: "منو", navigation: "ناوبری", hideMenu: "جمع کردن نوار کناری", showMenu: "باز کردن منو"
  }
};

type Translation = { [K in keyof typeof copy.en]: string };

const API_BASE = "https://own-cover.alirezacxs89.workers.dev";

type PersonRecord = {
  id: string; name: string; role: string; group: string; groupId: string | null;
  status: string; x: number; y: number; color: string; relation: string;
  joined: string; avatarUrl?: string | null;
};
type GroupRecord = { id: string; name: string; description?: string | null; color: string; people_count: number };
type ActivityRecord = { id: string; actor_label?: string | null; action: string; target_type?: string | null; target_id?: string | null; details?: string | null; created_at: string; icon: string; title: string; detail: string; time: string };

const navItems: { id: Page; icon: typeof LayoutDashboard; label: keyof typeof copy.en }[] = [
  { id: "dashboard", icon: LayoutDashboard, label: "dashboard" },
  { id: "network", icon: Network, label: "network" },
  { id: "people", icon: Users, label: "people" },
  { id: "divisions", icon: Layers3, label: "divisions" },
  { id: "activity", icon: Activity, label: "activity" },
  { id: "settings", icon: Settings, label: "settings" }
];

function App() {
  const [lang, setLang] = useState<Lang>(()=>{try{return localStorage.getItem("own.lang")==="fa"?"fa":"en";}catch{return "en";}});
  const [page, setPage] = useState<Page>(()=>{try{const p=localStorage.getItem("own.page");return p&&["dashboard","network","people","divisions","activity","settings"].includes(p)?p as Page:"dashboard";}catch{return "dashboard";}});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [groups, setGroups] = useState<GroupRecord[]>([]);
  const [links, setLinks] = useState<[string, string][]>([]);
  const [events, setEvents] = useState<ActivityRecord[]>([]);
  const [summary, setSummary] = useState({ people: 0, groups: 0, connections: 0 });
  const [apiStatus, setApiStatus] = useState<"loading" | "online" | "offline">("loading");
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<{x:number;y:number}|null>(null);
  const t = copy[lang];
  const rtl = lang === "fa";

  useEffect(()=>{try{localStorage.setItem("own.lang",lang);localStorage.setItem("own.page",page);}catch{}},[lang,page]);

  useEffect(() => {
    let cancelled = false;
    async function loadWorkspace() {
      try {
        const [healthRes, summaryRes, peopleRes, groupsRes, networkRes, activityRes] = await Promise.all([
          fetch(API_BASE + "/api/health"),
          fetch(API_BASE + "/api/public/summary"),
          fetch(API_BASE + "/api/public/people"),
          fetch(API_BASE + "/api/public/groups"),
          fetch(API_BASE + "/api/public/network"),
          fetch(API_BASE + "/api/public/activity")
        ]);
        if (![healthRes, summaryRes, peopleRes, groupsRes, networkRes, activityRes].every(r => r.ok)) {
          throw new Error("OWN API request failed");
        }
        const [health, summaryData, peopleData, groupsData, networkData, activityData] = await Promise.all([
          healthRes.json(), summaryRes.json(), peopleRes.json(), groupsRes.json(), networkRes.json(), activityRes.json()
        ]);
        if (cancelled) return;
        if (!health.ok || !summaryData.ok || !peopleData.ok || !groupsData.ok || !networkData.ok || !activityData.ok) {
          throw new Error("OWN API returned an unsuccessful response");
        }
        const palette = ["#56d6a5", "#8ab8ff", "#c5a5ff", "#f0bf72", "#f08caa", "#77d5df"];
        const rawPeople = Array.isArray(peopleData.people) ? peopleData.people : [];
        const loadedPeople: PersonRecord[] = rawPeople.map((p: any, i: number) => ({
          id: String(p.id),
          name: p.display_name || "Unnamed",
          role: p.role || "Member",
          group: p.group_name || "Unassigned",
          groupId: p.group_id || null,
          status: p.status || "active",
          x: rawPeople.length === 1 ? 50 : 50 + 34 * Math.cos((2 * Math.PI * i) / rawPeople.length),
          y: rawPeople.length === 1 ? 18 : 50 + 34 * Math.sin((2 * Math.PI * i) / rawPeople.length),
          color: palette[i % palette.length],
          relation: p.relationship_type || "—",
          joined: p.created_at || "—",
          avatarUrl: p.avatar_url || null
        }));
        const idSet = new Set(loadedPeople.map(p => p.id));
        const loadedLinks: [string, string][] = (networkData.edges || [])
          .filter((edge: any) => idSet.has(String(edge.source_person_id)) && idSet.has(String(edge.target_person_id)))
          .map((edge: any) => [String(edge.source_person_id), String(edge.target_person_id)] as [string, string]);
        const loadedEvents: ActivityRecord[] = (activityData.activities || []).map((a: any) => ({
          id: String(a.id),
          actor_label: a.actor_label,
          action: a.action,
          target_type: a.target_type,
          target_id: a.target_id,
          details: a.details,
          created_at: a.created_at,
          icon: a.target_type === "person" ? "user" : a.target_type === "group" ? "layers" : "network",
          title: a.action,
          detail: [a.actor_label, a.details].filter(Boolean).join(" · ") || a.target_type || "OWN workspace",
          time: a.created_at
        }));
        setPeople(loadedPeople);
        setGroups(Array.isArray(groupsData.groups) ? groupsData.groups : []);
        setLinks(loadedLinks);
        setEvents(loadedEvents);
        setSummary({
          people: Number(summaryData.summary?.people || 0),
          groups: Number(summaryData.summary?.groups || 0),
          connections: Number(summaryData.summary?.connections || 0)
        });
        setApiStatus("online");
      } catch {
        if (!cancelled) setApiStatus("offline");
      }
    }
    loadWorkspace();
    return () => { cancelled = true; };
  }, []);

  const filteredPeople = useMemo(() => people.filter(p => (p.name + " " + p.role + " " + p.group).toLowerCase().includes(query.toLowerCase())), [people, query]);
  const chosen = people.find(p => p.id === selected);

  function changePage(next: Page) {
    setPage(next);
    setSidebarOpen(false);
    setSelected(null);
  }
  function handleWheel(e: ReactWheelEvent<HTMLDivElement>) {
    e.preventDefault();
    setScale(s => Math.max(0.7, Math.min(1.8, s + (e.deltaY < 0 ? 0.08 : -0.08))));
  }
  function pointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest(".map-node,button")) return;
    setDrag({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (drag) setOffset({ x: e.clientX - drag.x, y: e.clientY - drag.y });
  }

  function applyAdminWorkspace(data: {people:any[];groups:any[];connections:any[]}) {
    const palette = ["#56d6a5", "#8ab8ff", "#c5a5ff", "#f0bf72", "#f08caa", "#77d5df"];
    const loadedPeople: PersonRecord[] = data.people.map((p, i) => ({
      id: String(p.id), name: p.display_name || "Unnamed", role: p.role || "Member",
      group: data.groups.find(g => g.id === p.group_id)?.name || "Unassigned",
      groupId: p.group_id || null, status: p.status || "active",
      x: data.people.length === 1 ? 50 : 50 + 34 * Math.cos((2 * Math.PI * i) / data.people.length),
      y: data.people.length === 1 ? 18 : 50 + 34 * Math.sin((2 * Math.PI * i) / data.people.length),
      color: palette[i % palette.length], relation: p.relationship_type || "—",
      joined: p.created_at || "—", avatarUrl: p.avatar_url || null
    }));
    const counts = new Map<string, number>();
    loadedPeople.forEach(p => { if (p.groupId) counts.set(p.groupId, (counts.get(p.groupId) || 0) + 1); });
    setPeople(loadedPeople);
    setGroups(data.groups.map(g => ({...g, people_count: counts.get(g.id) || 0})));
    setLinks(data.connections.map(c => [String(c.source_person_id), String(c.target_person_id)] as [string,string]));
    setSummary({people: loadedPeople.length, groups: data.groups.length, connections: data.connections.length});
  }

  return (
    <div className={rtl ? "app-shell rtl" : "app-shell"} dir={rtl ? "rtl" : "ltr"}>
      <aside className={"sidebar " + (sidebarOpen ? "mobile-open " : "") + (collapsed ? "collapsed" : "")}>
        <div className="brand-row">
          <div className="brand-mark"><span>O</span><i /></div>
          {!collapsed && <div className="brand-copy"><strong>OWN<span>.</span></strong><small>{t.commandCenter}</small></div>}
          <button className="icon-button sidebar-collapse" onClick={() => setCollapsed(v => !v)} title={t.hideMenu}><PanelLeftClose size={17}/></button>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)}><X size={18}/></button>
        </div>
        <div className="workspace-switch"><div className="workspace-symbol"><Command size={17}/></div>{!collapsed && <><div><b>Personal workspace</b><small>{t.owner} access</small></div><ChevronDown size={15}/></>}</div>
        {!collapsed && <div className="nav-caption">{t.navigation}</div>}
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={"nav-item " + (page === item.id ? "active" : "")} onClick={() => changePage(item.id)} title={t[item.label]}>
              <Icon size={18}/>{!collapsed && <span>{t[item.label]}</span>}{!collapsed && page === item.id && <i/>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="security-mini"><div className="security-icon"><ShieldCheck size={16}/></div>{!collapsed && <div><b>{t.privacyFirst}</b><small>{t.privateNote}</small></div>}</div>
          <div className="profile-mini"><div className="avatar owner-avatar">O</div>{!collapsed && <div className="profile-mini-text"><b>OWN Admin</b><small>{t.owner}</small></div>}{!collapsed && <MoreHorizontal size={18}/>}</div>
        </div>
      </aside>

      {sidebarOpen && <button className="scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)}><Menu size={19}/></button>
            <div className="breadcrumb"><span>OWN</span><ChevronRight size={14}/><b>{t[navItems.find(n => n.id === page)!.label]}</b></div>
          </div>
          <div className="topbar-actions">
            <div className="system-pill"><span className="pulse-dot"/>{apiStatus === "online" ? t.operational : apiStatus === "loading" ? "CONNECTING" : "API OFFLINE"}</div>
            <button className="icon-button language-button" onClick={() => setLang(lang === "en" ? "fa" : "en")} title={t.language}><Globe2 size={17}/><span>{lang === "en" ? "EN" : "FA"}</span></button>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18}/><i/></button>
            <div className="top-avatar">O</div>
          </div>
        </header>

        <div className="page-content">
          <div hidden={page !== "people"}><PageHeading eyebrow="PERSONNEL DIRECTORY" title={t.allPersonnel} subtitle={t.noPeopleHint}/><AdminPanel lang={lang} onWorkspace={applyAdminWorkspace}/></div>
          {page === "dashboard" && <Dashboard t={t} onNavigate={changePage} people={people} links={links} events={events} summary={summary} apiStatus={apiStatus} />}
          {page === "network" && <section className="page-section">
            <PageHeading eyebrow="NETWORK OPERATIONS" title={t.networkMap} subtitle={t.mapHint} />
            <div className="map-toolbar">
              <div className="map-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.searchNetwork}/></div>
              <div className="map-tools"><button className="tool-button" onClick={() => setScale(s => Math.min(1.8,s+0.15))}><ZoomIn size={16}/></button><button className="tool-button" onClick={() => setScale(s => Math.max(.7,s-.15))}><ZoomOut size={16}/></button><button className="tool-button" onClick={() => {setScale(1);setOffset({x:0,y:0});}}><RotateCcw size={16}/></button></div>
            </div>
            <div className="network-layout">
              <div className="network-canvas" onWheel={handleWheel} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
                <div className="map-grid"/>
                <div className="map-transform" style={{transform: "translate(" + offset.x + "px," + offset.y + "px) scale(" + scale + ")"}}>
                  <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {filteredPeople.map(p => <line key={"owner-" + p.id} x1="50" y1="50" x2={p.x} y2={p.y} className="map-line owner-link" vectorEffect="non-scaling-stroke"/> )}
                    {links.map(([a,b]) => {
                      const p1 = filteredPeople.find(p => p.id === a); const p2 = filteredPeople.find(p => p.id === b);
                       return p1 && p2 ? <line key={a+":"+b} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} className="map-line person-link" vectorEffect="non-scaling-stroke"/> : null;
                    })}
                  </svg>
                  <div className="owner-map-node" style={{left:"50%",top:"50%"}}>
                    <span className="owner-map-halo"/><span className="owner-map-avatar">O</span><span className="owner-map-label">YOU · OWNER</span>
                  </div>
                  {filteredPeople.map(p => <button key={p.id} className={"map-node " + (selected === p.id ? "selected" : "")} style={{left: p.x + "%",top: p.y + "%", "--node-color":p.color} as CSSProperties} onClick={() => setSelected(p.id)}>
                    <span className="node-halo"/><span className="node-avatar">{p.avatarUrl ? <img src={p.avatarUrl} alt={p.name}/> : p.name.split(" ").map(n => n[0]).join("")}</span><span className="node-label">{p.name.split(" ")[0]}</span><i className={"node-status " + p.status}/>
                  </button>)}
                </div>
                <div className="map-legend"><span><i className="legend-active"/> {t.active}</span><span><i className="legend-pending"/> {t.pending}</span></div>
                <div className="map-scale">{Math.round(scale*100)}%</div>
              </div>
              <aside className="map-inspector">
                <div className="inspector-head"><span>{t.selected}</span><MoreHorizontal size={17}/></div>
                {chosen ? <div className="selected-profile">
                  <div className="large-avatar" style={{"--node-color":chosen.color} as CSSProperties & { "--node-color": string }}>{chosen.avatarUrl ? <img src={chosen.avatarUrl} alt={chosen.name}/> : chosen.name.split(" ").map(n=>n[0]).join("")}</div>
                  <h3>{chosen.name}</h3><p>{chosen.role}</p>
                  <span className={"status-tag " + chosen.status}><i/>{chosen.status === "active" ? t.active : t.pending}</span>
                  <div className="profile-details"><div><small>{t.group}</small><b>{chosen.group}</b></div><div><small>{t.relationship}</small><b>{chosen.relation}</b></div><div><small>{t.joined}</small><b>{chosen.joined}</b></div></div>
                </div> : <div className="empty-selection"><div className="empty-icon"><UserRound size={22}/></div><b>{t.noSelection}</b><small>{t.mapHint}</small></div>}
              </aside>
            </div>
          </section>}
          {page === "people" && <section className="page-section">
            <div className="list-toolbar"><div className="map-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.searchPlaceholder}/></div></div>
            {filteredPeople.length ? <div className="people-grid">{filteredPeople.map(p=><button className="person-card" key={p.id} onClick={()=>{setSelected(p.id);setPage("network");}}><div className="person-card-top"><div className="person-avatar" style={{"--node-color":p.color} as CSSProperties & { "--node-color": string }}>{p.avatarUrl ? <img src={p.avatarUrl} alt={p.name} loading="lazy" decoding="async"/> : p.name.split(" ").map(n=>n[0]).join("")}</div><span className={"status-tag " + p.status}><i/>{p.status}</span><MoreHorizontal size={17}/></div><h3>{p.name}</h3><p>{p.role}</p><div className="person-card-foot"><span><Layers3 size={13}/>{p.group}</span><ChevronRight size={15}/></div></button>)}</div> : <EmptyState t={t} />}
          </section>}
          {page === "divisions" && <section className="page-section">
            <PageHeading eyebrow="STRUCTURE" title={t.divisions} subtitle="Organize people into clear operational groups."/>
            <div className="division-grid">{groups.map((group,i)=><div className="division-card" key={group.id}><div className="division-symbol" style={{"--division-color":group.color || "#57d6a5"} as CSSProperties & { "--division-color": string }}><Layers3 size={20}/></div><div className="division-count">{Number(group.people_count || 0).toString().padStart(2,"0")} <small>{t.members}</small></div><h3>{group.name}</h3><p>{group.description || ""}</p><div className="division-avatars">{people.filter(p=>p.groupId===group.id).slice(0,6).map(p=><span key={p.id} title={p.name}>{p.avatarUrl ? <img src={p.avatarUrl} alt="" loading="lazy" decoding="async"/> : p.name.split(" ").map(n=>n[0]).join("")}</span>)}</div></div>)}{groups.length===0 && <EmptyState t={t}/>}</div>
          </section>}
          {page === "activity" && <section className="page-section"><PageHeading eyebrow="AUDIT TRAIL" title={t.activity} subtitle="A chronological view of important workspace events."/><div className="activity-panel">{events.length ? events.map((event,i)=><div className="activity-row" key={event.id}><div className="event-icon">{event.icon==="network"?<Network size={17}/>:event.icon==="user"?<UserRound size={17}/>:event.icon==="layers"?<Layers3 size={17}/>:<Settings size={17}/>}</div><div className="event-copy"><b>{event.title}</b><span>{event.detail}</span></div><time>{event.time}</time></div>) : <EmptyState t={t} />}</div></section>}
          {page === "settings" && <section className="page-section"><PageHeading eyebrow="SYSTEM CONFIGURATION" title={t.settings} subtitle="Manage the appearance and language of your OWN workspace."/><div className="settings-grid"><div className="settings-card"><div className="settings-card-title"><Globe2 size={18}/><div><b>{t.language}</b><small>Choose your interface language</small></div></div><div className="language-options"><button className={lang==="en"?"chosen":""} onClick={()=>setLang("en")}>English {lang==="en"&&<CheckCircle2 size={16}/>}</button><button className={lang==="fa"?"chosen":""} onClick={()=>setLang("fa")}>فارسی {lang==="fa"&&<CheckCircle2 size={16}/>}</button></div></div><div className="settings-card"><div className="settings-card-title"><ShieldCheck size={18}/><div><b>{t.privacyFirst}</b><small>{t.privateNote}</small></div></div><div className="setting-status"><span className="pulse-dot"/>{t.systemReady}</div><p className="muted-note">Owner authentication and access controls are scheduled for phase five.</p></div><div className="settings-card"><div className="settings-card-title"><SlidersHorizontal size={18}/><div><b>{t.appearance}</b><small>{t.darkMode}</small></div></div><div className="theme-preview"><span/><span/><span/><span/><b>OWN / DARK COMMAND</b></div></div></div></section>}
        </div>
        <footer className="app-footer"><span><span className="pulse-dot"/> {t.systemReady}</span><span>{t.version}</span></footer>
      </main>
      <nav className="mobile-bottom-nav">{navItems.slice(0,5).map(item=>{const Icon=item.icon;return <button key={item.id} className={page===item.id?"active":""} onClick={()=>changePage(item.id)}><Icon size={18}/><small>{t[item.label]}</small></button>})}</nav>
    </div>
  );
}

function PageHeading({eyebrow,title,subtitle}:{eyebrow:string;title:string;subtitle:string}) {
  return <div className="page-heading"><div><div className="eyebrow"><span/>{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div><div className="heading-status"><Radio size={15}/><span>LIVE WORKSPACE</span></div></div>;
}
function Dashboard({t,onNavigate,people,links,events,summary,apiStatus}:{t:Translation;onNavigate:(p:Page)=>void;people:PersonRecord[];links:[string,string][];events:ActivityRecord[];summary:{people:number;groups:number;connections:number};apiStatus:"loading"|"online"|"offline"}) {
  const metrics = [
    {label:t.totalPeople,value:String(summary.people).padStart(2,"0"),change:"—",icon:Users,tone:"mint"},
    {label:t.activePeople,value:String(people.filter(p=>p.status==="active").length).padStart(2,"0"),change:"—",icon:UserRound,tone:"blue"},
    {label:t.connections,value:String(summary.connections).padStart(2,"0"),change:"—",icon:Link2,tone:"violet"},
    {label:t.divisionsCount,value:String(summary.groups).padStart(2,"0"),change:"—",icon:Layers3,tone:"amber"}
  ];
  return <section className="page-section">
    <div className="hero-heading"><div><div className="eyebrow"><span/>{t.overviewLabel} / {t.commandCenter}</div><h1>{t.welcome}</h1><p>{t.subtitle}</p></div><div className="hero-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><Command size={28}/></div><span className="orbit-point point-one"/><span className="orbit-point point-two"/><span className="orbit-point point-three"/></div></div>
    <div className="metrics-grid">{metrics.map(m=>{const Icon=m.icon;return <div className="metric-card" key={m.label}><div className={"metric-icon "+m.tone}><Icon size={18}/></div><div className="metric-label">{m.label}</div><div className="metric-bottom"><strong>{m.value}</strong><span className="metric-change">{m.change!=="—"?<ArrowUpRight size={13}/>:null}{m.change}</span></div><div className="metric-track"><i style={{width:summary.people ? Math.min(100, Number(m.value) / Math.max(summary.people,1) * 100) + "%" : "0%"}}/></div></div>})}</div>
    <div className="dashboard-grid">
      <div className="panel network-preview"><div className="panel-heading"><div><span className="panel-kicker">{t.liveOverview}</span><h2>{t.networkMap}</h2></div><button className="text-button" onClick={()=>onNavigate("network")}>{t.openMap}<ChevronRight size={15}/></button></div><div className="mini-map"><div className="mini-map-grid"/><svg viewBox="0 0 100 100" preserveAspectRatio="none">{links.map(([a,b])=>{const p=people.find(p=>p.id===a)!;const q=people.find(p=>p.id===b)!;return p&&q?<line key={a+b} x1={p.x} y1={p.y} x2={q.x} y2={q.y}/>:null})}</svg>{people.map(p=><button key={p.id} className="mini-node" style={{left:p.x+"%",top:p.y+"%","--node-color":p.color} as CSSProperties} title={p.name} onClick={()=>onNavigate("network")}><i/></button>)}</div><div className="map-summary"><span><i className="legend-active"/>{t.active} · {people.filter(p=>p.status==="active").length}</span><span><i className="legend-pending"/>{t.pending} · {people.filter(p=>p.status==="pending").length}</span><span className="map-summary-end"><Link2 size={13}/> {summary.connections} {t.connections.toLowerCase()}</span></div></div>
      <div className="panel status-panel"><div className="panel-heading"><div><span className="panel-kicker">{t.overview}</span><h2>{t.networkStatus}</h2></div><span className="live-tag"><i/>{apiStatus === "online" ? t.stable : apiStatus === "loading" ? "Connecting" : "Offline"}</span></div><div className="status-visual"><div className="status-ring"><div><ShieldCheck size={26}/><b>{apiStatus === "online" ? "OK" : "—"}</b><small>HEALTH</small></div></div></div><div className="status-list"><div><span><i className={"status-dot " + (apiStatus === "online" ? "green" : "")}/> {t.apiConnected}</span><b>{apiStatus === "online" ? "Online" : apiStatus === "loading" ? "Loading" : "Offline"}</b></div><div><span><i className={"status-dot " + (apiStatus === "online" ? "green" : "")}/> {t.databaseConnected}</span><b>{apiStatus === "online" ? "Connected" : "—"}</b></div><div><span><i className="status-dot green"/> {t.connectionHealth}</span><b>{apiStatus === "online" ? t.stable : "—"}</b></div></div></div>
      <div className="panel activity-panel dashboard-activity"><div className="panel-heading"><div><span className="panel-kicker">{t.liveOverview}</span><h2>{t.recentActivity}</h2></div><button className="text-button" onClick={()=>onNavigate("activity")}>{t.viewAll}<ChevronRight size={15}/></button></div>{events.slice(0,3).map((e,i)=><div className="activity-row compact" key={e.id}><div className="event-icon">{i===0?<Network size={16}/>:i===1?<UserRound size={16}/>:<Layers3 size={16}/>}</div><div className="event-copy"><b>{e.title}</b><span>{e.detail}</span></div><time>{e.time}</time></div>)}{events.length===0 && <p className="muted-note">{t.noActivity}</p>}</div>
      <div className="panel quick-panel"><div className="panel-heading"><div><span className="panel-kicker">WORKSPACE</span><h2>{t.quickActions}</h2></div><Sparkles size={17} className="muted-icon"/></div><button className="quick-action" onClick={()=>onNavigate("people")}><span className="quick-action-icon"><Plus size={17}/></span><span><b>{t.addPerson}</b><small>Expand your network</small></span><ChevronRight size={16}/></button><button className="quick-action" onClick={()=>onNavigate("divisions")}><span className="quick-action-icon blue"><Layers3 size={17}/></span><span><b>{t.createDivision}</b><small>Organize your workspace</small></span><ChevronRight size={16}/></button><div className="privacy-note"><ShieldCheck size={15}/><span>{t.privacyFirst}</span></div></div>
    </div>
    <div className="demo-disclaimer"><Eye size={14}/><span>{apiStatus === "online" ? "Live data from OWN database" : apiStatus === "loading" ? "Connecting to OWN database…" : "Could not reach OWN API. Check the Worker deployment."}</span></div>
  </section>;
}
function EmptyState({t}:{t:Translation}) {
  return <div className="empty-state"><div className="empty-state-icon"><Users size={24}/></div><h3>{t.noPeople}</h3><p>{t.noPeopleHint}</p></div>;
}

export default App;