'use strict';

// Return inclusive line pairs. Track ordinary Markdown fences too, so that
// examples of executable chunks inside longer literal fences stay unshaded.
function chunkLines(document) {
  const result = [];
  let fence;
  for (let i = 0; i < document.lineCount; i++) {
    const line = document.lineAt(i).text;
    if (fence) {
      if (fence.close.test(line)) {
        if (fence.executable && i > fence.start) result.push([fence.start, i - 1]);
        fence = undefined;
      }
      continue;
    }
    const match = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
    if (!match) continue;
    const [, marker, info] = match;
    if (marker[0] === '`' && info.includes('`')) continue;
    fence = {
      start: i + 1,
      executable: /^\s*\{\s*[\w.+#-]+(?:[\s,].*)?\}\s*$/.test(info),
      close: new RegExp('^\\s*' + marker[0] + '{' + marker.length + ',}\\s*$')
    };
  }
  if (fence?.executable && fence.start < document.lineCount) {
    result.push([fence.start, document.lineCount - 1]);
  }
  return result;
}

module.exports = { chunkLines };
