const courseSpaces = () => who.enrolled.map((c) => "c" + c);
const spaces = () => courseSpaces();
function allowed(id: string) {
  return id.startsWith("r")
    ? who.enrolled.includes(catalog[+id.slice(1)].c)
    : spaces().includes(id);
}
function rootFor(c: number) {
  return data.posts.findIndex(
    (p) => p.thread === "c" + c && p.parent === undefined && p.doc === c,
  );
}
function pushView(dest: string, id: number) {
  trail.push(
    JSON.stringify({
      page,
      scope,
      tab,
      query,
      filter,
      selected,
      y: window.scrollY,
    }),
  );
  selected = id;
  const room = dest === "reader" ? "c" + catalog[id].c : data.posts[id].thread;
  scope = room[0] === "r" ? "c" + catalog[+room.slice(1)].c : room;
  if (!scope.startsWith("c")) tab = "posts";
  go(dest);
}
function backView() {
  if (!trail.length) {
    go("community");
    return;
  }
  const prev = JSON.parse(trail.pop()!);
  ({ scope, tab, query, filter, selected, page } = prev);
  modal.close();
  render();
  window.scrollTo(0, prev.y);
}
function openRoom(room: string, section = "posts") {
  trail = [];
  scope = room;
  tab = section;
  query = "";
  filter = "all";
  go("community");
}
const topicInfo = (c: number) =>
  subject(c) + " · " + t(topics[c]) + " · " + t(exams[c]);
function bookmark(id: string) {
  const yes = data.saved.includes(id);
  return ib(
    "save:" + id,
    "save",
    t(yes ? "unsave" : "save"),
    "iconBtn bookmark",
    `aria-pressed="${yes}"`,
  );
}
function reactions(id: string, n = 0) {
  n = Math.max(n, baseVotes(id));
  const voted = data.helpful.includes(id),
    marked = data.flags[id];
  return `<div class="actions feedback">${toggleBtn("help:" + id, icon("vote") + t("help") + " " + (n + Number(voted)), voted)}${btn("flag:" + id, icon("flag") + (marked ? t("flagged") + " · " + t(marked) : t("flag")))}</div>`;
}
function note(n: number) {
  const p = data.posts[n];
  return `<div class="by">${avatar(p.author)}<span><b>${esc(p.author)} ${rankBadge(p.author)} ${p.author!==author(data)?dmButton(p.author):""}</b><small>${p.demo?t("demoPost")+" · ":""}${yearName(p.year)} · ${dateLabel(p.day, { day: "numeric", month: "short", year: "numeric" })}${p.time?" · "+esc(p.time):""}${p.thread[0] === "c" && [senior, "Aram Grigoryan"].includes(p.author) ? " · " + t("student") : ""}</small></span></div>`;
}
const replies = (n: number) =>
  data.posts.map((r, i) => ({ r, i })).filter(({ r }) => r.parent === n && !r.archivedDemo);
