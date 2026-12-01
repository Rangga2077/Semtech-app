# Curriculum

## Structure

Track → module → lesson. The eight tracks and their syllabus topics live in
`src/data/curriculum/tracks.ts`; authored modules and lessons in `src/data/curriculum/structure.ts`
and `src/data/curriculum/lessons/`.

## Status

24 complete beginner lessons, three per track:

| Track | Module | Lessons |
| --- | --- | --- |
| T01 Engineering Fundamentals | Electrical basics | Units and measurement · Charge, current and voltage · Resistance and Ohm's law |
| T02 Mechanical Engineering | Machine elements | Components and actuators (torque) · Bearings and gears · Seals and pneumatics |
| T03 Vacuum Technology | Vacuum fundamentals | Atmospheric pressure and vacuum · Units, ranges and gauges · Rotary vane and dry pumps |
| T04 Semiconductor Manufacturing | From silicon to transistors | Semiconductors and doping · Sand to wafer and the process loop · The MOSFET |
| T05 Electrical Control and Automation | Sensing and switching | Sensors and actuators (4–20 mA) · Relays and contactors · Analog and digital signals |
| T06 Troubleshooting and Reliability | Maintenance and root cause | Preventive and corrective maintenance · RCA, 5 Whys, fishbone · MTBF, MTTR, availability |
| T07 Engineering Data and Python | Python and SQL for equipment data | Reading and summarising logs · NumPy and pandas · SQL for equipment logs |
| T08 Career Preparation | The equipment engineering profession | Engineering roles · Field service engineer's job · Technical Chinese (Traditional + Pinyin) |

Remaining syllabus topics in every track are listed as "upcoming topics" on each track page.
Code samples were executed before publishing (Python standard library and SQLite); the pandas
snippet was checked by reading, as pandas is not installed on the authoring machine.

## Lesson format

Every lesson is a `Lesson` object (`src/features/curriculum/types.ts`) with all of:

introduction · learning objectives · beginner explanation (paragraphs, headings, analogy / note /
safety callouts, SVG diagrams, process-flow diagrams, code samples, Chinese vocabulary tables) · technical terminology · equations (with variable tables) · worked
examples · semiconductor applications · common mistakes · practice exercises (hint + solution) ·
knowledge check · summary · references.

Equations are required in T01–T05 and included elsewhere where relevant (the section is hidden when
empty). Every text is `{ en, id }`, written with `t(english, indonesian)`. `tests/unit/curriculum.test.ts`
fails the build if a lesson misses a section, has an empty translation, an out-of-range answer
index, a non-HTTPS reference, or claims a topic outside its track's syllabus.

## Writing rules

- Explain from first principles; define every term before using it.
- Original wording only: summarise and link to sources, never copy them.
- Low-voltage examples only (≤ 12 V for hands-on practice); never instructions for mains,
  high-vacuum servicing or unsupervised maintenance. Use a `safety` callout where relevant.
- Keep standard engineering terms in English inside Indonesian text where that is normal
  practice (seal, chamber, controller, troubleshooting).
- Values must be real and stated with units. Note uncertainty instead of inventing figures.
- References: open the URL and confirm it loads the cited page before setting `verifiedOn`.
  (A Khan Academy link was dropped in Phase 2 because it now redirects to a general archive.)

## Diagrams

React SVG components in `src/components/learning/diagrams/`, registered by id in `index.tsx`.
Colours come from theme tokens (`var(--accent)` …) so diagrams work in dark and light mode.
Each takes `locale` for its labels; the caption lives in the lesson content.

## Adding a lesson

1. Create `src/data/curriculum/lessons/<track>-<slug>.ts` exporting a `Lesson`.
2. Add it to a module in `structure.ts` (create the module if needed).
3. Add any new diagram id to `DiagramId` and register its component.
4. `npm run db:seed:generate`, then run `supabase/seed.sql` in Supabase.
5. `npm run check`.
