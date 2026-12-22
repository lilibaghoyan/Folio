function defaultStart(d: number) {
  return Math.max(
    now,
    Math.max(0, d) * 96 + windowFor(data.plan, Math.max(0, d)).s,
  );
}
function resetViews() {
  activeCourse9=-1;
  scope = "c" + focusCourse();
  tab = "materials";
  day = todayIndex();
  pending = -1;
  trail = [];
  view = "week";
  query = "";
  filter = "all";
}
document.addEventListener("submit", (e) => {
  const form = e.target as HTMLFormElement;
  if (form.id !== "identity") return;
  e.preventDefault();
  const f = new FormData(form),
    enrolled = f.getAll("courses").map(Number);
  if (!enrolled.length) {
    $("#profileError").textContent = t("chooseOne");
    return;
  }
  who = {
    u: Number(f.get("uni")),
    prog: Number(f.get("prog")),
    year: Number(f.get("year")),
    enrolled,
  };
  store.profile = who;
  if (!store.spaces[spaceKey()]) store.spaces[spaceKey()] = seed();
  data = store.spaces[spaceKey()];
  now=data.imported?liveNow():32;
  who.enrolled=who.enrolled.filter(c=>c<1000||data.customCourses?.some(x=>x.id===c));
  delete data.undo;
  resetViews();
  updated("updated", "home", true);
});
document.addEventListener("change", (e) => {
  const el = e.target as HTMLSelectElement;
  switch (el.id) {
    case "language":
      store.language = lang = Number(el.value);
      persist();
      render(false);
      $("#language").focus({ preventScroll: true });
      break;
    case "space":
      openRoom(el.value);
      break;
    case "materialSort":
      materialSort=el.value;
      $("#results").innerHTML=results();
      break;
    case "filter":
      filter = el.value;
      $("#results").innerHTML = results();
      break;
    case "role":
      data.senior = el.value === "1";
      updated();
      break;
    case "prog":
      document
        .querySelectorAll<HTMLInputElement>("[name=courses]")
        .forEach(
          (input) =>
            (input.checked = (
              el.value === "1" ? [0, 2, 3] : [0, 1, 2]
            ).includes(+input.value)),
        );
      break;
  }
});
document.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "query") {
    query = el.value;
    $("#results").innerHTML = results();
  }
});
document.addEventListener("keydown", (e) => {
  if (modal.open) return;
  const el = e.target as HTMLElement;
  if (el.matches(".slot")) {
    const delta: Record<string, number> = {
      ArrowUp: -4,
      ArrowDown: 4,
      ArrowLeft: -96,
      ArrowRight: 96,
    };
    if (delta[e.key]) {
      e.preventDefault();
      const next = Number(el.dataset.act!.split(":")[1]) + delta[e.key];
      document
        .querySelector<HTMLElement>('[data-act="slot:' + next + '"]')
        ?.focus();
    }
    return;
  }
  if (!el.matches(".tabs button,nav button")) return;
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const group = Array.from(el.parentElement!.querySelectorAll("button"));
  const next =
    group[
      (group.findIndex((b) => b === el) +
        (e.key === "ArrowLeft" ? -1 : 1) +
        group.length) %
        group.length
    ];
  next.click();
  document
    .querySelector<HTMLElement>('[data-act="' + next.dataset.act + '"]')
    ?.focus();
});
function startSlot(q: number) {
  const task = byId(pending);
  eventForm(
    q,
    task && !task.done && total(task.slots) < task.need ? task : undefined,
  );
}
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>("[data-act]");
  if (!b || !b.isConnected || b.disabled || moved) return;
  const [action, arg, k] = b.dataset.act!.split(":");
  const n = Number(arg),
    i = Number(k);
  const restore = () => {
    persist();
    render(false);
    document
      .querySelector<HTMLElement>('[data-act="' + b.dataset.act + '"]')
      ?.focus({ preventScroll: true });
  };
  switch (action) {
    case "homeEdit10": editHome10();break;
    case "theme":
      store.theme=store.theme==="dark"?"light":"dark";persist();render(false);break;
    case "go":
      trail = [];
      if(arg==="community") scope="";
      if(arg==="courses") activeCourse9=-1;
      go(arg);
      break;
    case "importTimetable": importTimetable(); break;
    case "addCourse": addCourse(); break;
    case "classDetail": classDetail(n); break;
    case "addManualSession": manualSessionForm();break;
    case "manualSession": manualSessionDetail(n);break;
    case "editManualSession": manualSessionForm(data.plan.sessions?.find(s=>s.id===n));break;
    case "deleteManualSession": deleteManualSession(n);break;
    case "uploadResource": uploadResource(); break;
    case "contributor": contributor(decodeURIComponent(arg)); break;
    case "localResource": activeFileReply=undefined;localResource(arg); break;
    case "fileReply": activeFileReply=i;localResource(arg);document.querySelector<HTMLElement>('textarea[name="fileComment"]')?.focus();break;
    case "dm": modal.close();openDM(decodeURIComponent(arg));break;
    case "dmSend": void sendDM();break;
    case "dmAttach": document.querySelector<HTMLInputElement>('#chatFile8')?.click();break;
    case "dmRemoveFile": removeChatFile8();break;
    case "dmOpenFile": void openChatFile8(arg);break;
    case "dmDownloadFile": void downloadChatFile8(arg);break;
    case "inviteStudy":inviteStudy();break;
    case "focusCourse":focusCourseOpen(n);break;
    case "focusMode": setFocusMode(arg);break;
    case "focusStart": startFocus();break;
    case "focusPause": pauseFocus();break;
    case "focusReset": resetFocus();break;
    case "focusFinish": finishFocus(true);break;
    case "focusShare": social().share=!social().share;restore();break;
    case "focusFriend": openDM(decodeURIComponent(arg));break;
    case "downloadResource": downloadResource(arg); break;
    case "planLocal": planLocal(arg); break;
    case "space":
      openRoom(arg);
      break;
    case "course":
      activeCourse9=n;go("courses");break;
    case "courseUpload9": uploadCourseFiles9(n,k as CourseFileKind);break;
    case "courseFile9": void openCourseFile9(arg);break;
    case "zipSelected9": void downloadZip9(n,false);break;
    case "zipCourse9": void downloadZip9(n,true);break;
    case "courseDownload9": void downloadCourseFile9(arg);break;
    case "courseDelete9": removeCourseFile9(arg);break;
    case "coursePlan9": {const a=findCourseFile9(arg);if(a)planResource9(a.c,a.title);break;}
    case "courseMaterials9": openRoom("c"+n,"materials");break;
    case "guide":
      openRoom("c" + n, "memory");
      break;
    case "tab":
      query = "";
      filter = "all";
      tab = arg;
      restore();
      break;
    case "clear":
      query = "";
      filter = "all";
      render(false);
      $("#query").focus();
      break;
    case "close":
      modal.close();
      break;
    case "mark":
      data.read = alerts().map((a) => a.id);
      updated();
      break;
    case "save":
      toggle(data.saved, arg);
      restore();
      toast(t(data.saved.includes(arg) ? "saved" : "deleted"));
      break;
    case "flag":
      flagItem(arg);
      break;
    case "help":
      toggle(data.helpful, arg);
      restore();
      if(arg.startsWith("f")&&modal.open&&modal.className==="filePreview")localResource(arg);
      break;
    case "accept":
      if (accept(data, n)) {
        restore();
        toast(
          t(
            data.accepted[data.posts[n].parent!] === n ? "accepted" : "updated",
          ),
        );
      }
      break;
    case "compose":
    case "comment":
    case "reply":
      compose(action, n);
      break;
    case "thread":
      pushView("thread", data.posts[n].parent ?? n);
      if (data.posts[n].parent !== undefined) $("#msg" + n).focus();
      break;
    case "read":
      pushView("reader", n);
      break;
    case "back":
      backView();
      break;
    case "view":
      view = arg;
      restore();
      break;
    case "today":
      day = todayIndex();
      restore();
      break;
    case "prev":
    case "next":
      moveCalendar(action === "prev" ? -1 : 1);
      document
        .querySelector<HTMLElement>('[data-act="' + action + '"]')
        ?.focus({ preventScroll: true });
      break;
    case "date":
      day = n;
      view = "day";
      render(false);
      document
        .querySelector<HTMLElement>(".date.selected")
        ?.focus({ preventScroll: true });
      break;
    case "deadline":
      form(
        exams[n],
        `<h3>${subject(n)}</h3><p>${exams[n] === "exam" ? period({ s: deadlines[n], e: deadlines[n] + 8 }) : when(deadlines[n])}</p><small>${t("readonly")}</small>`,
        "",
        undefined,
        btn("space:c" + n, t("open"), "secondary"),
      );
      break;
    case "availability":
      availabilityForm(day);
      break;
    case "dismiss":
      pending = -1;
      render(false);
      break;
    case "jump":
      $("#taskList").focus();
      $("#taskList").scrollIntoView({ block: "center" });
      break;
    case "new":
      eventForm(defaultStart(day));
      break;
    case "newCourse":
      eventForm(defaultStart(todayIndex()), undefined, -1, n);
      break;
    case "slot":
      if (byId(pending) && n >= now) startSlot(n);
      else manualSessionForm(undefined,n);
      break;
    case "event":
      eventForm(0, byId(n), i);
      break;
    case "task":
      taskDetail(byId(n));
      break;
    case "schedule":
      eventForm(defaultStart(day), byId(n));
      break;
    case "remove":
    case "delete": {
      const task = byId(n);
      const onlySlot = action === "remove" && !task.fixed;
      form(
        onlySlot ? "removeSlot" : "delete",
        `${onlySlot ? "<p>" + t("removeHint") + "</p>" : ""}<p>${taskTitle(task)} · ${action === "remove" ? period(task.slots[i]) : mins(task.need)}</p>`,
        onlySlot ? "removeSlot" : "delete",
        () => {
          const p = structuredClone(data.plan);
          if (action === "delete" || task.fixed)
            p.tasks = p.tasks.filter((a) => a.id !== n);
          else p.tasks.find((a) => a.id === n)!.slots.splice(i, 1);
          showPlan(p, day, "deleted");
        },
      );
      break;
    }
    case "add":
      addDoc(n);
      break;
    case "review":
      review();
      break;
    case "editPlan":
      editPlan();
      break;
    case "undo":
      undo(data);
      pending =
        active(data.plan, who).find(
          (a) => a.doc !== undefined && a.need > total(a.slots),
        )?.id ?? -1;
      updated("restored");
      break;
    case "finish": {
      const task = byId(n);
      form(
        "complete",
        `<h3>${taskTitle(task)}</h3><p>${t("finishHint")}</p>`,
        "complete",
        () => {
          if (finish(data, n)) {
            if (pending === n) pending = -1;
            updated("done");
            if (task.doc !== undefined)
              form(
                "done",
                `<p>${t("optional")} · ${t("consent")}</p>`,
                "share",
                () => share(task),
              );
          }
        },
      );
      break;
    }
    case "share":
      share(byId(n));
      break;
    case "reset":
      form("reset", "<p>" + t("resetText") + "</p>", "reset", () => {
        store = fresh();
        store.language = lang;
        who = store.profile;
        data = store.spaces[spaceKey()];
        now=32;
        resetViews();
        updated("updated", "home", true);
      });
      break;
  }
});
// Pointer gestures only preview changes. The same editable dialog confirms a drop.
let moved = false;
let gesture:
  | {
      el: HTMLElement;
      id: number;
      index: number;
      resize: boolean;
      x: number;
      y: number;
      offset: number;
    }
  | undefined;
