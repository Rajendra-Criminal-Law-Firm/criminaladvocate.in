// Removes the site's praise of itself from article text (BCI Rule 36). Plain statements of what
// the practice handles, legal information and disclaimers stay.

import lines from './praise-lines.json';

// Sentences picked out by reading the pages, which the patterns below do not catch.
const norm = (s: string) => s.replace(/&#39;|&#x27;|&rsquo;|’/g, "'").replace(/&amp;|&#38;/g, '&').replace(/&nbsp;|\s+/g, ' ').trim();
const LINES = new Set((lines as string[]).map(norm));

// A sentence is about the practice.
const SELF = /\b(we|our|us|the firm|this firm|the firm's|firm's|our team|Rajendra(?: Criminal)? Law (?:Firm|Office))\b|\b(?:attorneys|lawyers|advocates) at\b/i;
// "we" and "our" that mean society, the law or a quoted speaker, not the practice.
const GENERIC = /\bour (?:society|country|constitution|legal system|justice system|indian constitution|daily|lives|planet|nation|rules|member states|database|environment)\b|\bour \w+ notices\b|\bdoes not create\b|\bno outcome\b/gi;

// Praise, results, promises and invitations to hire.
const PRAISE = new RegExp(
  '\\b(?:' + [
    'experienced?', 'expertise', 'experts?', 'knowledge', 'knowledgeable', 'skil+(?:s|ed|ful|fully)?', 'proven', 'unparalleled', 'unmatched', 'unwavering', 'dedicat\\w*', 'commit\\w*', 'passion\\w*', 'reputation for', 'strong reputation', 'firm’?s reputation', 'renowned', 'reputed', 'prestigious', 'distinguished', 'esteemed', 'accomplished', 'respected', 'stellar', 'formidable', 'stalwart', 'veteran', 'virtuosos', 'prowess', 'acumen', 'excellence', 'excel\\w*', 'superior', 'outstanding', 'exceptional', 'unique\\w*', 'premier', 'leading', 'top', 'best', 'finest', 'prominent', 'foremost', 'go-to', 'right choice', 'top choice', 'beacon', 'bastion', 'champion\\w*', 'ally', 'partner', 'steadfast', 'pillar', 'fortress', 'sanctuary', 'hallmark', 'stands? out', 'sets? (?:us|the firm|\\S+) apart', 'mastery', 'mastered', 'well-versed', 'adept', 'at the forefront',
    'success\\w*', 'triumph', 'secured', 'achiev\\w*', 'won', 'win', 'track record', 'thousands', 'countless', 'numerous', 'many clients', 'decades?', 'years of', 'favou?rable', 'outcomes?', 'results?', 'guarantee\\w*', '100%', 'maximi[sz]\\w*', 'likelihood', 'chances?',
    'aggressiv\\w*', 'tireless\\w*', 'relentless\\w*', 'vigorous\\w*', 'zealous\\w*', 'fierce\\w*', 'fiercely', 'powerful\\w*', 'robust', 'meticulous\\w*', 'ironclad', 'rigorous\\w*', 'compassion\\w*', 'empath\\w*', 'personali[sz]ed', 'customi[sz]ed', 'client-(?:centric|centered|focused)', 'transparen\\w*', 'trust\\w*', 'reliable', 'peace of mind', 'confiden(?:t|ce|tly)', 'believe\\w*', 'pride', 'proud', 'strive\\w*', 'priorit\\w*', 'mission', 'goal', 'objective', 'aim\\w*', 'promise', 'pledge', 'assure\\w*', 'ensur\\w*', 'protect(?:s|ing)? (?:your|you|client)\\w*', 'fight\\w*', 'stands? (?:by|beside|with|ready|firmly)', 'by your side', 'here (?:to|for)', 'let us', 'let our', 'help you', 'you deserve',
    'contact\\w*', 'call', 'reach (?:out|us)', 'reaching out', 'get in touch', 'book', 'schedule', 'consultation', 'hesitate', 'today', 'whenever you need', 'round-the-clock', 'twenty-four', 'emergency', 'immediate\\w*', 'swift\\w*', 'quick\\w*', 'urgen\\w*', 'always', 'affordable', 'competitive', 'cost-effective', 'reasonable rates?', 'flexible', 'payment', 'rates', 'pricing', 'fee structure', 'budget', 'clients? (?:trust|choose|satisfaction|benefit)', 'choos\\w*', 'why should',
    'we (?:will|\\x27ll|can|may|understand|recogni[sz]e|fight|firmly|strongly|deeply|take pride|know)', 'we’(?:ll|ve|re)', 'our (?:team|attorneys|lawyers|advocates|legal experts|legal team) (?:will|can|may|understands?)', 'our clients?', 'lawyer will', 'spring into action',
  ].join('|') + ')(?![\\w-])',
  'i',
);
// Sales bullet labels that carry no firm name.
const LABEL = /^(?:(?:aggressive|relentless|unwavering|compassionate|client[- ]cent\w+|personali[sz]ed|strong|strategic|meticulous|thorough|clear|open) [\w &-]{0,40}:|(?:unparalleled|unwavering) )/i;
// Adjectives trimmed from the statements that stay.
const TRIM = /\b(?:comprehensive(?:ly)?|strategic(?:ally)?|effective(?:ly)?|professionally|efficiently|thoroughly|carefully|diligently|proactive(?:ly)?|seamless(?:ly)?|dedicated|specialized|specialised|senior|integrated|focused)\b ?/gi;

const isPraise = (text: string) => {
  const t = text.replace(GENERIC, '').trim();
  return LINES.has(norm(text)) || LABEL.test(t) || (SELF.test(t) && PRAISE.test(t));
};

function cleanBlock(inner: string) {
  let changed = false;
  const out = inner.split(/(?<=[.!?]["”]?)(\s+|<br\s*\/?>)(?=(?:<[^>]+>)*[A-Z0-9"“✓✅])|(<br\s*\/?>)/).filter((p) => p !== undefined).map((part) => {
    const text = part.replace(/<[^>]+>/g, '').replace(/&nbsp;|\s+/g, ' ').trim();
    if (!text) return part;
    if (isPraise(text)) { changed = true; return (part.match(/<[^>]+>/g) ?? []).join(''); }
    if (SELF.test(text.replace(GENERIC, ''))) {
      const t = part.replace(/>([^<]+)|^([^<]+)/g, (m) => m.replace(TRIM, ''));
      if (t !== part) changed = true;
      return t.replace(/^((?:<[^>]+>)*)([a-z])/, (_m, a, b) => a + b.toUpperCase());
    }
    return part;
  }).join('');
  return changed ? out.replace(/<(strong|em|b|i|a|span)\b[^>]*>\s*<\/\1>/g, '').trim() : inner;
}

// Client stories and "success" case studies cannot be verified, so the whole section goes.
const STORY = /^(?:[IVXL]+\. )?Case Stud(?:y|ies)(?: \d+)?\b.*(?:Success|Bail|Bigamy|Plea|Innocent)|Successful (?:Criminal Defense|Bail|Quashing)/i;
const text = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function dropStories(html: string) {
  let level = 0;
  return html.split(/(?=<h[1-6]\b)/).filter((part) => {
    const m = part.match(/^<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/);
    if (!m) return true;
    if (level && +m[1] > level) return false;
    level = STORY.test(text(m[2])) ? +m[1] : 0;
    return !level;
  }).join('').replace(/<li\b[^>]*>(?:(?!<\/?li\b)[\s\S])*?<\/li>/g, (li) => (STORY.test(text(li)) ? '' : li));
}

const GONE = '\u0000';

export function dropSelfPraise(html: string) {
  let out = dropStories(html).replace(/(<(p|li|h[1-6])\b[^>]*>)((?:(?!<(?:p|li|h[1-6]|ul|ol|table|div)\b)[\s\S])*?)(<\/\2>)/g, (m, open, tag, inner, close) => {
    const next = cleanBlock(inner);
    if (next === inner) return m;
    return next.replace(/<[^>]+>|&nbsp;|\s/g, '') ? open + next + close : GONE;
  });
  // A question whose answer was removed goes too.
  out = out.replace(/<(h[2-6]|p)\b[^>]*>(?:(?!<\/\1>)[\s\S])*?\?\s*(?:<\/(?:strong|b)>\s*)*<\/\1>(?:\s|\u0000)*\u0000(?:\s|\u0000)*(?=<h[1-6]|<p\b[^>]*>(?:\s*<(?:strong|b)>)*(?:Read More|[^<]{0,150}\?)|$)/g, '')
    .replaceAll(GONE, '');
  // Empty lists, then headings left with nothing under them.
  for (let prev = ''; prev !== out; ) {
    prev = out;
    out = out.replace(/<(ul|ol)\b[^>]*>\s*<\/\1>/g, '')
      .replace(/<h([2-6])\b[^>]*>(?:(?!<\/h\1>)[\s\S])*<\/h\1>\s*(?=<h([2-6])\b|$)/g, (m, a, b) => (b && +b > +a ? m : ''));
  }
  return out;
}

export function neutralSummary(text: string) {
  return text.split(/(?<=[.!?])\s+/).filter((s) => !isPraise(s)).join(' ');
}
