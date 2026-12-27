const {defineConfig,devices}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tests',testMatch:'**/*.spec.cjs',use:{baseURL:'http://127.0.0.1:8000',trace:'retain-on-failure'},projects:[
{name:'chromium',use:{...devices['Desktop Chrome']}},
{name:'firefox',use:{...devices['Desktop Firefox']}},
{name:'webkit',use:{...devices['Desktop Safari']}},
{name:'mobile-chromium',use:{...devices['Pixel 7']}},
{name:'mobile-webkit',use:{...devices['iPhone 13']}}
],webServer:{command:'python3 -m http.server 8000 --bind 127.0.0.1',url:'http://127.0.0.1:8000',reuseExistingServer:!process.env.CI},reporter:'list',workers:process.env.CI?2:undefined});
