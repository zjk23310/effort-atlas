# Effort Atlas

A Super Productivity plugin that visualizes time spent and completed tasks through charts. All statistics are processed locally.

## Features

- Daily tracked time grouped by project or tag, and weekly time trends.
- Project and tag rankings and share charts.
- Cumulative tracked time and average time by day of the week.
- Completed task counts and a timeline of completed tasks.
- Estimated versus actual time for completed tasks.
- Date range, project and tag filters; click chart bars or rankings for task details.
- Use the grouped navigation buttons to open an individual chart or exploration view; selecting a project footprint opens its journey.
- Switch between Chinese and English using the button at the top of the dashboard. The preference is stored using the plugin's synced data and may sync to other devices.
- Explore all-history project footprints, sort them by recent activity, time or completed tasks, and open a project's journey with its tracked-time milestones and completed tasks.
- Replay a chosen day, Monday–Sunday week or calendar month; see tracked tasks, project totals and completed tasks. Discoveries highlight facts from the dashboard's selected date range.

## Installation

Requires Super Productivity **20.4.0 or later**. Download `effort-dashboard.zip` from the repository's Releases page. In Super Productivity, open **Settings → Plugins → Community → Install from file**, choose the ZIP, and enable the plugin. Open **Effort Atlas** from the sidebar. Uploading a newer ZIP with the same plugin ID replaces the existing installation.

## How statistics are calculated

Statistics include active and archived tasks. Time already recorded on child tasks is deducted from the parent task's daily time; if child records are missing, the remainder cannot be attributed precisely. Completed counts include parents and subtasks currently marked complete and with a completion date. Reopening or deleting a task can change historical counts. Completion dates follow the app's day rollover setting. Project and tag groupings reflect each task's current assignments, not historical assignments.

Time for tasks with multiple tags is divided evenly among those tags (excluding the special TODAY tag); untagged time is shown separately. Tag filtering includes the full time of matching tasks. Records with deleted projects or tags remain visible under an unknown ID.

Weekday averages include days with no tracked time. The cumulative chart starts at the beginning of the selected range. The estimated-versus-actual chart includes completed leaf tasks with a positive estimate, grouped by project; actual time is the task's lifetime total, even outside the selected completion-date range. Parent tasks are excluded to avoid double counting. All charts follow the date, project and tag filters.

Project footprints and journeys cover all available history and do not use the dashboard filters. Time replay uses its own date and period, while respecting the dashboard's project and tag filters. Discoveries use the dashboard's date range and filters. Journeys and milestones are recalculated from current records; changing or deleting data, moving a task, editing its title or reopening it can change the past views. They are not immutable historical snapshots.

## Development and releases

Run `node test-dashboard.cjs` for the dashboard's basic aggregation tests. To package the plugin in Windows PowerShell, run:

```powershell
Compress-Archive -Path manifest.json,index.html -DestinationPath effort-dashboard.zip -Force
```

The ZIP must contain `manifest.json` and `index.html` at its root. The generated ZIP is ignored by Git; upload it as a GitHub Release asset. GitHub's automatically generated source-code ZIP contains the entire repository under a top-level folder and is not the plugin installation package.

Before publishing, make sure the version in `manifest.json`, committed source and installation package match. Push the source, open **Releases → Draft a new release**, create a matching tag (for example `v1.4.0`), select the target branch, add release notes, attach `effort-dashboard.zip`, and publish.
