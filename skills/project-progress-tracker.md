# Project Progress Tracker

A universal skill for tracking project progress with automatic changelog generation, time tracking, and milestone monitoring.

## Triggers

This skill activates:
- **On session start** - Auto-generates progress report
- **On commit** - Updates changelog after git commits
- **Every 25 minutes** - Periodic progress checkpoints during active work
- **Manual** - Via `/progress` command

## Usage

```
/progress              # Generate current progress report
/progress init         # Initialize tracking for a new project
/progress summary      # Show project summary since inception
/progress milestone    # Add/update milestone
```

## Instructions

When this skill is invoked, follow these steps:

### 1. Load Project State

Read the progress state file at `.claude/progress/state.json` in the project root. If it doesn't exist, initialize it:

```json
{
  "project_name": "<detected from package.json, pubspec.yaml, etc>",
  "initialized_at": "<ISO timestamp>",
  "last_checkpoint": "<ISO timestamp>",
  "total_session_time_minutes": 0,
  "current_session_start": null,
  "milestones": [],
  "feature_checklist": []
}
```

### 2. Gather Metrics

#### Git Changes (since last checkpoint)
Run these commands and analyze:
```bash
git log --oneline --since="<last_checkpoint>"
git diff --stat HEAD~<n>  # where n = commits since checkpoint
git diff --stat --cached  # staged changes
git status --short       # current working changes
```

Extract:
- Number of commits
- Files changed (added/modified/deleted)
- Lines added/removed
- Branches created/merged
- Authors involved

#### Feature Completion
Scan the project for:
- TODO comments in code (`// TODO`, `# TODO`, `<!-- TODO -->`)
- Task files (TODO.md, TASKS.md, .todo)
- Issue references (#123 patterns)
- Milestone markers (`[x]` vs `[ ]` in markdown)

#### Time Tracking
Calculate:
- Time since last checkpoint
- Current session duration
- Total tracked time
- Average session length

### 3. Generate Progress Entry

Create a markdown entry in this format:

```markdown
## [DATE] - [TIME] | Session #N

**Duration:** X hours Y minutes since last update
**Type:** [Session Start | Commit | Periodic | Manual]

### Changes
- **Commits:** N new commits
- **Files:** +A added, ~M modified, -D deleted
- **Lines:** +X / -Y

### Summary
<AI-generated summary of what changed based on commit messages and diffs>

### Key Updates
- <bullet points of significant changes>

### Progress
- **Completed:** [list any completed TODOs/features]
- **In Progress:** [current work items]
- **Remaining:** X TODOs, Y open milestones

### Milestones
| Milestone | Status | Progress |
|-----------|--------|----------|
| <name> | <status> | ██████░░░░ 60% |

---
```

### 4. Update Files

1. **Prepend** the new entry to `PROGRESS.md` (create if doesn't exist)
2. **Update** `.claude/progress/state.json` with new checkpoint time and metrics
3. **Append** to `.claude/progress/history.jsonl` for data analysis

### 5. Display Summary

Show the user:
- Quick stats (commits, files, time)
- Any completed milestones
- Current active work
- Progress bar visualization

## State File Schema

```json
{
  "project_name": "string",
  "initialized_at": "ISO8601",
  "last_checkpoint": "ISO8601",
  "last_checkpoint_type": "session_start|commit|periodic|manual",
  "total_session_time_minutes": "number",
  "current_session_start": "ISO8601|null",
  "sessions_count": "number",
  "milestones": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "target_date": "ISO8601|null",
      "status": "pending|in_progress|completed|cancelled",
      "progress_percent": "number",
      "created_at": "ISO8601",
      "completed_at": "ISO8601|null"
    }
  ],
  "feature_checklist": [
    {
      "id": "string",
      "feature": "string",
      "status": "todo|in_progress|done",
      "added_at": "ISO8601",
      "completed_at": "ISO8601|null"
    }
  ],
  "git_baseline": {
    "commit_hash": "string",
    "branch": "string",
    "total_commits_at_init": "number"
  },
  "statistics": {
    "total_commits": "number",
    "total_files_changed": "number",
    "total_lines_added": "number",
    "total_lines_removed": "number"
  }
}
```

## Progress Bar Visualization

Use these characters for progress bars:
- Full: `█`
- Empty: `░`
- Example: `██████████░░░░░░░░░░ 50%`

Generate 20-character bars based on percentage.

## Smart Summarization

When generating summaries:
1. Group related commits together
2. Identify the "theme" of the work session
3. Highlight breaking changes or major features
4. Note any patterns (lots of fixes = debugging session, new files = feature development)

## Periodic Check (25 minutes)

The 25-minute interval is inspired by the Pomodoro technique. When triggered periodically:
1. Check if there's been any activity (git changes, file modifications)
2. If no activity, skip the update but log "idle checkpoint"
3. If activity detected, generate a mini-update
4. Remind user of time spent and suggest breaks if >2 hours continuous

## Example Output

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PROJECT PROGRESS UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🕐 Session: 1h 23m | Total: 12h 45m
📝 Since last update: 3 commits, 7 files changed

Changes:
  +src/features/auth/       (new feature)
  ~lib/providers/           (modified)
  ~lib/screens/             (modified)

Summary: Added user authentication feature with
login screen and session management.

Progress: ████████████░░░░░░░░ 60%
  ✅ Core game logic
  ✅ UI screens
  🔄 Authentication (in progress)
  ⬜ Multiplayer
  ⬜ Leaderboards

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Files Created

- `PROGRESS.md` - Human-readable changelog
- `.claude/progress/state.json` - Machine state
- `.claude/progress/history.jsonl` - Historical data

## Gitignore Recommendations

Add to `.gitignore`:
```
# Keep progress files but ignore local state
.claude/progress/state.json
```

Keep `PROGRESS.md` tracked for team visibility.
