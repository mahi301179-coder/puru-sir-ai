function normalizeWhitespace(s: string): string {
  return s.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();
}

function removeArtifacts(s: string): string {
  return s.split('\n').filter(l => {
    const hasIndd = /\.indd/i.test(l);
    const hasStamp = /\b\d{2}-[A-Za-z]{3}-\d{2}\b.*\b\d{1,2}:\d{2}:\d{2}\s*(AM|PM)\b/i.test(l);
    return !(hasIndd || hasStamp);
  }).join('\n');
}

function removeIsolatedTokens(s: string): string {
  const lines = s.split(/\n+/).map(l => l.trim());
  const merged = lines.filter(l => l.split(" ").length > 2).join(" ");
  return merged;
}

function removeDuplicateWords(s: string): string {
  let out = s;
  let prev = "";
  const regex = /\b(\w+)\s+\1\b/gi;
  while (out !== prev) {
    prev = out;
    out = out.replace(regex, "$1");
  }
  return out;
}

function ensureSentencePunctuation(s: string): string {
  const tokens = s.split(/\s+/);
  const sentences: string[] = [];
  let current: string[] = [];
  tokens.forEach((t) => {
    current.push(t);
    const joined = current.join(" ");
    const hasEnd = /[.!?]\s*$/.test(joined);
    const length = current.length >= 14;
    if (hasEnd || length) {
      let text = joined.replace(/\s*([.!?])\s*$/g, "$1");
      if (!/[.!?]$/.test(text)) text = text + ".";
      sentences.push(text);
      current = [];
    }
  });
  if (current.length) {
    let text = current.join(" ");
    if (!/[.!?]$/.test(text)) text = text + ".";
    sentences.push(text);
  }
  return sentences.join(" ");
}

function paragraphize(s: string): string {
  const sentences = s.split(/(?<=[.!?])\s+/).filter(Boolean);
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; ) {
    const count = Math.min(4, Math.max(2, sentences.length - i >= 4 ? 4 : sentences.length - i));
    const para = sentences.slice(i, i + count).join(" ");
    paragraphs.push(para);
    i += count;
  }
  return paragraphs.join("\n\n");
}

export function cleanText(input: string): string {
  let s = normalizeWhitespace(input);
  s = removeArtifacts(s);
  // Remove duplicate lines globally
  const lines = s.split("\n").map(l => l.trim()).filter(Boolean);
  const seen = new Set<string>();
  const uniqueLines = lines.filter(l => {
    const norm = l.toLowerCase();
    if (seen.has(norm)) return false;
    seen.add(norm);
    return true;
  });
  s = uniqueLines.join("\n");
  s = removeIsolatedTokens(s);
  s = removeDuplicateWords(s);
  s = ensureSentencePunctuation(s);
  s = paragraphize(s);
  return s;
}
