# Effort Atlas

[中文](#中文) · [English](#english)

## 中文

Effort Atlas 是一个 Super Productivity 插件，用图表和回顾视图展示时间投入与任务成果。统计在本地计算。

### 功能

- 按日期、项目和标签查看投入、排行、占比、完成任务及预估与实际耗时。
- 通过两级导航切换图表；点击项目足迹查看努力轨迹，通过意外发现探索历史。
- 将日期范围、项目和标签保存为命名视图，可随时应用或删除。相对范围随当前日期变化，自定义范围保留具体日期；视图存储在插件同步数据中，可能同步到其他设备。
- 查看十三类带图标的低调成就、个人纪录，以及项目的推进节奏。点击个人纪录可查看当天任务明细。
- 项目 × 日期矩阵显示各项目的时间分布，可点击格子查看任务明细。
- 支持中英文切换。语言偏好通过插件同步数据保存，可能同步到其他设备。
- 支持在插件内切换浅色和深色主题。首次使用时参考系统配色；手动选择后，主题偏好可能同步到其他设备。

### 安装

需要 Super Productivity **20.4.0 或更高版本**。从仓库 Releases 下载 `effort-dashboard.zip`，在应用中选择 **设置 → 插件 → 社区 → 从文件安装**，选择 ZIP 并启用。使用相同插件 ID 的新版 ZIP 可覆盖旧版。

### 统计口径

统计包含当前和归档任务。父任务的每日计时会扣除已读取子任务的计时；若子任务记录缺失，剩余时间无法精确归属。完成数包括当前已完成且有完成日期的父任务与子任务，重新打开或删除任务会改变结果。日期遵循应用的跨日设置。项目和标签使用任务当前归属，而不是历史归属。

多标签任务的计时在标签间平分，特殊 TODAY 标签不参与分摊；按标签筛选时，匹配任务的全部时长都会纳入。累计曲线从所选范围开始。预估对比仅包括所选范围完成、预估大于零的叶子任务，实际时长采用任务全部历史。

成就根据全部当前记录实时计算，不随上方筛选变化；修改、删除记录或重新打开任务可能改变等级和日期。与计时相关的项目成就只计算有计时的真实项目，不含无项目记录。成就日期是当前数据能计算出的达成日期，不是永久快照。

“慢慢来”和“小步前进”分别记录项目跨 90 天的投入和 50 个不同计时日期；“回到旅程”记录两次相邻计时日期间隔至少 30 天；“方向明确”汇总同一项目单日各任务的计时；“阶段收获”统计同一项目当前已完成且有完成日期的任务，包含父任务和子任务，即使项目没有计时也可达成。

个人纪录遵循上方筛选，同值显示最早日期；有计时任务数和项目数不是切换次数。项目轨迹覆盖全部历史；最长间隔是连续两次有记录日期之间的自然日差，仅一次记录时不显示。

如果宿主没有提供 `getDayContext` 接口，或该接口读取失败，插件按设备本地自然日计算并显示提示；这种情况下无法遵循应用自定义的跨日时间。

插件会等待宿主注入接口，并在首次读取未响应时自动重试。较旧的接口若只支持单份同步数据，会把语言、主题和保存视图合并保存；无法识别的既有数据不会被覆盖。最低声明支持版本仍为 20.4.0，旧版环境仅作兼容尝试。

项目日期矩阵遵循日期、项目和标签筛选，展示投入最多的前 12 个项目；范围超过 31 天时按周汇总，超过 731 天时按月汇总。选择「全部时间」时，从符合筛选条件的最早计时或已完成任务日期开始，覆盖所有可用记录；没有记录时使用今天。为便于显示，较长范围的每日图表会按周或按月汇总。自定义日期范围最长为 731 天。

### 开发与发布

运行 `node tests/test-dashboard.cjs` 执行模拟测试。直接在浏览器中打开 `src/index.html` 只能预览界面：页面会提示未连接 Super Productivity，语言可在本地切换，但不会读取或保存插件数据。使用 Python 打包：

```powershell
python scripts/package.py
```

ZIP 根目录必须直接包含 `manifest.json`、`plugin.js`、`index.html` 和 `icon.svg`。`plugin.js` 是兼容旧版安装器的空操作入口；插件仍需要 Super Productivity 20.4.0 或更高版本。生成的 ZIP 已被 Git 忽略，请将其作为 GitHub Release 附件上传；GitHub 自动生成的源码 ZIP 不是插件安装包。发布前请确认源码、manifest 版本、标签和安装包一致。

目录中 `src/` 存放插件界面源码，`tests/` 存放测试，`scripts/` 存放打包脚本。根目录的 `manifest.json` 是插件配置。

## English

A Super Productivity plugin that visualizes time spent and completed tasks through charts. All statistics are processed locally.

## Features

- Daily tracked time grouped by project or tag, and weekly time trends.
- Project and tag rankings and share charts.
- Cumulative tracked time and completed task counts.
- Estimated versus actual time for completed tasks.
- Date range, project and tag filters; click chart bars or rankings for task details.
- Use two-level navigation to open an individual chart or exploration view; selecting a project footprint opens its journey.
- Save, apply and delete named date, project and tag filter views. Relative ranges follow the current date; custom ranges keep their dates. Views use synced plugin data and may sync to other devices.
- Switch between Chinese and English using the button at the top of the dashboard. The preference is stored using the plugin's synced data and may sync to other devices.
- Switch between light and dark themes. The initial choice follows the system color scheme; a manual choice is stored in plugin data and may sync to other devices.
- Explore all-history project footprints, sort them by recent activity, time or completed tasks, and open a project's journey with its tracked-time milestones and completed tasks.
- Discoveries highlight facts from the dashboard's selected date range.
- Explore thirteen understated achievement categories, personal records and project cadence. Select a record to see that day's tasks.
- Explore tracked time by project and date in an interactive matrix.

## Installation

Requires Super Productivity **20.4.0 or later**. Download `effort-dashboard.zip` from the repository's Releases page. In Super Productivity, open **Settings → Plugins → Community → Install from file**, choose the ZIP, and enable the plugin. Open **Effort Atlas** from the sidebar. Uploading a newer ZIP with the same plugin ID replaces the existing installation.

## How statistics are calculated

Statistics include active and archived tasks. Time already recorded on child tasks is deducted from the parent task's daily time; if child records are missing, the remainder cannot be attributed precisely. Completed counts include parents and subtasks currently marked complete and with a completion date. Reopening or deleting a task can change historical counts. Completion dates follow the app's day rollover setting. Project and tag groupings reflect each task's current assignments, not historical assignments.

Time for tasks with multiple tags is divided evenly among those tags (excluding the special TODAY tag); untagged time is shown separately. Tag filtering includes the full time of matching tasks. Records with deleted projects or tags remain visible under an unknown ID.

The cumulative chart starts at the beginning of the selected range. The estimated-versus-actual chart includes completed leaf tasks with a positive estimate, grouped by project; actual time is the task's lifetime total, even outside the selected completion-date range. Parent tasks are excluded to avoid double counting. All charts follow the date, project and tag filters.

Project footprints and journeys cover all available history and do not use the dashboard filters. Discoveries use the dashboard's date range and filters. Journeys and milestones are recalculated from current records; changing or deleting data, moving a task, editing its title or reopening it can change the past views. They are not immutable historical snapshots.

Achievements are recalculated from all current history and ignore dashboard filters. Edits, deletions and reopening tasks can change levels and dates. Time-based project achievements require actual projects with tracked time, excluding unassigned tasks. Achievement dates are derived from current data and are not permanent snapshots.

The added achievements cover a 90-day span, 50 distinct tracked days, a gap of at least 30 days between consecutive tracked dates, and three hours in a project on one day. The completed-task milestone counts 25 currently completed tasks with completion dates in one project, including parent tasks and subtasks; it can be earned without tracked time.

Personal records use the dashboard filters and show the earliest date when values tie. Counts of tracked tasks or projects are not switch counts. Project cadence covers all history; its longest gap is the calendar-day difference between consecutive tracked days and is unavailable with only one tracked day.

If the host does not expose `getDayContext`, or the call fails, the plugin uses the device's local calendar day and shows a notice. A custom app day boundary cannot be applied in this fallback.

The plugin waits for the host bridge and automatically retries initial data reads when they do not respond. For older bridges that only support a single synced-data value, language, theme and saved views share one stored record; unrecognized existing data is not overwritten. The minimum declared version remains 20.4.0; older hosts are supported on a best-effort basis.

The project/date matrix follows the date, project and tag filters and shows the top 12 projects by tracked time. Ranges longer than 31 days are grouped by week; ranges longer than 731 days are grouped by month. **All time** covers the earliest matching tracked time or current completed-task date through all available records; it defaults to today if there are no records. Daily charts group longer ranges by week or month for readability. Custom ranges remain limited to 731 days.

## Development and releases

Run `node tests/test-dashboard.cjs` for the dashboard's simulated regression tests. Opening `src/index.html` directly in a browser is preview-only: the page notes that it is not connected to Super Productivity, language switching still works locally, and no plugin data is read or saved. To package the plugin with Python, run:

```powershell
python scripts/package.py
```

The ZIP must contain `manifest.json`, `plugin.js`, `index.html`, and `icon.svg` at its root. `plugin.js` is an inert compatibility entry point for older installers; the plugin still requires Super Productivity 20.4.0 or later. The generated ZIP is ignored by Git; upload it as a GitHub Release asset. GitHub's automatically generated source-code ZIP contains the entire repository under a top-level folder and is not the plugin installation package.

`src/` contains the plugin interface, `tests/` contains tests, and `scripts/` contains the packaging script. The root `manifest.json` contains plugin metadata.

Before publishing, make sure the version in `manifest.json`, committed source and installation package match. Push the source, open **Releases → Draft a new release**, create a matching tag, select the target branch, add release notes, attach `effort-dashboard.zip`, and publish.
