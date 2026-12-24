import { neutralHtml } from './neutral';
import lineEdits from './line-edits.json';
import overrides from './overrides.json';
import type { Item } from './content';

// Editorial fixes applied on top of the generated JSON, so re-running the migration scripts keeps them.
const META = overrides as Record<string, { title: string; description: string }>;
// Retired: /best-law-firm/ is a promotional page and /blog/ is an old index. Both 301 in public/_redirects.
export const RETIRED = new Set(['/best-law-firm/', '/blog/']);

const PROMO = /\b(best|top|leading|experts?|no\.? ?1|renowned|reliable|senior)\b/i;
const OTHER_SITES = 'https?:\\/\\/(?:www\\.)?(?:rajendralawoffice|lawyerchennai)\\.com';
const EMAIL = 'criminaladvocate.in@gmail.com';

function cleanHtml(html: string, title: string) {
  return (
    html
      // promotional sign-off blocks ("call us 24/7", "free consultation") at the end of a page
      .replace(/<h5>\s*Qualified Legal Attorneys[\s\S]*Get Your First Consultation FREE![\s\S]*$/i, '')
      // FAQ entries about fees and payment modes, and the old anticipatory bail provision
      .replace(/<h6[^>]*>\s*(?:I Need a Quote|What Are the Payment Methods|How to Choose the Right Lawyer office)[\s\S]*?(?=<h6)/g, '')
      .replace(/under Section 438 of the 1973 Code of Criminal Procedure\.\s*(?=Anticipatory bail may be granted)/g,
        'under Section 482 of the Bharatiya Nagarik Suraksha Sanhita, 2023 (formerly Section 438 of the Code of Criminal Procedure, 1973). ')
      // the other firm's sites, name and mail addresses
      .replace(new RegExp(`<li>(?:(?!<\\/li>)[\\s\\S])*?href="${OTHER_SITES}(?:(?!<\\/li>)[\\s\\S])*<\\/li>`, 'gi'), '')
      .replace(new RegExp(`<a\\b[^>]*href="${OTHER_SITES}[^"]*"[^>]*>([\\s\\S]*?)<\\/a>`, 'gi'), '$1')
      .replace(/rajendralawoffice@gmail\.com(\s*\|\s*sarav@lawyerchennai\.com)?/gi, EMAIL)
      .replace(/sarav@lawyerchennai\.com/gi, EMAIL)
      .replace(/Rajendra Law Office(?: LLP)?(?: Panel)?/g, 'Rajendra Criminal Law Firm')
      .replace(/href="\/best-law-firm\/"/g, 'href="/best-criminal-advocates-chennai/"')
      .replace(/alt="([^"]*)"/g, (m, alt: string) => (PROMO.test(alt) ? `alt="${title.replace(/"/g, '&quot;')}"` : m))
  );
}

// Internal links that quote a retitled page's old heading get the new one.
const retitleLinks = (html: string) =>
  html.replace(/(<a\b[^>]*href="(?:https:\/\/criminaladvocate\.in)?(\/[^"#?]*\/)(?:\?[^"]*)?"[^>]*>)([^<]*)(<\/a>)/g, (m, open, path, text, close) =>
    META[path] && PROMO.test(text) ? open + META[path].title + close : m);

// Hand-written rewrites for the few lines the word rules cannot reach.
function editLines(path: string, html: string) {
  return ((lineEdits as unknown as Record<string, [string, string][]>)[path] ?? []).reduce((h, [from, to]) => h.split(from).join(to), html);
}

export function cleanup(item: Item): Item {
  const o = META[item.path];
  const title = o?.title ?? item.title;
  return {
    ...item,
    title,
    seoTitle: o ? '' : item.seoTitle,
    description: o?.description ?? item.description,
    html: editLines(item.path, neutralHtml(retitleLinks(cleanHtml(item.html, title)))),
    image: item.image && PROMO.test(item.image.alt) ? { ...item.image, alt: title } : item.image,
    tags: item.tags?.filter((t) => !PROMO.test(t)),
  };
}
