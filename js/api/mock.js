/**
 * mock.js — Realistic mock data mirroring Jenkins + Jira API shapes
 */

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const JOB_STATUSES = ['SUCCESS', 'FAILURE', 'UNSTABLE', 'RUNNING', 'ABORTED', 'NOT_BUILT'];
const JIRA_STATUSES = ['To Do', 'In Progress', 'In Review', 'Done', 'Blocked'];
const PRIORITIES = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];
const ASSIGNEES = [
  { displayName: 'Alice Kumar', emailAddress: 'alice@example.com' },
  { displayName: 'Bob Chen', emailAddress: 'bob@example.com' },
  { displayName: 'Clara Singh', emailAddress: 'clara@example.com' },
  { displayName: 'Dev Patel', emailAddress: 'dev@example.com' },
  { displayName: 'Eve O\'Brien', emailAddress: 'eve@example.com' },
];

function buildHistory(count = 10) {
  return Array.from({ length: count }, (_, i) => ({
    number: 100 + i,
    result: randChoice(['SUCCESS', 'FAILURE', 'UNSTABLE', 'SUCCESS', 'SUCCESS']),
    duration: rand(30000, 600000),
    timestamp: Date.now() - (count - i) * 3600000,
  }));
}

function buildTestReport(status) {
  const total = rand(50, 500);
  const failed = status === 'FAILURE' ? rand(5, Math.floor(total * 0.3)) :
                 status === 'UNSTABLE' ? rand(1, 10) : 0;
  const skipped = rand(0, 10);
  const passed = total - failed - skipped;
  return { total, passed, failed, skipped, passRate: Math.round((passed / total) * 100) };
}

export const MOCK_JOBS = [
  {
    name: 'smoke-tests-regression',
    displayName: 'Smoke Tests – Regression',
    status: 'SUCCESS',
    buildNumber: 247,
    duration: 183000,
    timestamp: Date.now() - 1800000,
    triggeredBy: 'SCM',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('SUCCESS'),
    jiraProject: 'QA',
  },
  {
    name: 'api-integration-suite',
    displayName: 'API Integration Suite',
    status: 'FAILURE',
    buildNumber: 89,
    duration: 320000,
    timestamp: Date.now() - 900000,
    triggeredBy: 'alice@example.com',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('FAILURE'),
    jiraProject: 'APIX',
  },
  {
    name: 'ui-e2e-playwright',
    displayName: 'UI E2E – Playwright',
    status: 'RUNNING',
    buildNumber: 134,
    duration: null,
    timestamp: Date.now() - 120000,
    triggeredBy: 'Timer',
    url: '#',
    history: buildHistory(),
    testReport: null,
    jiraProject: 'UI',
  },
  {
    name: 'performance-benchmarks',
    displayName: 'Performance Benchmarks',
    status: 'UNSTABLE',
    buildNumber: 56,
    duration: 780000,
    timestamp: Date.now() - 3600000,
    triggeredBy: 'SCM',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('UNSTABLE'),
    jiraProject: 'PERF',
  },
  {
    name: 'security-scan-owasp',
    displayName: 'Security Scan – OWASP',
    status: 'SUCCESS',
    buildNumber: 31,
    duration: 240000,
    timestamp: Date.now() - 7200000,
    triggeredBy: 'Timer',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('SUCCESS'),
    jiraProject: 'SEC',
  },
  {
    name: 'unit-tests-core',
    displayName: 'Unit Tests – Core Module',
    status: 'SUCCESS',
    buildNumber: 512,
    duration: 95000,
    timestamp: Date.now() - 600000,
    triggeredBy: 'SCM',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('SUCCESS'),
    jiraProject: 'CORE',
  },
  {
    name: 'db-migration-tests',
    displayName: 'DB Migration Tests',
    status: 'ABORTED',
    buildNumber: 22,
    duration: 45000,
    timestamp: Date.now() - 5400000,
    triggeredBy: 'bob@example.com',
    url: '#',
    history: buildHistory(),
    testReport: null,
    jiraProject: 'DB',
  },
  {
    name: 'load-test-k6',
    displayName: 'Load Tests – k6',
    status: 'FAILURE',
    buildNumber: 77,
    duration: 620000,
    timestamp: Date.now() - 2700000,
    triggeredBy: 'Timer',
    url: '#',
    history: buildHistory(),
    testReport: buildTestReport('FAILURE'),
    jiraProject: 'PERF',
  },
];

