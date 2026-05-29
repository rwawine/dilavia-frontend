/**
 * Lighthouse Batch Performance Testing Script
 * 
 * Runs Lighthouse audits for multiple pages on both Mobile and Desktop.
 * 
 * Usage:
 *   node scripts/lighthouse-batch.js [baseUrl]
 *   
 *   Example: node scripts/lighthouse-batch.js http://localhost:3000
 */

const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

// Pages to audit
const PAGES = [
    { name: 'Home', path: '/' },
    { name: 'Catalog', path: '/catalog' },
    { name: 'Blog', path: '/blog' },
    { name: 'Fabric_Detail', path: '/fabrics/chenille/allure/1' }
];

// Configuration
const CONFIG = {
    baseUrl: process.argv[2] || 'http://localhost:3000',
    thresholds: {
        performance: 70,
        accessibility: 90,
        'best-practices': 85,
        seo: 90,
    },
    mobile: {
        extends: 'lighthouse:default',
        settings: {
            formFactor: 'mobile',
            throttling: {
                rttMs: 150,
                throughputKbps: 1638.4,
                cpuSlowdownMultiplier: 4,
            },
            screenEmulation: {
                mobile: true,
                width: 412,
                height: 823,
                deviceScaleFactor: 2.625,
                disabled: false,
            },
            emulatedUserAgent: 'Mozilla/5.0 (Linux; Android 11; Moto G Power) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Mobile Safari/537.36',
        },
    },
    desktop: {
        extends: 'lighthouse:default',
        settings: {
            formFactor: 'desktop',
            throttling: {
                rttMs: 40,
                throughputKbps: 10240,
                cpuSlowdownMultiplier: 1,
            },
            screenEmulation: {
                mobile: false,
                width: 1350,
                height: 940,
                deviceScaleFactor: 1,
                disabled: false,
            },
            emulatedUserAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36',
        },
    },
};

// ANSI colors
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    bold: '\x1b[1m',
};

async function getLighthouse() {
    const lighthouse = await import('lighthouse');
    return lighthouse.default;
}

function formatScore(score) {
    const value = Math.round(score * 100);
    const color = value >= 90 ? colors.green : value >= 50 ? colors.yellow : colors.red;
    return `${color}${value}${colors.reset}`;
}

async function runAudit(lighthouse, url, config, deviceName, chromePort) {
    const result = await lighthouse(url, {
        port: chromePort,
        output: 'html',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    }, config);

    return result;
}

async function main() {
    let chrome;
    const lighthouse = await getLighthouse();

    console.log(`${colors.cyan}${colors.bold}🚀 Starting Batch Lighthouse Audit${colors.reset}\n`);
    console.log(`Base URL: ${CONFIG.baseUrl}`);

    try {
        console.log('Launching Chrome...');
        chrome = await chromeLauncher.launch({
            chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox'],
        });

        const reportDir = path.join(process.cwd(), 'lighthouse-reports', 'batch');
        if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true });
        }

        const summary = [];

        for (const page of PAGES) {
            const url = `${CONFIG.baseUrl}${page.path}`;
            console.log(`\n${colors.bold}Scanning ${page.name} (${page.path})...${colors.reset}`);

            for (const device of ['mobile', 'desktop']) {
                console.log(`  Running ${device} audit...`);

                const result = await runAudit(
                    lighthouse,
                    url,
                    CONFIG[device],
                    device,
                    chrome.port
                );

                const { lhr } = result;
                const scores = {
                    performance: lhr.categories.performance.score,
                    accessibility: lhr.categories.accessibility.score,
                    bestPractices: lhr.categories['best-practices'].score,
                    seo: lhr.categories.seo.score,
                };

                const reportName = `${page.name}_${device}_${new Date().toISOString().replace(/[:.]/g, '-')}.html`;
                const reportPath = path.join(reportDir, reportName);
                fs.writeFileSync(reportPath, result.report);

                console.log(`    Performance: ${formatScore(scores.performance)} | Access: ${formatScore(scores.accessibility)} | BP: ${formatScore(scores.bestPractices)} | SEO: ${formatScore(scores.seo)}`);

                summary.push({
                    page: page.name,
                    device,
                    scores
                });
            }
        }

        console.log(`\n${colors.bold}═══════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.bold}           FINAL SUMMARY                    ${colors.reset}`);
        console.log(`${colors.bold}═══════════════════════════════════════════${colors.reset}\n`);

        console.log('Page'.padEnd(15) + 'Device'.padEnd(10) + 'Perf'.padEnd(8) + 'Acc'.padEnd(8) + 'BP'.padEnd(8) + 'SEO'.padEnd(8));
        console.log('─'.repeat(55));

        summary.forEach(item => {
            console.log(
                item.page.padEnd(15) +
                item.device.padEnd(10) +
                formatScore(item.scores.performance).padEnd(16) + // extra padding for color codes
                formatScore(item.scores.accessibility).padEnd(16) +
                formatScore(item.scores.bestPractices).padEnd(16) +
                formatScore(item.scores.seo)
            );
        });

        console.log(`\n${colors.green}Reports saved to: ${reportDir}${colors.reset}`);

    } catch (error) {
        console.error('Error during batch audit:', error);
        process.exit(1);
    } finally {
        if (chrome) {
            await chrome.kill();
        }
    }
}

main();
