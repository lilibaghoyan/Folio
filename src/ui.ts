const icons: Record<string, string> = {
  Overview: "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
  "My Courses": "M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2ZM12 6v15",
  Planner: "M5 5h14q2 0 2 2v13H3V7q0-2 2-2M3 10h18M8 3v4m8-4v4",
  school: "M2 9l10-6 10 6ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  chevron: "m9 6 6 6-6 6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  0: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  1: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  2: "M5 5h14v14H5ZM2 12h20M12 2v20M5 19 19 5",
  warn: "M2 20 12 3l10 17ZM12 10v4m0 3v.1",
  save: "M5 3h14v18l-7-5-7 5Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
  cap: "M2 9l10-5 10 5-10 5ZM6 11v6q6 4 12 0v-6m4-2v7",
  reset: "M3 11a9 9 0 1 1 2 7M3 5v6h6",
  check: "m4 12 5 5L20 6",
  plus: "M5 12h14M12 5v14",
  back: "M20 12H4m6-6-6 6 6 6",
  file: "M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h4",
  paperclip: "M20 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5l9.5-9.5a4 4 0 0 1 5.7 5.7l-9.6 9.6a2 2 0 0 1-2.8-2.8l9-9",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  Community:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 3a4 4 0 0 1 0 8m2 4q4 1 4 6",
  Settings:
    "M9 4l1-2h4l1 2 2 1 3 .2 2 4-2 2v2l2 2-2 4-3-.2-2 1-1 2h-4l-1-2-2-1-3 .2-2-4 2-2v-2l-2-2 2-4L7 5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
  "Saved Resources": "M5 3h14v18l-7-5-7 5Z",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5 5 19",
  talk: "M21 11a9 8 0 0 1-9 8q-2 0-4-1l-5 2 1.5-5A9 8 0 1 1 21 11Z",
  vote: "M7 10l5-8q4 0 2 7h6q2 0 1 4l-2 7H7ZM3 10h4v10H3Z",
  flag: "M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3",
  stack: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
};
function icon(name: string | number) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
}
function esc(v: string) {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function btn(action: string, label: string, cls = "plain", extra = "") {
  return `<button type="button" data-act="${action}" class="${cls}" ${extra}>${label}</button>`;
}

const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const modal = $<HTMLDialogElement>("dialog"),
  main = $("main");
Object.assign(icons, {
  bell: "M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3ZM10 20q2 3 4 0",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  more: "M5 12h.1M12 12h.1M19 12h.1",
});
const key = "folio.v5";
type Store = {
  anchor?:number;
  profile: Profile;
  spaces: Record<string, Data>;
  language: number;
  theme?: "light"|"dark";
};
const fresh = (): Store => ({
  anchor:base,
  profile: defaultProfile(),
  spaces: { "00": seed() },
  language: 0,
  theme:"light",
});
let store = fresh();
try {
  store = JSON.parse(localStorage.getItem(key) || "null") || store;
} catch {
  $("#storage").textContent = t("storage");
}
if(store.anchor!==undefined)base=store.anchor;
let who = store.profile;
const spaceKey = () => "" + who.u + who.prog;
let data = store.spaces[spaceKey()];
lang = store.language;
if(data.imported) now=liveNow();
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(store));
    return true;
  } catch {
    $("#storage").textContent = t("storage");
    return false;
  }
}
let page = "home",
  scope = "c" + who.enrolled[0],
  tab = "posts",
  query = "",
  filter = "all",
  selected = -1,
  trail: string[] = [],
  notice = 0;
const yearName = (y: number) => t("year") + " " + y;
const campus = () => [t("ysu"), t("aua")][who.u],
  degree = () => data.importedFaculty || t(who.prog ? "ds" : "cs");
const subject = (i: number) => i>=1000 ? esc(data.customCourses?.find(c=>c.id===i)?.name || "Course") : t(names[i] || "personal");
const courseCode=(i:number)=> codes[i] || "COURSE";
const hasDeadline=(i:number)=>Number.isFinite(deadlines[i]);
const roomName = (s: string) =>
  s[0] === "c"
    ? subject(+s.slice(1))
    : s[0] === "y"
      ? yearName(+s.slice(1))
      : s === "uni"
        ? campus()
        : degree();
