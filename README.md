# Effort Atlas

[中文](#中文) · [English](#english)

## 中文

Effort Atlas 是一个 Super Productivity 插件，用图表和回顾视图展示时间投入与任务成果。统计在本地计算。

### 功能

- 按日期、项目和标签查看投入、排行、占比、完成任务及预估与实际耗时。
- 通过两级导航切换图表；点击项目足迹查看努力轨迹，通过意外发现探索历史。
- 将日期范围、项目和标签保存为命名视图，可随时应用或删除。相对范围随当前日期变化，自定义范围保留具体日期；视图存储在插件同步数据中，可能同步到其他设备。
- 查看八类带图标的低调成就、个人纪录，以及项目的推进节奏。点击个人纪录可查看当天任务明细。
- 支持中英文切换。语言偏好通过插件同步数据保存，可能同步到其他设备。

### 安装

需要 Super Productivity **20.4.0 或更高版本**。从仓库 Releases 下载 `effort-dashboard.zip`，在应用中选择 **设置 → 插件 → 社区 → 从文件安装**，选择 ZIP 并启用。使用相同插件 ID 的新版 ZIP 可覆盖旧版。

### 统计口径

统计包含当前和归档任务。父任务的每日计时会扣除已读取子任务的计时；若子任务记录缺失，剩余时间无法精确归属。完成数包括当前已完成且有完成日期的父任务与子任务，重新打开或删除任务会改变结果。日期遵循应用的跨日设置。项目和标签使用任务当前归属，而不是历史归属。

多标签任务的计时在标签间平分，特殊 TODAY 标签不参与分摊；按标签筛选时，匹配任务的全部时长都会纳入。累计曲线从所选范围开始。预估对比仅包括所选范围完成、预估大于零的叶子任务，实际时长采用任务全部历史。

成就根据全部当前记录实时计算，不随上方筛选变化；修改、删除记录或重新打开任务可能改变等级和日期。项目类成就只计算有计时的真实项目，不含无项目记录。成就日期是当前数据能计算出的达成日期，不是永久快照。

个人纪录遵循上方筛选，同值显示最早日期；有计时任务数和项目数不是切换次数。项目轨迹覆盖全部历史；最长间隔是连续两次有记录日期之间的自然日差，仅一次记录时不显示。

### 开发与发布

运行 `node tests/test-dashboard.cjs` 执行模拟测试。使用 Python 打包：

```powershell
python scripts/package.py
```

ZIP 根目录必须直接包含 `manifest.json`、`index.html` 和 `icon.svg`。生成的 ZIP 已被 Git 忽略，请将其作为 GitHub Release 附件上传；GitHub 自动生成的源码 ZIP 不是插件安装包。发布前请确认源码、manifest 版本、标签和安装包一致。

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
- Explore all-history project footprints, sort them by recent activity, time or completed tasks, and open a project's journey with its tracked-time milestones and completed tasks.
- Discoveries highlight facts from the dashboard's selected date range.
- Explore eight understated achievement categories, personal records and project cadence. Select a record to see that day's tasks.

## Installation

Requires Super Productivity **20.4.0 or later**. Download `effort-dashboard.zip` from the repository's Releases page. In Super Productivity, open **Settings → Plugins → Community → Install from file**, choose the ZIP, and enable the plugin. Open **Effort Atlas** from the sidebar. Uploading a newer ZIP with the same plugin ID replaces the existing installation.

## How statistics are calculated

Statistics include active and archived tasks. Time already recorded on child tasks is deducted from the parent task's daily time; if child records are missing, the remainder cannot be attributed precisely. Completed counts include parents and subtasks currently marked complete and with a completion date. Reopening or deleting a task can change historical counts. Completion dates follow the app's day rollover setting. Project and tag groupings reflect each task's current assignments, not historical assignments.

Time for tasks with multiple tags is divided evenly among those tags (excluding the special TODAY tag); untagged time is shown separately. Tag filtering includes the full time of matching tasks. Records with deleted projects or tags remain visible under an unknown ID.

The cumulative chart starts at the beginning of the selected range. The estimated-versus-actual chart includes completed leaf tasks with a positive estimate, grouped by project; actual time is the task's lifetime total, even outside the selected completion-date range. Parent tasks are excluded to avoid double counting. All charts follow the date, project and tag filters.

Project footprints and journeys cover all available history and do not use the dashboard filters. Discoveries use the dashboard's date range and filters. Journeys and milestones are recalculated from current records; changing or deleting data, moving a task, editing its title or reopening it can change the past views. They are not immutable historical snapshots.

Achievements are recalculated from all current history and ignore dashboard filters. Edits, deletions and reopening tasks can change levels and dates. Project achievements count only actual projects with tracked time, excluding unassigned tasks. Achievement dates are derived from current data and are not permanent snapshots.

Personal records use the dashboard filters and show the earliest date when values tie. Counts of tracked tasks or projects are not switch counts. Project cadence covers all history; its longest gap is the calendar-day difference between consecutive tracked days and is unavailable with only one tracked day.

## Development and releases

Run `node tests/test-dashboard.cjs` for the dashboard's simulated regression tests. To package the plugin with Python, run:

```powershell
python scripts/package.py
```

The ZIP must contain `manifest.json`, `index.html`, and `icon.svg` at its root. The generated ZIP is ignored by Git; upload it as a GitHub Release asset. GitHub's automatically generated source-code ZIP contains the entire repository under a top-level folder and is not the plugin installation package.

`src/` contains the plugin interface, `tests/` contains tests, and `scripts/` contains the packaging script. The root `manifest.json` contains plugin metadata.

Before publishing, make sure the version in `manifest.json`, committed source and installation package match. Push the source, open **Releases → Draft a new release**, create a matching tag, select the target branch, add release notes, attach `effort-dashboard.zip`, and publish.
