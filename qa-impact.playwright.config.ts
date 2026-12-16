import {defineConfig} from '@playwright/test';
import base from './playwright.config';
export default defineConfig({...base,testDir:'./qa',testMatch:'impact-clues.spec.ts'});
