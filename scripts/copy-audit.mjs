// Small, dependency-free copy checks. Code samples are excluded so commands,
// diffs and technical identifiers retain their exact spelling.
export function copyViolations(text) {
  return [...text.matchAll(/[\u2013\u2014]|\s-{1,2}\s/g)].map((match) => ({
    punctuation: match[0].trim(),
    context: text.slice(Math.max(0, match.index - 45), match.index + 46),
  }));
}

function decodeEntities(text) {
  const named = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", ndash: "\u2013", mdash: "\u2014", hyphen: "-" };
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key) => {
    if (key[0] !== "#") return named[key.toLowerCase()] ?? entity;
    const value = key[1].toLowerCase() === "x" ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return value <= 0x10ffff ? String.fromCodePoint(value) : entity;
  });
}

export function htmlCopy(source) {
  const html = source
    .replace(/<!--[^]*?-->/g, "")
    .replace(/<(script|style|pre|code)\b[^>]*>[^]*?<\/\1>/gi, "");
  const labels = [...html.matchAll(/\b(?:alt|title|aria-label|aria-description|placeholder|content)="([^"]*)"/gi)].map((match) => match[1]);
  return decodeEntities([html.replace(/<[^>]*>/g, " "), ...labels].join(" ")).replace(/\s+/g, " ");
}

export function markdownCopy(source) {
  return source
    .replace(/^```[^]*?^```[^\n]*$/gm, "")
    .replace(/`[^`\n]*`/g, "")
    .replace(/^[ \t]*[-*+][ \t]+/gm, "");
}
