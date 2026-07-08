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
    
    // Check tool_calls for write_to_file
    if (obj.tool_calls) {
      for (const call of obj.tool_calls) {
        if (call.name === 'write_to_file' && call.args && call.args.TargetFile && call.args.CodeContent) {
           files[call.args.TargetFile] = call.args.CodeContent;
        }
      }
    }
  } catch(e) {}
}

const outDir = "C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\scratch\\arabic-ecommerce\\recovered_all";
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

for (const [fp, content] of Object.entries(files)) {
    const filename = fp.replace(/.*src[\\\/]app[\\\/]/, '').replace(/[\\\/]/g, '_');
    fs.writeFileSync(path.join(outDir, filename), content);
    console.log("Recovered:", filename);
}
console.log("Recovery complete.");
