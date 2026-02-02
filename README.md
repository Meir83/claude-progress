# Claude Progress Tracker

A Claude Code skill for automatic project progress tracking with changelog generation, time tracking, and milestone monitoring.

## Features

- **Auto-tracking** - Git commits, files changed, lines added/removed
- **Time tracking** - Session duration, total project time
- **Milestones** - Track feature completion with progress bars
- **25-min reminders** - Pomodoro-style work session tracking
- **Markdown changelog** - Human-readable `PROGRESS.md` file

## Installation

### Windows (PowerShell)
```powershell
irm https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main/install.ps1 | iex
```

### Mac/Linux
```bash
curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main/install.sh | bash
```

### Manual
1. Copy `skills/project-progress-tracker.md` to `~/.claude/skills/`
2. Copy `commands/progress.md` to `~/.claude/commands/`
3. Copy `lib/tracker.js` to `~/.claude/progress/`

## Usage

```
/progress          # Generate progress report
/progress init     # Initialize for new project
/progress summary  # Show full project stats
/progress milestone <name>  # Add/update milestone
```

## Example Output

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 PROJECT PROGRESS UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🕐 Session: 1h 23m | Total: 12h 45m
📝 Since last update: 3 commits, 7 files changed

Progress: ████████████░░░░░░░░ 60%
  ✅ Core game logic
  ✅ UI screens
  🔄 Authentication (in progress)
  ⬜ Multiplayer

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## License

MIT