document.addEventListener("dragstart", (e) => {
  if ((e.target as Element).closest(".event")) e.preventDefault();
});
document.addEventListener("pointerdown", (e) => {
  const el = (e.target as Element).closest<HTMLElement>(
    ".event[draggable=true]",
  );
  if (!el || e.pointerType === "touch" || e.button !== 0) return;
  const [, id, index] = el.dataset.act!.split(":");
  gesture = {
    el,
    id: +id,
    index: +index,
    x: e.clientX,
    y: e.clientY,
    resize: (e.target as Element).classList.contains("resize"),
    offset: e.clientY - el.getBoundingClientRect().top,
  };
});
document.addEventListener("pointermove", (e) => {
  if (!gesture) return;
  const { el, x, y, resize } = gesture;
  if (Math.hypot(e.clientX - x, e.clientY - y) < 5 && !moved) return;
  moved = true;
  el.classList.add("moving");
  if (resize)
    el.style.height =
      Math.max(
        16,
        byId(gesture.id).slots[gesture.index].e * unit -
          byId(gesture.id).slots[gesture.index].s * unit +
          e.clientY -
          y,
      ) + "px";
  else el.style.transform = `translate(${e.clientX - x}px,${e.clientY - y}px)`;
});
function cancelMove() {
  gesture = undefined;
  if (moved) {
    render(false);
    window.setTimeout(() => (moved = false), 0);
  }
}
document.addEventListener("pointercancel", cancelMove);
document.addEventListener("pointerup", (e) => {
  if (!gesture) return;
  const { id, index, resize, offset } = gesture;
  const col = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest<HTMLElement>(".dayCol");
  if (!moved || !col) {
    cancelMove();
    return;
  }
  const task = byId(id),
    w = task.slots[index];
  const point =
    Number(col.dataset.day) * 96 +
    Math.round(
      (e.clientY - col.getBoundingClientRect().top - (resize ? 0 : offset)) /
        unit,
    );
  const s = resize ? w.s : point,
    end = resize ? point : point + w.e - w.s;
  cancelMove();
  if (s < now || s >= end || dayOf(s) !== dayOf(end) || end - s > 32) {
    toast(t("interval"));
    return;
  }
  eventForm(s, task, index, task.c, end, true);
});
render();

document.addEventListener("keydown",e=>{const el=e.target as HTMLElement;if(el.matches(".clickableCourse10")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();el.click();}});
