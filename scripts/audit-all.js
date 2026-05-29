/**
 * Comprehensive Multi-Page & Multi-Device Lighthouse Audit Script
 * 
 * Analyzes Performance, Accessibility, Best Practices, and SEO for:
 * - Home (/)
 * - Catalog (/catalog)
 * - Product Detail (/catalog/divany/pryamoi-divan-klaus)
 * 
 * Devices: Mobile & Desktop
 */

const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

const COLORS = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    bold: '\x1b[1m',
};

const PAGES = [
    { name: 'Home', path: '/' },
    { name: 'Catalog', path: '/catalog' },
    { name: 'Product', path: '/catalog/divany/pryamoi-divan-klaus' }, // Adjusted based on common usage
];

const DEVICES = [
    {
        name: 'mobile',
        config: {
            extends: 'lighthouse:default',
            settings: {
                formFactor: 'mobile',
                screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 2.625, disabled: false },
                throttling: { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 },
            }
        }
    },
    {
        name: 'desktop',
        config: {
            extends: 'lighthouse:default',
            settings: {
                formFactor: 'desktop',
                screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
                throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 },
            }
        }
    }
];

async function getLighthouse() {
    const lighthouse = await import('lighthouse');
    return lighthouse.default;
}

function formatScore(score) {
    const value = Math.round(score * 100);
    const color = value >= 90 ? COLORS.green : value >= 50 ? COLORS.yellow : COLORS.red;
    return `${color}${value.toString().padStart(3)}${COLORS.reset}`;
}

async function runAudit() {
    const baseUrl = process.argv[2] || 'http://localhost:3000';
    console.log(`\n${COLORS.bold}${COLORS.cyan}🏁 Starting Global Performance Audit on ${baseUrl}${COLORS.reset}`);

    const lighthouse = await getLighthouse();
    const results = [];

    const chrome = await chromeLauncher.launch({
        chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox']
    });

    const reportDir = path.join(process.cwd(), 'lighthouse-reports', 'audit-all');
    if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

    for (const page of PAGES) {
        for (const device of DEVICES) {
            const url = `${baseUrl}${page.path}`;
            console.log(`\n${COLORS.blue}🔍 Auditing ${COLORS.bold}${page.name}${COLORS.reset} [${device.name}]...`);

            try {
                const result = await lighthouse(url, {
                    port: chrome.port,
                    output: 'html',
                    logLevel: 'error',
                }, device.config);

                const lhr = result.lhr;
                results.push({
                    page: page.name,
                    device: device.name,
                    perf: lhr.categories.performance.score,
                    acc: lhr.categories.accessibility.score,
                    bp: lhr.categories['best-practices'].score,
                    seo: lhr.categories.seo.score,
                    lcp: lhr.audits['largest-contentful-paint'].numericValue
                });

                const reportPath = path.join(reportDir, `${page.name}-${device.name}.html`);
                fs.writeFileSync(reportPath, result.report);
            } catch (err) {
                console.error(`  ${COLORS.red}FAILED:${COLORS.reset} ${err.message}`);
            }
        }
    }

    await chrome.kill();

    // Final Summary Table
    console.log(`\n\n${COLORS.bold}📋 PERFORMANCE SUMMARY REPORT${COLORS.reset}`);
    console.log(`═`.repeat(80));
    console.log(`${'PAGE'.padEnd(12)} | ${'DEVICE'.padEnd(10)} | ${'PERF'.padEnd(4)} | ${'ACC'.padEnd(4)} | ${'BP'.padEnd(4)} | ${'SEO'.padEnd(4)} | ${'LCP'}`);
    console.log(`─`.repeat(80));

    results.forEach(res => {
        const lcpColor = res.lcp <= 2500 ? COLORS.green : res.lcp <= 4000 ? COLORS.yellow : COLORS.red;
        const lcpSecs = (res.lcp / 1000).toFixed(1) + 's';

        console.log(
            `${res.page.padEnd(12)} | ` +
            `${res.device.padEnd(10)} | ` +
            `${formatScore(res.perf)} | ` +
            `${formatScore(res.acc)} | ` +
            `${formatScore(res.bp)} | ` +
            `${formatScore(res.seo)} | ` +
            `${lcpColor}${lcpSecs}${COLORS.reset}`
        );
    });
    console.log(`═`.repeat(80));
    console.log(`\nReports saved in: ${reportDir}\n`);
}

runAudit().catch(err => {
    console.error(err);
    process.exit(1);
});
