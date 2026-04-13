/**
 * config.js — Persistent configuration via localStorage
 */

const CONFIG_KEY = 'jj_dashboard_config';

const DEFAULTS = {
  jenkinsUrl: '',
  jenkinsUser: '',
  jenkinsToken: '',
  jiraUrl: '',
  jiraEmail: '',
  jiraToken: '',
  pollInterval: 60,       // seconds
  useMockData: true,
  jiraJqlTemplate: 'project = "{project}" AND sprint in openSprints()',
  maxJobs: 50,
};

export function getConfig() {
  try {
    const stored = localStorage.getItem(CONFIG_KEY);
    return stored ? { ...DEFAULTS, ...JSON.parse(stored) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveConfig(partial) {
  const current = getConfig();
  const updated = { ...current, ...partial };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(updated));
  return updated;
}

export function resetConfig() {
  localStorage.removeItem(CONFIG_KEY);
  return { ...DEFAULTS };
}
