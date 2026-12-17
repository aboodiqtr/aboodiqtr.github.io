# Dev site business layer

The "brain" behind a personal developer website: everything about **you** (profile, skills, projects, experience) plus the **Contact me** form. No UI here; any frontend or API (Next.js, Express, React, etc.) can sit on top.

## Structure

```
src/
  models/        What things look like: Profile, Skill, Project, Experience, ContactMessage
  errors/        ValidationError, NotFoundError, ConflictError, RateLimitError
  repositories/  Interfaces for saving/loading data + in-memory versions
  services/      The business rules
  container.ts   createBusinessLayer(): wires it all together
  seed.ts        Example content (replace with your real info)
  web/           The website: server.ts (local server + API), export.ts (static site), portfolio.ts (builds the pages)
design/          The website's design (Chroma theme): page templates, theme.css, fonts, project screenshots, CV
tests/           17 tests covering the rules below
```

## What each service does

| Service | Main methods | Rules |
|---|---|---|
| `profile` | `getProfile`, `updateProfile`, `setAvailability` | name, headline, bio, email required; URLs checked |
| `skills` | `listSkills`, `getSkillsByCategory`, `addSkill`, `updateSkill`, `removeSkill` | no duplicates; sorted strongest first |
| `projects` | `listPublished({tag, tech, search})`, `listFeatured`, `getPublishedBySlug`, `listTags`, `createProject`, `publish`, `archive`, `setFeatured` | auto slug from title; drafts hidden from visitors; needs a description to publish |
| `experience` | `getTimeline`, `getWorkHistory`, `getEducation`, `getTotalYearsOfExperience`, `durationLabel` | current job first; overlapping jobs not double counted |
| `contact` | `submit`, `listInbox`, `unreadCount`, `markRead/Replied/Spam` | validation, 3 messages per email per hour, honeypot + spam words, notifies you (failure never loses the message) |
| `portfolio` | `getOverview()` | everything the homepage needs in one call |

## Use it

```ts
import { createBusinessLayer, seedExample } from "./src/index.js";

const app = createBusinessLayer({
  notifier: { notify: async (m) => console.log("New message from", m.email) },
});
await seedExample(app);

const home = await app.portfolio.getOverview();
await app.contact.submit({ name: "Sara", email: "sara@x.com", message: "Let's work together!" });
```

To use a real database later, write classes that implement the interfaces in `src/repositories/index.ts` and pass them in: `createBusinessLayer({ projects: new PostgresProjectRepository(db) })`. The services don't change.

## Run the website

```
npm install
npm start          # builds, then opens the site at http://localhost:3000
```

The page uses the Chroma theme and comes in English and Arabic (button in the header, or add `?lang=ar` to the link). It is built from the files in `design/`:

- `design/portfolio.template.html`: the home page. English text is in the HTML, and the Arabic text is in the `data-ar` attribute next to it.
- `design/404.template.html`: the "page not found" page.
- `design/theme.css`: the Chroma colours (light and dark).
- `design/fonts/`, `design/projects/` (screenshots and logos, WebP) and the CV.

`src/web/portfolio.ts` puts the fonts, theme, images and CV inside each page, so every page is one file with no other requests.

When run with `npm start`, the server also has the contact API: `POST /api/contact` runs `ContactService` (validation, spam check, rate limit) and prints new messages in the terminal. Other endpoints: `GET /api/portfolio`, `GET /api/projects/:slug`, `GET /health`.

`npm run export` writes the static `site/index.html` and `site/404.html`. Every push to `main` runs the tests, exports and deploys `site/` to GitHub Pages. On the static site the contact form opens the visitor's email app with the message filled in.

## Commands

```
npm install
npm test         # run the tests
npm run build    # compile to dist/
```
