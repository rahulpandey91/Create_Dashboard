/**
 * utils.js — Shared helper functions
 */

export function formatDuration(ms) {
  if (!ms) return '—';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}m ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function timeAgo(timestamp) {
  if (!timestamp) return '—';
  const diff = Date.now() - timestamp;
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function statusColor(status) {
  const map = {
    SUCCESS: 'var(--success)',
    FAILURE: 'var(--danger)',
    UNSTABLE: 'var(--warning)',
    RUNNING: 'var(--info)',
    ABORTED: 'var(--muted)',
    DISABLED: 'var(--muted)',
    NOT_BUILT: 'var(--muted)',
  };
  return map[status] || 'var(--muted)';
}

export function statusLabel(status) {
  const map = {
    SUCCESS: '✓ Passed',
    FAILURE: '✗ Failed',
    UNSTABLE: '⚠ Unstable',
    RUNNING: '⟳ Running',
    ABORTED: '⊘ Aborted',
    DISABLED: '– Disabled',
    NOT_BUILT: '• Not Built',
  };
  return map[status] || status;
}

export function jiraStatusClass(status) {
  const map = {
    'To Do': 'badge-todo',
    'In Progress': 'badge-inprogress',
    'In Review': 'badge-review',
    'Done': 'badge-done',
    'Blocked': 'badge-blocked',
  };
  return map[status] || 'badge-todo';
}

export function priorityIcon(priority) {
  const map = {
    Highest: '🔴',
    High: '🟠',
    Medium: '🟡',
    Low: '🔵',
    Lowest: '⚪',
  };
  return map[priority] || '🟡';
}

export function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Convert ANSI escape codes to HTML spans for log display
 */
export function ansiToHtml(text) {
  const ANSI_COLORS = {
    '30': '#555', '31': '#e74c3c', '32': '#2ecc71', '33': '#f39c12',
    '34': '#3498db', '35': '#9b59b6', '36': '#1abc9c', '37': '#ecf0f1',
    '90': '#888', '91': '#ff6b6b', '92': '#69db7c', '93': '#ffd43b',
    '94': '#74c0fc', '95': '#da77f2', '96': '#63e6be', '97': '#f8f9fa',
  };
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\x1b\[(\d+)m/g, (_, code) => {
      if (code === '0') return '</span>';
      if (code === '1') return '<span style="font-weight:bold">';
      const color = ANSI_COLORS[code];
      return color ? `<span style="color:${color}">` : '';
    })
    .replace(/\n/g, '<br>');
}
