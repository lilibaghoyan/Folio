const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const js=fs.readFileSync('dist/app.js','utf8');
const elements=new Map();const element=()=>({innerHTML:'',textContent:'',focus(){},close(){},querySelector(){return element()},scrollIntoView(){}});
const ctx=vm.createContext({console,Intl,Date,Map,Set,structuredClone,localStorage:{getItem(){return null},setItem(){}},document:{querySelector(s){if(s==='.scroller')return null;if(!elements.has(s))elements.set(s,element());return elements.get(s)},querySelectorAll(){return []},documentElement:{},addEventListener(){}},window:{scrollTo(){},setTimeout(){return 1}},clearTimeout(){},innerWidth:1440,innerHeight:900});
vm.runInContext(js,ctx);
const run=s=>vm.runInContext(s,ctx);
assert.ok(elements.get('main').innerHTML.includes('Import timetable'));
run('scope="";page="community";render()');assert.ok(elements.get('main').innerHTML.includes('courseCards4'));
for(const section of ['materials','posts','memory']) {run(`scope='c0';tab='${section}';render()`);assert.ok(elements.get('main').innerHTML.includes('courseCommunity4'));}
const parsed=run('tableRows(parseDelimited(sampleTable))');assert.equal(parsed.length,4);assert.equal(parsed[0].room,'305');assert.equal(parsed[2].weekday,3);
assert.equal(run('tableRows(parseDelimited("Course;Day;Start;End;Room\\nMath;Mon;9:10;10:25;101"))[0].start'),'09:10');
run(`who.enrolled=[];data.plan.tasks=[];let c4=ensureCourse('Human–Computer Interaction');data.plan.timetable=[{course:'Human–Computer Interaction',c:c4,weekday:0,start:'16:10',end:'17:25',room:'305',lecturer:'Dr A',type:'Lecture',from:0,to:14}];data.plan.tasks=[{id:1,c:c4,name:'study',due:90,need:4,slots:[{s:65,e:69}]}]`);
assert.equal(run('classSlots(data.plan,who).length'),3);assert.ok(run('inspect(data.plan,who).issues.get(1).has("blocked")'));assert.equal(run('inspect(propose(data.plan,who),who).issues.size'),0);assert.ok(run('events().some(e=>e.room==="305")'));
for(const p of ['home','courses','planner','community']){run(`page='${p}';scope='';render()`);assert.ok(elements.get('main').innerHTML.length>50);}
for(const section of ['materials','posts','memory']) {run(`page='community';scope='c'+c4;tab='${section}';render()`);assert.ok(elements.get('main').innerHTML.includes('Human–Computer Interaction'));}
for(let l=0;l<3;l++){run(`lang=${l};page='community';scope='';render();page='home';render();page='planner';render()`);}
console.log('PASS v4 render smoke tests, parser, recurring classes, conflict resolution, custom course, three languages');
