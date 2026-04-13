/**
 * jira.js — Jira REST API v3 integration
 */

import { getConfig } from '../config.js';

function getHeaders() {
  const { jiraEmail, jiraToken } = getConfig();
  const encoded = btoa(`${jiraEmail}:${jiraToken}`);
  return {
    Authorization: `Basic ${encoded}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

function base(url) {
  return url.replace(/\/$/, '');
}

/**
 * Search Jira issues by JQL query
 */
export async function searchIssues(jql, maxResults = 50) {
  const { jiraUrl } = getConfig();
  if (!jiraUrl) throw new Error('Jira URL not configured');

  const params = new URLSearchParams({
    jql,
    maxResults,
    fields: 'summary,status,priority,assignee,issuetype,project,sprint,fixVersions,labels,created,updated',
  });

  const res = await fetch(`${base(jiraUrl)}/rest/api/3/search?${params}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(`Jira search failed ${res.status}: ${res.statusText}`);
  const data = await res.json();
  return (data.issues || []).map(normalizeIssue);
}

/**
 * Get a single Jira issue
 */
export async function getIssue(key) {
  const { jiraUrl } = getConfig();
  const res = await fetch(`${base(jiraUrl)}/rest/api/3/issue/${key}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(`Jira issue fetch failed: ${res.status}`);
  const data = await res.json();
  return normalizeIssue(data);
}

/**
 * Get remote links (e.g. Jenkins build links) attached to a Jira issue
 */
export async function getIssueRemoteLinks(key) {
  const { jiraUrl } = getConfig();
  const res = await fetch(`${base(jiraUrl)}/rest/api/3/issue/${key}/remotelink`, {
    headers: getHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

/**
 * Fetch issues linked to a Jenkins job by label or project
 * Strategy: search for issues with label = jobName OR in the jiraProject matching the job
 */
export async function fetchIssuesForJob(job) {
  const jql = job.jiraProject
    ? `project = "${job.jiraProject}" AND sprint in openSprints() ORDER BY priority ASC`
    : `labels = "${job.name}" ORDER BY priority ASC`;
  return searchIssues(jql, 20);
}

export async function fetchAllOpenIssues() {
  return searchIssues('sprint in openSprints() ORDER BY priority ASC', 100);
}

// ─── Normalizers ────────────────────────────────────────────────────────────

function normalizeIssue(raw) {
  const f = raw.fields || {};
  const sprintField = f['customfield_10020'] || f['sprint'];
  const sprintName = Array.isArray(sprintField)
    ? sprintField.at(-1)?.name
    : sprintField?.name || null;

  return {
    key: raw.key,
    summary: f.summary || '(No summary)',
    status: f.status?.name || 'Unknown',
    priority: f.priority?.name || 'Medium',
    type: f.issuetype?.name || 'Issue',
    project: f.project?.key || '',
    assignee: f.assignee
      ? { displayName: f.assignee.displayName, emailAddress: f.assignee.emailAddress }
      : null,
    sprint: sprintName,
    created: f.created,
    updated: f.updated,
    jenkinsjob: null, // enriched at app level if needed
  };
}
