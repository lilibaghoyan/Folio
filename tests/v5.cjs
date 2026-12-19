const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const js=fs.readFileSync('dist/app.js','utf8');
const elements=new Map();const element=()=>({innerHTML:'',textContent:'',focus(){},close(){},querySelector(){return element()},scrollIntoView(){}});
const ctx=vm.createContext({console,Intl,Date,Map,Set,structuredClone,TextDecoder,Blob,Response,DecompressionStream,Uint8Array,localStorage:{getItem(){return null},setItem(){}},document:{querySelector(s){if(s==='.scroller')return null;if(!elements.has(s))elements.set(s,element());return elements.get(s)},querySelectorAll(){return []},documentElement:{},addEventListener(){}},window:{scrollTo(){},setTimeout(){return 1}},clearTimeout(){},innerWidth:1440,innerHeight:900});
vm.runInContext(js,ctx);
const run=s=>vm.runInContext(s,ctx);

ctx.pdf=fs.readFileSync(process.argv[2]||"/mnt/data/IMA3_14.12.2026-19.12.2026.pdf");
run("readGridPdf(pdf.buffer.slice(pdf.byteOffset,pdf.byteOffset+pdf.byteLength))").then(r=>{assert.equal(r.from,'2026-12-14');assert.equal(r.to,'2026-12-19');assert.equal(r.groups.length,4);for(let i=0;i<4;i++){const g=r.groups[i];assert.equal(g.length,13);assert.equal(g.find(x=>x.weekday===4).room,'ԻԱՊԻ 10'+(i+1));assert.equal(g.find(x=>x.weekday===1&&x.course==='Human–Computer Interaction').start,i<2?'10:30':'12:00');for(let j=0;j<g.length;j++)for(let k=j+1;k<g.length;k++)assert.ok(g[j].weekday!==g[k].weekday||g[j].end<=g[k].start||g[k].end<=g[j].start); }assert.ok(r.notes.includes('hidden')&&r.notes.includes('project'));console.log('PASS actual IMA3 PDF, date range, four groups, rooms, HCI times, no overlaps');}).catch(e=>{console.error(e);process.exitCode=1});
