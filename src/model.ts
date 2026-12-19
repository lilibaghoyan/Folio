// Integer quarter-hours relative to Monday 11 May. No timezone conversions.
const DAY = 96;
let base = (() => { const d = new Date(); const x = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); return x - ((d.getDay()+6)%7)*86400000; })();
let now = 32;
const actualDay = () => {const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-base)/86400000);};
const todayIndex = () => now === 32 ? 0 : dayOf(now);
const liveNow = () => actualDay()*96 + Math.floor((new Date().getHours()*60+new Date().getMinutes())/15);
const horizon = 365;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const dateAt = (d: number) => new Date(base + d * 86400000);
const iso = (d: number) => dateAt(d).toISOString().slice(0, 10);
const dayOf = (n: number) => Math.floor(n / DAY);
const weekday = (d: number) => ((d % 7) + 7) % 7;
const parseDay = (s: string) => (Date.parse(s) - base) / 86400000;
const clock = (q: number) =>
  [Math.floor(((Math.round(q*15)%1440+1440)%1440)/60), ((Math.round(q*15)%60)+60)%60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
const parseClock = (s: string) =>
  s ? +s.slice(0, 2) * 4 + +s.slice(3) / 15 : NaN;
const names = ["db", "se", "la", "stats"];
const codes = ["CS 202", "CS 214", "MA 206", "DS 203"];
const topics = ["joins", "unit", "eigen", "median"];
const exams = ["exam", "project", "assignment", "exam"];
const deadlines = [3 * 96 + 40, 96 + 80, 4 * 96 + 64, 2 * 96 + 56];
const catalog = [
  {
    c: 0,
    title: "sqlset",
    kind: "sheet",
    author: "Dr. Ani Manukyan",
    text: "sqlbody",
    when: -5,
  },
  {
    c: 1,
    title: "testset",
    kind: "guide",
    author: "Dr. Levon Aramyan",
    text: "testbody",
    when: -7,
  },
  {
    c: 2,
    title: "matrix",
    kind: "sheet",
    author: "Dr. Ani Manukyan",
    text: "matrixbody",
    when: -11,
  },
  {
    c: 3,
    title: "dist",
    kind: "guide",
    author: "Dr. Levon Aramyan",
    text: "distbody",
    when: -8,
  },
  {
    c: 0,
    title: "joinnotes",
    kind: "notes",
    author: "Nare Sargsyan",
    text: "notesbody",
    when: -370,
    peer: true,
  },
  {
    c: 0,
    title: "oldtest",
    kind: "exam",
    author: "Aram Grigoryan",
    text: "oldbody",
    when: -735,
    peer: true,
    old: true,
  },
];
type Slot = { s: number; e: number };
type Task = {
  id: number;
  c: number;
  name: string;
  custom?: string;
  due: number;
  need: number;
  slots: Slot[];
  doc?: number;
  done?: boolean;
  fixed?: boolean;
};
type ClassRow = {course: string; weekday: number; start: string; end: string; room: string; lecturer: string; type: string};
type ClassMeeting = ClassRow & {c:number; from:number; to:number};
type CustomCourse = {id:number; name:string};
type SharedFile = {id:string; c:number; title:string; kind:string; file:string; filename:string; author:string; year:number; date:string; access:string; source?:"official"|"student"; origin?:string; demo?:boolean; preview?:string; demoVotes?:number; archivedDemo?:boolean; comments?:{author:string;year:number;body:string;demo?:boolean;replyTo?:number;votes?:number;time?:string}[]};
type CalendarSession = Slot & {id:number;c:number;title:string;room:string;lecturer:string;sessionType:string};
type Plan = { timetable?: ClassMeeting[]; sessions?: CalendarSession[]; tasks: Task[]; weekly: Slot[]; exceptions: Record<number, Slot> };
type Profile = { u: number; prog: number; year: number; enrolled: number[] };
type Post = {
  thread: string;
  author: string;
  year: number;
  day: number;
  body: string;
  title?: string;
  parent?: number;
  doc?: number;
  question?: boolean;
  demo?: boolean;
  demoVotes?: number;
  archivedDemo?:boolean;
  replyTo?:number;
  time?:string;
};
type StudyReport = {
  id: number;
  doc: number;
  actual: number;
  useful: boolean;
  difficulty: string;
  year: number;
};
type Data = {
  customCourses?: CustomCourse[];
  sharedFiles?: SharedFile[];
  courseFiles?: CourseFile[];
  homeWidgets10?: string[];
  communityV10?: number[];
  communityV7?: number[];
  communityV8?:number[];
  social?: SocialData;
  imported?: boolean;
  importedFaculty?: string;
  plan: Plan;
  undo?: Plan;
  senior: boolean;
  saved: string[];
  helpful: string[];
  flags: Record<string, string>;
  posts: Post[];
  accepted: Record<number, number>;
  reports: StudyReport[];
  drafts: Record<string, Record<string, string>>;
  read: string[];
};
const defaultProfile = (): Profile => ({
  u: 0,
  prog: 0,
  year: 2,
  enrolled: [0, 1, 2],
});
const me = "Mariam Hakobyan",
  senior = "Nare Sargsyan";
function seed(): Data {
  const posts: Post[] = [
    {
      thread: "c0",
      author: me,
      year: 2,
      day: -1,
      title: "Why does my LEFT JOIN drop students with no enrolments?",
      body: "I need everyone on the class list, even students without a database course. My query gives only two names when I put the course filter in WHERE. What am I missing?",
      question: true,
      doc: 0,
    },
    {
      thread: "c0",
      author: senior,
      year: 3,
      day: -1,
      parent: 0,
      body: "I got stuck here last spring too. Move the course filter into ON. WHERE removes the rows where the right side is NULL. Before writing SQL, draw the two tables and predict how many rows each student contributes.",
      doc: 4,
    },
    {
      thread: "c0",
      author: "Tigran Petrosyan",
      year: 2,
      day: 0,
      parent: 0,
      body: "I tried the worksheet with two courses for Aram. The extra match explains why the result can have more rows than the left table.",
    },
    {
      thread: "r0",
      author: "Lilit Avagyan",
      year: 2,
      day: -2,
      body: "For the last part, should the count include students with zero courses?",
    },
    {
      thread: "r0",
      author: senior,
      year: 3,
      day: -1,
      parent: 3,
      body: "Yes. Count the course ID, not COUNT(*). The unmatched row itself still exists.",
    },
    {
      thread: "c0",
      author: "Aram Grigoryan",
      year: 4,
      day: -368,
      title: "A quick way to check joins on paper",
      body: "Start with the students who have no matches. Then count one-to-many matches separately. I used this to catch duplicate rows before our written exam.",
      doc: 4,
    },
    {
      thread: "c0",
      author: "Lilit Avagyan",
      year: 2,
      day: -3,
      title: "How do you practise self joins?",
      body: "Our worksheet covers left joins. Could someone show how to join an employee table to itself to find each manager?",
      question: true,
    },
    {
      thread: "c1",
      author: "Hayk Vardanyan",
      year: 2,
      day: -1,
      title: "Which edge cases belong in the project tests?",
      body: "We have a passing happy path. Should we test empty input and incorrect types separately?",
      question: true,
      doc: 1,
    },
    {
      thread: "c1",
      author: senior,
      year: 3,
      day: -1,
      parent: 7,
      body: "Separate them. That way your test name tells you exactly which assumption broke.",
    },
    {
      thread: "c2",
      author: "Ani Harutyunyan",
      year: 2,
      day: -2,
      title: "How can I check my eigenvalues?",
      body: "For a diagonal matrix I get 2 and 5. Is there a quick check without redoing the determinant?",
      question: true,
      doc: 2,
    },
    {
      thread: "c2",
      author: "Aram Grigoryan",
      year: 4,
      day: -1,
      parent: 9,
      body: "Their sum should match the trace and the product should equal the determinant. Check an eigenvector too.",
    },
    {
      thread: "c3",
      author: "David Karapetyan",
      year: 2,
      day: -1,
      title: "Median or mean for travel times?",
      body: "The bus trip from Komitas usually takes 20 minutes but occasionally takes an hour. How would you describe a typical trip?",
      question: true,
      doc: 3,
    },
    {
      thread: "uni",
      author: "Lilit Avagyan",
      year: 2,
      day: 0,
      title: "Համատեղ պարապմունք գրադարանում",
      body: "Այսօր ժամը 16:00-ին գրադարանում ենք հավաքվելու։ Ո՞վ է ուզում միանալ քննությունների նախապատրաստությանը։",
      question: true,
    },
    {
      thread: "prog",
      author: "Hayk Vardanyan",
      year: 2,
      day: -1,
      title: "Choosing electives for next semester",
      body: "Which foundations would you revise before choosing a data-heavy project?",
      question: true,
    },
    {
      thread: "prog",
      author: "Aram Grigoryan",
      year: 4,
      day: 0,
      parent: 13,
      body: "Review basic SQL and probability. Bring one dataset to the first meeting and try to explain what each column means.",
    },
    ...[
      "How did you organise your first exam week?",
      "Anyone up for a study session after lectures?",
      "Как вы распределили время между практикой и курсовой?",
      "What should we include in our final project handover?",
    ].map((title, i) => ({
      thread: "y" + (i + 1),
      author: ["Mane Gevorgyan", me, senior, "Aram Grigoryan"][i],
      year: i + 1,
      day: -1,
      title,
      body: [
        "My first two exams are a day apart. I need a way to prepare for both.",
        "I can bring the practice sheets. Let’s compare solutions before Thursday.",
        "Мне помогает разбивать работу на короткие блоки. Какие ещё способы вы пробовали?",
        "I have a README and a demo. What did your supervisor find useful?",
      ][i],
      question: true,
    })),
  ];
  const localText:[string?,string?][]=[
    ['Ժող, LEFT JOIN-ը խի՞ ա անունները կորցնում','Արդեն մի ժամ ա նույն query-ն եմ փոխում։ WHERE դնում եմ՝ կես կուրսը կորում ա։ Մեկը կարա ասի ինչն եմ սխալ անում՞'],
    [undefined,'Էդ filter-ը ON-ի մեջ դիր, ոչ թե WHERE։ Ես էլ անցած տարի սրա վրա էի կախվել։ NULL-երով տողերը WHERE-ը հանում ա։'],
    [undefined,'Հա, ինձ մոտ էլ նույնն էր։ Մեկ ուսանողը երկու կուրս ունի, դրա համար տողերը շատ են դուրս գալիս։'],
    [undefined,'Վերջին հարցում զրո կուրս ունեցողներին էլ հաշվե՞նք։'],
    [undefined,'Հա, COUNT(course_id) արա, ոչ թե COUNT(*)։'],
    ['Եթե join-երից գլուխ չեք հանում','Ես քննությունից առաջ թղթի վրա երկու հատ աղյուսակ էի նկարում, հետո նոր query գրում։ Ավելի արագ էր, քան կոդը հազար անգամ փոխելը։'],
    ['Self join-ը մեկի մոտ ստացվե՞լ ա','Էս manager-ի օրինակը ո՞վ ա լուծել։ Սլայդը բացել եմ, կարդում եմ, ոչ մի բան չեմ ջոկում։'],
    ['Project-ի test-երից ո՞րը պարտադիր ա','Մեզ մոտ հիմնական դեպքը աշխատում ա, բայց դատարկ input-ի վրա crash ա լինում։ Էդ ու սխալ type-ը առանձին test գրե՞նք։'],
    [undefined,'Հա, առանձին գրեք։ Հետո fail լինի՝ գոնե կիմանաք որն ա խնդիրը։'],
    ['Eigenvalue-ը ո՞նց ստուգեմ արագ','Երկուսը ստացել եմ 2 ու 5, բայց չեմ վստահում։ Չեմ ուզում էլի determinant-ը սկզբից հաշվել։'],
    [undefined,'Գումարը trace-ին պիտի հավասար լինի, արտադրյալը՝ determinant-ին։ Հետո մի հատ vector-ով ստուգի։'],
    ['Median թե mean','Կոմիտասից համալսարան սովորաբար 20 րոպեում եմ հասնում, երբեմն մի ժամ։ Էս խնդրում median գրե՞մ։'],
    ['Ո՞վ ա այսօր գրադարանում','Ժող, 4-ին գրադարանում եմ։ Ով ուզում ա միասին պարապենք, գրեք։ Մենակ նստած արդեն ոչ մի բան չեմ անում։'],
    ['Ընտրովիի համար ի՞նչ վերցնենք','Հաջորդ սեմեստրի elective-ները նայել ե՞ք։ Որը վերցնենք որ project-ի հետ հասցնենք։'],
    [undefined,'Եթե data-ի հետ ես ուզում աշխատես, SQL-ն ու probability-ն մի հատ կրկնի։ Մնացածը ընթացքում կհասցնես։'],
    ['Առաջին քննաշրջանը ո՞նց եք հասցրել','Իմ առաջին երկու քննությունները իրար հետևից են։ Նորմալ քնել էլ չի ստացվում։ Ո՞նց եք պլանավորում։'],
    ['Դասից հետո պարապե՞նք','Կարամ TP-ի թերթերը բերեմ։ Մինչև հինգշաբթի մի հատ համեմատենք լուծումները։'],
    ['Դաս + կուրսային, help','Մի հատ կուրսային, երկու հատ deadline, չգիտեմ որն առաջինը անեմ։ Ձեր մոտ ո՞նց ա։'],
    ['Final project-ի համար էլ ի՞նչ ա պետք','README-ն ունենք, demo-ն ունենք, բայց զգում եմ էլի ինչ-որ բան մոռացել ենք։']
  ];
  posts.forEach((p,i)=>{const a=localText[i];if(a){if(a[0])p.title=a[0];if(a[1])p.body=a[1];}p.demo=true;});
  return {
    senior: false,
    saved: [],
    helpful: [],
    flags: {},
    accepted: { 0: 1 },
    reports: [],
    drafts: {},
    read: [],
    posts,
    plan: {
      weekly: range(7).map((d) => ({ s: d < 5 ? 64 : 40, e: d < 5 ? 85 : 57 })),
      exceptions: {},
      tasks: [
        {
          id: 1,
          c: 0,
          name: "revise",
          due: deadlines[0],
          need: 6,
          slots: [{ s: 68, e: 74 }],
        },
        {
          id: 2,
          c: 1,
          name: "write",
          due: deadlines[1],
          need: 6,
          slots: [{ s: 72, e: 78 }],
        },
        {
          id: 3,
          c: 2,
          name: "solve",
          due: deadlines[2],
          need: 4,
          slots: [{ s: 96 + 64, e: 96 + 68 }],
        },
        {
          id: 4,
          c: -1,
          name: "club",
          fixed: true,
          due: 0,
          need: 4,
          slots: [{ s: 96 + 72, e: 96 + 76 }],
        },
        {
          id: 5,
          c: 3,
          name: "sample",
          due: deadlines[3],
          need: 6,
          slots: [{ s: 68, e: 74 }],
        },
      ],
    },
  };
}
function author(d: Data) {
  return d.senior ? senior : me;
}
function accept(d: Data, n: number) {
  const m = d.posts[n],
    p = m?.parent;
  if (
    p === undefined ||
    !d.posts[p].question ||
    d.posts[p].author !== author(d) ||
    m.author === author(d)
  )
    return false;
  if (d.accepted[p] === n) delete d.accepted[p];
  else d.accepted[p] = n;
  return true;
}
function toggle(a: string[], k: string) {
  const i = a.indexOf(k);
  if (i < 0) a.push(k);
  else a.splice(i, 1);
}
const total = (a: Slot[]) => a.reduce((n, w) => n + w.e - w.s, 0);
const contains = (a: Slot, q: number) => q >= a.s && q < a.e;
const visible = (c: number, p: Profile) => c < 0 || p.enrolled.includes(c);
function active(p: Plan, who: Profile) {
  return p.tasks.filter((t) => visible(t.c, who) && !t.done);
}
function classSlots(p: Plan, who: Profile) {
  return (p.timetable || []).filter(m=>who.enrolled.includes(m.c)).flatMap(m=>{
    const out: (Slot & {meeting: ClassMeeting})[] = [];
    for(let d=m.from; d<=m.to; d++) if(weekday(d)===m.weekday) out.push({s:d*96+parseClock(m.start),e:d*96+parseClock(m.end),meeting:m});
    return out;
  });
}
function blocks(p: Plan, who: Profile) {
  return [
    ...classSlots(p,who).map(w=>({s:Math.floor(w.s),e:Math.ceil(w.e)})),
    ...(p.sessions || []).filter(s=>visible(s.c,who)).map(s=>({s:s.s,e:s.e})),
    ...active(p, who)
      .filter((t) => t.fixed)
      .flatMap((t) => t.slots),
    ...who.enrolled
      .filter((c) => exams[c] === "exam")
      .map((c) => ({ s: deadlines[c], e: deadlines[c] + 8 })),
  ];
}
function windowFor(p: Plan, d: number) {
  return p.exceptions[d] || p.weekly[weekday(d)];
}
function available(p: Plan, q: number) {
  const d = dayOf(q),
    w = windowFor(p, d),
    part = q - d * DAY;
  return q >= now && w.s <= part && part < w.e - 1;
}
function inspect(p: Plan, who: Profile) {
  const tasks = active(p, who).filter((t) => !t.fixed),
    fixed = blocks(p, who),
    used = new Map<number, number[]>(),
    issues = new Map<number, Set<string>>();
  function flag(id: number, key: string) {
    if (!issues.has(id)) issues.set(id, new Set());
    issues.get(id)!.add(key);
  }
  let need = 0,
    scheduled = 0,
    missing = 0;
  for (const t of tasks) {
    need += t.need;
    const planned = total(t.slots);
    scheduled += planned;
    if (planned < t.need) {
      flag(t.id, "short");
      missing += t.need - planned;
    }
    for (const w of t.slots)
      for (let q = w.s; q < w.e; q++) {
        if (q >= t.due) flag(t.id, "late");
        if (!available(p, q)) flag(t.id, "outside");
        if (fixed.some((f) => contains(f, q))) flag(t.id, "blocked");
        const ids = used.get(q) || [];
        ids.push(t.id);
        used.set(q, ids);
        if (ids.length > 1) for (const id of ids) flag(id, "overlap");
      }
  }
  let overlap = 0,
    occupied = 0,
    free = 0,
    reserved = 0;
  for (const ids of used.values()) if (ids.length > 1) overlap++;
  const end = Math.max(now, ...tasks.map((t) => t.due));
  for (let q = now; q < end; q++)
    if (available(p, q)) {
      if (fixed.some((f) => contains(f, q))) reserved++;
      else if (used.has(q)) occupied++;
      else free++;
    }
  return {
    issues,
    need,
    scheduled,
    missing,
    overlap,
    occupied,
    free,
    reserved,
    end,
  };
}
function propose(original: Plan, who: Profile) {
  const p: Plan = structuredClone(original),
    fixed = blocks(p, who);
  let cursor = now;
  for (const t of active(p, who)
    .filter((t) => !t.fixed)
    .sort((a, b) => a.due - b.due || a.id - b.id)) {
    t.slots = [];
    let left = t.need;
    while (cursor < t.due && left) {
      const q = cursor++;
      if (!available(p, q) || fixed.some((f) => contains(f, q))) continue;
      const prev = t.slots[t.slots.length - 1];
      if (prev && prev.e === q) prev.e++;
      else t.slots.push({ s: q, e: q + 1 });
      left--;
    }
  }
  return p;
}
function commit(d: Data, p: Plan) {
  if (JSON.stringify(d.plan) === JSON.stringify(p)) return false;
  d.undo = d.plan;
  d.plan = p;
  return true;
}
function undo(d: Data) {
  if (d.undo) {
    d.plan = d.undo;
    delete d.undo;
  }
}
function finish(d: Data, id: number) {
  const task = d.plan.tasks.find((t) => t.id === id);
  if (!task || task.done || task.fixed) return false;
  task.done = true;
  delete d.undo;
  return true;
}
function contribute(d: Data, a: StudyReport) {
  if (
    !d.plan.tasks.some((t) => t.id === a.id && t.doc === a.doc && t.done) ||
    d.reports.some((r) => r.id === a.id) ||
    !Number.isInteger(a.actual) ||
    a.actual < 1 ||
    a.actual > 1440
  )
    return false;
  d.reports.push(a);
  return true;
}
function estimate(d: Data, r: number) {
  const times = [
    ...([
      [45, 60, 60, 90, 105],
      [30, 45, 60],
      [45, 60, 75],
      [30, 30, 60],
      [15, 30, 30],
    ][r] || []),
    ...d.reports.filter((a) => a.doc === r).map((a) => a.actual),
  ].sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const median =
    times.length % 2 ? times[mid] : (times[mid - 1] + times[mid]) / 2;
  return {
    times,
    median,
    min: Math.max(15, Math.min(480, Math.round(median / 15) * 15)),
  };
}
// Fictional student conversations, explicitly marked as demo content.
function addCourseDemo(c:number,name:string){
 if(data.posts.some(p=>p.thread==='c'+c&&p.demo))return;
 const items:{q:string;body:string;reply:string;tip:string}[]=[
 {q:'HCI-ի 5 why-ն էլ ո՞նց անենք 😭',body:'Ժող, արդեն երրորդ անգամ ենք problem statement-ը փոխում։ Հիմա 5 why-ն էլ պիտի նորից անե՞նք, թե հինը թողնենք։ Վաղը deadline ա, ուղեղս էլ չի աշխատում։',reply:'Մենակ էն ճյուղը փոխեք, որ ձեր նոր problem-ի հետ կապ չունի։ Ու ամեն why-ի համար նայեք՝ survey-ից իրոք բան ունե՞ք, թե ուղղակի ենթադրում եք։',tip:'Անցած տարի մենք էլ վերջին գիշերն էինք ամեն ինչ հավաքում։ Սկզբից մի հատ research-ի արդյունքները բացեք ու նշեք՝ որ թիվը որ խնդրի մասին ա։ Հետո նոր սլայդ սարքեք, թե չէ նույն գործը երկու անգամ եք անելու։'},
 {q:'Ժող, էս ալգորիթմի complexity-ն ո՞նց ստացվեց',body:'Տանը թվում էր հասկացա, բացեցի TP-ն՝ ոչ մի բան չեմ հիշում :D Երկու nested loop ա, բայց երկրորդը ամեն անգամ կես ա լինում։ Ո՞վ կարա բացատրի նորմալ ձևով։',reply:'Մի հատ n=8 վերցրու ու ձեռքով գրի քանի անգամ ա երկրորդ loop-ը մտնում։ Հենց դա տեսնես, log-ը պարզ կդառնա։ Առանց դրա բանաձևը անգիր անելը չի օգնում։',tip:'Ես քննությունից առաջ ուղղակի բոլոր սլայդերը կարդում էի, հետո խնդիրների վրա սառեցի։ Ավելի լավ ա մի 3 հատ խնդիր առանց նայելու լուծեք։ Սենց մի ժամում ավելի շատ բան կհասկանաք։'},
 {q:'Ֆրանսի համար էս շաբաթ ի՞նչ ունենք',body:'Ժող, երկուշաբթի բացակայել եմ, ո՞վ ունի առաջադրանքը։ Moodle-ում չեմ գտնում, մեր չատում էլ 200 հատ մեսիջ ա։',reply:'Ես էլ սկզբից չէի գտնում։ Նայի վերջին դասի նյութերի մեջ, ոչ թե announcements-ում։ Եթե ուրիշ տարբերակ ունենք, կուղարկեմ երբ տուն հասնեմ։',tip:'Ֆրանսի բառերը մի գիշերում սովորելը իմ մոտ լրիվ fail եղավ։ Ամեն օր մետրոյում 15 րոպե կրկնեք, ավելի նորմալ ա։'},
 {q:'Մաթի օրինակներից ո՞րն ա ճիշտ',body:'Էս eigenvector-ները հաշվում եմ, վերջում ստուգում եմ՝ չի ստացվում։ Արդեն երկու ժամ նստած եմ էս մեկ խնդրի վրա։ Ինչ-որ մեկի մոտ նույնն ա՞։',reply:'Ինձ մոտ նշանի սխալ էր։ A·v = λ·v-ով միանգամից ստուգի, պետք չի ամբողջը նորից հաշվել։',tip:'Եթե ժամանակ քիչ ունեք, սկզբից օրինակները ինքնուրույն լուծեք, հետո համեմատեք։ Ես մի ամբողջ երեկո տեսություն էի կարդում ու վերջում էլ խնդիրը չէի կարողանում սկսել։'},
 {q:'Project S3-ը ո՞նց բաժանենք թիմով',body:'Մեր թիմից երկուսը դասի են, մեկը գործի, ես էլ մնացել եմ մենակ։ Ո՞նց եք հասցնում էս ամեն ինչը։',reply:'Մեզ մոտ օգնեց, որ ամեն մեկս կոնկրետ մի գործ վերցրինք ու գրեցինք մինչև երբ ենք ավարտում։ Թե չէ բոլորս նույն ֆայլն էինք բացում ու ոչ մի բան չէր շարժվում։',tip:'Ամեն ինչ վերջին օրը մի թողեք։ Նախ աշխատող փոքր demo ունեցեք, հետո սիրունացրեք։ Մեր մոտ դիզայնը լավն էր, բայց demo-ի օրը կեսը չէր աշխատում։'}];
 const n=name.toLowerCase(),i=/human|hci/.test(n)?0:/algorithm/.test(n)?1:/french/.test(n)?2:/mathematics|math/.test(n)?3:/project s3/.test(n)?4:-1;if(i<0)return;const a=items[i],parent=data.posts.length;
 data.posts.push({thread:'c'+c,author:['Լիլիթ Ավագյան','Տիգրան Պետրոսյան','Մանե Գևորգյան','Անի Հարությունյան','Հայկ Վարդանյան'][i],year:3,day:actualDay(),title:a.q,body:a.body,question:true,demo:true},{thread:'c'+c,author:'Նարե Սարգսյան',year:4,day:actualDay(),body:a.reply,parent,demo:true},{thread:'c'+c,author:'Արամ Գրիգորյան',year:4,day:actualDay()-2,title:['Եթե HCI-ի գործը չի առաջ գնում','Ինչը օգնեց ալգորիթմների քննությունից առաջ','Ֆրանսից մի փոքր խորհուրդ','Մաթին պատրաստվելու փորձից','Project-ի համար մի խորհուրդ'][i],body:a.tip,demo:true});
}
