const { defineConfig, devices } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
if (!process.env.UX_MOTION_EVAL_DIR) throw new Error('Set UX_MOTION_EVAL_DIR to a prepared run directory.');
const run = path.resolve(process.env.UX_MOTION_EVAL_DIR);
const manifest = JSON.parse(fs.readFileSync(path.join(run, 'manifest.json'), 'utf8'));
if (!['interruption', 'reduced-motion', 'scroll-ownership', 'project-tokens'].includes(manifest.scenario)) throw new Error('Unknown evaluation scenario.');
module.exports = defineConfig({
  testDir: './checks',
  outputDir: path.resolve(__dirname, '../test-results/evaluation'),
  reporter: [['list'], ['json', { outputFile: path.resolve(__dirname, '../test-results/evaluation-results.json') }]],
  metadata: manifest,
  use: { baseURL: 'http://127.0.0.1:4183', trace: 'retain-on-failure' },
  webServer: {
    command: 'python3 scripts/serve_evaluation.py',
    cwd: path.resolve(__dirname, '..'),
    url: 'http://127.0.0.1:4183',
    env: { UX_MOTION_EVAL_DIR: run },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
