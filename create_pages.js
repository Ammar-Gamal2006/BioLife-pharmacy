const fs = require('fs');
const pages = ['about', 'contact', 'checkout'];
for(let p of pages) {
    fs.mkdirSync(`src/app/${p}`, {recursive: true});
    fs.writeFileSync(`src/app/${p}/page.tsx`, `export default function Page() { return <div className="py-20 text-center font-bold text-2xl">قريباً..</div> }`);
}
