#!/bin/bash
# Progress Tracker Skill Installer for Mac/Linux
# Run: curl -fsSL https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main/install.sh | bash

CLAUDE_DIR="$HOME/.claude"

echo "Installing Claude Progress Tracker..."

# Create directories
mkdir -p "$CLAUDE_DIR/skills" "$CLAUDE_DIR/commands" "$CLAUDE_DIR/progress"

# Download files
BASE="https://raw.githubusercontent.com/YOUR_USERNAME/claude-progress/main"
curl -fsSL "$BASE/skills/project-progress-tracker.md" -o "$CLAUDE_DIR/skills/project-progress-tracker.md"
curl -fsSL "$BASE/commands/progress.md" -o "$CLAUDE_DIR/commands/progress.md"
curl -fsSL "$BASE/lib/tracker.js" -o "$CLAUDE_DIR/progress/tracker.js"
curl -fsSL "$BASE/lib/state-template.json" -o "$CLAUDE_DIR/progress/state-template.json"

echo ""
echo "Installed!"
echo "Usage: Open any project and run /progress init"
