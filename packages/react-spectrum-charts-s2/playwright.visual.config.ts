/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
import { defineConfig } from '@playwright/test';
import path from 'node:path';

import base from './playwright.config.js';

const port = process.env.STORYBOOK_PORT ?? '6012';
if (!/^\d+$/.test(port)) throw new Error('STORYBOOK_PORT must be a port number');
const baseline = path.resolve(process.env.VISUAL_BASELINE ?? 'test-results/visual-baseline');

export default defineConfig({
  ...base,
  testMatch: '**/visual.test.ts',
  testIgnore: [],
  outputDir: '../../test-results/visual-diffs',
  // the platform keeps Linux CI baselines and local macOS baselines apart; fonts render differently
  snapshotPathTemplate: `${baseline}/{arg}-{platform}{ext}`,
  expect: { toMatchSnapshot: { threshold: 0.02, maxDiffPixels: 20 } },
  workers: 2,
  timeout: 60_000,
  use: {
    ...base.use,
    baseURL: `http://localhost:${port}`,
    locale: 'en-US',
    timezoneId: 'UTC',
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `yarn cross-env NODE_OPTIONS=--openssl-legacy-provider storybook dev -p ${port} --config-dir .storybook-s2-dev --ci --no-open --exact-port`,
    cwd: '../..',
    url: `http://localhost:${port}/iframe.html`,
    timeout: 180_000,
    reuseExistingServer: process.env.VISUAL_REUSE_STORYBOOK === '1' && !process.env.CI,
  },
});
