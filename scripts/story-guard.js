#!/usr/bin/env node
'use strict';

// Sunseed Story Version Control & Safety Guard (Zero Dependencies)
// Usage:
//   node scripts/story-guard.js diff [ref-or-snapshot] [--strict]
//   node scripts/story-guard.js snapshot [label]
//   node scripts/story-guard.js history <scene_id> [limit]
//   node scripts/story-guard.js locks
//   node scripts/story-guard.js export-md

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SNAP_DIR = path.join(ROOT, 'story-snapshots');
const BASELINE_FILE = path.join(SNAP_DIR, 'baseline.json');

const STORY_FILES = [
  'js/pronouns.js',
  'js/data.js',
  'js/story/locks.js',
  'js/story/prologue.js',
  'js/story/chats.js',
  'js/story/milestones.js',
  'js/story/letters.js',
  'js/story.js'
];

function readFileAtGitRef(ref, relPath) {
  try {
    return execFileSync('git', ['show', `${ref}:${relPath}`], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
  } catch (_) {
    return null;
  }
}

function loadCatalogFromSourceMap(sourceMap) {
  const ctx = {
    window: {},
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    localStorage: { getItem: () => null, setItem: () => {} }
  };
  ctx.self = ctx.window;
  vm.createContext(ctx);
  for (const relPath of STORY_FILES) {
    const code = sourceMap[relPath];
    if (!code) continue;
    vm.runInContext(code, ctx, { filename: relPath });
  }
  const S = ctx.window.Sunseed || {};
  if (typeof S.getStoryCatalog !== 'function') {
    throw new Error('Sunseed.getStoryCatalog() not available in loaded story modules.');
  }
  return {
    catalog: S.getStoryCatalog(),
    locks: S.STORY_LOCKS || {}
  };
}

function loadCurrentCatalog() {
  const map = {};
  for (const relPath of STORY_FILES) {
    const full = path.join(ROOT, relPath);
    if (fs.existsSync(full)) {
      map[relPath] = fs.readFileSync(full, 'utf8');
    }
  }
  return loadCatalogFromSourceMap(map);
}

function loadGitCatalog(ref) {
  const map = {};
  for (const relPath of STORY_FILES) {
    const content = readFileAtGitRef(ref, relPath);
    if (content) map[relPath] = content;
  }
  if (!map['js/story.js']) return null;
  try {
    return loadCatalogFromSourceMap(map);
  } catch (_) {
    return null;
  }
}

function flattenSceneText(scene) {
  const lines = [];
  lines.push(`Title: ${scene.title || ''}`);
  (scene.beats || []).forEach((b, i) => {
    const prefix = b.speaker ? `[Beat ${i + 1} · ${b.speaker}]` : `[Beat ${i + 1}]`;
    if (b.letter) lines.push(`${prefix} (Letter) ${b.letter}`);
    if (b.text) lines.push(`${prefix} ${b.text}`);
  });
  (scene.choices || []).forEach((c, i) => {
    lines.push(`[Choice ${i + 1}] ${c.label || ''}`);
    (c.reply || []).forEach((r) => {
      lines.push(`  ↳ ${r.speaker ? r.speaker + ': ' : ''}${r.text || ''}`);
    });
    if (c.journal) lines.push(`  📓 ${c.journal}`);
  });
  if (scene.journal) lines.push(`[Journal] ${scene.journal}`);
  return lines;
}

function normalizeScene(scene) {
  return {
    id: scene.id,
    title: scene.title || '',
    category: scene.category || '',
    source: scene.source || '',
    locked: Boolean(scene.locked),
    lines: flattenSceneText(scene)
  };
}

function buildSnapshotPayload(label) {
  const { catalog, locks } = loadCurrentCatalog();
  let commit = 'working-tree';
  try {
    commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch (_) {}
  const scenes = {};
  for (const s of catalog) {
    scenes[s.id] = normalizeScene(s);
  }
  return {
    format: 'sunseed-story-snapshot-v1',
    createdAt: new Date().toISOString(),
    label: label || 'manual',
    baseCommit: commit,
    count: catalog.length,
    locks,
    scenes
  };
}

function diffSnapshots(beforeMap, afterMap, locks) {
  const allIds = Array.from(new Set([...Object.keys(beforeMap), ...Object.keys(afterMap)]));
  const changed = [];
  const added = [];
  const removed = [];
  const lockedViolations = [];

  for (const id of allIds) {
    const a = beforeMap[id];
    const b = afterMap[id];
    if (!a && b) {
      added.push(b);
      continue;
    }
    if (a && !b) {
      removed.push(a);
      if (locks[id]) lockedViolations.push({ id, reason: 'removed', note: locks[id] });
      continue;
    }
    const aStr = a.lines.join('\n');
    const bStr = b.lines.join('\n');
    if (aStr !== bStr) {
      const entry = { id, source: b.source || a.source, title: b.title || a.title, locked: Boolean(locks[id]), lockNote: locks[id] || '', before: a.lines, after: b.lines };
      changed.push(entry);
      if (locks[id]) lockedViolations.push({ id, reason: 'modified', note: locks[id] });
    }
  }
  return { changed, added, removed, lockedViolations };
}

function cmdSnapshot(label) {
  fs.mkdirSync(SNAP_DIR, { recursive: true });
  const payload = buildSnapshotPayload(label || 'snapshot');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const slug = String(label || 'snapshot').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'snapshot';
  const datedFile = path.join(SNAP_DIR, `${stamp}-${slug}.json`);
  const json = JSON.stringify(payload, null, 2) + '\n';
  fs.writeFileSync(datedFile, json, 'utf8');
  fs.writeFileSync(BASELINE_FILE, json, 'utf8');
  console.log(`Saved story snapshot (${payload.count} scenes, ${Object.keys(payload.locks).length} locked):`);
  console.log(`  Archive:  ${path.relative(ROOT, datedFile)}`);
  console.log(`  Baseline: ${path.relative(ROOT, BASELINE_FILE)}`);
}

function loadBaselineMap(target) {
  if (!target || target === 'HEAD') {
    const res = loadGitCatalog('HEAD');
    if (!res) throw new Error('Could not load story catalog from git HEAD.');
    const m = {};
    res.catalog.forEach((s) => { m[s.id] = normalizeScene(s); });
    return { label: 'git HEAD', map: m };
  }
  const asFile = path.isAbsolute(target) ? target : path.join(ROOT, target);
  if (fs.existsSync(asFile)) {
    const parsed = JSON.parse(fs.readFileSync(asFile, 'utf8'));
    return { label: path.relative(ROOT, asFile), map: parsed.scenes || {} };
  }
  if (target === 'baseline' && fs.existsSync(BASELINE_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf8'));
    return { label: 'story-snapshots/baseline.json', map: parsed.scenes || {} };
  }
  const res = loadGitCatalog(target);
  if (!res) throw new Error(`Could not load snapshot file or git ref "${target}".`);
  const m = {};
  res.catalog.forEach((s) => { m[s.id] = normalizeScene(s); });
  return { label: `git ${target}`, map: m };
}

function cmdDiff(target, strict) {
  const { catalog, locks } = loadCurrentCatalog();
  const afterMap = {};
  catalog.forEach((s) => { afterMap[s.id] = normalizeScene(s); });
  const baseline = loadBaselineMap(target || 'HEAD');
  const report = diffSnapshots(baseline.map, afterMap, locks);

  console.log(`Story Diff vs ${baseline.label}`);
  console.log(`  Changed: ${report.changed.length} | Added: ${report.added.length} | Removed: ${report.removed.length} | Locked scenes touched: ${report.lockedViolations.length}`);

  if (report.added.length) {
    console.log('\n+ ADDED SCENES:');
    report.added.forEach((s) => console.log(`  + ${s.id} (${s.source}) — ${s.title}`));
  }
  if (report.removed.length) {
    console.log('\n- REMOVED SCENES:');
    report.removed.forEach((s) => console.log(`  - ${s.id} (${s.source}) — ${s.title}`));
  }
  if (report.changed.length) {
    console.log('\n~ CHANGED SCENES:');
    for (const ch of report.changed) {
      const lockBadge = ch.locked ? ' [🔒 LOCKED!]' : '';
      console.log(`\n=== ${ch.id}${lockBadge} (${ch.source}) · ${ch.title} ===`);
      if (ch.locked) console.log(`  ⚠ Lock note: ${ch.lockNote}`);
      const maxLen = Math.max(ch.before.length, ch.after.length);
      for (let i = 0; i < maxLen; i++) {
        const bLine = ch.before[i];
        const aLine = ch.after[i];
        if (bLine === aLine) continue;
        if (bLine !== undefined) console.log(`  - BEFORE: ${bLine}`);
        if (aLine !== undefined) console.log(`  + AFTER : ${aLine}`);
      }
    }
  } else if (!report.added.length && !report.removed.length) {
    console.log('\nNo dialogue changes detected.');
  }

  if (report.lockedViolations.length > 0) {
    console.error('\n⚠ WARNING: Locked scene(s) were modified:');
    report.lockedViolations.forEach((v) => console.error(`  🔒 ${v.id} (${v.reason}) — ${v.note}`));
    if (strict) process.exit(2);
  }
}

function cmdHistory(sceneId, limit) {
  if (!sceneId) {
    console.error('Usage: node scripts/story-guard.js history <scene_id> [limit]');
    process.exit(1);
  }
  const maxCommits = Math.max(1, parseInt(limit || '20', 10) || 20);
  const logOut = execFileSync(
    'git',
    ['log', `-${maxCommits}`, '--format=%h\t%ad\t%s', '--date=short', '--', 'js/story/', 'js/story.js', 'js/data.js'],
    { cwd: ROOT, encoding: 'utf8' }
  ).trim();
  const commits = logOut ? logOut.split('\n').map((l) => l.split('\t')) : [];
  console.log(`History for scene "${sceneId}" (distinct versions):`);
  let prevJoined = null;
  let shown = 0;

  // Include current working tree first
  const cur = loadCurrentCatalog().catalog.find((s) => s.id === sceneId);
  if (cur) {
    const lines = flattenSceneText(cur);
    prevJoined = lines.join('\n');
    console.log('\n[WORKING TREE]');
    lines.forEach((l) => console.log('  ' + l));
    shown++;
  }

  for (const [hash, date, subject] of commits) {
    const loaded = loadGitCatalog(hash);
    if (!loaded) continue;
    const found = loaded.catalog.find((s) => s.id === sceneId);
    if (!found) continue;
    const lines = flattenSceneText(found);
    const joined = lines.join('\n');
    if (joined === prevJoined) continue;
    prevJoined = joined;
    shown++;
    console.log(`\n[${hash} · ${date}] ${subject}`);
    lines.forEach((l) => console.log('  ' + l));
  }
  if (shown === 0) {
    console.log(`  No scene with id "${sceneId}" found.`);
  }
}

function cmdLocks() {
  const { catalog, locks } = loadCurrentCatalog();
  const ids = Object.keys(locks);
  console.log(`Locked scenes (${ids.length} / ${catalog.length}):`);
  ids.forEach((id) => {
    const sc = catalog.find((s) => s.id === id);
    console.log(`  🔒 ${id}${sc ? ` (${sc.source})` : ' [NOT FOUND]'} — ${locks[id]}`);
  });
}

function cmdExportMd() {
  fs.mkdirSync(SNAP_DIR, { recursive: true });
  const { catalog } = loadCurrentCatalog();
  const out = ['# Sunseed — Full Script Export', '', `_Generated ${new Date().toISOString()} · ${catalog.length} scenes_`, ''];
  let lastCat = '';
  for (const sc of catalog) {
    if (sc.categoryLabel !== lastCat) {
      lastCat = sc.categoryLabel;
      out.push(`## ${lastCat}`, '');
    }
    const lockMark = sc.locked ? ' 🔒' : '';
    out.push(`### ${sc.title} (\`${sc.id}\`)${lockMark}`, `_${sc.source} · ${sc.trigger}_`, '');
    flattenSceneText(sc).slice(1).forEach((line) => out.push('- ' + line));
    out.push('');
  }
  const mdPath = path.join(SNAP_DIR, 'script-export.md');
  fs.writeFileSync(mdPath, out.join('\n'), 'utf8');
  console.log(`Exported full readable script to ${path.relative(ROOT, mdPath)} (${catalog.length} scenes).`);
}

// Main CLI dispatch
const args = process.argv.slice(2);
const cmd = args[0] || 'diff';
const strict = args.includes('--strict');
const positional = args.filter((a) => !a.startsWith('--'));

try {
  if (cmd === 'snapshot') cmdSnapshot(positional[1]);
  else if (cmd === 'diff' || cmd === 'check') cmdDiff(positional[1] || 'HEAD', strict || cmd === 'check');
  else if (cmd === 'history') cmdHistory(positional[1], positional[2]);
  else if (cmd === 'locks') cmdLocks();
  else if (cmd === 'export-md') cmdExportMd();
  else {
    console.log('Usage:');
    console.log('  node scripts/story-guard.js diff [HEAD|baseline|<commit>|<file>] [--strict]');
    console.log('  node scripts/story-guard.js check [HEAD|baseline]   # exits non-zero if a locked scene changed');
    console.log('  node scripts/story-guard.js snapshot [label]');
    console.log('  node scripts/story-guard.js history <scene_id> [limit]');
    console.log('  node scripts/story-guard.js locks');
    console.log('  node scripts/story-guard.js export-md');
  }
} catch (err) {
  console.error('Error:', err.message);
  process.exit(1);
}
