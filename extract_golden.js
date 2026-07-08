const fs = require('fs');
const path = require('path');

const transcriptPath = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\brain\\2cdfe53f-f582-41c4-a406-942be3318365\\.system_generated\\logs\\transcript_full.jsonl";
const data = fs.readFileSync(transcriptPath, 'utf8');
const lines = data.split('\n');

let goldenFiles = {};
let foundTranslationPrompt = false;

for (const line of lines) {
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    
    // Check if user is asking to add translation
    if (obj.type === 'USER_INPUT' && obj.content) {
        if (obj.content.includes('اللغة الانجليزية') || obj.content.includes('ترجمة')) {
            // we found the point where they asked for translation!
            console.log('Found translation prompt at step:', obj.step_index);
            foundTranslationPrompt = true;
            // We stop here because we want the state BEFORE this!
            break;
        }
    }
    
    // Keep track of file contents
    if (obj.type === 'TOOL_RESPONSE' && obj.content && obj.content.includes('File Path:')) {
        const content = obj.content;
        const fpMatch = content.match(/File Path: `file:\/\/\/(.+?)`/);
        if (fpMatch) {
            let fp = decodeURI(fpMatch[1]);
            fp = fp.replace(/\//g, '\\');
            
            // Extract code portion
            const codeStart = content.indexOf('leading space.\n');
            const codeEnd1 = content.indexOf('\nThe above content shows the entire');
            const codeEnd2 = content.indexOf('\nThe above content does NOT show');
            let codeEnd = codeEnd1 !== -1 ? codeEnd1 : codeEnd2;
            
            if (codeStart !== -1 && codeEnd !== -1) {
                let fileContent = content.substring(codeStart + 15, codeEnd);
                fileContent = fileContent.replace(/^\d+:\s/gm, '');
                goldenFiles[fp] = fileContent;
            }
        }
    }
  } catch(e) {}
}

const outDir = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\scratch\\arabic-ecommerce\\golden_state";
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const [fp, content] of Object.entries(goldenFiles)) {
    if (fp.includes('src\\')) {
        const filename = fp.replace(/.*src\\/, '').replace(/\\/g, '_');
        fs.writeFileSync(path.join(outDir, filename), content);
        console.log("Saved golden file:", filename);
    }
}
console.log("Extraction complete.");
