/**
 * jiraPanel.js — Jira issues panel component
 */

import { jiraStatusClass, priorityIcon, getInitials } from '../utils.js';
import { getConfig } from '../config.js';

export function renderJiraPanel(jiraIssues) {
  const container = document.getElementById('jira-panel');
  if (!container) return;

  if (!jiraIssues.length) {
    container.innerHTML = `<div class="empty-state">No Jira issues found. Configure your Jira credentials in Settings.</div>`;
    return;
  }

  // Group by status
  const groups = {
    'Blocked': [],
    'In Progress': [],
    'In Review': [],
    'To Do': [],
    'Done': [],
  };

  jiraIssues.forEach(issue => {
    if (groups[issue.status]) groups[issue.status].push(issue);
    else groups['To Do'].push(issue);
  });

  const jiraUrl = getConfig().jiraUrl || '#';

  const renderGroup = (label, issues, colorClass) => {
    if (!issues.length) return '';
    return `
      <div class="jira-group">
        <div class="jira-group-header">
          <span class="jira-group-dot ${colorClass}"></span>
          <span class="jira-group-label">${label}</span>
          <span class="jira-group-count">${issues.length}</span>
        </div>
        <div class="jira-group-issues">
          ${issues.map(issue => renderIssueCard(issue, jiraUrl)).join('')}
        </div>
      </div>`;
  };

  container.innerHTML = `
    <div class="jira-columns">
      ${renderGroup('Blocked', groups['Blocked'], 'dot-blocked')}
      ${renderGroup('In Progress', groups['In Progress'], 'dot-inprogress')}
      ${renderGroup('In Review', groups['In Review'], 'dot-review')}
      ${renderGroup('To Do', groups['To Do'], 'dot-todo')}
      ${renderGroup('Done', groups['Done'], 'dot-done')}
    </div>`;
}

function renderIssueCard(issue, jiraUrl) {
  const initials = issue.assignee ? getInitials(issue.assignee.displayName) : '?';
  const assigneeName = issue.assignee?.displayName || 'Unassigned';
  const badgeClass = jiraStatusClass(issue.status);

  return `
    <a class="jira-card" href="${jiraUrl}/browse/${issue.key}" target="_blank">
      <div class="jira-card-top">
        <div class="jira-card-left">
          <span class="jira-priority">${priorityIcon(issue.priority)}</span>
          <code class="jira-key">${issue.key}</code>
          <span class="jira-type-badge">${issue.type}</span>
        </div>
        <span class="jira-status-badge ${badgeClass}">${issue.status}</span>
      </div>
      <p class="jira-summary">${issue.summary}</p>
      <div class="jira-card-footer">
        <div class="jira-assignee" title="${assigneeName}">
          <div class="avatar-sm">${initials}</div>
          <span class="assignee-name">${assigneeName}</span>
        </div>
        ${issue.sprint ? `<span class="jira-sprint">${issue.sprint}</span>` : ''}
        ${issue.jenkinsjob ? `<span class="jira-link-job">🔗 ${issue.jenkinsjob}</span>` : ''}
      </div>
    </a>`;
}
