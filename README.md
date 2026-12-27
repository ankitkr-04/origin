# Origin

The source of [ankitkr.dev](https://ankitkr.dev), the portfolio of Ankit Kumar, a full-stack engineer who works mostly on backends. It shows projects with their design decisions, experience, skills, resumes and live coding statistics.

![Home page: the headline "I build backends that stay correct when everything happens at once" beside a status card. Sparks fly to one bright point above the card and leave it as a ring of blocks around the card, which cools from orange to blue](docs/home.webp)

Press `Ctrl K` (or `Cmd K`) on the site for a small terminal. `help` lists the commands, `status` shows the running commit and how fast the database answers, and `ask <question>`, or just the question, answers in plain words from the facts on the site. From a real terminal, `curl -L ankitkr.dev` prints a text card.

On About and Projects, one heap of blocks is forged into a different piece for each project. About goes through six of them by itself. On Projects, scrolling drives it: the piece on the wheel belongs to the project you are reading.

## Built with

Next.js 16 (App Router, Cache Components) and React 19 with the React Compiler, TypeScript, Tailwind CSS 4, PostgreSQL on Neon through Drizzle ORM, and three.js for the 3D scenes. It runs on Vercel.

## Run it

You need Node.js 22 or newer (tested with 26), pnpm 12 and a [Neon](https://neon.com) project. Another PostgreSQL server does not work without changes, because the driver talks to Neon over HTTP.

Create a new database in Neon with a name that ends in `_dev`, for example `origin_dev`. The seed script refuses other names, so that it cannot write to a live database by mistake.

1. Get the code:

   ```bash
   git clone https://github.com/ankitkr-04/origin.git
   cd origin
   pnpm install
   ```

2. Copy the example settings and put the address of your database into `DATABASE_URL`:

   ```bash
   cp .env.example .env
   ```

3. Create the tables, fill them and start:

   ```bash
   pnpm exec drizzle-kit migrate
   pnpm seed
   pnpm dev
   ```

The site is now at [localhost:3000](http://localhost:3000).

### Settings

Only `DATABASE_URL` is required. [`.env.example`](.env.example) lists them all.

| Variable | What it does | Without it |
|---|---|---|
| `DATABASE_URL` | Neon connection string | Every page and the build fail |
| `GITHUB_PERSONAL_ACCESS_TOKEN` | Reads the contribution calendar | The GitHub numbers and the heatmap are hidden |
| `REVALIDATE_SECRET` | Protects `/api/revalidate` | That route refuses every request |
| `GEMINI_API_KEY` | Words the answers of `ask` in the terminal | `ask` shows the closest facts instead |
| `ASK_MODELS` | Models for `ask` in the order they are tried, separated by commas | The list in `src/lib/env.ts` |
| `NEXT_PUBLIC_SITE_URL` | Address used in the sitemap and in link previews | `https://ankitkr.dev` |
| `ENABLE_WEB_VITALS_ATTRIBUTION` | `true` turns on detailed loading measurements | Off |

### Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build`, then `pnpm start` | Production build, then serve it |
| `pnpm lint` | Check the code with Biome |
| `pnpm test` | Unit tests |
| `pnpm test:browser` | Browser tests with accessibility checks, against the production build. Needs Chrome |
| `pnpm format` | Format the code with Biome |
| `pnpm seed` | Write the content to the development database |

If a file `.env.production` exists, a local production build uses its database. Check seeded changes with `pnpm dev`.

`pnpm install` also turns on a commit hook that runs the lint and a full build. It skips commits that only change Markdown files, and it stops when there are unstaged or new files, because the checks read the files on disk.

## Change the content

Projects, experience, skills, education and the introduction live in [`scripts/seed-data.ts`](scripts/seed-data.ts), with the projects in `seed-projects.ts` and the lessons and articles in `seed-writing.ts` beside it. The pages for each kind of job are set in [`src/lib/roles.ts`](src/lib/roles.ts). Do not edit them in the database. Headings, page descriptions and the job line on Home are in the page and component files, and the resume PDFs are in `public/resume/`. An older resume keeps the label of its role and gets an older date; `/resume` then lists it under "Earlier versions".

```bash
pnpm seed --diff          # show what would change in .env's database
pnpm seed                 # write it
pnpm seed --live --diff   # the same for the live database in .env.production
pnpm seed --live
```

The script compares every row, writes only what differs, removes what is gone and does all of it in one transaction.

A new project also needs its piece for the forge: a shape and a short note in [`src/lib/forge/more-works.ts`](src/lib/forge/more-works.ts). `pnpm test` fails until it has one.

A running site refreshes its content about every 15 days. To show a change sooner, deploy again or mark one kind of content as old. Set `REVALIDATE_SECRET` in your shell to the value the site uses, then:

```bash
curl -X POST -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  "https://ankitkr.dev/api/revalidate?tag=projects"
```

The first visit after that still gets the old page and starts the refresh; later visits get the new one. The other tags are in [`src/lib/cache-config.ts`](src/lib/cache-config.ts).

## Design choices

- **Queries are cached, not pages.** Content is tagged by kind (projects, profile, resume) and kept for days. GitHub numbers have their own tag and can refresh every hour.
- **A broken provider does not break the site.** GitHub, LeetCode and Codeforces can each fail alone. The page then hides that number, or shows an older value from the database or the rounded "300+" for solved problems.
- **The model words, code decides.** For `ask`, a model gets a short card about me and the few facts that fit the question, never the whole database. It puts them into a sentence, and code compares every number and name with those facts. If something does not match, or a model fails, the next model is asked; a slow one gets company after 2 seconds, and the first checked answer wins. If none succeeds, the facts themselves are shown. An answer is kept until the content changes, so the same question costs one request. Each visitor and each day has a limit.
- **The race lab is a state machine.** The TicketLedger page replays two people booking one seat. All steps are calculated by plain, tested functions in [`src/lib/race-lab`](src/lib/race-lab); the interface only shows them.
- **3D is never needed.** Every page works without WebGL. A scene that fails to load or crashes is replaced by a drawing, a soft glow or nothing, and the text stays.
- **The look follows one rule:** cold is the resting state, heat is attention. [The Thermal theme system](docs/theme-system.md) explains colours, type, motion and readability.

## Known limits

- The tests run by hand. Only lint, type check and build run before each commit.
- `ask` checks numbers and names, not meaning, so a wrong sentence made of the right words can pass.
- Only the 3D scene on About has a pause button. The scenes on Home and Contact keep moving unless the visitor asks for reduced motion.
- `patches/` changes React Three Fiber 9.8.2, which still uses the deprecated `THREE.Clock`. An update of that package needs a new patch, or none once it no longer creates a `Clock`.
- Tested in Chrome only. Firefox, Safari and screen readers have not been tried.

Sources and licences of the fonts, icons and logos are in [`ASSETS.md`](ASSETS.md).
