# SEO post and refresh schedule

**Planning window:** 17 December 2026–17 March 2027  
**Time zone:** Asia/Kolkata  
**Cadence:** one focused editorial release or refresh every two weeks; at most one new article in this 90-day cycle unless Search Console shows a distinct, uncovered query need.

The site already has a large article inventory. This schedule prioritizes improving existing pages and their legal accuracy over publishing for volume. It is an editorial calendar, not an automatic publisher: prepare a pull request before each due date, obtain advocate review, inspect the Cloudflare preview, and merge to `main` on the planned date. Merging to `main` triggers the production build according to the repository README.

## Calendar

| Due date | Work item | Target / query focus | Required checks before release |
| --- | --- | --- | --- |
| Thu 17 Dec 2026 | Record a fresh Search Console baseline; inspect URL indexing for the two recently refreshed pages; export query and page data together for the criminal-law and quashing landing pages. | “criminal lawyers in Chennai”; “quash criminal case” | Save 28-day and 90-day clicks, impressions, CTR and average position. No post is due this week. |
| Tue 22 Dec 2026 | Refresh the existing bail guide; retain its current URL. Remove the stale year from the visible title if the advocate confirms the guide is current. | `/the-ultimate-guide-to-bail-in-chennai-2024-2025/` — bail in Chennai, regular bail, anticipatory bail, default bail | Advocate checks current BNSS/transition references and primary sources. Add links to the distinct anticipatory and default bail explainers; do not repeat the same article under a new URL. |
| Thu 7 Jan 2027 | Update the arrest-rights guide. | `/your-rights-after-an-arrest-in-india-a-step-by-step-legal-guide/` — rights after arrest, arrest procedure under BNSS | Verify current law, explain the immediate steps in a direct answer, cite official sources, and link to the bail guide. |
| Thu 21 Jan 2027 | Update the Chennai FIR-quashing guide and check its topic/category assignment in the content data. | `/quashing-of-fir-in-chennai-a-guide-to-section-482-crpc/` — FIR quashing Chennai, Madras High Court | Advocate confirms the relationship between the legacy CrPC section reference, BNSS Section 528 and any transition issue. Keep the existing canonical URL and link to the general quashing explainer. |
| Thu 4 Feb 2027 | Refresh the NDPS bail explainer. | `/ndps-act-bail-section-37-twin-conditions/` — NDPS bail, Section 37 twin conditions | Cite the current statutory text and relevant decisions; distinguish the general rule from case-specific outcomes. Link to the bail hub. |
| Thu 18 Feb 2027 | Publish one new article only if the query-page export reveals a distinct information gap. Otherwise refresh the best existing page in that cluster. | Choose a non-branded query with at least 100 impressions in the latest 90 days, an average position around 8–20, and no suitable existing answer page. | Record the query, selected URL and reason before drafting. Do not create a near-duplicate or a city doorway page. Advocate reviews legal content and sources. |
| Thu 4 Mar 2027 | Refresh the cybercrime and online-fraud guide. | `/cybercrime-online-fraud-bns-it-act/` — cybercrime and online fraud in Chennai/India | Separate victim-reporting information from criminal-defence procedure; verify current law and official reporting links. Add links to the cybercrime topic hub and applicable arrest/bail guides. |
| Wed 17 Mar 2027 | Review the first 90 days and set the next quarter’s calendar. | Compare the target query clusters and each mapped landing page. | Compare 28-day and 90-day results with the saved baseline. Check indexing and canonical URLs. Keep, revise or replace topics based on query-page evidence; do not judge by one rank check. |

## Release workflow

1. **Before drafting:** export the query and page rows for the target page from Search Console. Check whether the question already has a suitable page and note the current URL, impressions, clicks, CTR and position.
2. **Draft or refresh:** lead with a concise answer, explain the relevant procedure and exceptions, cite primary legal sources, and link to one main guide plus closely related articles. Update the publication/modification date only when the content materially changes.
3. **Advocate review:** verify legal accuracy, jurisdiction, current statutory references and citations. Remove unsupported experience, ranking, outcome or fee claims.
4. **Technical review:** check title and description, one clear H1, canonical URL, internal links, mobile readability, page schema consistency and generated sitemap entry. Preserve existing URLs unless a separate redirect plan is reviewed.
5. **Release:** open the pull request before the due date, inspect its Cloudflare Pages preview, merge on the scheduled date, and confirm the production deployment succeeds.
6. **After release:** request indexing in Search Console if appropriate. Review page/query data after 28 days and again at 90 days; indexing requests do not guarantee indexing or ranking.

## Editorial guardrails

- The schedule is intentionally weighted toward updates; the existing site has many posts and the Search Console export showed substantial impressions for unrelated topics.
- Do not publish a new article solely to meet a date. If no distinct search need exists, use the slot to improve an existing useful page or source citations.
- Do not delete, noindex, redirect or merge traffic-bearing pages based only on the old aggregate export. Review query-to-page mapping, links and historical performance first.
- Keep the site informational and follow the advocate’s professional-conduct requirements. This calendar does not make claims about rankings or guarantee search results.
