# Off-page SEO checklist — Trajectory Training and Consultancy

On-page work (titles, canonicals, JSON-LD, sitemap) lives in the codebase. This document covers
the **off-page** signals that raise authority for the Karachi / Sindh / Pakistan education and
training-consultancy market. Work top to bottom; each item is independently verifiable.

Target entity: **Trajectory Training and Consultancy** — STEM lab setup, robotics / AI / IoT
programmes, and teacher training for schools. Primary market Karachi (Sindh, Pakistan); secondary
B2B buyers are school groups, campus heads and CSR/education programmes.

---

## 1. Verified citations (NAP consistency)

Publish one canonical set of details and reuse it verbatim everywhere:

- Name: `Trajectory Training and Consultancy`
- Locality / region / country: `Karachi` / `Sindh` / `Pakistan`
- Website: `https://trajectorytraining.org`
- Phone / WhatsApp and email: the values in `src/shared/site.ts` (`contact.phoneE164`, `site.email`)

Submit that exact record to:

- [ ] Google Business Profile — categories "Educational consultant", "Training centre"
- [ ] Bing Places for Business
- [ ] Apple Business Connect
- [ ] LinkedIn Company Page (Karachi HQ, industry "Education Management")
- [ ] Facebook Page + Instagram business profile (already linked from `socialChannels`)
- [ ] Local Pakistani directories: PakBiz, BusinessList.pk, Hamariweb business listings
- [ ] Education-specific directories: school directories for Karachi / Sindh private schools
- [ ] Crunchbase (organisation + Karachi location)

Rule: never vary the name, address or phone spelling between listings — inconsistent NAP is the
single most common reason local rankings stall.

## 2. Structured-data reinforcement

- [ ] Validate every live URL against the Rich Results Test and Schema Markup Validator:
      `Organization`, `Service` (schools-consultancy), `Course` (programmes), `FAQPage`, `BreadcrumbList`.
- [ ] Confirm the Google Business Profile "website" field points at the canonical apex domain
      (`https://trajectorytraining.org`, not a preview deployment).
- [ ] Keep `public/robots.txt` and `public/sitemap.xml` free of `noindex` and submit the sitemap in
      Search Console.

## 3. Search Console & analytics

- [ ] Verify the apex property (DNS or HTML-file method) in Google Search Console.
- [ ] Submit `https://trajectorytraining.org/sitemap.xml`; re-submit after each content publish.
- [ ] Verify Bing Webmaster Tools and import the Search Console property.
- [ ] Track branded vs non-branded queries: `trajectory training karachi`, `stem lab setup pakistan`,
      `robotics teacher training sindh`, `school lab consultancy karachi`.

## 4. Backlink outreach (earned links)

Aim for a handful of high-relevance links over volume. Suggested plays, in priority order:

- [ ] **Partner schools** — ask each school to add Trajectory to a "partners" or "enrichment
      providers" page (check `deploy-env-notes` / client credits for the current partner list).
- [ ] **Press / education desks** — pitch workshop coverage to Dawn, The Express Tribune, The News,
      Samaa and PakObserver education sections with a photo set from a completed programme.
- [ ] **University & incubator ecosystems** — NED, NUST, IBA and local STEM/EdTech meetups: speaker
      bios and event pages that link back.
- [ ] **NGO / CSR programmes** — any Girls-in-Tech or InnovateHER partner page (the flagship
      initiative) with a follow link.
- [ ] **Competition & event hosts** — robotics / STEM competition results pages that credit coaches.
- [ ] **Guest content** — one practical article ("How to plan a robotics lab for a Pakistani
      school") offered to an education blog, linking back to `/schools-consultancy`.

Outreach hygiene:
- Personalise the first line; reference a specific page you would link to.
- Suggest the anchor text sparingly (`Trajectory Training and Consultancy`, `STEM lab consultancy in Karachi`).
- Never buy links or use link networks — the risk to a small branded domain outweighs any short-term gain.

## 5. Social & community signals

- [ ] Keep the five profiles in `socialChannels` active and cross-linked (each bio links to the site).
- [ ] Post programme recaps with the canonical URL so shares reinforce the landing page.
- [ ] Answer questions in Karachi/Sindh education and STEM Facebook groups and WhatsApp communities
      (the group links are already in `socialChannels`).

## 6. Ongoing cadence

| Cadence | Action |
| --- | --- |
| Weekly | 1 social recap post with a site link; reply to GBQ (Business Q&A) questions |
| Monthly | 1 new insights article targeting a non-branded keyword; 2 outreach emails |
| Quarterly | Audit NAP consistency; refresh GBP photos; review link profile for lost links |
| After each publish | Re-submit sitemap; ping `/api/revalidate` if the host caches HTML |

## 7. Measurement

- Rank tracking for the non-branded keyword set in §3.
- Referring domains and top linked pages (Search Console → Links).
- Branded search volume trend as a proxy for offline word-of-mouth.
