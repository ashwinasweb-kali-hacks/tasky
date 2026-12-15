# Tasky

A calm to-do app over a full-bleed landscape: a white sidebar with search,
Smart Lists (Inbox, Today, Upcoming, Starred, Completed) and your own lists
with icons and colours, and a main column with a frosted add bar, a date
filter, a tag filter, tasks grouped by due date and a detail drawer.

Tasks have subtasks (a progress ring on the row), priority flags, coloured
tags, repeats (daily, weekly, monthly or every N days/weeks/months), notes
and a due date. Drag rows to reorder them, or drop one on a sidebar list.
⌘K / Ctrl K opens a command palette for every action and list. The footer
switches between four illustrated backgrounds (Dusk, Day, Night, Snow) with
a crossfade, and Settings has tags, JSON import/export and shortcuts. It
runs entirely in the browser; everything is saved to `localStorage`, so there
is no sign-in or database.

The live style guide is at **`/styleguide`** (also linked from the sidebar
footer and Settings): tokens, every component with its variants and states,
and the app's own task rows.

## Why I built it

I wanted a to-do app that does not nag. Most of them bury the one thing you
need today under streaks and badges. Tasky shows the tasks, groups them by
day, and gets out of the way.

I am building it as one of my projects for Hack Club PHANTOM. I did not write
the code with my own fingers. An AI coding agent (Freebuff) writes most of
the code. I decide what to build, test the app in the browser, run the tests,
and type my edits in my editor. My DEVLOG lists what I wrote and what the
agent wrote.

## License

MIT. See [LICENSE](LICENSE).

## Run it

```sh
bun install
bun run dev        # http://localhost:5173 (Vite + the Worker in workerd)
bun run build      # dist/client (assets) + dist/tasks/index.js (Worker)
```

Keyboard: `⌘K`/`Ctrl K` opens the command palette, `n` adds a task, `/`
searches, `[` shows or hides the sidebar, Space on a focused row completes it,
Enter opens it, Alt ↑/↓ moves it, Escape closes things. In the add bar,
`#tag` tags the task and `!high` / `!med` / `!low` (or `!!!`) sets priority.

## Edit it

- `src/data.ts` holds the app name, every string, the Smart List definitions
  and their empty-state copy, list icons, scenes, priorities, the date filters
  and the three starter tasks. Start there.
- **Background**: the landscape is an illustrated SVG
  (`src/components/Landscape.tsx`, generated from a seed so it never changes)
  with four palettes; `Scenery.tsx` crossfades between them. To use real
  photography, put a wide image in `public/images/` and set `BACKGROUND_PHOTO`
  in `src/data.ts` to its path, e.g. `'/images/valley.jpg'`.
- `src/app/store.ts` is the data layer: task, list, tag and prefs types, the
  reducer (repeating tasks spawn their next occurrence on completion), the
  `localStorage` key (`tasky:v2`, migrating `tasky:v1`) and which tasks each
  view shows. `normalizeState` validates saved data and imports. To sync
  across devices, replace `load`/the save effect with calls to an API route in
  `src/worker/index.ts`.
- `src/app/*` are the screens: `Sidebar`, `AddTaskBar`, `TaskView`,
  `CompletedView`, `TaskRow`, `TaskDrawer` (with `Subtasks`, `RepeatPicker`,
  `TagPicker`), `TagFilter`, `CommandPalette`, `SettingsSheet`,
  `ScenePicker`, `ListAppearance` and `dnd.tsx` (pointer drag and drop: mouse
  drags after 6px, touch after a long-press). `src/App.tsx` wires them
  together.
- `src/lib/` has dates, motion tokens, quick-add parsing and JSON import/export.
- `src/styleguide/` is the `/styleguide` page; `src/router.tsx` is the tiny
  two-route router.
- `src/styles.css` holds the design tokens.

### Tokens

| Token | Use |
| --- | --- |
| `--color-ink`, `ink-2`, `muted`, `faint` | Text, strongest to quietest (muted passes AA) |
| `--color-line`, `line-strong`, `hover`, `active` | Borders and sidebar item states |
| `--color-inbox` / `today` / `upcoming` / `starred` (+ `-2`) | Smart List hues; the `-2` is the top of each chip gradient |
| `--color-*-ink` | Text-safe (AA on white) hues for coloured labels |
| `--color-teal`, `rose`, `green`, `slate` | Extra list and tag tones |
| `--radius-field`, `radius-item`, `radius-panel` | Inputs, sidebar items, popovers |
| `--duration-*`, `--ease-*` | Motion tokens (mirrored in `src/lib/motion.ts`) |
| `--shadow-row`, `shadow-pop`, `shadow-panel` | Task rows, popovers, the drawer |
| `frost` utility | Translucent white + backdrop blur for anything over the photo |
| `text-photo` utility | White text with a soft shadow for labels on the photo |
| `hit-40` utility | Grows a small control's pointer target to 40×40 |

### Components (`src/components/`)

`IconChip` (round gradient icon), `IconButton`, `Button` (five variants, two
sizes, loading), `Checkbox` (the tick draws itself), `StarButton` (springs
on), `SearchField`, `TextInput`/`TextArea`, `SegmentedControl` (frost or
solid; sliding thumb), `Popover` (viewport-aware), `Menu` items,
`DatePicker`, `TonePicker`, `Stepper`, `DueBadge`, `TagChip`, `PriorityFlag`,
`ProgressRing`, `Kbd`, `Spinner`, `EmptyState`, `SectionLabel`, `Toast`,
`Modal`, `Drawer`, `Landscape` and `Scenery`. `useOverlay` gives every
overlay the same behaviour: focus moves in and is trapped, Escape closes only
the top one, focus returns to the trigger. Tone gradients live in `tones.ts`.
See them all at `/styleguide`.

Motion uses `motion`: rows enter with a stagger, completing a task ticks and
strikes it, then the row collapses into Completed with an Undo toast; the
sidebar animates its width; popovers, the palette and the drawer spring in;
the drag ghost tilts and shrinks over a sidebar list; backgrounds crossfade.
Everything respects `prefers-reduced-motion`.

The Worker serves `GET /api/health` (200), answers other methods there with
405 and any other `/api/*` path with a JSON 404.

## Deploy with Freebuff Sites

`deploy.json` already points at the build output. After `bun run build`, deploy
it with the `sites_deploy` tool (or the Sites API) from this directory.
