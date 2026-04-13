/**
 * app.js — Main application entry point & orchestrator
 */

import { getConfig } from './config.js';
import { fetchAllJobs } from './api/jenkins.js';
import { fetchAllMockJiraIssues, fetchMockJobs } from './api/mock.js';
import { searchIssues } from './api/jira.js';
import { renderStatsBar } from './components/statsBar.js';
import { renderJobCards } from './components/jobCard.js';
import { renderJiraPanel } from './components/jiraPanel.js';
import { initSettingsModal } from './components/settingsModal.js';
import { initBuildLogModal, openLogDrawer } from './components/buildLogModal.js';

// ─── State ───────────────────────────────────────────────────────────────────
let state = {
  jobs: [],
  jiraIssues: [],
  loading: false,
  lastRefresh: null,
  error: null,
  filter: { status: 'ALL', search: '' },
  activeView: 'dashboard',
};
let pollTimer = null;

// ─── Data Fetching ────────────────────────────────────────────────────────────
async function fetchData() {
  const cfg = getConfig();
  setLoading(true);
  try {
    let jobs, jiraIssues;
    if (cfg.useMockData) {
      [jobs, jiraIssues] = await Promise.all([fetchMockJobs(), fetchAllMockJiraIssues()]);
    } else {
      [jobs, jiraIssues] = await Promise.all([
        fetchAllJobs(),
        searchIssues('sprint in openSprints() ORDER BY priority ASC', 100).catch(() => []),
      ]);
    }
    state.jobs = jobs;
    state.jiraIssues = jiraIssues;
    state.lastRefresh = Date.now();
    state.error = null;
  } catch (err) {
    state.error = err.message;
    console.error('[Dashboard] Fetch error:', err);
  } finally {
    setLoading(false);
    renderAll();
    updateLastRefreshLabel();
    schedulePoll();
  }
}

// ─── Rendering ────────────────────────────────────────────────────────────────
function renderAll() {
  const { jobs, jiraIssues, filter } = state;

  // Apply filters
  let filteredJobs = jobs.filter(j => {
    const matchStatus = filter.status === 'ALL' || j.status === filter.status;
    const matchSearch = !filter.search ||
      j.displayName.toLowerCase().includes(filter.search.toLowerCase()) ||
      j.name.toLowerCase().includes(filter.search.toLowerCase());
    return matchStatus && matchSearch;
  });

  renderStatsBar(jobs, jiraIssues);
  renderJobCards(filteredJobs, jiraIssues, (jobName, buildNum) => {
    openLogDrawer(jobName, buildNum);
  });
  renderJiraPanel(jiraIssues);
  renderErrorBanner();
  updateMockBadge();
}

function renderErrorBanner() {
  const banner = document.getElementById('error-banner');
  if (!banner) return;
  if (state.error) {
    banner.textContent = `⚠ Could not connect: ${state.error}. Showing last data.`;
    banner.style.display = 'block';
  } else {
    banner.style.display = 'none';
  }
}

function updateMockBadge() {
  const badge = document.getElementById('mock-badge');
  if (!badge) return;
  const cfg = getConfig();
  badge.style.display = cfg.useMockData ? 'inline-flex' : 'none';
}

function updateLastRefreshLabel() {
  const el = document.getElementById('last-refresh');
  if (!el || !state.lastRefresh) return;
  const d = new Date(state.lastRefresh);
  el.textContent = `Last refreshed: ${d.toLocaleTimeString()}`;
}

function setLoading(v) {
  state.loading = v;
  const spinner = document.getElementById('refresh-spinner');
  const refreshBtn = document.getElementById('btn-refresh');
  if (spinner) spinner.style.display = v ? 'inline-block' : 'none';
  if (refreshBtn) refreshBtn.disabled = v;
}

// ─── Polling ──────────────────────────────────────────────────────────────────
function schedulePoll() {
  clearTimeout(pollTimer);
  const { pollInterval } = getConfig();
  const intervalMs = (pollInterval || 60) * 1000;
  pollTimer = setTimeout(() => fetchData(), intervalMs);
}

// ─── Navigation ───────────────────────────────────────────────────────────────
function setActiveView(view) {
  state.activeView = view;
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.view === view);
  });
  document.querySelectorAll('.view-section').forEach(s => {
    s.style.display = s.dataset.view === view ? '' : 'none';
  });
}

// ─── Event Wiring ─────────────────────────────────────────────────────────────
function wireUI() {
  // Nav links
  document.querySelectorAll('.nav-link[data-view]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setActiveView(link.dataset.view);
    });
  });

  // Refresh button
  document.getElementById('btn-refresh')?.addEventListener('click', fetchData);

  // Status filter chips
  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.filter.status = chip.dataset.status;
      renderAll();
    });
  });

  // Search box
  document.getElementById('job-search')?.addEventListener('input', (e) => {
    state.filter.search = e.target.value;
    renderAll();
  });

  // Settings modal
  initSettingsModal((cfg) => {
    clearTimeout(pollTimer);
    fetchData();
  });

  // Build log drawer
  initBuildLogModal();

  // Expose openLogDrawer globally for inline onclick handlers
  window.__openLog = openLogDrawer;

  // Sidebar toggle (mobile)
  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('open');
  });
}

// ─── Boot ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  wireUI();
  setActiveView('dashboard');
  fetchData();
});
