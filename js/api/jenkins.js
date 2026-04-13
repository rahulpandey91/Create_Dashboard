/**
 * jenkins.js — Jenkins REST API integration
 */

import { getConfig } from '../config.js';

function getHeaders() {
  const { jenkinsUser, jenkinsToken } = getConfig();
  if (!jenkinsUser || !jenkinsToken) return {};
  const encoded = btoa(`${jenkinsUser}:${jenkinsToken}`);
  return { Authorization: `Basic ${encoded}` };
}

function base(url) {
  return url.replace(/\/$/, '');
}

export async function fetchAllJobs() {
  const { jenkinsUrl } = getConfig();
  if (!jenkinsUrl) throw new Error('Jenkins URL not configured');

  const tree = 'jobs[name,displayName,color,url,lastBuild[number,result,duration,timestamp,url,builtOn,description],lastSuccessfulBuild[number],lastFailedBuild[number]]';
  const res = await fetch(`${base(jenkinsUrl)}/api/json?tree=${encodeURIComponent(tree)}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(`Jenkins responded ${res.status}: ${res.statusText}`);
  const data = await res.json();
  return normalizeJobs(data.jobs || []);
}

export async function fetchJobDetails(jobName) {
  const { jenkinsUrl } = getConfig();
  const url = `${base(jenkinsUrl)}/job/${encodeURIComponent(jobName)}/api/json?tree=name,displayName,description,color,builds[number,result,duration,timestamp]{0,12},lastBuild[number,result,duration,timestamp,url]`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) throw new Error(`Jenkins job fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchTestReport(jobName, buildNumber) {
  const { jenkinsUrl } = getConfig();
  const url = `${base(jenkinsUrl)}/job/${encodeURIComponent(jobName)}/${buildNumber}/testReport/api/json?tree=totalCount,failCount,skipCount,passCount`;
  try {
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) return null;
    const data = await res.json();
    const total = data.totalCount || 0;
    const failed = data.failCount || 0;
    const skipped = data.skipCount || 0;
    const passed = data.passCount || (total - failed - skipped);
    return { total, passed, failed, skipped, passRate: total ? Math.round((passed / total) * 100) : 100 };
  } catch { return null; }
}

export async function fetchBuildLog(jobName, buildNumber) {
  const { jenkinsUrl } = getConfig();
  const url = `${base(jenkinsUrl)}/job/${encodeURIComponent(jobName)}/${buildNumber}/consoleText`;
  const res = await fetch(url, { headers: getHeaders() });
  if (!res.ok) throw new Error(`Log fetch failed: ${res.status}`);
  return res.text();
}

// Map Jenkins color codes to normalised status strings
function colorToStatus(color) {
  if (!color) return 'NOT_BUILT';
  if (color.endsWith('_anime')) return 'RUNNING';
  if (color === 'blue') return 'SUCCESS';
  if (color === 'red') return 'FAILURE';
  if (color === 'yellow') return 'UNSTABLE';
  if (color === 'aborted') return 'ABORTED';
  if (color === 'disabled') return 'DISABLED';
  return 'NOT_BUILT';
}

function normalizeJobs(rawJobs) {
  return rawJobs.map(j => {
    const lb = j.lastBuild || {};
    return {
      name: j.name,
      displayName: j.displayName || j.name,
      status: lb.result || colorToStatus(j.color),
      buildNumber: lb.number || null,
      duration: lb.duration || null,
      timestamp: lb.timestamp || null,
      url: j.url || '#',
      triggeredBy: lb.description || 'Unknown',
      history: [],       // fetched separately if needed
      testReport: null,  // fetched separately
      jiraProject: null,
    };
  });
}
