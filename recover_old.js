const fs = require('fs');
const path = require('path');

const transcriptPath = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\brain\\2cdfe53f-f582-41c4-a406-942be3318365\\.system_generated\\logs\\transcript_full.jsonl";
const data = fs.readFileSync(transcriptPath, 'utf8');
const lines = data.split('\n');

const firstVersions = {};

for (const line of lines) {
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    
    if (obj.type === 'PLANNER_RESPONSE' && obj.tool_calls) {
        for (const tc of obj.tool_calls) {
            if (tc.name === 'write_to_file' || tc.name === 'replace_file_content') {
                const args = tc.args || {};
                let target = args.TargetFile || args.Target;
                if (!target) continue;
                target = target.replace(/\\/g, '/').replace(/"/g, '');
                
                // Only care about src files
                if (!target.includes('src/')) continue;
                
                const relativePath = target.substring(target.indexOf('src/'));
                
                // If we haven't seen this file before, it's the original version!
                if (!firstVersions[relativePath] && args.CodeContent) {
                    firstVersions[relativePath] = args.CodeContent.replace(/^"|"$/g, '').replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
                }
            }
        }
    }
  } catch(e) {}
}

const outDir = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\scratch\\arabic-ecommerce\\old_site";
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const [fp, content] of Object.entries(firstVersions)) {
    const fullPath = path.join(outDir, fp);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content);
    console.log("Recovered:", fp);
}
console.log("Done.");