const subjectID = () => (scope[0] === "c" ? +scope.slice(1) : -1);
const enrolled = () =>
  who.enrolled.slice().sort((a, b) => (deadlines[a] ?? Infinity) - (deadlines[b] ?? Infinity));
const focusCourse = () =>
  enrolled().find((c) => exams[c] === "exam") ?? enrolled()[0];
const mins = (q: number) => q * 15 + " " + t("min");
const dateLabel = (
  d: number,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) =>
  new Intl.DateTimeFormat(locale(), { ...options, timeZone: "UTC" }).format(
    dateAt(d),
  );
const when = (q: number) => dateLabel(dayOf(q)) + " · " + clock(q);
const period = (w: Slot) =>
  dateLabel(dayOf(w.s)) + " · " + clock(w.s) + "–" + clock(w.e);
const taskTitle = (task: Task) =>
  task.custom ? esc(task.custom) : t(task.name);
const byId = (id: number) => data.plan.tasks.find((t) => t.id === id)!;
const taskFor = (doc: number) => data.plan.tasks.find((a) => a.doc === doc);
const chip = (v: string, cls = "") => `<span class="chip ${cls}">${v}</span>`;
const ib = (a: string, i: string, label: string, cls = "iconBtn", more = "") =>
  btn(
    a,
    icon(i),
    cls,
    `aria-label="${esc(label)}" title="${esc(label)}" ${more}`,
  );
function opts(items: [string | number, string][], v: string | number) {
  return items
    .map(
      ([id, label]) =>
        `<option value="${id}" ${String(v) === String(id) ? "selected" : ""}>${label}</option>`,
    )
    .join("");
}
const select = (
  id: string,
  k: string,
  items: [string | number, string][],
  v: string | number,
) =>
  `<select name="${id}" id="${id}" aria-label="${t(k)}">${opts(items, v)}</select>`;
const field = (key: string, body: string) => `<label>${t(key)}${body}</label>`;
const input = (
  id: string,
  value: string | number = "",
  type = "text",
  extra = "",
) =>
  `<input type="${type}" name="${id}" value="${esc(String(value))}" ${extra}>`;
const textArea = (id: string, value: string) =>
  `<textarea name="${id}" rows="4" maxlength="1400">${esc(value)}</textarea>`;
const title = (k: string, subtitle = "", action = "") =>
  `<div class="spread heading"><div><h1>${k}</h1>${subtitle ? `<small>${subtitle}</small>` : ""}</div>${action}</div>`;
const avatar = (name: string) =>
  `<span aria-hidden="true" class="avatar tone${name.charCodeAt(0) % 4}">${name
    .split(" ")
    .map((s) => s[0])
    .join("")}</span>`;
const toggleBtn = (act: string, body: string, on: boolean, cls = "plain") =>
  btn(act, body, cls, `aria-pressed="${on}"`);
const tabs = (action: string, items: string[], curr: string) =>
  `<div class="tabs">${items.map((k) => toggleBtn(action + ":" + k, t(k === "memory" ? "tips" : k), k === curr)).join("")}</div>`;