export const MOCK_JIRA_ISSUES = [
  { key: 'QA-101', summary: 'Regression test for login flow fails on Safari', status: 'In Progress', priority: 'High', assignee: ASSIGNEES[0], project: 'QA', jenkinsjob: 'smoke-tests-regression', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'QA-99',  summary: 'Automate checkout end-to-end test', status: 'In Review', priority: 'Medium', assignee: ASSIGNEES[2], project: 'QA', jenkinsjob: 'smoke-tests-regression', type: 'Task', sprint: 'Sprint 14' },
  { key: 'APIX-44', summary: 'API returns 500 on null payload for /orders', status: 'Blocked', priority: 'Highest', assignee: ASSIGNEES[1], project: 'APIX', jenkinsjob: 'api-integration-suite', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'APIX-45', summary: 'Add contract tests for payment gateway', status: 'To Do', priority: 'High', assignee: ASSIGNEES[3], project: 'APIX', jenkinsjob: 'api-integration-suite', type: 'Story', sprint: 'Sprint 15' },
  { key: 'UI-78',  summary: 'Playwright test flaky on CI for dashboard page', status: 'In Progress', priority: 'Medium', assignee: ASSIGNEES[4], project: 'UI', jenkinsjob: 'ui-e2e-playwright', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'PERF-12', summary: 'Response time p99 exceeds 2s under load', status: 'In Progress', priority: 'High', assignee: ASSIGNEES[0], project: 'PERF', jenkinsjob: 'performance-benchmarks', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'PERF-13', summary: 'k6 load test: baseline for 5000 VUs', status: 'To Do', priority: 'Medium', assignee: ASSIGNEES[2], project: 'PERF', jenkinsjob: 'load-test-k6', type: 'Task', sprint: 'Sprint 15' },
  { key: 'SEC-7',  summary: 'OWASP scan: XSS vulnerability in profile page', status: 'In Review', priority: 'Highest', assignee: ASSIGNEES[1], project: 'SEC', jenkinsjob: 'security-scan-owasp', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'CORE-210', summary: 'Unit tests fail intermittently on Windows CI', status: 'In Progress', priority: 'Medium', assignee: ASSIGNEES[3], project: 'CORE', jenkinsjob: 'unit-tests-core', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'DB-18', summary: 'Migration v2.3.1 fails on PostgreSQL 14', status: 'Blocked', priority: 'Highest', assignee: ASSIGNEES[4], project: 'DB', jenkinsjob: 'db-migration-tests', type: 'Bug', sprint: 'Sprint 14' },
  { key: 'QA-105', summary: 'Create test plan for Q2 release', status: 'To Do', priority: 'Low', assignee: ASSIGNEES[0], project: 'QA', jenkinsjob: 'smoke-tests-regression', type: 'Task', sprint: 'Sprint 15' },
  { key: 'UI-80',  summary: 'Add visual regression tests for dark mode', status: 'To Do', priority: 'Low', assignee: ASSIGNEES[2], project: 'UI', jenkinsjob: 'ui-e2e-playwright', type: 'Story', sprint: 'Sprint 15' },
];

export const MOCK_BUILD_LOGS = {
  default: `[Pipeline] Start of Pipeline
[Pipeline] node
Running on Jenkins in /var/lib/jenkins/workspace/build-123
[Pipeline] stage
[Pipeline] { (Checkout) }
[Pipeline] git
Cloning repository https://github.com/example/app.git
[Pipeline] { (Install) }
+ npm ci
added 1243 packages in 12.4s
[Pipeline] { (Test) }
+ npx playwright test --reporter=junit
  ✓ homepage loads correctly (1.2s)
  ✓ login flow - valid credentials (0.8s)
  ✗ login flow - Safari regression (2.1s)
    Error: expect(locator).toBeVisible() — Locator: getByRole('button', { name: 'Submit' })
    Expected: visible  Received: hidden
  ✓ dashboard renders charts (1.5s)
  ✓ user profile updates (0.9s)

  5 passed, 1 failed

[Pipeline] } //stage
[Pipeline] End of Pipeline
FAILED`,
};

export function getMockBuildLog(jobName) {
  return MOCK_BUILD_LOGS[jobName] || MOCK_BUILD_LOGS.default;
}

export async function fetchMockJobs() {
  await new Promise(r => setTimeout(r, 600));
  return MOCK_JOBS;
}

export async function fetchMockJiraIssues(jobName) {
  await new Promise(r => setTimeout(r, 400));
  return MOCK_JIRA_ISSUES.filter(i => i.jenkinsjob === jobName);
}

export async function fetchAllMockJiraIssues() {
  await new Promise(r => setTimeout(r, 400));
  return MOCK_JIRA_ISSUES;
}
