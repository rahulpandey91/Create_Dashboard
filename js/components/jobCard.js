/**
 * jobCard.js — Jenkins job card component
 */

import { formatDuration, timeAgo, statusColor, statusLabel } from '../utils.js';
import { getMockBuildLog } from '../api/mock.js';
import { getConfig } from '../config.js';

function sparklineSVG(history) {
  const results = history.map(b => b.result);
  const w = 80, h = 20;
  const step = w / Math.max(results.length - 1, 1);
  const vals = results.map(r =>
    r === 'SUCCESS' ? 0 : r === 'UNSTABLE' ? 0.5 : 1
  );
  const pts = vals.map((v, i) => `${i * step},${v * (h - 4) + 2}`).join(' ');

  const colors = results.map(r =>
    r === 'SUCCESS' ? '#2ecc71' : r === 'UNSTABLE' ? '#f39c12' : r === 'RUNNING' ? '#3498db' : '#e74c3c'
  );

  const circles = vals.map((v, i) =>
    `<circle cx="${i * step}" cy="${v * (h - 4) + 2}" r="2.5" fill="${colors[i]}"/>`
  ).join('');

  return `
    <svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" class="sparkline">
      <polyline points="${pts}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
      ${circles}
    </svg>`;
}

function testBar(testReport) {
  if (!testReport) return '<span class="test-na">No test data</span>';
  const { passed, failed, skipped, total, passRate } = testReport;
  const pct = passRate;
  const failPct = total ? Math.round((failed / total) * 100) : 0;
  const skipPct = total ? Math.round((skipped / total) * 100) : 0;

  return `
    <div class="test-bar-wrap">
      <div class="test-bar">
        <div class="test-bar-pass" style="width:${pct}%" title="${passed} passed"></div>
        <div class="test-bar-skip" style="width:${skipPct}%" title="${skipped} skipped"></div>
        <div class="test-bar-fail" style="width:${failPct}%" title="${failed} failed"></div>
      </div>
      <div class="test-bar-labels">
        <span class="tc-pass">✓ ${passed}</span>
        <span class="tc-skip">– ${skipped}</span>
        <span class="tc-fail">✗ ${failed}</span>
        <span class="tc-rate">${pct}%</span>
      </div>
    </div>`;
}

export function renderJobCards(jobs, jiraIssues, onLogClick) {
  const container = document.getElementById('jobs-grid');
  if (!container) return;

  if (!jobs.length) {
    container.innerHTML = `<div class="empty-state">No Jenkins jobs found. Configure your Jenkins URL in Settings.</div>`;
    return;
  }

  container.innerHTML = jobs.map(job => {
    const sc = statusColor(job.status);
    const sl = statusLabel(job.status);
    const isRunning = job.status === 'RUNNING';
    const linked = jiraIssues.filter(i => i.jenkinsjob === job.name).slice(0, 3);

    const jiraChips = linked.map(i => `
      <a class="jira-chip" href="${getConfig().jiraUrl}/browse/${i.key}" target="_blank" title="${i.summary}">
        <span class="jira-chip-key">${i.key}</span>
        <span class="jira-chip-status ${i.status.toLowerCase().replace(/\s/g,'-')}">${i.status}</span>
      </a>`).join('');

    return `
    <div class="job-card ${isRunning ? 'job-running' : ''}" data-job="${job.name}" style="--job-color:${sc}">
      <div class="job-card-top">
        <div class="job-status-dot ${isRunning ? 'pulse' : ''}" style="background:${sc}"></div>
        <div class="job-name-block">
          <h3 class="job-title">${job.displayName}</h3>
          <span class="job-meta">#${job.buildNumber || '—'} &bull; ${timeAgo(job.timestamp)}</span>
        </div>
        <div class="job-badge" style="background:${sc}22;color:${sc};border:1px solid ${sc}44">
          ${sl}
        </div>
      </div>

      <div class="job-card-body">
        <div class="job-row">
          <span class="job-row-label">Duration</span>
          <span class="job-row-val">${formatDuration(job.duration)}</span>
        </div>
        <div class="job-row">
          <span class="job-row-label">Triggered by</span>
          <span class="job-row-val">${job.triggeredBy}</span>
        </div>
        <div class="job-row">
          <span class="job-row-label">History</span>
          <span class="job-row-val">${job.history?.length ? sparklineSVG(job.history) : '—'}</span>
        </div>
        <div class="job-tests">
          ${testBar(job.testReport)}
        </div>
      </div>

      ${linked.length ? `<div class="job-jira-chips">${jiraChips}</div>` : ''}

      <div class="job-card-footer">
        <button class="btn-ghost btn-sm" onclick="window.open('${job.url}','_blank')">🔗 Open in Jenkins</button>
        <button class="btn-primary btn-sm" onclick='window.__openLog("${job.name}", ${job.buildNumber})'>📋 View Log</button>
      </div>
    </div>`;
  }).join('');
}
