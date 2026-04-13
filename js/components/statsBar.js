/**
 * statsBar.js — Top summary statistics bar
 */

import { formatDuration, statusColor } from '../utils.js';

export function renderStatsBar(jobs, jiraIssues) {
  const total = jobs.length;
  const passing = jobs.filter(j => j.status === 'SUCCESS').length;
  const failing = jobs.filter(j => j.status === 'FAILURE').length;
  const running = jobs.filter(j => j.status === 'RUNNING').length;
  const unstable = jobs.filter(j => j.status === 'UNSTABLE').length;
  const passRate = total ? Math.round((passing / total) * 100) : 0;

  const openBugs = jiraIssues.filter(
    i => (i.status !== 'Done') && (i.type === 'Bug' || i.type === 'Bug Report')
  ).length;

  const avgDuration = (() => {
    const valid = jobs.filter(j => j.duration);
    if (!valid.length) return 0;
    return Math.round(valid.reduce((a, j) => a + j.duration, 0) / valid.length);
  })();

  const container = document.getElementById('stats-bar');
  if (!container) return;

  const passRingColor = passRate >= 80 ? 'var(--success)' : passRate >= 50 ? 'var(--warning)' : 'var(--danger)';
  const dashoffset = 283 - (283 * passRate) / 100;

  container.innerHTML = `
    <div class="stat-card stat-main">
      <div class="stat-ring-wrap">
        <svg viewBox="0 0 100 100" class="stat-ring">
          <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="10"/>
          <circle cx="50" cy="50" r="45" fill="none" stroke="${passRingColor}" stroke-width="10"
            stroke-dasharray="283" stroke-dashoffset="${dashoffset}"
            stroke-linecap="round" transform="rotate(-90 50 50)"
            style="transition:stroke-dashoffset 1s ease"/>
        </svg>
        <div class="stat-ring-label">
          <span class="stat-big">${passRate}%</span>
          <span class="stat-sub">Pass Rate</span>
        </div>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(99,230,190,0.15);color:var(--success)">✓</div>
      <div class="stat-info">
        <span class="stat-num">${passing}</span>
        <span class="stat-label">Passing</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(231,76,60,0.15);color:var(--danger)">✗</div>
      <div class="stat-info">
        <span class="stat-num">${failing}</span>
        <span class="stat-label">Failing</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(52,152,219,0.15);color:var(--info)">⟳</div>
      <div class="stat-info">
        <span class="stat-num">${running}</span>
        <span class="stat-label">Running</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(243,156,18,0.15);color:var(--warning)">⚠</div>
      <div class="stat-info">
        <span class="stat-num">${unstable}</span>
        <span class="stat-label">Unstable</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(155,89,182,0.15);color:var(--purple)">🐛</div>
      <div class="stat-info">
        <span class="stat-num">${openBugs}</span>
        <span class="stat-label">Open Bugs</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(255,255,255,0.08);color:var(--text-muted)">⏱</div>
      <div class="stat-info">
        <span class="stat-num">${formatDuration(avgDuration)}</span>
        <span class="stat-label">Avg Duration</span>
      </div>
    </div>

    <div class="stat-card">
      <div class="stat-icon" style="background:rgba(255,255,255,0.08);color:var(--text-muted)">📋</div>
      <div class="stat-info">
        <span class="stat-num">${total}</span>
        <span class="stat-label">Total Jobs</span>
      </div>
    </div>
  `;
}
