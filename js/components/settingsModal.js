/**
 * settingsModal.js — Settings/config panel
 */

import { getConfig, saveConfig } from '../config.js';

export function initSettingsModal(onSave) {
  const modal = document.getElementById('settings-modal');
  const overlay = document.getElementById('modal-overlay');
  const openBtn = document.getElementById('btn-settings');
  const closeBtn = document.getElementById('settings-close');
  const form = document.getElementById('settings-form');

  function openModal() {
    const cfg = getConfig();
    document.getElementById('s-jenkins-url').value = cfg.jenkinsUrl;
    document.getElementById('s-jenkins-user').value = cfg.jenkinsUser;
    document.getElementById('s-jenkins-token').value = cfg.jenkinsToken;
    document.getElementById('s-jira-url').value = cfg.jiraUrl;
    document.getElementById('s-jira-email').value = cfg.jiraEmail;
    document.getElementById('s-jira-token').value = cfg.jiraToken;
    document.getElementById('s-poll-interval').value = cfg.pollInterval;
    document.getElementById('s-mock-mode').checked = cfg.useMockData;
    modal.classList.add('open');
    overlay.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
    overlay.classList.remove('open');
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', closeModal);

  // Also allow sidebar settings link
  document.getElementById('nav-settings')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updated = saveConfig({
      jenkinsUrl: document.getElementById('s-jenkins-url').value.trim(),
      jenkinsUser: document.getElementById('s-jenkins-user').value.trim(),
      jenkinsToken: document.getElementById('s-jenkins-token').value.trim(),
      jiraUrl: document.getElementById('s-jira-url').value.trim(),
      jiraEmail: document.getElementById('s-jira-email').value.trim(),
      jiraToken: document.getElementById('s-jira-token').value.trim(),
      pollInterval: parseInt(document.getElementById('s-poll-interval').value, 10) || 60,
      useMockData: document.getElementById('s-mock-mode').checked,
    });
    closeModal();
    showSaveToast();
    onSave?.(updated);
  });
}

function showSaveToast() {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = '✓ Settings saved & dashboard refreshing…';
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('toast-show'), 10);
  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}
