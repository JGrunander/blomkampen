import { defineConfig } from '@playwright/test';
const production=process.env.E2E_PRODUCTION==='1';
const deployedURL=process.env.E2E_DEPLOYED_URL;
const deployedProxy=deployedURL&&process.env.HTTPS_PROXY;
const baseURL=deployedURL??(production?'http://127.0.0.1:8081':'http://127.0.0.1:8080');
// The checks open the whole bank, also exercises that wait for a picture in the new style.
export default defineConfig({testDir:'./e2e',fullyParallel:false,workers:1,timeout:30000,use:{baseURL,storageState:{cookies:[],origins:[{origin:new URL(baseURL).origin,localStorage:[{name:'blomkampen.qa.wholeBank',value:'1'},{name:'blomkampen.wordClassSeen',value:'rhyme,syllables,compounds,removePart,onset,oddOnset,ending,phonemes,commonExpressions,signAlphabet,commonSigns,ordinals'}]}]},...(deployedProxy?{proxy:{server:deployedProxy}}:{}),viewport:{width:1180,height:820},headless:true,launchOptions:{...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote']}},webServer:deployedURL?undefined:{command:production?'npm run preview -- --host 127.0.0.1 --port 8081':'npm run dev -- --host 127.0.0.1',url:baseURL,reuseExistingServer:!process.env.CI}});