function previewPost(n: number) {
  const p = data.posts[n],
    count = replies(n).length;
  return `<article class="preview"><div class="spread">${note(n)}${bookmark("p" + n)}</div>
 ${btn("thread:" + n, `<span><strong>${esc(p.title || p.body)}</strong>${p.title ? `<span class="excerpt">${esc(p.body)}</span>` : ""}</span>`, "postLink")}
 <div class="details">${icon("vote")} ${voteCount("p"+n)} · ${roomName(p.thread)} · ${t(p.day < -130 ? "past" : "term")} · ${t(p.question ? "question" : "discussion")} · ${count} ${icon("talk")} ${p.doc !== undefined ? icon("file") + " " + t(topics[catalog[p.doc].c]) : ""} ${data.accepted[n] !== undefined ? chip(t("accepted"), "green") : ""}</div>${inlineReplies(n)}<div class="actions threadActions8">${btn("thread:"+n,t("viewConversation")+" · "+count+" "+t("answers")+icon("arrow"),"secondary")}${btn("reply:"+n,icon("talk")+t("reply"))}</div></article>`;
}
function inlineReplies(n:number){const list=replies(n);if(!list.length)return '';const shown=list.slice(0,3);return `<div class="inlineReplies8">${shown.map(({r,i})=>`<div class="miniReply8">${avatar(r.author)}<div><div class="miniReplyHead8"><b>${esc(r.author)}</b>${r.time?`<small>${esc(r.time)}</small>`:''}${data.accepted[n]===i?chip(t('accepted'),'green'):''}</div>${r.replyTo!==undefined&&r.replyTo!==n?`<small class="replyTarget8">↳ ${esc(data.posts[r.replyTo]?.author||'')}</small>`:''}<p>${esc(r.body)}</p><div class="miniReplyActions8">${btn('help:p'+i,icon('vote')+' '+voteCount('p'+i),'plain',`aria-pressed="${data.helpful.includes('p'+i)}"`)}${btn('reply:'+i,t('reply'))}</div></div></div>`).join('')}${list.length>shown.length?btn('thread:'+n,'+'+(list.length-shown.length)+' '+t('moreReplies')+icon('chevron'),'plain'):''}</div>`;}
function attachment(r: number) {
  const a = catalog[r];
  return btn(
    "read:" + r,
    icon("file") +
      `<span><b>${t(a.title)}</b><small>${subject(a.c)} · ${t(a.old ? "outdated" : a.peer ? "peer" : "official")}</small></span>` +
      icon("chevron"),
    "attachment",
  );
}
function discussion(n: number) {
  const p = data.posts[n],
    accepted = p.parent !== undefined && data.accepted[p.parent] === n;
  const own =
    p.parent !== undefined &&
    data.posts[p.parent].author === author(data) &&
    p.author !== author(data) &&
    data.posts[p.parent].question;
  return `<article class="message ${accepted ? "accepted" : ""}" tabindex="-1" id="msg${n}"><div class="spread">${note(n)}${accepted ? chip(t("accepted"), "green") : p.parent === undefined && !p.thread.startsWith("r") ? bookmark("p" + n) : ""}</div>
 ${p.replyTo!==undefined&&p.replyTo!==p.parent?`<div class="quoted8">↳ ${t("replyingTo")} ${esc(data.posts[p.replyTo]?.author||"")}<small>${esc((data.posts[p.replyTo]?.body||"").slice(0,130))}</small></div>`:""}<p>${esc(p.body)}</p>${p.doc !== undefined ? attachment(p.doc) : ""}
 <div class="actions">${reactions("p" + n, 0)}${own ? btn("accept:" + n, icon("check") + t(accepted ? "reopen" : "accept")) : ""}
 ${btn("reply:" + n, icon("talk") + t("reply"))}</div></article>`;
}
function threadView() {
  const p = data.posts[selected],
    c = p.thread.startsWith("c") ? +p.thread.slice(1) : -1;
  return (
    btn("back", icon("back") + t("back")) +
    title(
      esc(p.title || t(p.question ? "question" : "discussion")),
      roomName(p.thread) +
        " · " +
        t(p.day < -130 ? "past" : "term") +
        (p.doc !== undefined ? " · " + t(topics[catalog[p.doc].c]) : ""),
    ) +
    `<div class="columns"><section>${discussion(selected)}<h2>${t("answers")} · ${replies(selected).length}</h2>${
      replies(selected)
        .map(({ i }) => discussion(i))
        .join("") || empty()
    }${btn("reply:" + selected, icon("talk") + t("reply"), "secondary")}</section>
 <section class="side">${c >= 0 ? guide(c, true) : ""}<small>${t("votes")}</small></section></div>`
  );
}
function metadata(i: number) {
  const a = catalog[i];
  return `<small>${topicInfo(a.c)} · ${t(a.kind)}</small><small>${a.author} · ${a.peer ? yearName(a.old ? 4 : 3) + " · " : ""}${dateLabel(a.when, { year: "numeric", day: "numeric", month: "short" })} · ${t(a.old ? "older" : a.peer ? "past" : "term")}</small><div class="details">${chip(t(a.peer ? "peer" : "official"))} ${chip(t("demoMaterial"))} ${a.old ? chip(t("outdated"), "orange") : t(a.peer ? "unknown" : "match")} ${data.flags["r" + i] ? t("flagged") : ""} ${a.peer?rankBadge(a.author)+" "+chip(t("help")+": "+voteCount("r"+i)):""} ${chip(degree())}</div>`;
}
function docRow(i: number) {
  return `<div class="docRow"><div class="resourceMain7">${btn("read:" + i, icon("file") + `<span><strong>${t(catalog[i].title)}</strong></span>`, "postLink")}${metadata(i)}</div>${bookmark("r" + i)}</div>`;
}
function estimateInfo(i: number) {
  const { times, median } = estimate(data, i),
    newCount = data.reports.filter((a) => a.doc === i).length;
  if(!times.length) return `<p>${t("noExperience")}</p>`;
  return `<div class="estimate"><div class="inline">${icon("clock")}<b>${t("median")} · ${median} ${t("min")}</b></div>
 <small>${t("reports")} · ${t("past")} × ${times.length - newCount}${newCount ? " + " + t("term") + " × " + newCount : ""}</small><small>${t("range")} ${times[0]}–${times[times.length - 1]} ${t("min")} · ${t("small")}</small></div>`;
}
function planButton(i: number) {
  const task = taskFor(i);
  return task
    ? btn(
        "go:planner",
        t(task.done ? "done" : "already") +
          " · " +
          t("planner") +
          icon("arrow"),
        "secondary",
      )
    : btn("add:" + i, icon("plus") + t("planAdd"), "primary");
}
function reportList(r: number) {
  return data.reports
    .filter((a) => a.doc === r)
    .map(
      (a) =>
        `<div class="report">${chip(t("current"))}<small>${yearName(a.year)} · ${t("term")} · ${dateLabel(0)} · ${t(catalog[r].title)}</small><p>${a.actual} ${t("min")} · ${t("useful")} ${t(a.useful ? "yes" : "no")}</p>${a.difficulty ? `<p>${esc(a.difficulty)}</p>` : ""}</div>`,
    )
    .join("");
}
const advice = [
  [
    "Ես երկու աղյուսակը թղթի վրա էի նկարում ու նոր join գրում։ Վերջին 10 րոպեն թողնում էի ստուգելու համար։",
    "WHERE-ը աջ աղյուսակի NULL-երը հանում ա։ Սրա վրա մի քանի անգամ սխալվել եմ։",
  ],
  [
    "Սկզբից մի հատ չաշխատող օրինակ գրեք։ Հետո մեկ-մեկ ստուգեք, թե որն ա փչանում։",
    "Բոլորը մի test-ի մեջ չլցնեք, հետո չեք ջոկի որը չի աշխատում։",
  ],
  [
    "Բազմանդամը բացելուց հետո vector-ով ստուգեք։ Ես միշտ նշանների վրա էի սխալվում։",
    "Նույն արմատը երկու անգամ ստացվեց՝ դեռ չի նշանակում երկու անկախ vector ունեք։",
  ],
  [
    "Ժամանակները դասավորեք ու նայեք մեջտեղի արժեքները։ Զույգ թվի դեպքում երկուսի միջինն ա։",
    "Մի հատ երկար ճանապարհը կարող ա լրիվ փչացնել mean-ը։",
  ],
];
function guide(c: number, compact = false) {
  if(c>=1000) return `<section class="panel4"><p>${t("noExperience")}</p></section>`;
  return `<section class="guide"><div class="eyebrow">${icon("cap")}${t("memory")}</div><h2>${t(topics[c])}</h2>
 <small>${subject(c)} · ${t(exams[c])} · ${t("past")} · ${dateLabel(-370)}</small>
 <div class="by">${avatar(senior)}<span><b>${senior}</b><small>${yearName(3)} · ${t("student")}</small></span></div>
 <small>${t("unknown")}</small><h3>${t("strategy")}</h3><p>${advice[c][0]}</p>${compact ? "" : `<h3>${t("difficulty")}</h3><p>${advice[c][1]}</p>${reactions("a" + c, [12, 6, 4, 3][c])}`}
 ${page === "reader" && selected === c ? "" : attachment(c)}${estimateInfo(c)}${planButton(c)}
 ${compact ? btn("guide:" + c, t("memory") + icon("arrow")) : `<div>${btn("thread:" + rootFor(c), icon("talk") + t("related"))}</div>${reportList(c)}`}</section>`;
}
function reader() {
  const r = catalog[selected],
    id = "r" + selected,
    comments = data.posts
      .map((m, n) => ({ m, n }))
      .filter(({ m }) => m.thread === id && m.parent === undefined);
  return (
    btn("back", icon("back") + t("back")) +
    `<div class="columns readerGrid"><div class="paper">${title(t(r.title), "", bookmark(id))}${metadata(selected)}
 ${data.flags[id] ? `<p class="warn">${t("reportIssue")}</p>` : ""}${r.old ? `<p class="warn">${t("obsolete")}</p>` : ""}
 <p>${t(r.text)}</p>${
   selected === 0
     ? `<pre>SELECT s.name, e.course
FROM students s
LEFT JOIN enrolments e
  ON s.id = e.student_id;</pre><details><summary>${t("check")}</summary><p>${t("answer")}</p></details>`
     : ""
 }${reactions(id)}
 </div><div class="readerSide">${selected === r.c ? guide(r.c) : r.old ? attachment(r.c) : estimateInfo(selected) + planButton(selected) + reportList(selected)}</div>
 <section class="comments"><div class="spread"><h2>${t("comments")}</h2>${btn("comment:" + selected, icon("plus") + t("comment"), "secondary")}</div>
 ${
   comments
     .map(
       ({ n }) =>
         discussion(n) +
         `<div class="replies">${replies(n)
           .map(({ i }) => discussion(i))
           .join("")}</div>`,
     )
     .join("") || empty()
 }</section></div>`
  );
}
function results() {
 const q=query.trim().toLowerCase(),c=subjectID(),match=(s:string)=>s.toLowerCase().includes(q);
 if(tab==='materials'){
 const items = catalog.flatMap((a,i)=>a.c===c&&match([t(a.title),t(a.text),t(a.kind),a.author].join(' '))?[{id:'r'+i,official:!a.peer,date:a.when,html:docRow(i)}]:[]);
 for(const a of data.sharedFiles||[])if(!a.archivedDemo&&a.c===c&&match(a.title+' '+a.filename+' '+a.author+' '+(a.origin||'')))items.push({id:a.id,official:a.source==='official',date:parseDay(a.date)||0,html:localFileRow(a)});
 const sort=materialSort==='useful'?(a:typeof items[number],b:typeof items[number])=>voteCount(b.id)-voteCount(a.id)||b.date-a.date:(a:typeof items[number],b:typeof items[number])=>b.date-a.date;
 const section=(official:boolean)=>{const rows=items.filter(a=>a.official===official).sort(sort);return `<section class="materialSection7"><div class="materialHeader7"><div class="materialGlyph7 ${official?'original7':'student7'}">${icon(official?'file':'cap')}</div><div><h2>${t(official?'officialMaterials':'studentMaterials')} <span class="sectionCount7">${rows.length}</span></h2><p>${t(official?'officialHint':'studentHint')}</p></div></div>${rows.map(a=>a.html).join('')||`<p class="emptyMaterial7">${t(official?'noOfficial':'noStudent')}</p>`}</section>`;};
 return (q?btn('clear',icon('close')+t('clear')):'')+(filter==='peer'?'':section(true))+(filter==='official'?'':section(false));
 }
 const list=data.posts.map((p,n)=>({p,n})).filter(({p,n})=>!p.archivedDemo&&p.thread===scope&&p.parent===undefined&&(tab==='memory'?!p.question:!!p.question)&&(filter==='all'||filter==='recent'&&p.day>=actualDay()-7||filter==='unanswered'&&p.question&&!replies(n).length||filter==='y'+p.year)&&match([p.title,p.body,p.author,...replies(n).map(x=>x.r.body),p.doc!==undefined?t(topics[catalog[p.doc].c]):''].join(' '))).sort((a,b)=>b.p.day-a.p.day||b.n-a.n).map(({n})=>previewPost(n));
 return list.length?(q||filter!=='all'?btn('clear',icon('close')+t('clear')):'')+list.join(''):`<p role="status">${t('noResults')}</p>${btn('clear',t('clear'))}`;
}
let materialSort='useful';
function courseCards(isCommunity:boolean) {
 if(isCommunity)prepareCommunity();
 return `<div class="courseCards4">${enrolled().map((c,i)=>{
 const docs=catalog.filter(a=>a.c===c).length+(data.sharedFiles||[]).filter(a=>a.c===c&&!a.archivedDemo).length+(isCommunity?0:(data.courseFiles||[]).filter(a=>a.c===c).length);
 const questions=data.posts.filter(p=>!p.archivedDemo&&p.thread==="c"+c&&p.parent===undefined&&p.question).length;
 const meetings=(data.plan.timetable||[]).filter(m=>m.c===c);
 return `<article class="courseCard4 toneCard${i%4} clickableCourse10" role="button" tabindex="0" data-act="${isCommunity?"space:c"+c:"course:"+c}" aria-label="${esc(subject(c))}"><div class="spread"><span class="courseGlyph">${icon(i%3)}</span>${chip(degree())}</div><small>${courseCode(c)}</small><h2>${subject(c)}</h2>${meetings.length?`<small>${meetings.map(m=>dateLabel(m.weekday,{weekday:"short"})+" "+esc(m.start)+" · "+esc(m.room||t("noRoom"))).join("<br>")}</small>`:""}<div class="cardMeta4"><span>${icon("file")} ${docs} ${t("materials")}</span><span>${icon("talk")} ${questions} ${t("posts")}</span></div><span class="cardArrow10" aria-hidden="true">${icon("arrow")}</span></article>`;
 }).join("")}${btn("addCourse",`<span class="courseGlyph">${icon("plus")}</span><b>${t("addCourse")}</b>`,"courseCard4 addCard4")}</div>`;
}
function community() {
 prepareCommunity();
 const c=subjectID();
 if(!scope || !who.enrolled.includes(c)) return title(t("community"),t("communitySub"))+`<div class="communityIntro4"><span class="courseGlyph">${icon("Community")}</span><div><h2>${t("communityHeadline")}</h2><small>${campus()} · ${degree()} · ${t("allYears")}</small></div></div>`+courseCards(true);
 const docs=tab==="materials";
 const choices:[string,string][]=(docs?["all","official","peer"]:["all","recent","unanswered"]).map(k=>[k,t(k==="official"?"officialMaterials":k==="peer"?"studentMaterials":k)]);
 return `<div class="courseCommunity4">${btn("go:community",icon("back")+t("allCourses"))}${title(subject(c),courseCode(c)+" · "+degree()+" · "+t("allYears")+(demoCategory(subject(c))==="algo"?" · Machine Learning":""),`<div class="actions">${btn("focusCourse:"+c,icon("clock")+t("studyNow"),"secondary")}${btn(docs?"uploadResource":"compose",icon("plus")+t(docs?"uploadResource":tab==="memory"?"shareExperience":"askQuestion"),"primary")}</div>`)}<p class="communityNotice7">${t("fictionalCommunity")}</p>${tabs("tab",["materials","posts","memory"],tab)}${tab==="memory"?`<div class="experience4"><div id="results">${results()}</div></div>`:`<div class="filters"><label class="search">${icon("search")}<input id="query" type="search" placeholder="${t("find")}" aria-label="${t("find")}" value="${esc(query)}"></label>${select("filter","filter",choices,filter)}${docs?select("materialSort","sortLabel",[["useful",t("sortUseful")],["recent",t("sortRecent")]],materialSort):""}</div><div id="results">${results()}</div>`}</div>`;
}
function savedView() {
  const list = data.saved
    .map((k) => {
      if(k.startsWith("f")){const a=(data.sharedFiles||[]).find(a=>a.id===k&&who.enrolled.includes(a.c)&&!a.archivedDemo);return a?localFileRow(a):"";}
      const n = +k.slice(1);
      return k[0] === "p"
        ? allowed(data.posts[n].thread)
          ? previewPost(n)
          : ""
        : who.enrolled.includes(catalog[n].c)
          ? docRow(n)
          : "";
    })
    .join("");
  return (
    title(t("saved"), t("private")) +
    `<div class="narrow">${list || empty() + btn("go:community", t("open"), "secondary")}</div>`
  );
}
function compose(kind: string, i: number) {
  const reply = kind === "reply",
    comment = kind === "comment";
  const target = reply
    ? data.posts[i].thread
    : comment
      ? "r" + i
      : page === "home"
        ? "c" + focusCourse()
        : scope;
  const draftKey = kind + ":" + target + ":" + (reply ? i : "") + author(data);
  const draft = data.drafts[draftKey] || {};
  const optsDoc: [number, string][] = [
    [-1, t("none")],
    ...catalog.flatMap((a, r): [number, string][] =>
      who.enrolled.includes(a.c) && !a.old
        ? [[r, subject(a.c) + " · " + t(a.title)]]
        : [],
    ),
  ];
  const locked = reply || comment;
  form(
    reply ? "reply" : comment ? "comment" : "newPost",
    `<p>${author(data)} · ${yearName(data.senior ? 3 : who.year)}</p>
 ${
   locked
     ? `<b>${target[0] === "r" ? t(catalog[+target.slice(1)].title) : roomName(target)}</b>`
     : field(
         "space",
         select(
           "target",
           "space",
           spaces().map((k) => [k, roomName(k)]),
           draft.target || target,
         ),
       ) +
       field(
         "type",
         select(
           "type",
           "type",
           ["question", "discussion"].map((k) => [k, t(k)]),
           draft.type || (tab==="memory"?"discussion":"question"),
         ),
       ) +
       field(
         "title",
         input("title", draft.title || "", "text", 'maxlength="130"'),
       )
 }
 ${field("body", textArea("body", draft.body || ""))}
 ${target[0] !== "r" ? field("attach", select("doc", "attach", optsDoc, draft.doc ?? -1)) : ""}<small id="draftStatus">${draft.body ? t("draft") : t("privacy")}</small>`,
    "post",
    (f) => {
      const body = str(f, "body"),
        title = str(f, "title"),
        thread = locked ? target : str(f, "target"),
        doc = Number(f.get("doc") ?? -1);
      if (!body || (!locked && !title)) return "required";
      if (doc >= 0 && thread[0] === "c" && catalog[doc].c !== +thread.slice(1))
        return "wrongDoc";
      const n =
        data.posts.push({
          body,
          title,
          thread,
          day: 0,
          author: author(data),
          year: data.senior ? 3 : who.year,
          question: str(f, "type") === "question",
          parent: reply ? (data.posts[i].parent ?? i) : undefined,
          replyTo:reply?i:undefined,
          doc: doc < 0 ? undefined : doc,
        }) - 1;
      delete data.drafts[draftKey];
      persist();
      modal.close();
      if (!locked) {
        openRoom(thread);
        pushView("thread", n);
      } else {
        if(reply&&target.startsWith("c")&&page!=="thread"){pushView("thread",data.posts[i].parent??i);}else render(false);
        document.querySelector<HTMLElement>("#msg"+n)?.focus();
      }
      toast(t("posted"));
    },
  );
  const saveDraft = () => {
    const f = new FormData($<HTMLFormElement>("form"));
    const values: Record<string, string> = {};
    f.forEach((v, k) => (values[k] = String(v)));
    data.drafts[draftKey] = values;
    persist();
    $("#draftStatus").textContent = t("draft");
  };
  $("form").oninput = saveDraft;
  $("form").onchange = saveDraft;
}
function flagItem(id: string) {
  const marked = data.flags[id];
  form(
    marked ? "unflag" : "flag",
    (marked
      ? "<p>" + t(marked) + "</p>"
      : field(
          "reason",
          select(
            "why",
            "reason",
            ["outdated", "incorrect"].map((k) => [k, t(k)]),
            "outdated",
          ),
        )) + `<p>${t("local")}</p>`,
    marked ? "unflag" : "flag",
    (f) => {
      if (marked) delete data.flags[id];
      else data.flags[id] = str(f, "why");
      updated(marked ? "deleted" : "flagged");
    },
  );
}
