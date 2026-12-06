import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/browser', timeout:45000, expect:{timeout:10000},
 workers:2, reporter:'list', use:{baseURL:'http://127.0.0.1:4173/ChromaBridge/',viewport:{width:390,height:844},acceptDownloads:true,trace:'retain-on-failure'},
 projects:[{name:'chromium',use:{browserName:'chromium'}},{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit'}}],
 webServer:{command:'node tests/browser/server.mjs',url:'http://127.0.0.1:4173/ChromaBridge/',reuseExistingServer:false,timeout:15000}
});
