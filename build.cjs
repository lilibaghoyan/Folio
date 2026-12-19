const fs=require('node:fs');
const cp=require('node:child_process');
fs.mkdirSync('dist',{recursive:true});
const compiler=fs.existsSync('node_modules/typescript/bin/tsc')?[process.execPath,['node_modules/typescript/bin/tsc']]:['tsc',[]];
cp.execFileSync(compiler[0],[...compiler[1],'--ignoreDeprecations','6.0','--strict','--target','es2020','--module','none','--outFile','dist/app.js','src/locale.ts','src/model.ts','src/ui.ts','src/community.ts','src/calendar.ts','src/pdf.ts','src/import.ts','src/community_demo.ts','src/social.ts','src/course_files.ts','src/actions.ts'],{stdio:'inherit'});
const read=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync('dist/index.html',read('src/index.html').replace('/*CSS*/',()=>read('src/style.css')).replace('/*APP*/',()=>read('dist/app.js')));
