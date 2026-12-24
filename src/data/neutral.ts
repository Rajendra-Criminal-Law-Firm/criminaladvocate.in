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

// Sentences and headings that called a lawyer "best" become a reader's question with an answer. The wording varies,
// and a page carries at most five, one of each so it does not read as keyword stuffing; further ones are neutralised as usual.
const BEST_LINE = /\b(?:best|top|leading)\b(?:[\s\u00a0-]+(?:criminal|bail|defen[cs]e|divorce|family|cheque|bounce|case|legal|rated|ranking|ranked|prominent|senior))*[\s\u00a0-]+(?:lawyers?|advocates?|attorneys?|law firms?|legal (?:services?|support|representation|guidance|consultants?))\b/i;
const MAX_QUESTIONS = 5;

const VARIANTS: { q: (k: string) => string; a: string }[] = [
  { q: (k) => `Are you searching for the best ${k} lawyer in Chennai?`,
    a: 'No advocate can declare that they are the best, as per Bar Council of India norms.' },
  { q: (k) => `Do people search for “the best ${k} lawyers” in Chennai?`,
    a: 'Many do, but no advocate will declare that they are the best, since the Bar Council of India does not allow it.' },
  { q: (k) => `Who is the best ${k} lawyer for a case like this?`,
    a: 'No one can claim that title, because Bar Council of India rules do not permit it. Check enrolment, familiarity with the court and the terms of engagement instead.' },
  { q: () => 'Can a law firm say that it is the best?',
    a: 'No. Bar Council of India rules do not allow an advocate or a firm to make such a claim.' },
  { q: (k) => `Looking online for the best ${k} advocate?`,
    a: 'Search results are not a certificate of merit. Under Bar Council of India rules, no advocate may call themselves the best.' },
];

const plain = (h: string) => h.replace(/<[^>]+>/g, ' ');

function askInstead(html: string, kept: string[]): string {
  const kind = /\bbest\b[\s\u00a0-]+(divorce|family)\b/i.exec(html)?.[1].toLowerCase() ?? 'criminal';
  // different pages start at a different variant
  let next = html.length % VARIANTS.length;
  let used = 0;
  const take = () => {
    used++;
    const v = VARIANTS[next++ % VARIANTS.length];
    const mark = (text: string) => `@@Q${kept.push(text) - 1}@@`;
    return { q: mark(v.q(kind)), a: v.a };
  };
  const inline = () => { const v = take(); return `<strong>${v.q}</strong> ${v.a}`; };

  return html.replace(/<(h[2-6]|p|li|div|figcaption|cite|td)\b([^>]*)>((?:(?!<(?:h[2-6]|p|li|ul|ol|div|table)\b)[\s\S])*?)<\/\1>/g, (block, tag: string, attrs: string, inner: string) => {
    if (used >= MAX_QUESTIONS || !BEST_LINE.test(plain(inner))) return block;
    if (tag[0] === 'h') {
      const v = take();
      return `<${tag}${attrs}>${v.q}</${tag}><p>${v.a}</p>`;
    }
    // whole sentences only, so a question never lands in the middle of a phrase. A sentence is replaced only when
    // the tags inside it open and close within it; formatting and links elsewhere in the block are kept.
    const balanced = (s: string) =>
      ['a', 'strong', 'em', 'b', 'i', 'span', 'u', 'mark'].every(
        (t) => (s.match(new RegExp(`<${t}\\b`, 'gi'))?.length ?? 0) === (s.match(new RegExp(`</${t}>`, 'gi'))?.length ?? 0),
      );
    let changed = false;
    const out = inner
      .split(/((?<=[.?!]["”]?(?:<\/(?:a|strong|em|b|i|span)>)?)\s+(?![^<>]*>))/)
      .map((s) => {
        if (used >= MAX_QUESTIONS || !BEST_LINE.test(plain(s).replace(/\s+/g, ' ')) || !balanced(s)) return s;
        changed = true;
        return inline();
      })
      .join('');
    if (!changed) return block;
    return `<${tag}${attrs}>${out}</${tag}>`;
  });
}

/** Applies the rules to text only (never to tags or URLs). Sales headings become a neutral question. */
export function neutralHtml(html: string): string {
  let used = false;
  const kept: string[] = [];
  const cleaned = askInstead(dropClaimSections(html.replace(/&nbsp;|\u00a0/g, ' ')), kept)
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
  return cleaned.replace(/@@Q(\d+)@@/g, (_m, i) => kept[Number(i)]);
}
