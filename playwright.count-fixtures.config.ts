import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Keep simulated bank fixtures out of normal production browser suites.
export default defineConfig(base, { testMatch: '**/svCountRegistryLive.fixture.ts', timeout: 60000 });