function toast(msg: string) {
  clearTimeout(notice);
  $("#toast").textContent = msg;
  notice = window.setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function form(
  k: string,
  body: string,
  submit = "",
  handler?: (f: FormData) => void | string,
  extra = "",
  cancel = "cancel",
) {
  $("#toast").textContent = "";
  modal.innerHTML = `<form novalidate><div class="spread"><h2 id="dialogTitle" tabindex="-1">${t(k)}</h2>${ib("close", "close", t("close"))}</div>${body}<div role="alert" id="error"></div><div class="formbar">${submit ? `<button type="submit" class="primary">${t(submit)}</button>` : ""}${extra}${btn("close", t(submit ? cancel : "close"))}</div></form>`;
  modal.className = k;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#dialogTitle").focus({ preventScroll: true });
  const el = modal.querySelector("form")!;
  const submitForm = (e: Event) => {
    e.preventDefault();
    if (!submit || !modal.open || el !== modal.firstChild) return;
    const invalid = Array.from(el.querySelectorAll("input")).find(
      (a) => !a.disabled && !a.validity.valid,
    );
    if (invalid) {
      invalid.focus();
      $("#error").textContent = t(
        invalid.type === "time"
          ? "interval"
          : invalid.name === "actual"
            ? "invalidTime"
            : invalid.type === "number"
              ? "duration"
              : "required",
      );
      $("#error").scrollIntoView({ block: "nearest" });
      return;
    }
    try {
      const err = handler?.(new FormData(el));
      if (err) {
        $("#error").textContent = t(err);
        $("#error").scrollIntoView({ block: "nearest" });
      }
    } catch (error) {
      console.error(error);
      const status = document.querySelector<HTMLElement>("#error");
      if (status) {
        status.textContent = t("actionFailed");
        status.scrollIntoView({ block: "nearest" });
      } else toast(t("actionFailed"));
    }
  };
  // Native form submission is blocked in sandboxed HTML previews. Run the
  // local action directly on click; retain submit for keyboard/browser use.
  el.onsubmit = submitForm;
  const primary = el.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (primary) primary.onclick = submitForm;
}
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
function go(dest: string, top = true) {
  modal.close();
  if (dest !== page) {
    query = "";
    filter = "all";
  }
  page = dest;
  render(top);
}
function updated(msg = "updated", dest = page, top = false) {
  persist();
  go(dest, top);
  toast(t(msg));
}
function header() {
  const navItems = ["home", "planner", "courses", "community", "messages", "focus"],
    ic = ["Overview", "Planner", "My Courses", "Community", "talk", "clock"];
  const activePage = ["reader", "thread"].includes(page) ? "community" : page;
  return `<div class="mainbar"><div class="brand"><svg aria-hidden="true" viewBox="0 0 30 30"><path fill="currentColor" d="M2 3h27l-6 6H2ZM2 12h20l-6 6H2ZM2 21h13l-7 7H2Z"/></svg>Folio</div>
 <nav>${navItems.map((k, i) => btn("go:" + k, icon(ic[i]) + t(k), "nav", activePage === k ? 'aria-current="page"' : "")).join("")}</nav>
 <div class="aux">${ib("go:saved", "save", t("saved"), "iconBtn " + (page === "saved" ? "chosen" : ""))}${ib("go:alerts", "bell", t("alerts"), "iconBtn " + (page === "alerts" ? "chosen" : "") + (alerts().some((x) => !data.read.includes(x.id)) ? " dot" : ""))}
 ${btn("theme", (store.theme==="dark"?"☀":"☾")+`<span class="themeLabel">${t(store.theme==="dark"?"lightMode":"darkMode")}</span>`,"themeToggle",`aria-label="${t(store.theme==="dark"?"lightMode":"darkMode")}" aria-pressed="${store.theme==="dark"}"`)}${btn("go:profile", avatar(me), "profileBtn", `aria-label="${t("profile")}" title="${t("profile")}"`)}</div></div>
 <div class="subbar"><div class="campus">${icon("school")}<span>${campus()} · ${degree()} · ${yearName(who.year)}</span></div>
 ${btn("go:settings", t("demo"), "demo", 'title="' + t("settings") + '"')}<div class="locale">${icon("globe")}${select(
   "language",
   "language",
   [
     [0, "English"],
     [1, "Հայերեն"],
     [2, "Русский"],
   ],
   lang,
 )}</div>${ib("go:settings", "Settings", t("settings"))}</div>`;
}
function alerts() {
  const list = enrolled().filter(hasDeadline).map((c) => ({
    id: "a" + c,
    act: "space:c" + c,
    label: subject(c) + " · " + t(exams[c]),
    detail: when(deadlines[c]),
  }));
  const status = inspect(data.plan, who);
  if (status.issues.size)
    list.unshift({
      id: "issue" + JSON.stringify(data.plan),
      act: "review",
      label: t("conflict"),
      detail: issueText(status),
    });
  data.posts.forEach((m, i) => {
    if (
      m.parent !== undefined &&
      data.posts[m.parent].author === me &&
      allowed(m.thread)
    )
      list.unshift({
        id: "p" + i,
        act: "thread:" + i,
        label: m.author + " · " + t("reply"),
        detail: esc(m.body),
      });
  });
  return list;
}
function home() {
 const today=todayIndex(), list=events().filter(e=>dayOf(e.s)===today), stats=inspect(data.plan,who);
 const welcome=
 `<section class="welcome4"><div><span class="eyebrow">FOLIO · ${data.imported?t("myTimetable"):t("demo")}</span><h2>${t("homeHeadline")}</h2><p>${t("homeSub")}</p><div class="actions">${btn("go:planner",t("planner")+icon("arrow"),"primary")}${btn("go:courses",t("courses"),"secondary")}${btn("go:focus",icon("clock")+t("focus"),"secondary")}</div></div><div class="homeCounts"><div><b>${list.filter(e=>e.kind==="classEvent").length}</b><small>${t("classEvent")}</small></div><div><b>${who.enrolled.length}</b><small>${t("courses")}</small></div></div></section>`;
 const schedule=`<section class="panel4 dashboardPanel13"><div class="spread"><h2>${t("schedule")}</h2>${btn("go:planner",t("view")+icon("arrow"))}</div>${list.map(e=>btn(e.act,`<span class="mono">${clock(e.s)}<small>${clock(e.e)}</small></span><span><b>${e.label}</b><small>${t(e.kind)}${e.room?" · "+esc(e.room):""}</small></span>`,"agenda "+e.kind)).join("")||empty()}</section>`; const due=`<section class="panel4 dashboardPanel13"><div class="spread"><h2>${t("upcoming13")}</h2></div>${enrolled().filter(hasDeadline).map(i=>btn("course:"+i,`<span class="stamp">${dateLabel(dayOf(deadlines[i]))}</span><span><b>${subject(i)}</b><small>${t(exams[i])} · ${clock(deadlines[i])}</small></span>`,"agenda")).join("")||empty()}</section>`; const courses=`<div class="spread sectionHead4"><h2>${t("courses")}</h2>${btn("go:community",t("community")+icon("arrow"))}</div>${courseCards(false)}`;
 const widgets:Record<string,string>={welcome,schedule,due,courses,focus:`<section class="panel4"><h2>${t("focus")}</h2>${btn("go:focus",icon("clock")+t("studyNow"),"primary")}</section>`,messages:`<section class="panel4"><h2>${t("messages")}</h2>${btn("go:messages",t("view")+icon("arrow"),"secondary")}</section>`};
 return title(t("today"),dateLabel(today,{weekday:"long",month:"long",day:"numeric",year:"numeric"}),`<div class="actions">${btn("homeEdit10",t("customHome10"),"secondary")}${btn("importTimetable",icon("Planner")+t("importTimetable"),"primary")}</div>`)+(stats.issues.size?issueBanner(stats):"")+`<div class="widgets10">${(data.homeWidgets10??defaultWidgets10).map(k=>`<div class="widget10 ${k==="welcome"||k==="courses"?"wide10":""}">${widgets[k]||""}</div>`).join("")}</div>`;
}
const defaultWidgets10=['welcome','schedule','due','courses'];
function editHome10(){const keys=['welcome','schedule','due','courses','focus','messages'];const names=['homeHeadline','schedule','upcoming13','courses','focus','messages'];const current=data.homeWidgets10??defaultWidgets10;const ordered=[...current,...keys.filter(k=>!current.includes(k))];form('customHome10',`<p>${t('widgetHint10')}</p><div id="widgetEdit10">${ordered.map(k=>`<div class="widgetEditRow10"><label><input type="checkbox" name="widget" value="${k}" ${current.includes(k)?'checked':''}> ${t(names[keys.indexOf(k)])}</label><button type="button" aria-label="Move up" onclick="const r=this.parentElement;if(r.previousElementSibling)r.parentElement.insertBefore(r,r.previousElementSibling)">↑</button><button type="button" aria-label="Move down" onclick="const r=this.parentElement;if(r.nextElementSibling)r.parentElement.insertBefore(r.nextElementSibling,r)">↓</button></div>`).join('')}</div>`,'save',f=>{data.homeWidgets10=f.getAll('widget').map(String);updated();});}
function empty() {
  return `<p class="empty">${t("empty")}</p>`;
}
function coursesView() {
 prepareCommunity();
 if(who.enrolled.includes(activeCourse9)) return courseWorkspace9(activeCourse9);
 return title(t("courses"), t("courseSub9"),`<div class="actions">${btn("addCourse",icon("plus")+t("addCourse"),"secondary")}${btn("importTimetable",icon("Planner")+t("importTimetable"),"primary")}</div>`)+courseCards(false);
}
function profileView() {
  return (
    title(
      t("profile"),
      me,
      btn("go:settings", icon("Settings") + t("settings"), "secondary"),
    ) +
    `<div class="narrow"><p>${t("notice")}</p><form id="identity">
 ${field(
   "uni",
   select(
     "uni",
     "uni",
     [
       [0, t("ysu")],
       [1, t("aua")],
     ],
     who.u,
   ),
 )}
 ${field(
   "prog",
   select(
     "prog",
     "prog",
     [
       [0, t("cs")],
       [1, t("ds")],
     ],
     who.prog,
   ),
 )}
 ${field(
   "year",
   select(
     "year",
     "year",
     range(4).map((i) => [i + 1, yearName(i + 1)]),
     who.year,
   ),
 )}
 <fieldset><legend>${t("enrol")}</legend>${names.map((key, i) => `<label class="checkbox"><input type="checkbox" name="courses" value="${i}" ${who.enrolled.includes(i) ? "checked" : ""}>${t(key)}</label>`).join("")}${(data.customCourses||[]).map(c=>`<label class="checkbox"><input type="checkbox" name="courses" value="${c.id}" ${who.enrolled.includes(c.id)?"checked":""}>${esc(c.name)}</label>`).join("")}</fieldset>
 <small>${t("workspace")}</small><p role="alert" id="profileError"></p><button type="submit" class="primary">${t("save")}</button></form></div>`
  );
}
function settingsView() {
  return (
    title(t("settings")) +
    `<div class="narrow"><h2>${t("demo")}</h2><p>${t("notice")}</p><p>${t("privacy")}</p>
 ${field(
   "role",
   select(
     "role",
     "role",
     [
       [0, me + " · " + yearName(who.year)],
       [1, senior + " · " + yearName(3)],
     ],
     Number(data.senior),
   ),
 )}
 <p>${t("roleHint")}</p><div class="actions">${btn("go:profile", icon("user") + t("profile"), "secondary")}${btn("reset", icon("reset") + t("reset"), "danger")}</div></div>`
  );
}
function render(top = true) {
  document.documentElement.lang = locale();
  document.documentElement.setAttribute?.("data-theme",store.theme||"light");
  const views: Record<string, () => string> = {
    home,
    community,
    messages: messagesView,
    focus: focusView,
    courses: coursesView,
    planner,
    reader,
    thread: threadView,
    settings: settingsView,
    profile: profileView,
    saved: savedView,
    alerts: () =>
      title(
        t("alerts"),
        "",
        btn(
          "mark",
          t("mark"),
          "secondary",
          alerts().every((x) => data.read.includes(x.id)) ? "disabled" : "",
        ),
      ) +
      alerts()
        .map((x) =>
          btn(
            x.act,
            `<span>${data.read.includes(x.id) ? "" : chip(t("unread"))} <b>${x.label}</b><small>${x.detail}</small></span>${icon("chevron")}`,
            "line",
          ),
        )
        .join(""),
  };
  document.title =
    "Folio · " + t(["reader", "thread"].includes(page) ? "community" : page);
  $("header").innerHTML = header();
  // A detached scroll container reports zero offsets in Firefox.
  const previousGrid = document.querySelector<HTMLElement>(".scroller");
  const old = previousGrid && {
    key: previousGrid.dataset.key,
    y: previousGrid.scrollTop,
    x: previousGrid.scrollLeft,
  };
  if ($("#storage").textContent) $("#storage").textContent = t("storage");
  main.className = page;
  main.innerHTML = views[page]();
  if(page==="messages") scrollChat();
  if(page==="focus") updateTimerDisplay();
  if (top) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  const grid = document.querySelector<HTMLElement>(".scroller");
  if (grid) {
    const d = view === "day" ? day : day - weekday(day);
    const first = events().find((a) => dayOf(a.s) === d);
    const start =
      view === "day" && first
        ? Math.max(0, first.s - d * 96 - 5)
        : innerHeight < 960 || innerWidth < 941
          ? 60
          : 39;
    const retain = !top && old && old.key === grid.dataset.key;
    grid.scrollTop = retain ? old.y : start * unit;
    grid.scrollLeft = retain ? old.x : 0;
  }
}
