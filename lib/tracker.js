#!/usr/bin/env node
/**
 * Project Progress Tracker Helper
 * Run with: node tracker.js [command]
 * Commands: check, update, init, summary
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const STATE_FILE = '.claude/progress/state.json';
const PROGRESS_FILE = 'PROGRESS.md';
const HISTORY_FILE = '.claude/progress/history.jsonl';

function loadState() {
  if (fs.existsSync(STATE_FILE)) {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  }
  return null;
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function getGitInfo(since) {
  try {
    const commits = execSync(`git log --oneline --since="${since}"`, { encoding: 'utf8' }).trim();
    const status = execSync('git status --short', { encoding: 'utf8' }).trim();
    const branch = execSync('git branch --show-current', { encoding: 'utf8' }).trim();

    let diff = '';
    const commitCount = commits ? commits.split('\n').length : 0;
    if (commitCount > 0) {
      try {
        diff = execSync(`git diff --stat HEAD~${commitCount}`, { encoding: 'utf8' }).trim();
      } catch (e) {
        diff = '';
      }
    }

    return { commits, status, branch, diff, commitCount };
  } catch (e) {
    return { commits: '', status: '', branch: '', diff: '', commitCount: 0 };
  }
}

function progressBar(percent, width = 20) {
  const filled = Math.round((percent / 100) * width);
  const empty = width - filled;
  return '█'.repeat(filled) + '░'.repeat(empty) + ` ${percent}%`;
}

function checkTimer() {
  const state = loadState();
  if (!state) {
    console.log('No state file found. Run /progress init first.');
    return;
  }

  const lastCheckpoint = new Date(state.last_checkpoint);
  const now = new Date();
  const minutes = Math.floor((now - lastCheckpoint) / 60000);

  if (minutes >= 25) {
    console.log(`⏰ ${minutes} minutes since last progress update.`);
    console.log('Consider running /progress to log your work.');

    if (state.current_session_start) {
      const sessionStart = new Date(state.current_session_start);
      const sessionMinutes = Math.floor((now - sessionStart) / 60000);
      if (sessionMinutes >= 120) {
        console.log(`\n☕ You've been working for ${Math.floor(sessionMinutes / 60)}h ${sessionMinutes % 60}m.`);
        console.log('Consider taking a short break!');
      }
    }
  } else {
    console.log(`✓ Last update ${minutes}m ago. Next reminder in ${25 - minutes}m.`);
  }
}

function generateReport(triggerType = 'manual') {
  const state = loadState();
  if (!state) {
    console.log('No state file found. Run /progress init first.');
    return;
  }

  const lastCheckpoint = new Date(state.last_checkpoint);
  const now = new Date();
  const minutes = Math.floor((now - lastCheckpoint) / 60000);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  const git = getGitInfo(state.last_checkpoint);

  console.log('━'.repeat(45));
  console.log('📊 PROJECT PROGRESS UPDATE');
  console.log('━'.repeat(45));
  console.log();
  console.log(`🕐 Since last: ${hours}h ${mins}m | Total: ${Math.floor(state.total_session_time_minutes / 60)}h ${state.total_session_time_minutes % 60}m`);
  console.log(`📝 Commits: ${git.commitCount} | Branch: ${git.branch}`);
  console.log();

  if (git.commits) {
    console.log('Recent commits:');
    git.commits.split('\n').slice(0, 5).forEach(c => console.log(`  • ${c}`));
    console.log();
  }

  if (git.status) {
    console.log('Working changes:');
    git.status.split('\n').slice(0, 10).forEach(s => console.log(`  ${s}`));
    console.log();
  }

  // Feature progress
  const done = state.feature_checklist.filter(f => f.status === 'done').length;
  const total = state.feature_checklist.length;
  const percent = Math.round((done / total) * 100);

  console.log(`Progress: ${progressBar(percent)}`);
  state.feature_checklist.forEach(f => {
    const icon = f.status === 'done' ? '✅' : f.status === 'in_progress' ? '🔄' : '⬜';
    console.log(`  ${icon} ${f.feature}`);
  });
  console.log();
  console.log('━'.repeat(45));

  // Update state
  state.last_checkpoint = now.toISOString();
  state.last_checkpoint_type = triggerType;
  state.total_session_time_minutes += minutes;
  if (!state.current_session_start) {
    state.current_session_start = now.toISOString();
    state.sessions_count++;
  }
  saveState(state);

  // Append to history
  const historyEntry = {
    timestamp: now.toISOString(),
    type: triggerType,
    duration_minutes: minutes,
    commits: git.commitCount,
    branch: git.branch
  };
  fs.appendFileSync(HISTORY_FILE, JSON.stringify(historyEntry) + '\n');
}

// Main
const command = process.argv[2] || 'check';

switch (command) {
  case 'check':
    checkTimer();
    break;
  case 'update':
  case 'report':
    generateReport(process.argv[3] || 'manual');
    break;
  case 'init':
    console.log('Initialize via /progress init command in Claude');
    break;
  default:
    console.log('Usage: node tracker.js [check|update|init]');
}
