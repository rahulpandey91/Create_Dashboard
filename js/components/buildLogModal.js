/**
 * buildLogModal.js — Slide-in build log drawer
 */

import { ansiToHtml } from '../utils.js';
import { fetchBuildLog } from '../api/jenkins.js';
import { getMockBuildLog } from '../api/mock.js';
import { getConfig } from '../config.js';

export function initBuildLogModal() {
  const drawer = document.getElementById('log-drawer');
  const overlay = document.getElementById('log-overlay');
  const closeBtn = document.getElementById('log-close');

  closeBtn?.addEventListener('click', closeDrawer);
  overlay?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });
}

function closeDrawer() {
  document.getElementById('log-drawer')?.classList.remove('open');
  document.getElementById('log-overlay')?.classList.remove('open');
}

export async function openLogDrawer(jobName, buildNumber) {
  const drawer = document.getElementById('log-drawer');
  const overlay = document.getElementById('log-overlay');
  const title = document.getElementById('log-title');
  const content = document.getElementById('log-content');

  if (!drawer) return;
  title.textContent = `${jobName} — Build #${buildNumber}`;
  content.innerHTML = '<div class="log-loading">Loading console output…</div>';
  drawer.classList.add('open');
  overlay.classList.add('open');

  try {
    let log;
    const { useMockData } = getConfig();
    if (useMockData) {
      await new Promise(r => setTimeout(r, 600));
      log = getMockBuildLog(jobName);
    } else {
      log = await fetchBuildLog(jobName, buildNumber);
    }
    content.innerHTML = `<pre class="log-pre">${ansiToHtml(log)}</pre>`;
    content.scrollTop = content.scrollHeight;
  } catch (err) {
    content.innerHTML = `<div class="log-error">❌ Failed to load log: ${err.message}</div>`;
  }
}
