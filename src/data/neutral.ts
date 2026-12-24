// Neutralises promotional wording (BCI Rule 36) in article text. Only words that describe lawyers, the firm or its
// services are touched: legal usage such as "expert evidence", "expert witness" or "best interests" is left alone.
const ADJ = '(?:best[- ]rated|top[- ]rated|best prominent|highly experienced|best|top|leading|expert|experienced|renowned|reputed|reputable|trusted|specialised|specialized|premier|skilled|seasoned)';
const MID = '(?:(?:criminal|anticipatory|case|bail|defen[cs]e|legal|law|litigation|family|divorce|cyber ?crime|court|trial|DV)[\\s\u00a0-]+){0,3}';
const NOUN = '(?:lawyers?|advocates?|attorneys?|law firms?|firms?|counsel|representation|assistance|support|services?|advice|guidance|defen[cs]e(?! (?:experts?|witness))|team|partner|help|professionals?|consultants?|consultancy)';
const PHRASE = new RegExp(`\\b(?:(a|an) )?(?:${ADJ}(?:,| and| &)?[\\s\u00a0]+)+(?=${MID}${NOUN}\\b)`, 'gi');
const SOLICIT = /(^|[.!?]["”]?\s+)(?:(?![.!?]\s)[^\n])*?\b(?:contact us|call us|call our|make an appointment|schedule a consultation|free (?:initial |first )?consultations?|avail of|track record|success rates?|success stor\w+|testimonials?)\b(?:(?![.!?]\s)[^\n])*[.!?]?/gi;

const cap = (from: string, to: string) => (/^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to);
const swap = (s: string, re: RegExp, to: string) => s.replace(re, (m) => cap(m, to));

export function neutralText(input: string): string {
  let s = input.replace(SOLICIT, '$1');
  s = s.replace(PHRASE, (_m, art: string | undefined, offset: number, all: string) => {
    if (!art) return '\u0001';
    const next = all.slice(offset + _m.length);
    return cap(art, /^[aeiou]/i.test(next) ? 'an' : 'a') + ' ';
  });
  // a removed word at the start of a sentence hands its capital to the next one
  s = s.replace(/(^\s*|[.?!:|]\s+)\u0001(\w)/g, (_m, pre: string, c: string) => pre + c.toUpperCase()).replace(/\u0001/g, '');
  s = swap(s, /\bspeciali[sz]es in handling\b/gi, 'handles');
  s = swap(s, /\bspeciali[sz]ing in handling\b/gi, 'handling');
  s = swap(s, /\bspeciali[sz]e in handling\b/gi, 'handle');
  s = s.replace(/\bNo\.? ?1 /g, '').replace(/\s*(?:available )?\b24 ?[x×/] ?7\b/gi, '');
  s = swap(s, /\bbest possible (?=outcome|result)/gi, 'a fair ').replace(/\b(the|a) a fair /gi, '$1 fair ');
  s = swap(s, /\bbest possible (?=defen[cs]e|legal|representation)/gi, 'proper ');
  s = swap(s, /\bexpertise\b/gi, 'knowledge');
  s = swap(s, /\bspeciali[sz]es in\b/gi, 'handles');
  s = swap(s, /\bspeciali[sz]ing in\b/gi, 'handling');
  s = swap(s, /\bspeciali[sz]e in\b/gi, 'handle');
  return s;
}

const SALES_HEADING = /\b(?:best choice|trusted|advantage|why (?:choose )?rajendra|why .*(?:firm|consultancy)|contact(?:ing)? (?:us|the|rajendra|and consulting))\b/i;
const QUESTION = 'What should you check when choosing an advocate?';

// Whole sections publishing testimonials, success stories or success rates are removed (BCI Rule 36).
const CLAIM_HEADING = /testimonial|success(?:ful)? (?:stor|statistic|rate|case)|highlights of successful|track record/i;

function dropClaimSections(html: string): string {
  const heads = [...html.matchAll(/<h([2-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
  let out = '';
  let from = 0;
  heads.forEach((h, i) => {
    if (h.index! < from || !CLAIM_HEADING.test(h[2].replace(/<[^>]+>/g, ''))) return;
    // up to the next heading of the same or a higher level
    const next = heads.slice(i + 1).find((n) => Number(n[1]) <= Number(h[1]));
    out += html.slice(from, h.index);
    from = next ? next.index! : html.length;
  });
  return out + html.slice(from);
}

// Pages that used "best lawyer" lines carry this once, as information rather than a hook for solicitation.
const BEST_LINE = /\bbest\b(?:[ -](?:criminal|bail|defen[cs]e|divorce|family|cheque bounce|case|legal))*[ -](?:lawyers?|advocates?|attorneys?|law firm)/i;
const BEST_NOTE =
  '<p><strong>Are you looking for the best lawyer in Chennai?</strong> Under Bar Council of India rules, no lawyer can claim to be the best.</p>' +
  '<p>Check that the advocate is enrolled with a Bar Council, handles your type of matter and court, and explains the terms of engagement clearly.</p>';

function addBestNote(source: string, cleaned: string): string {
  if (!BEST_LINE.test(source.replace(/<[^>]+>/g, ' '))) return cleaned;
  // take the place of a short "looking for / find the best lawyer" paragraph, else close the article with it
  let placed = false;
  const out = source.length
    ? cleaned.replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S]){0,220}<\/p>/g, (p) => {
        if (placed || !/\b(?:looking for|find|choose)\b[^.?!]{0,40}\b(?:lawyers?|advocates?|attorneys?)\b/i.test(p) || /href=/.test(p)) return p;
        placed = true;
        return BEST_NOTE;
      })
    : cleaned;
  return placed ? out : out + BEST_NOTE;
}

/** Applies the rules to text only (never to tags or URLs). Sales headings become a neutral question. */
export function neutralHtml(html: string): string {
  let used = false;
  const cleaned = dropClaimSections(html)
    .replace(/@? ?\b\d{2}% Success\b/gi, '')
    .replace(/<(h[2-6])\b([^>]*)>([\s\S]*?)<\/\1>/g, (m, tag: string, attrs: string, inner: string) => {
      if (!SALES_HEADING.test(inner.replace(/<[^>]+>/g, ''))) return m;
      const out = used ? `<${tag}${attrs}>About this practice area</${tag}>` : `<${tag}${attrs}>${QUESTION}</${tag}>`;
      used = true;
      return out;
    })
    .split(/(<[^>]+>)/)
    .map((part) => (part.startsWith('<') ? part : neutralText(part)))
    .join('')
    .replace(/<(p|li)>\s*(?:<(strong|em)>\s*<\/\2>)?\s*<\/\1>/g, '');
  return addBestNote(html, cleaned);
}
