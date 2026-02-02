# Progress Tracker Skill Installer for Windows
# Run: irm https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main/install.ps1 | iex

$CLAUDE_DIR = "$env:USERPROFILE\.claude"

Write-Host "Installing Claude Progress Tracker..." -ForegroundColor Cyan

# Create directories
@("skills", "commands", "progress") | ForEach-Object {
    New-Item -ItemType Directory -Force -Path "$CLAUDE_DIR\$_" | Out-Null
}

# Download files
$base = "https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main"
Invoke-WebRequest "$base/skills/project-progress-tracker.md" -OutFile "$CLAUDE_DIR\skills\project-progress-tracker.md"
Invoke-WebRequest "$base/commands/progress.md" -OutFile "$CLAUDE_DIR\commands\progress.md"
Invoke-WebRequest "$base/lib/tracker.js" -OutFile "$CLAUDE_DIR\progress\tracker.js"
Invoke-WebRequest "$base/lib/state-template.json" -OutFile "$CLAUDE_DIR\progress\state-template.json"

Write-Host "`nInstalled!" -ForegroundColor Green
Write-Host "Usage: Open any project and run /progress init" -ForegroundColor Yellow
