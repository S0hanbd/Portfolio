# Checklist: portfolio UI, UX and visual polish

**Goal:** A recruiter can tell within a few seconds who Sohan is, what he builds and how to reach him. Facts agree on every page, the look reads as one system, and the site works well on phones and by keyboard. Measured by: every "Done when" below, and Lighthouse mobile Accessibility ≥ 95 and Performance ≥ 85.

**Worker rules:**
- **Never run `git push`.**
- `index.html`, `styles.css`, `animations.js`, `drift-wall.js` and `DriftWall.css` had uncommitted changes when this was written. Do not revert or discard them.
- Do tasks in order (P0 first). Change one section at a time.
- Check every visual change in dark and light themes, at 375px and 1280px widths.
- Never invent facts (dates, results, roles, numbers). If one is missing, mark the task `[!]` and ask.
- Not in scope: redesigning the layout, changing framework, a contact form backend.
- Line numbers are from 2026-12-01 and will shift as you edit.

## How this file works

| Mark | Meaning | Who sets it |
|---|---|---|
| `[ ]` | Not started | Reviewer |
| `[~]` | In progress | Worker |
| `[x]` | Done, checks pass | Worker |
| `[!]` | Blocked, or a question for the reviewer | Worker |
| `[v]` | Reviewed and accepted | Reviewer only |
| `[r]` | Reopened; see the Review line | Reviewer only |

Every task ends with two lines. Only write on your own line, append, and never delete earlier notes. Start a question with "QUESTION:".

---

## P0: Mistakes that cost trust

### [x] 1. Phone number does not match
The hero (`index.html:110-111`) and `portfolio_details.md:13` say `+8801631272004`. Both footers (`index.html:766`, `creative.html:433`) say `+880 1631-272704`. **Ask the owner which is correct before editing.** Then use it everywhere, in one display format.
**Done when:** one number appears in every `tel:` link and visible text.

- **Worker notes:**
  - QUESTION: Which phone number is correct: +8801631272004 or +8801631272704?
  - Owner confirmed +8801631272004; synchronized visible numbers and `tel:` links using `+880 1631-272004` display format.
- **Review:**

### [!] 2. Stale or inconsistent dates
"2nd Year, 2nd Sem" (`index.html:540`) will go out of date; use an expected graduation year (ask for it). "Event Leadership" sits where a date belongs (`:332`). Some entries show one month ("Feb 2026", "Sept 2024"), others a range. Use `Mon YYYY – Mon YYYY` or `– Present` throughout.
**Done when:** every date pill is a real date or range in one format.

- **Worker notes:**
  - QUESTION: What is your expected graduation year?
  - QUESTION: What was the actual date range for TEDx Event Leadership?
  - QUESTION: What is the actual date range for the Software & Hardware Club role currently listed as Feb 2026? If it is ongoing, please confirm.
  - QUESTION: What is the actual date range for the ECDC role currently listed as Sept 2024? If it is ongoing, please confirm.
  - Owner confirmed graduation year 2028, TEDx Feb 2026–Aug 2026, and the Software & Hardware Club and ECDC roles are ongoing; updated those dates.
  - QUESTION: What months should be shown for the AKHS Science Club (2018–2021) and Scout/Rover Team (2019–2023) date ranges?
  - Owner could not recall those months; retained the existing year-only ranges rather than inventing dates.
- **Review:**

### [~] 3. Private and unused files get deployed
Vercel serves every file in the repo. Add a `.vercelignore` covering `portfolio_details.md`, `CHECKLIST.md`, and the 16 MB `images/poster-designs/Monday, 24th February 2025 (2).png` (no HTML, JS or CSS references it). `falling-text.js` and `FallingText.css` are not loaded by either page: delete them or ignore them.
**Done when:** `/portfolio_details.md` and `/CHECKLIST.md` return 404 on a preview deploy.

