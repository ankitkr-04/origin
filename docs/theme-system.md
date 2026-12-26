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

- **Endless motion:** Pulsing dots stop after a few seconds. With reduced motion, one rule in `globals.css` switches every CSS animation off.

## Readability

- Text over a 3D scene stands on a dark band: `.text-scrim` around a text block, `.text-scrim-section` for a whole section. Change the band, not the scene. A band must fade out at both ends, or its edge shows as a straight line.
- The smallest text is 12px (`text-xs`). Colours need 4.5:1, large headings 3:1.
- Look at every change at 360, 768 and 1440 px. The home page has two columns from 1024 px.
- A hover glow (`.warm-card`) sits on the element that has the card's size and round corners, or its edges show as straight lines.

## Interactive 3D and blueprints

- **Home scene, the commit log:** The headline as a picture. Streams arrive from everywhere at once, one point decides, some streams lose and turn away, and what leaves is one ordered log that cools from ember through violet to ice. The log winds around the status card, whose place it reads from `data-log-anchor`. All movement is calculated on the graphics card from one clock (`commit-log-shaders.ts`): three draw calls, no lights, no glass, no bloom. With reduced motion it is a still picture.
- **Earlier home scene:** The glass shards are kept as a backup in `glass-shards-scene.tsx`. To bring them back, use `GlassShardsCanvas` instead of `CommitLogCanvas` in `src/app/page.tsx`. Delete the scene that is not used once the choice is final.
- **Contact scene:** A torus-knot "Strata" ribbon.
- **Canvas setup:** Leave it as it is. A new scene must be light: no transmission, no post-processing, and no lights that come and go, because each change of their number compiles the shaders again. The home scene has its own renderer, the contact ribbon draws into a shared canvas (`global-canvas.tsx`), and each is mounted only on its page. Earlier setups flickered when a visitor switched quickly between home and contact.
- **Block scenes:** The commit city on About and the write-ahead log on the StrataDB page are built from plain blocks (`block-stage.tsx`), seen from above without perspective. Hot is new or busy, blue is stored or quiet, and a cooling block passes through violet. They draw frames only while something moves.
- **SVG Blueprint:** The about page has a faint CPU schematic behind its text.
- **Loading:** There are no route-level loading files, because they clash with the page transitions.
