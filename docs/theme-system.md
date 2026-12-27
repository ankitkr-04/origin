# The Thermal Theme System

Thermal is the design system of this site. Cold colours are for structure, warm colours are for what needs attention.

## The law of thermodynamics

Cold is the resting state; heat is attention. Most of the interface stays cold. At rest, fire marks only the few things that should be noticed: one molten phrase, the primary button, links and small labels. Everything else warms up on hover, press or focus.

Timing is purposefully asymmetric to mimic physics:
- **Ignition** is fast (~180ms)
- **Cooling** is slow (~450ms)

## The thermal palette

Fire is the primary accent for buttons, CTAs, and key hovers. Ice is used sparingly for hairline borders, monospace readouts, and structural tints. 

| Token | Hex | Role |
|---|---|---|
| `void` | `#04070d` | Deep background |
| `abyss` | `#0a1120` | Surface background |
| `floe` | `#101a2c` | Raised surface |
| `polar` | `#eaf3ff` | Primary text |
| `mist` | `#94a6c2` | Secondary text |
| `faint` | `#7788a5` | Labels and dates. The darkest grey that is still readable (4.5:1) on every surface |
| `ice` | `#7dd3fc` | Cold interactive tint |
| `plasma` | `#c084fc` | Transition color |
| `ember` | `#ff6b3d` | Primary heat accent |
| `flame` | `#ffb454` | Secondary heat accent |

**The Seam:** A core linear gradient passing from ice to ember. It explicitly routes through violet (`plasma`) to avoid generating a muddy orange-blue interpolation.

## Temperature typography

The system uses three fonts: **Archivo** for display and headings, **Geist** for body copy, and **Geist Mono** for telemetry readouts. Archivo is a variable font used in three styles, set through its width (`wdth`) and weight axes:

- **Frozen (`.type-frozen`):** Expanded width (125%), light weight (~215), and wide tracking (0.13em) in uppercase.
- **Cool (`.type-cool`):** Width 118%, weight 240, sentence case. For the large headlines.
- **Molten (`.type-molten`):** Condensed width (62%), heavy weight (850), italicized, and masked with an ember gradient for intense emphasis. Use a maximum of one molten phrase per screen.

## Motion grammar and transitions

- **Page transitions:** Navigating quenches the outgoing page (blurring and desaturating over 400ms) and kindles the incoming page (thawing and brightening over 650ms).
- **Terminal window:** Igniting open creates a warm inner flare that settles into a frost border. Closing freezes it shut in 240ms.
- **Buttons:** The primary **Ignite** button features a dark ember core that blooms warmth on hover. Clicking triggers a quick "fire" shockwave with sparks. The secondary **Frost** button casts an "ice" shockwave with crystal sparks.
- **Links:** Inline links feature a melt-underline interaction.
- **Endless motion:** Pulsing dots stop after a few seconds. A scene that goes on by itself beside text needs a pause control: small and quiet, but visible without hover, because phones have none. With reduced motion, one rule in `globals.css` switches every CSS animation off.

## Readability

- Text over a 3D scene stands on a dark band: `.text-scrim` around a text block, `.text-scrim-section` for a whole section. Change the band, not the scene. A band must fade out at both ends, or its edge shows as a straight line.
- On a phone, the scenes of Home and Contact lie behind the text. There the shade is light and `.text-halo` darkens only the space around the letters.
- The smallest text is 12px (`text-xs`). Colours need 4.5:1, large headings 3:1.
- Look at every change at 360, 768 and 1440 px, and at 1060 x 1920: that is a phone that shows the desktop site. The `tall:` variant in `globals.css` is for such windows. The home page has two columns from 1024 px.
- A hover glow (`.warm-card`) sits on the element that has the card's size and round corners, or its edges show as straight lines.

## Interactive 3D and blueprints

- **Home, the commit log:** The headline as a picture. Streams arrive at once from one side, one bright point decides, some streams lose and turn away, and what leaves is one ordered log that cools from ember through violet to ice. The log surrounds the status card (`data-log-anchor`), and the bright point stands on the card's middle axis; on a phone it stands in the free space beside the main button (`data-sun-anchor`). On scroll it leaves with the card, gets dimmer and sinks to a flat horizon behind the other sections. With reduced motion it is a still picture that scrolls away with the page.
- **Contact, the signal globe:** "Based in India. Building for anywhere." The same blocks form the land, the same bright point stands on India, and signals go out over the globe. It sways and never spins, so India stays in sight.
- **About and Projects, the forge:** One heap of about a thousand blocks on a wheel. The bright point is the hammer: three strikes make one project into the next, and one glowing part with a short note says what that project is about. On About it goes on by itself through six projects; the only control is one quiet pause icon. On a phone it first glows behind the text (`.forge-behind`), so that the first screen shows it, and comes to the front in its own place below the text. On Projects the visitor drives it: the project that crosses the middle of the window lies on the wheel, and the light behind it goes from ember through violet to ice.
- **A new project needs a piece:** Add its slug, note and shape to `src/lib/forge/more-works.ts`; a test fails until every project has one. The note repeats a fact from the project's own texts. `picture()` turns rows of signs into blocks.
- **Projects page, layout:** Every project keeps its full text: status, stack, numbers with proof, links, summary and highlights. On a wide screen the texts lie over the left edge of the wheel, but never over the bright piece. On a phone the stage takes the upper third and stays there while the texts pass below it; there it stops drawing once a piece has cooled.
- **Rules for these scenes:** They share `thermal-shaders.ts` (colours, light trails, bright point) and `thermal-stage.tsx` (canvas, camera, geometry). All movement is calculated on the graphics card from one clock. No lights, no glass, no post-processing: at most four draw calls. Every trail ends exactly in the bright point, and the bright point always has a visible reason for its place. The camera's middle is moved with `aim()`; a group beside the middle would be distorted by perspective.
- **Earlier scenes, kept as a backup:** For the glass shards, put `<GlassShardsCanvas />` in `src/app/page.tsx` in place of the element around `<CommitLogCanvas />`. For the ribbon, put `<GlobalCanvas />` first in `src/app/contact/page.tsx` and `<StrataCanvas />` in place of `<SignalGlobeCanvas />`. Delete the scenes that are not used once the choice is final.
- **Canvas setup:** Each scene has its own canvas and is mounted only on its page. After a change, switch quickly between home and contact: earlier setups flickered.
- **Block scenes:** The commit city on About and the write-ahead log on the StrataDB page are built from plain blocks (`block-stage.tsx`), seen from above without perspective. Hot is new or busy, blue is stored or quiet, and a cooling block passes through violet. They draw frames only while something moves.
- **SVG Blueprint:** The about page has a faint CPU schematic behind its text.
- **Loading:** There are no route-level loading files, because they clash with the page transitions.
