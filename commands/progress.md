# Progress Tracker Command

Generate a project progress report with git changes, time tracking, and milestone status.

## Usage
- `/progress` - Generate current progress report
- `/progress init` - Initialize tracking for current project
- `/progress summary` - Show full project summary
- `/progress milestone <name>` - Add or update a milestone

## Instructions

When invoked, execute the Project Progress Tracker workflow:

### Step 1: Load State
Read `.claude/progress/state.json` from the project directory.

### Step 2: Gather Git Metrics
```bash
# Get commits since last checkpoint
git log --oneline --since="LAST_CHECKPOINT_TIME"

# Get file changes
git diff --stat HEAD~N  # N = number of new commits

# Current status
git status --short
```

### Step 3: Calculate Time
- Compute minutes since last checkpoint
- Update session time if session is active
- Track total accumulated time

### Step 4: Generate Report

Output format:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PROJECT PROGRESS UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🕐 Session: Xh Ym | Total: Xh Ym
📝 Since last update: N commits, M files changed

Changes:
  +path/to/new/       (added)
  ~path/to/modified/  (modified)
  -path/to/deleted/   (deleted)

Summary: <AI-generated summary of changes>

Progress: ████████████░░░░░░░░ XX%
  ✅ Completed items
  🔄 In progress items
  ⬜ Pending items

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 5: Update Files
1. Prepend new entry to `PROGRESS.md`
2. Update `.claude/progress/state.json`
3. Append to `.claude/progress/history.jsonl`

### Step 6: 25-Minute Check
If more than 25 minutes since last update, remind user and suggest taking a break if >2 hours continuous work.

## Argument Handling

**init**: Create fresh state.json with project detection:
- Check for `package.json`, `pubspec.yaml`, `Cargo.toml`, etc.
- Set git baseline to current HEAD
- Initialize empty milestones and features

**summary**: Read all entries from PROGRESS.md and generate statistics:
- Total time tracked
- Features completed vs remaining
- Commit velocity
- Most active files

**milestone <name>**: Interactive milestone management:
- If milestone exists: prompt to update progress %
- If new: create with name, ask for target date