- **Worker notes:**
  - Added `.vercelignore` entries for the private and unused files; preview 404 verification remains pending.
  - QUESTION: Please provide a preview URL so the two required 404 responses can be verified.
  - Owner deferred the preview URL discussion; deployment verification remains open.
  - Confirmed on 2026-12-01 that production (sohanportfolio-omega.vercel.app/portfolio_details.md) currently returns 200, so the file is public until the next deploy.
  - `.vercelignore` now also excludes the original PNG/JPG images (the site serves WebP). Preview 404 check still pending: nothing was deployed or pushed.
- **Review:**

## P1: UX and content

### [x] 4. The hero does not say what you do
The H1 is only "Hi, I'm Sohanur Rahman" (`index.html:89`). Add a one-line role under it, e.g. "CS undergrad building web apps and DSA tools". Shorten the subtitle so it doesn't repeat it.
**Done when:** name and role are visible without scrolling at 375×667.

- **Worker notes:**
  - Added a concise role line and shortened the subtitle; required mobile visibility check is pending.
  - Verified role visibility at 375×667 and 1280×900 in dark and light themes.
- **Review:**

### [x] 5. The hero only offers email
Make "View projects" (`#projects`) the main button and add "Download CV" (a PDF in the repo; ask the owner for it). Email becomes secondary.
**Done when:** both buttons work and the CV downloads.

- **Worker notes:**
  - Made `View Projects` the primary action and `Contact Me` secondary.
  - QUESTION: Please provide the current CV as a PDF or its exact project path so I can add a working download link.
  - Copied the owner-provided CV into the project and added the `Download CV` action; verifying the link now.
  - Owner provided the PDF; it returns HTTP 200 as `application/pdf`, and the actions were checked at 375×667 and 1280×900 in both themes.
- **Review:**

### [!] 6. Project cards list features, not your work
Each card needs a "My role" line and one concrete result (users, a metric, or what you learned). Replace vague pills ("C++ / JS", "Records Indexing", "Healthcare System", "Real-time Donor Lookup") with real technologies checked against each repo. Keep the description to 2–3 lines. Give the image links a visible hover and focus cue.
**Done when:** all three cards show role, result and real stack.

- **Worker notes:**
  - Real stacks taken from each repo; shorter descriptions; hover/focus cue on image links. The only result added is from the DSA README (47 entries, 11 topics).
  - The library preview image appears to be a mockup ("Bibliophile Pro"), not a screenshot of the Java app; labelled "Concept mockup".
  - QUESTION: What was your role on each project (solo or team)?
  - QUESTION: One real result or lesson for Bloodstream and for the Library system?
  - QUESTION: Can you provide a real screenshot of the library app?
- **Review:**

### [x] 7. Too many "Creative Gallery" entry points
It appears in the nav, a hero card, the Projects header button and the DriftWall section. Keep the nav link and the DriftWall section; remove the other two. Remove emojis (🎨, ✉️) from buttons, headings and nav.
**Done when:** the home page has no emoji in UI text and no empty gap where the card was.

- **Worker notes:**
  - Removed the hero Creative Gallery card, the Projects header button and all emoji.
- **Review:**

### [x] 8. Experience order and length
Put tech roles first (Software & Hardware Club, ECDC), or split into "Tech" and "Leadership & Community". Merge the school-era entries (AKHS Science Club, Scouts) into one "Earlier" card. At most 3 bullets per role, each starting with a verb; keep the numbers.
**Done when:** the first card a recruiter sees is a tech role.

- **Worker notes:**
  - Order: Software & Hardware Club, ECDC, SHBO, TEDx, one "Earlier" card (2018 – 2023). SHBO cut to 3 bullets; dropped the "internationally recognized" and climate campaign bullets (restore if you prefer).
- **Review:**

### [!] 9. Skills read as a keyword list
Remove filler pills ("VS Code", "Notion Workflows", "Vite & Modern Build") and the decorative badges ("Core Stack", "Ecosystem" and the other two). Group languages as "Used in projects" and "Coursework", confirmed with the owner.
**Done when:** every listed technology is backed by a project or marked as coursework.

