# Demo script

A 60 to 90 second screen recording. One take is fine. Record the app, not the
editor.

## Before you hit record

1. `bun run dev`, open `http://localhost:5173`.
2. Clear the demo state: Settings (gear, sidebar footer) then **Reset**.
   You should see the three starter tasks.
3. Close Settings.
4. Click **Export JSON** in Settings. The browser saves `tasky.json` to your
   Downloads folder. Leave that folder open in a second window next to the
   browser, so the Import step does not stop to look for the file.

## Recording (in this order)

| Time | Do this | Should see |
| --- | --- | --- |
| 0:00 | Point at the sidebar and the landscape. | Sidebar lists Inbox, Today, Upcoming, Starred, Completed. |
| 0:08 | Click the add bar, type `Buy milk #errands !high`, press Enter. | Row appears with a red flag and the tag `errands`. |
| 0:16 | Type `Pay rent #home every week`, press Enter. | Row shows the repeat icon. |
| 0:24 | Click the new task's row to open the drawer. Add a subtask `check offers`. | Progress ring on the row goes to 0 of 1. |
| 0:34 | Close the drawer. Click the checkbox on `Buy milk`. | Row goes to Completed with a strike-through. |
| 0:42 | Click the `errands` tag filter. | Only tasks with that tag show. |
| 0:48 | Press `Ctrl K`, type `night`, press Enter. | Background crossfades to Night. |
| 0:55 | Press `Ctrl K`, type `export`, press Enter. | A `tasky.json` download appears. |
| 1:02 | Open `Settings`, click `Import JSON`, pick `tasky.json` from the open Downloads window. | Tasks are back, no duplicates. |
| 1:10 | Stop. | |

## After

Save the clip as `docs/demo.mp4` and keep it under 10 MB. Link it from the
README: `[Demo video](docs/demo.mp4)`.
