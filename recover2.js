const fs = require('fs');
const path = require('path');

const transcriptPath = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\brain\\2cdfe53f-f582-41c4-a406-942be3318365\\.system_generated\\logs\\transcript_full.jsonl";
const data = fs.readFileSync(transcriptPath, 'utf8');
const lines = data.split('\n');

const files = {};

for (const line of lines) {
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    
    if (obj.type === 'TOOL_RESPONSE' && obj.content && obj.content.includes('File Path:')) {
        const content = obj.content;
        const fpMatch = content.match(/File Path: `file:\/\/\/(.+?)`/);
        if (fpMatch) {
            let fp = decodeURI(fpMatch[1]);
            fp = fp.replace(/\//g, '\\');
            
            // Extract code portion
            const codeStart = content.indexOf('leading space.\n') + 15;
            const codeEnd1 = content.indexOf('\nThe above content shows the entire');
            const codeEnd2 = content.indexOf('\nThe above content does NOT show');
            let codeEnd = codeEnd1 !== -1 ? codeEnd1 : codeEnd2;
            
            if (codeStart > 15 && codeEnd !== -1) {
                let fileContent = content.substring(codeStart, codeEnd);
                fileContent = fileContent.replace(/^\d+:\s/gm, '');
                if (!files[fp]) files[fp] = [];
                files[fp].push(fileContent);
            }
        }
    }
  } catch(e) {}
}

const outDir = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\scratch\\arabic-ecommerce\\recovered_chunks";
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const [fp, chunks] of Object.entries(files)) {
    if (fp.includes('src\\app')) {
        const filename = fp.replace(/.*src\\app\\/, '').replace(/\\/g, '_');
        fs.writeFileSync(path.join(outDir, filename + ".txt"), chunks.join('\n\n---CHUNK---\n\n'));
        console.log("Recovered chunk for:", filename);
    }
}
console.log("Recovery complete.");