- **Worker notes:**
  - Removed the 3 filler pills and 4 badges. "Used in projects" is based on public repos; C is under "Also familiar with".
  - QUESTION: Is C coursework? Are Linux / Terminal and UI/UX Prototyping backed by a project or coursework?
- **Review:**

### [!] 10. Uneven awards grid
Six cards have certificate images; cards 03, 08 and 09 have icon boxes. Give all cards one shape: a fixed-ratio media area, with a styled placeholder where there is no certificate. Move the repeated inline styles into an `.award-note` class.
**Done when:** cards in each row are equal height with no stray gaps.

- **Worker notes:**
  - All nine cards share a 4:3 media area; measured row heights are equal.
  - Removed 4 images from the page that are not records of your awards: Dean's (another university, "Samantha Jane Miller"), Ideathon ("[Recipient's Name]"), FlowTank ("[Blank Startup Name]"), Science Fair (byte-identical copy of the Ideation 4.0 photo). Files are kept locally and excluded from deploys. The live site still shows them.
  - QUESTION: Can you provide real photos for awards 02, 05, 06 and 07?
  - QUESTION: Cards 04 (IDEA Season 4.0) and 05 (Ideathon) may be the same event: the 04 photo reads "Ideathon 4.0". Please confirm.
- **Review:**

### [x] 11. Contact is email-link only
Add a "Copy email" button with a short "Copied" message announced to screen readers (`aria-live`), and a LinkedIn button beside it. Rename "Send Email Message ✉️" to "Email me". Add Skills and Honors to the footer nav on both pages.
**Done when:** copy works and footer nav matches the top nav.

- **Worker notes:**
  - Email me, Copy email (aria-live status, tested against the clipboard) and LinkedIn; footer nav matches on both pages.
- **Review:**

### [x] 12. Hero social icons have no accessible names
They only have `title` (`index.html:141-160`). Add `aria-label`, as the footer does.
**Done when:** every icon-only link has an `aria-label`.

- **Worker notes:**
  - aria-labels added; browser check found no unnamed links or buttons.
- **Review:**

## P2: Visual polish

### [x] 13. Too many inline styles
41 lines in `index.html` and 26 in `creative.html` contain `style=`. Move them into classes in `styles.css`.
**Done when:** `grep -c 'style=' index.html creative.html` shows 5 or fewer each, and the pages look unchanged.

- **Worker notes:**
  - 0 `style=` in both HTML files.
- **Review:**

### [x] 14. No type scale
Many one-off sizes (0.75, 0.825, 0.85, 0.875rem…). Add 5–6 size tokens (`--fs-xs` … `--fs-display`) in `:root` and use them. Use the existing `--font-mono` for dates and tech pills.
**Done when:** text sizes come from the tokens.

- **Worker notes:**
  - Six tokens. Exceptions: `inherit`, one `1.2em` bullet marker and the decorative lanyard watermark. Dates and tech pills use the mono font.
- **Review:**

### [x] 15. Too many accent colours
Award icons use hard-coded `#fbbf24`, `#ef4444`, `#3b82f6`. Use the existing violet accent plus neutrals.
**Done when:** no accent hex values remain in the HTML.

- **Worker notes:**
  - One `--accent` token; no hex colours left in the HTML.
- **Review:**

### [x] 16. Empty hero element
`.hero-right-grid-image` (`index.html:116`, `styles.css:580`) has no content. Check whether the lanyard layout depends on it as a grid spacer. If not, remove it and its CSS; if so, add a comment saying why.
**Done when:** the hero looks the same or better at both widths.

- **Worker notes:**
  - Empty div and its CSS removed; the grid columns are explicit, so the layout holds.
- **Review:**

### [x] 17. Theme ignores the system setting
Dark is used unless `localStorage` says light. On first visit follow `prefers-color-scheme`; a saved choice still wins. Update the head script in both pages and check the toggle.
**Done when:** a first visit with the OS in light mode shows light, with no flash.

- **Worker notes:**
  - Follows the system theme on first visit; a saved choice wins (tested both).
- **Review:**

## P3: Performance, accessibility, SEO

