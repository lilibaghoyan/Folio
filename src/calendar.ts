const unit = 14;
let view = "week",
  day = todayIndex(),
  pending = -1;
type Entry = Slot & {
  label: string;
  act: string;
  c: number;
  kind: string;
  room?: string;
  task?: Task;
  index?: number;
};
function events(): Entry[] {
  return [
    ...classSlots(data.plan,who).map((w)=>({...w,label:subject(w.meeting.c),act:"classDetail:"+(data.plan.timetable||[]).indexOf(w.meeting),c:w.meeting.c,kind:"classEvent",room:w.meeting.room})),
    ...(data.plan.sessions || []).filter(s=>visible(s.c,who)).map(s=>({...s,label:s.title,act:"manualSession:"+s.id,kind:"manualClass",room:s.room})),
    ...who.enrolled.filter(hasDeadline).map((c) => ({
      s: deadlines[c],
      e: deadlines[c] + (exams[c] === "exam" ? 8 : 3),
      label: subject(c),
      act: "deadline:" + c,
      c,
      kind: exams[c],
    })),
    ...active(data.plan, who).flatMap((task) =>
      task.slots.map((w, index) => ({
        ...w,
        label: taskTitle(task),
        act: "event:" + task.id + ":" + index,
        c: task.c,
        kind: task.fixed ? "fixed" : "study",
        task,
        index,
      })),
    ),
  ].sort((a, b) => a.s - b.s || a.e - b.e);
}
type Stats = ReturnType<typeof inspect>;
function issueText(stats: Stats) {
  const kinds = Array.from(
    new Set(
      Array.from(stats.issues.values()).flatMap((set) => Array.from(set)),
    ),
  );
  return kinds
    .map(
      (k) =>
        t(k) +
        (k === "overlap"
          ? " · " + mins(stats.overlap)
          : k === "short"
            ? " · " + mins(stats.missing)
            : ""),
    )
    .join(" · ");
}
function issueBanner(s: Stats) {
  return `<div class="warn">${icon("warn")}<div><b>${issueText(s)}</b>${inspect(propose(data.plan, who), who).missing ? "<p>" + t("impossible") + "</p>" : ""}</div>${btn("review", t("review") + icon("arrow"), "secondary")}</div>`;
}
function taskRow(a: Task) {
  const state = a.done
    ? t("done")
    : a.fixed
      ? t("fixed")
      : mins(total(a.slots)) + " / " + mins(a.need);
  return `<div class="taskRow">${btn("task:" + a.id, icon(a.done ? "check" : a.fixed ? "lock" : "clock") + `<span><b>${taskTitle(a)}</b><small>${state} · ${a.slots.map(w=>`<span class="taskPeriod11">${period(w)}</span>`).join(" / ") || t("missing")}</small></span>`, "taskName")}
 ${a.done ? (a.doc !== undefined ? (data.reports.some((r) => r.id === a.id) ? btn("read:" + a.doc, t("memory")) : btn("share:" + a.id, t("share"), "secondary")) : "") : a.fixed ? "" : ib("finish:" + a.id, "check", t("complete") + " · " + taskTitle(a), "secondary")}</div>`;
}
function calNav() {
  return `<div class="calNav"><div class="inline">${btn("today", t("today"), "secondary")}${ib("prev", "back", t("prev"))}${ib("next", "arrow", t("next"))}
 <h2>${dateLabel(day, { month: "long", year: "numeric", ...(view === "day" ? { day: "numeric" } : {}) })}</h2></div>${tabs("view", ["day", "week", "month"], view)}</div>`;
}
function moveCalendar(dir: number) {
  if (view === "month") {
    const cur = dateAt(day);
    cur.setUTCDate(1);
    cur.setUTCMonth(cur.getUTCMonth() + dir);
    day = (cur.getTime() - base) / 86400000;
  } else day += dir * (view === "week" ? 7 : 1);
  render(false);
}
function monthGrid() {
  const first = day - dateAt(day).getUTCDate() + 1,
    start = first - weekday(first);
  const list = events();
  return `<div class="monthgrid">${range(7)
    .map((i) => `<b>${dateLabel(i, { weekday: "short" })}</b>`)
    .join("")}
 ${range(42)
   .map((i) => {
     const d = start + i,
       es = list.filter((e) => dayOf(e.s) === d);
     return btn(
       "date:" + d,
       `<b>${dateAt(d).getUTCDate()}</b>${es.map((e) => `<span class="${e.kind}">${clock(e.s)} ${t(e.kind)} · ${e.label}</span>`).join("")}${es.length ? " <i>" + es.length + "</i>" : ""}`,
       "cell " +
         (dateAt(d).getUTCMonth() !== dateAt(day).getUTCMonth()
           ? "muted "
           : "") +
         (d === todayIndex() ? "current" : ""),
       `aria-label="${dateLabel(d)} · ${es.length}"`,
     );
   })
   .join("")}</div>`;
}
function lanes(list: Entry[]) {
  const ends: number[] = [],
    cols = list.map((e) => {
      let lane = ends.findIndex((v) => v <= e.s);
      if (lane < 0) lane = ends.length;
      ends[lane] = e.e;
      return lane;
    });
  return list.map((e, i) => {
    let count = 1;
    for (let j = 0; j < list.length; j++)
      if (list[j].s < e.e && list[j].e > e.s)
        count = Math.max(count, cols[j] + 1);
    return { e, lane: cols[i], count };
  });
}
function hourGrid(s: Stats) {
  const dates =
      view === "day" ? [day] : range(7).map((n) => day - weekday(day) + n),
    all = events();
  return `${view === "week" ? '<small class="scrollHint">' + t("swipe") + " →</small>" : ""}<div class="scroller" data-key="${view}-${day}" tabindex="0" aria-label="${t("planner")}"><div class="calendar ${view}" style="--cols:${dates.length};--hour:${unit * 4}px">
 <div class="calHead"><span>${icon("clock")}</span>${dates.map((d) => btn("date:" + d, `<span>${dateLabel(d, { weekday: "short" })}</span><b>${dateAt(d).getUTCDate()}</b>`, "date " + (d === todayIndex() ? "current" : "") + (d === day ? " selected" : ""), `aria-label="${dateLabel(d)}"`)).join("")}</div>
 <div class="hours">${range(24)
   .map((h) => `<span>${clock(h * 4)}</span>`)
   .join("")}</div>
 ${dates
   .map((d) => {
     const w = windowFor(data.plan, d);
     return `<div class="dayCol" data-day="${d}">
 ${range(24)
   .map((h) =>
     btn(
       "slot:" + (d * DAY + h * 4),
       "",
       "slot",
       `tabindex="${h === Math.max(d === 0 ? 8 : 0, Math.floor(w.s / 4)) ? 0 : -1}" aria-label="${t("new")} · ${dateLabel(d)} · ${clock(h * 4)} · ${available(data.plan, d * 96 + h * 4) ? t("available") : t("outside")}" ${d > horizon ? "disabled" : ""}`,
     ),
   )
   .join("")}
 ${w.e > w.s ? `<div class="window" style="top:${w.s * unit}px;height:${(w.e - w.s - 1) * unit}px"></div>` : ""}
 ${lanes(all.filter((e) => dayOf(e.s) === d))
   .map(({ e, lane, count }) => {
     const conflict = e.task && s.issues.has(e.task.id),
       canMove = e.task && !e.task.fixed;
     const label =
       t(e.kind) +
       " · " +
       e.label +
       " · " +
       (e.task || e.kind === "exam" || (e.kind === "classEvent" || e.kind === "manualClass") ? period(e) : when(e.s)) +
       (conflict ? " · " + t("conflict") : "");
     const compact =
       (count > 1 && view === "week") ||
       e.kind === "assignment" ||
       e.kind === "project" ||
       e.e - e.s < 4;
     const code = (e.kind === "classEvent" || e.kind === "manualClass") ? e.label : e.c >= 0 ? courseCode(e.c) : t(e.kind);
     return btn(
       e.act,
       `<b>${conflict ? icon("warn") : icon(e.kind === "study" ? "My Courses" : e.kind === "fixed" ? "lock" : "flag")} ${compact ? code : view === "day" && e.c >= 0 ? t(e.kind) + " · " + code : t(e.kind)}</b>${compact ? (e.room ? "<span>"+esc(e.room)+"</span>" : "") : "<span>" + e.label + (e.room?" · "+esc(e.room):"") + "</span>"}${e.e - e.s >= 3 ? "<small>" + clock(e.s) + (e.task || e.kind === "exam" || (e.kind === "classEvent" || e.kind === "manualClass") ? (count > 1 && view === "week" ? "<br>" : "–") + clock(e.e) : "") + "</small>" : ""}${canMove && e.e - e.s > 1 ? '<i class="resize"></i>' : ""}`,
       "event " +
         e.kind +
         (conflict ? " collision" : "") +
         (e.e - e.s < 4 ? " short" : ""),
       `aria-label="${esc(label)}" title="${esc(label)}" style="top:${(e.s - d * DAY) * unit}px;height:${(e.e - e.s) * unit - 1}px;left:${(100 * lane) / count}%;width:${100 / count}%" ${canMove ? 'draggable="true"' : ""}`,
     );
   })
   .join("")}</div>`;
   })
   .join("")}</div></div>`;
}
function statsView(s: Stats) {
  return `<dl>${[
    ["remaining", s.need],
    ["scheduled", s.scheduled],
    ["missing", s.missing],
    ["occupied", s.occupied],
    ["fixed", s.reserved],
    ["net", s.free],
  ]
    .map(
      ([key, n]) =>
        `<div><dt>${t(String(key))}</dt><dd>${mins(Number(n))}</dd></div>`,
    )
    .join("")}</dl><small>${t("until")} ${when(s.end)}</small>`;
}
function planner() {
  const s = inspect(data.plan, who),
    a = byId(pending);
  return (
    title(
      t("planner"),
      t("private") +
        " · " +
        dateLabel(todayIndex(), { year: "numeric", month: "long", day: "numeric" }),
      `<div class="actions">${data.undo ? btn("undo", icon("reset") + t("undo")) : ""}${btn("importTimetable",icon("Planner")+t("importTimetable"),"primary")}${btn("addManualSession", icon("plus")+t("addManualSession"),"secondary")}${btn("jump", icon("My Courses") + t("tasks"))}${btn("availability", icon("clock") + t("available"), "secondary")}${btn("new", icon("plus") + t("new"), "secondary")}</div>`,
    ) +
    (a && !a.done && a.need > total(a.slots)
      ? `<div class="pending">${icon("file")}<b>${taskTitle(a)}</b> · ${mins(a.need - total(a.slots))} · ${t("chooseHour")} ${ib("dismiss", "close", t("close"))}</div>`
      : "") +
    (s.issues.size
      ? issueBanner(s)
      : `<div class="spread">${chip(t("fits"), "green")}${btn("review", t("review"))}</div>`) +
    calNav() +
    (view === "month" ? monthGrid() : hourGrid(s)) +
    `<div class="legend">${["classEvent", "manualClass", "study", "fixed", "exam", "due", "conflict"].map((k) => `<span class="${k}">${t(k)}</span>`).join("")}</div>
 <small>${t("pick")} ${t("buffer")}</small>
 <div class="columns below"><section><h2 id="taskList" tabindex="-1">${t("tasks")}</h2>${data.plan.tasks
   .filter((a) => visible(a.c, who))
   .sort((a, b) => b.id - a.id)
   .map(taskRow)
   .join("")}</section>
 <div class="side"><h2>${t("summary")}</h2>${statsView(s)}<p><small>${t("totals")}</small></p></div></div>`
  );
}
// One-off sessions are part of the calendar plan, not the imported weekly schedule.
// They remain editable after further timetable imports and reserve time in workload planning.
function manualSessionForm(session?:CalendarSession, q?:number){
  const d = session ? dayOf(session.s) : (q === undefined ? Math.min(horizon,day) : dayOf(q));
  const start = session ? clock(session.s) : q === undefined ? '10:00' : clock(q);
  const end = session ? clock(session.e) : q === undefined ? '11:30' : clock(Math.min(q+4,dayOf(q)*96+95));
  form(session?'editManualSession':'addManualSession',
    `${field('sessionTitle',input('sessionTitle',session?.title || '', 'text','required maxlength="100"'))}
     ${field('subject',select('subject','subject',subjectOptions(),session?.c ?? -1))}
     ${field('date',input('date',iso(d),'date','required'))}
     <div class="pair">${field('start',input('start',start,'time','required step="900"'))}${field('end',input('end',end,'time','required step="900"'))}</div>
     ${field('classType',select('sessionType','classType',[["lecture",t('lectureType')],["seminar",t('seminarType')],["lab",t('labType')],["other",t('otherType')]],session?.sessionType||'lecture'))}
     ${field('room',input('room',session?.room||'','text','maxlength="80"'))}
     ${field('lecturer',input('lecturer',session?.lecturer||'','text','maxlength="100"'))}
     <small>${t('manualSessionHint')}</small>`, 'save', f=>{
       const date=parseDay(str(f,'date')),begin=parseClock(str(f,'start')),finish=parseClock(str(f,'end'));
       if(!Number.isInteger(date)||date>horizon) return 'future';
       if(!Number.isInteger(begin)||!Number.isInteger(finish)||begin<0||finish>96||finish<=begin||finish-begin>48) return 'interval';
       const title=str(f,'sessionTitle'),c=Number(f.get('subject'));
       if(!title||!Number.isInteger(c)||!visible(c,who))return 'required';
       const p=structuredClone(data.plan);p.sessions ||= [];
       const id=session?.id ?? 1+Math.max(0,...p.sessions.map(s=>s.id));
       const next:CalendarSession={id,c,title,room:str(f,'room'),lecturer:str(f,'lecturer'),sessionType:str(f,'sessionType'),s:date*96+begin,e:date*96+finish};
       const at=p.sessions.findIndex(s=>s.id===id);
       if(at>=0)p.sessions[at]=next;else p.sessions.push(next);
       showPlan(p,date);
     }, session ? btn('deleteManualSession:'+session.id,t('delete'),'danger') : '');
}
function manualSessionDetail(id:number){const s=data.plan.sessions?.find(x=>x.id===id);if(!s)return;
  form('manualSession',`<h3>${esc(s.title)}</h3><p>${subject(s.c)} · ${period(s)}</p><p>${t('classType')}: ${t(s.sessionType+'Type')}<br>${t('room')}: ${esc(s.room||'—')}<br>${t('lecturer')}: ${esc(s.lecturer||'—')}</p><small>${t('manualSessionHint')}</small>`, '',undefined,
  btn('editManualSession:'+s.id,t('edit'),'secondary')+btn('deleteManualSession:'+s.id,t('delete'),'danger'));
}
function deleteManualSession(id:number){const s=data.plan.sessions?.find(x=>x.id===id);if(!s)return;
  form('deleteManualSession',`<p>${esc(s.title)} · ${period(s)}</p><small>${t('deleteManualHint')}</small>`,'delete',()=>{
    const p=structuredClone(data.plan);p.sessions=p.sessions?.filter(x=>x.id!==id);showPlan(p,day,'deleted');
  });
}
function showPlan(p: Plan, focusDay = day, msg = "updated") {
  commit(data, p);
  day = focusDay;
  if (!byId(pending) || total(byId(pending).slots) >= byId(pending).need)
    pending = -1;
  updated(msg, "planner", page !== "planner");
}
const fullDate = (d: number) =>
  dateLabel(d, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
function availabilityForm(d = day) {
  const daySlot = windowFor(data.plan, d);
  form(
    "available",
    `<p>${t("buffer")}</p>${field("date", input("date", iso(d), "date", "required"))}
 ${field(
   "repeat",
   select(
     "repeat",
     "repeat",
     [
       [0, t("once")],
       [1, t("repeat")],
     ],
     0,
   ),
 )}
 <div class="pair">${timeFields(daySlot.s, daySlot.e)}</div>
 <small id="stamp" aria-live="polite"></small>
 <label class="checkbox"><input type="checkbox" name="off" ${daySlot.e ? "" : "checked"}>${t("off")}</label>
 <label class="checkbox"><input type="checkbox" name="inherit">${t("removeException")}</label>`,
    "save",
    (f) => {
      const date = parseDay(str(f, "date")),
        s = parseClock(str(f, "start")),
        e = parseClock(str(f, "end"));
      if (!Number.isInteger(date) || date < 0 || date > horizon) return "future";
      const p = structuredClone(data.plan);
      if (f.has("inherit")) delete p.exceptions[date];
      else {
        if (!f.has("off") && (!Number.isInteger(s + e) || e - s < 2))
          return "interval";
        const w = f.has("off") ? { s: 0, e: 0 } : { s, e };
        if (str(f, "repeat") === "1") {
          p.weekly[weekday(date)] = w;
          delete p.exceptions[date];
        } else p.exceptions[date] = w;
      }
      showPlan(p, date);
    },
  );
  const date = $<HTMLInputElement>("[name=date]"),
    off = $<HTMLInputElement>("[name=off]"),
    inherit = $<HTMLInputElement>("[name=inherit]");
  function sync() {
    for (const k of ["start", "end"])
      $<HTMLInputElement>("[name=" + k + "]").disabled =
        off.checked || inherit.checked;
    const d = parseDay(date.value);
    if (Number.isInteger(d)) {
      const w = data.plan.weekly[weekday(d)];
      const from = inherit.checked
        ? clock(w.s)
        : $<HTMLInputElement>("[name=start]").value;
      const to = inherit.checked
        ? clock(w.e)
        : $<HTMLInputElement>("[name=end]").value;
      $("#stamp").textContent =
        fullDate(d) +
        " · " +
        ((inherit.checked ? !w.e : off.checked) ? t("off") : from + "–" + to);
    } else $("#stamp").textContent = "";
    off.disabled = inherit.checked;
    $<HTMLSelectElement>("#repeat").disabled = inherit.checked;
  }
  $("form").oninput = sync;
  off.onchange = inherit.onchange = sync;
  date.onchange = () => {
    if (!date.value) return;
    const w = windowFor(data.plan, parseDay(date.value));
    $<HTMLInputElement>("[name=start]").value = clock(w.s);
    $<HTMLInputElement>("[name=end]").value = clock(w.e);
    off.checked = !w.e;
    sync();
  };
  sync();
}
function timeFields(s: number, e: number) {
  return (
    field("start", input("start", clock(s), "time", 'required step="900"')) +
    field("end", input("end", clock(e), "time", 'required step="900"'))
  );
}
const subjectOptions = (): [number, string][] => [
  [-1, t("personal")],
  ...who.enrolled.map((i): [number, string] => [i, subject(i)]),
];
function eventForm(
  q: number,
  task?: Task,
  index = -1,
  c = -1,
  end?: number,
  dropped = false,
) {
  const w = task?.slots[index],
    s = dropped ? q : (w?.s ?? q),
    e = dropped
      ? end!
      : (w?.e ??
        end ??
        Math.min(
          s + (task ? task.need - total(task.slots) : 4),
          dayOf(s) * 96 + 95,
        ));
  if (task) c = task.c;
  const personalDue = (task?.due || undefined) ?? Math.min(horizon, dayOf(s) + 7) * 96 + 80;
  const fixed = !!task?.fixed;
  const docOptions: [number, string][] = [
    [-1, t("none")],
    ...catalog.flatMap((a, i): [number, string][] =>
      who.enrolled.includes(a.c) && !a.old ? [[i, t(a.title)]] : [],
    ),
  ];
  form(
    task ? "edit" : "new",
    `${
      task
        ? "<h3>" + taskTitle(task) + "</h3>"
        : field(
            "type",
            select(
              "kind",
              "type",
              [
                ["study", t("session")],
                ["fixed", t("fixed")],
              ],
              "study",
            ),
          )
    }
 ${!task || task.custom ? field("title", input("name", task?.custom || "", "text", 'maxlength="90"')) : ""}
 <div id="studyFields">${task ? `<p>${subject(c)}</p>` : field("subject", select("subject", "subject", subjectOptions(), c)) + field("attach", select("doc", "attach", docOptions, -1))}
 <div id="personalDue" class="pair">${field("due", input("due", iso(dayOf(personalDue)), "date"))}${field("time", input("dueTime", clock(personalDue), "time", 'step="900"'))}</div><p id="courseDue"></p></div>
 ${field("date", input("date", iso(dayOf(s)), "date", "required"))}<div class="pair">${timeFields(s, e)}</div>
 <small id="stamp" aria-live="polite"></small><small id="risk" role="status"></small>${task?.doc !== undefined ? attachment(task.doc) : ""}`,
    "save",
    (f) => {
      const date = parseDay(str(f, "date")),
        start = date * 96 + parseClock(str(f, "start")),
        stop = date * 96 + parseClock(str(f, "end"));
      const locked = fixed || str(f, "kind") === "fixed",
        title = str(f, "name");
      const subjectID = task ? c : locked ? -1 : Number(f.get("subject")),
        r = Number(f.get("doc") ?? -1);
      if ((!task || task.custom) && !title && (locked || r < 0))
        return "required";
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(stop) ||
        start < now ||
        date > horizon
      )
        return "future";
      if (stop <= start) return "interval";
      if (stop - start > 32) return "duration";
      const due = locked
        ? 0
        : hasDeadline(subjectID)
          ? deadlines[subjectID]
          : parseDay(str(f, "due")) * 96 + parseClock(str(f, "dueTime"));
      if (!locked && (!Number.isInteger(due) || due <= now || dayOf(due) > horizon))
        return "future";
      const slot = { s: start, e: stop };
      const p = structuredClone(data.plan);
      if (task) {
        const a = p.tasks.find((x) => x.id === task.id)!;
        if (a.custom) a.custom = title;
        a.due = due;
        if (w) {
          a.need += stop - start - (w.e - w.s);
          a.slots[index] = slot;
        } else {
          a.slots.push(slot);
          a.need = Math.max(a.need, total(a.slots));
        }
        if (a.need > 32) return "duration";
      } else {
        if (!locked && r >= 0 && (catalog[r].c !== subjectID || taskFor(r)))
          return taskFor(r) ? "already" : "wrongDoc";
        const id = 1 + Math.max(0, ...p.tasks.map((a) => a.id));
        p.tasks.push({
          id,
          name: r >= 0 && !locked ? topics[subjectID] : "study",
          custom: title || undefined,
          c: subjectID,
          due,
          need: stop - start,
          slots: [slot],
          fixed: locked,
          doc: r >= 0 && !locked ? r : undefined,
        });
      }
      if (
        locked &&
        blocks(data.plan, who).some((a) => a !== w && a.s < stop && a.e > start)
      )
        return "blocked";
      showPlan(p, date);
    },
    w
      ? (task?.fixed
          ? ""
          : btn("finish:" + task!.id, t("complete"), "secondary")) +
          btn(
            "remove:" + task!.id + ":" + index,
            t(fixed ? "delete" : "removeSlot"),
            "danger",
          )
      : "",
  );
  const sync = () => {
    const locked =
      fixed || ($("#kind") && $<HTMLSelectElement>("#kind").value === "fixed");
    const selectedCourse = task ? c : +$<HTMLSelectElement>("#subject").value;
    $("#studyFields").hidden = !!locked;
    $("#personalDue").hidden = hasDeadline(selectedCourse);
    $("#courseDue").textContent =
      hasDeadline(selectedCourse)
        ? t("due") + " · " + when(deadlines[selectedCourse])
        : "";
    const f = new FormData($<HTMLFormElement>("form")),
      d = parseDay(str(f, "date")),
      x = d * 96 + parseClock(str(f, "start")),
      y = d * 96 + parseClock(str(f, "end"));
    $("#stamp").textContent =
      Number.isInteger(x) && Number.isInteger(y)
        ? fullDate(d) + " · " + clock(x) + "–" + clock(y)
        : "";
    if (!hasDeadline(selectedCourse) && !locked) {
      const dueDay = parseDay(str(f, "due"));
      $("#courseDue").textContent = Number.isInteger(dueDay)
        ? t("due") + " · " + fullDate(dueDay) + " · " + str(f, "dueTime")
        : "";
    }
    $("#risk").textContent =
      (!locked &&
        (!available(data.plan, x) ||
          !available(data.plan, y - 1) ||
          y >
            (hasDeadline(selectedCourse)
              ? deadlines[selectedCourse]
              : parseDay(str(f, "due")) * 96 +
                parseClock(str(f, "dueTime"))))) ||
      events().some(
        (a) =>
          (a.kind === "exam" || a.kind === "classEvent" || a.kind === "manualClass" || a.task) &&
          a.s < y &&
          a.e > x &&
          !(task && a.task === task && a.index === index),
      )
        ? t("warning")
        : "";
  };
  if (!task)
    $<HTMLSelectElement>("#doc").onchange = (e) => {
      const id = +(e.target as HTMLSelectElement).value;
      if (id >= 0)
        $<HTMLSelectElement>("#subject").value = String(catalog[id].c);
      sync();
    };
  $("form").oninput = sync;
  sync();
}
function estimateField(n: number, id = "minutes") {
  return field(
    "estimate",
    input(id, n, "number", 'min="15" max="480" required step="15"'),
  );
}
function addDoc(i: number) {
  if (taskFor(i) || catalog[i].old) return;
  const r = catalog[i],
    c = r.c;
  form(
    "planAdd",
    `<h3>${t(r.title)}</h3><p>${topicInfo(c)} · ${when(deadlines[c])}</p>${estimateInfo(i)}${estimateField(estimate(data, i).min)}<small>${t("addHint")}</small>`,
    "planAdd",
    (f) => {
      const p = structuredClone(data.plan),
        id = 1 + Math.max(0, ...p.tasks.map((a) => a.id));
      if (taskFor(i)) return "already";
      p.tasks.push({
        id,
        c,
        doc: i,
        name: topics[c],
        due: deadlines[c],
        need: Number(f.get("minutes")) / 15,
        slots: [],
      });
      commit(data, p);
      pending = id;
      day = 0;
      view = "week";
      updated("updated", "planner", true);
    },
  );
}
function taskDetail(task: Task) {
  form(
    "tasks",
    `<h3>${taskTitle(task)}</h3><p>${subject(task.c)} · ${task.fixed ? t("fixed") : t("due") + " " + when(task.due)}</p>
 ${task.doc !== undefined ? attachment(task.doc) : ""}
 ${
   task.done
     ? chip(t("done"))
     : `<p>${t("remaining")} · ${mins(task.need)} · ${t("scheduled")} · ${mins(total(task.slots))}</p>${task.slots.map((w, i) => btn("event:" + task.id + ":" + i, icon("Planner") + period(w) + " · " + t("edit"), "line")).join("")}
 ${task.need > total(task.slots) ? btn("schedule:" + task.id, t("new"), "secondary") : ""}
 ${task.fixed ? "" : btn("finish:" + task.id, t("complete"), "secondary")}${btn("delete:" + task.id, t("delete"), "danger")}`
 }`,
  );
}
function review(p: Plan = data.plan) {
  const next = propose(p, who),
    s = inspect(next, who),
    orig = inspect(data.plan, who);
  const changed = JSON.stringify(next) !== JSON.stringify(data.plan);
  form(
    "review",
    `<p>${t("rule")}</p>${s.missing ? `<div class="warn">${t("impossible")} · ${mins(s.missing)}</div>` : chip(t("fits"), "green")}
 <div class="compare"><div><b>${t("original")}</b>${t("net")} · ${mins(orig.free)}</div><div><b>${t("suggest")}</b>${t("net")} · ${mins(s.free)}</div></div>
 <details><summary>${t("summary")}</summary><small>${t("totals")}</small><div class="compare"><div><b>${t("original")}</b>${statsView(orig)}</div><div><b>${t("suggest")}</b>${statsView(s)}</div></div></details>
 ${active(data.plan, who)
   .filter((a) => !a.fixed)
   .sort(
     (a, b) =>
       Number(orig.issues.has(b.id)) - Number(orig.issues.has(a.id)) ||
       b.id - a.id,
   )
   .map((a) => {
     const b = next.tasks.find((x) => x.id === a.id)!;
     const timings = (task: Task) =>
       `${mins(task.need)}<br>${task.slots.map(period).join("<br>")}${total(task.slots) < task.need ? '<b class="danger">' + t("missing") + " · " + mins(task.need - total(task.slots)) + "</b>" : ""}`;
     return `<section class="compareItem"><b>${taskTitle(a)}</b><small>${subject(a.c)} · ${t("due")} ${when(a.due)}</small><span class="danger">${Array.from(
       orig.issues.get(a.id) || [],
     )
       .map(t)
       .join(" · ")}</span>
 <div class="compare"><div><small>${t("original")}</small>${timings(a)}</div><div><small>${t("suggest")}</small>${timings(b)}</div></div></section>`;
   })
   .join("")}`,
    changed ? "apply" : "",
    () => {
      const first = active(next, who)
        .filter((a) => !a.fixed)
        .flatMap((a) => a.slots)
        .sort((a, b) => a.s - b.s)[0];
      showPlan(next, first ? dayOf(first.s) : day);
      const grid = document.querySelector<HTMLElement>(".scroller");
      if (grid && first) {
        grid.scrollTop = Math.max(0, (first.s % DAY) - 4) * unit;
        const column = grid.querySelector<HTMLElement>('[data-day="' + day + '"]');
        if (column) grid.scrollLeft = column.offsetLeft - 64;
      }
    },
    btn("editPlan", t("edit"), "secondary"),
    "keep",
  );
  draftPlan = p;
}
let draftPlan: Plan;
function editPlan() {
  const p = structuredClone(draftPlan);
  const flex = active(p, who).filter((a) => !a.fixed);
  form(
    "edit",
    `<small>${t("duration")}</small>${flex.map((a) => "<h3>" + taskTitle(a) + "</h3>" + estimateField(a.need * 15, "task" + a.id)).join("")}`,
    "review",
    (f) => {
      for (const a of flex) a.need = Number(f.get("task" + a.id)) / 15;
      review(p);
    },
    "",
    "keep",
  );
}
function share(task: Task) {
  const doc = task.doc!;
  form(
    "share",
    `<h3>${t(catalog[doc].title)}</h3><small>${topicInfo(task.c)} · ${t("term")}</small>${field("actual", input("actual", "", "number", 'min="1" max="1440" required'))}${field(
      "useful",
      select(
        "useful",
        "useful",
        [
          ["", t("none")],
          [1, t("yes")],
          [0, t("no")],
        ],
        "",
      ),
    )}${field("hard", textArea("difficulty", ""))}<small>${t("consent")}</small>`,
    "share",
    (f) => {
      if (!str(f, "useful")) return "required";
      if (
        !contribute(data, {
          id: task.id,
          actual: Number(f.get("actual")),
          useful: str(f, "useful") === "1",
          difficulty: str(f, "difficulty"),
          doc,
          year: who.year,
        })
      )
        return "invalidTime";
      persist();
      if (doc === task.c) openRoom("c" + task.c, "memory");
      else pushView("reader", doc);
      toast(t("posted"));
    },
  );
}
