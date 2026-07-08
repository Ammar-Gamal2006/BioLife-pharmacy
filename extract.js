const fs = require('fs');
const readline = require('readline');

async function processLineByLine() {
  const fileStream = fs.createReadStream('C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\brain\\2cdfe53f-f582-41c4-a406-942be3318365\\.system_generated\\logs\\transcript_full.jsonl');

  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let loginData = '';
  let dashboardData = '';

  for await (const line of rl) {
    if (!line) continue;
    try {
      const obj = JSON.parse(line);
      if (obj.type === 'VIEW_FILE' && obj.content) {
        if (obj.content.includes('Showing lines 1 to 143') && obj.content.includes('login/page.tsx')) {
            loginData = obj.content;
        }
        if (obj.content.includes('Showing lines 1 to 239') && obj.content.includes('dashboard/page.tsx')) {
            dashboardData = obj.content;
        }
      }
    } catch(e) {}
  }

  if (loginData) {
      const lines = loginData.split('\n');
      let cleaned = '';
      let started = false;
      for(let i=0; i<lines.length; i++) {
          if (started) {
              const idx = lines[i].indexOf(': ');
              if (idx !== -1 && !isNaN(parseInt(lines[i].substring(0, idx)))) {
                  cleaned += lines[i].substring(idx + 2) + '\n';
              } else {
                  cleaned += lines[i] + '\n';
              }
          }
          if (lines[i].includes('<original_line>')) {
              started = true;
          }
          if (lines[i].includes('The above content shows the entire, complete file')) {
              break;
          }
      }
      fs.writeFileSync('src/app/login/page.tsx', cleaned.replace('The above content shows the entire, complete file contents of the requested file.\n', ''));
  }
  
  if (dashboardData) {
      const lines = dashboardData.split('\n');
      let cleaned = '';
      let started = false;
      for(let i=0; i<lines.length; i++) {
          if (started) {
              const idx = lines[i].indexOf(': ');
              if (idx !== -1 && !isNaN(parseInt(lines[i].substring(0, idx)))) {
                  cleaned += lines[i].substring(idx + 2) + '\n';
              } else {
                  cleaned += lines[i] + '\n';
              }
          }
          if (lines[i].includes('<original_line>')) {
              started = true;
          }
          if (lines[i].includes('The above content shows the entire, complete file')) {
              break;
          }
      }
      fs.writeFileSync('src/app/dashboard/page.tsx', cleaned.replace('The above content shows the entire, complete file contents of the requested file.\n', ''));
  }
}

processLineByLine();