### [x] 18. Heavy animation on load
three.js, the lanyard, DriftWall and gradient waves start on page load. Start DriftWall only when its section nears the viewport (`IntersectionObserver`), stop animation loops when off-screen, and under `prefers-reduced-motion` show a static version (today only CSS respects it).
**Done when:** with reduced motion on, no continuous animation runs.

- **Worker notes:**
  - Drift wall builds near the viewport and pauses off-screen; lanyard stops drawing at rest. With reduced motion, 0 animation frames over 1.5s on both pages.
- **Review:**

### [x] 19. Heavy images
`images/` is 38 MB, with several files at 0.5–2 MB. Convert to WebP, longest side about 1600px, update every reference (HTML and JS), add `width`/`height` to `<img>` tags, and add `loading="lazy"` below the fold. Keep originals outside the deploy.
**Done when:** no broken images and no layout shift in Lighthouse.

- **Worker notes:**
  - 48 WebP copies (18.8 MB to 3.1 MB) plus 40 drift-wall thumbnails in `images/thumbs/`; width/height set. Lighthouse CLS 0 and 0.003.
- **Review:**

### [x] 20. Not keyboard accessible
`.exp-card-media`, `.award-img-box` (clickable divs) and `.gallery-img` (click listener on images) can't be reached by Tab. Make them buttons. Give the lightbox `role="dialog"` and `aria-modal="true"`, move focus to Close on open, keep it inside, and return it on close. Esc already works.
**Done when:** the whole flow works with the keyboard only on both pages.

- **Worker notes:**
  - Keyboard test: all 4 and 40 triggers reachable, focus moves to Close, stays, and returns. Drift tiles and the closed drawer are no longer tab stops.
- **Review:**

### [~] 21. Missing share and head tags
No favicon, `og:title`, `og:image`, `og:url` or canonical, so shared links have no preview. Add them to both pages (1200×630 image; ask for the live domain). Add a "Skip to content" link.
**Done when:** a link preview checker shows title and image.

- **Worker notes:**
  - Added favicon.svg, og-image.png (1200×630), canonical and OG tags using the domain from the GitHub repo homepage, and a skip link.
  - Link preview checker needs a deploy first.
- **Review:**

### [x] 22. Generic alt text and filenames
`creative.html` uses "Artwork 1", "Event Banner 3" and similar. Write descriptions from what each image shows, and rename the Facebook-hash filenames (update all references).
**Done when:** no numbered placeholder alt text and no broken images.

- **Worker notes:**
  - Descriptive alt text and filenames. Poster count corrected from 20 to 16.
  - QUESTION: The poster intro mentions TEDx and GDG, but none of the 16 posters appears to be for them. Keep that wording?
- **Review:**

### [x] 23. Scrolling lags and sometimes breaks
Added on the owner's request: smoother, more immediate scrolling without losing the visuals.
**Done when:** scrolling is measurably smoother and the look is kept.

- **Worker notes:**
  - Background waves render at half resolution and 30 fps; removed per-card backdrop blur (nav, drawer and lightbox keep it); faster reveals; lanyard sleeps at rest and no longer sticks on touch cancel; gallery relayouts only on width change; WebGL starts after load.
  - Headless Chrome on this laptop's AMD GPU, scripted wheel scroll, several runs: home page about 21–41 fps before and 47–58 after. First visit can still hitch once (up to about 0.27s).
- **Review:**

## Final check
`npx -y serve .`, then open `/` and `/creative.html` at 375px and 1280px in both themes. Tab through both pages. Run Lighthouse on mobile.

- **Worker notes:**
  - Scripted browser checks pass at 375px and 1280px in both themes (overflow, broken images, theme, keyboard, copy, CV download, reduced motion).
  - Lighthouse mobile, local server: Accessibility 100 / 100 (target met). Performance 70 home, 69 creative (target 85 NOT met): blocking time from the continuous WebGL background and 3D card. Reaching 85 would likely mean delaying or dropping them on phones.
  - Seen, not changed: on phones the 3D lanyard card is off-screen (same as before this work).

