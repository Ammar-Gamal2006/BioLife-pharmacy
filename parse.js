const fs = require('fs');
const lines = fs.readFileSync('C:\\Users\\بكارلصيانة الكمبيوتر\\.gemini\\antigravity-ide\\scratch\\arabic-ecommerce\\page_history.txt', 'utf8').split('\n');

for (const line of lines) {
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    if (obj.step_index === 653) {
      let content = obj.content;
      // It might be truncated in the log we just printed because of stringify...
      // Wait, the page_history.txt HAS the truncated text? 
      // "<truncated 2867 bytes>"
    }
  } catch(e) {}
}
