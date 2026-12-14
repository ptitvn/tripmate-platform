import fs from 'node:fs';
import path from 'node:path';
const index = JSON.parse(fs.readFileSync('docs/route-map.json', 'utf8'));
const routes = new Set(index.map(item => item.path));
routes.add('/design-index');
function collectAppRoutes(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('[')) continue;
    const nextDir = path.join(dir, entry.name);
    const nextRoute = `${prefix}/${entry.name}`;
    if (fs.existsSync(path.join(nextDir, 'page.jsx'))) {
      routes.add(nextRoute);
    }
    collectAppRoutes(nextDir, nextRoute);
  }
}
collectAppRoutes('src/app');
for (const item of index) routes.add(`/screens/${item.id}`);
const failures=[];
let files=0,links=0;
for (const item of index) {
  const group = /^\d/.test(item.id) ? 'core' : item.id.split('-')[0];
  if (!fs.existsSync(`src/screens/${group}/${item.id}.jsx`)) failures.push(`Missing JSX: ${item.id}`);
}
function walk(dir){for(const f of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,f.name);if(f.isDirectory())walk(full);else if(/\.jsx$/.test(f.name)){files++;const content=fs.readFileSync(full,'utf8');for(const m of content.matchAll(/(?:href|data-next-route)=(?:\{"([^"\n]+)"\}|"([^"\n]+)")/g)){const href=m[1]||m[2];if(!href.startsWith('/')||href.startsWith('//'))continue;links++;if(!routes.has(href.split(/[?#]/)[0]))failures.push(`${full}: ${href}`);}}}}
walk('src');
console.log(`${index.length} màn hình · ${files} file JSX · ${links} liên kết nội bộ tĩnh đã kiểm tra · ${failures.length} lỗi`);
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
