/**
 * Lighthouse Performance Testing Script
 * 
 * Runs Lighthouse performance tests locally before production deployment.
 * 
 * Usage:
 *   npm run perf              - Test default URL (localhost:3000)
 *   npm run perf:prod         - Test production URL
 *   node scripts/lighthouse-test.js https://example.com
 * 
 * Requirements:
 *   npm install -D lighthouse chrome-launcher
 */

const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

// Dynamic import for ESM lighthouse module
async function getLighthouse() {
    const lighthouse = await import('lighthouse');
    return lighthouse.default;
}

// Configuration
const CONFIG = {
    defaultUrl: 'http://localhost:3000',
    prodUrl: process.env.PROD_URL || 'https://ssr-base.vercel.app',
    thresholds: {
        performance: 70,
        accessibility: 90,
        'best-practices': 85,
        seo: 90,
    },
    // Mobile device emulation (like PageSpeed Insights)
    lighthouseConfig: {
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
};

// ANSI colors for console output
const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    bold: '\x1b[1m',
};

function getScoreColor(score) {
    if (score >= 90) return colors.green;
    if (score >= 50) return colors.yellow;
    return colors.red;
}

function formatScore(score) {
    const value = Math.round(score * 100);
    const color = getScoreColor(value);
    const emoji = value >= 90 ? '✅' : value >= 50 ? '🟡' : '❌';
    return `${color}${value}${colors.reset} ${emoji}`;
}

function formatTime(ms) {
    if (ms >= 1000) {
        return `${(ms / 1000).toFixed(1)}s`;
    }
    return `${Math.round(ms)}ms`;
}

async function runLighthouse(url) {
    console.log(`\n${colors.cyan}${colors.bold}🚀 Starting Lighthouse Performance Test${colors.reset}\n`);
    console.log(`${colors.blue}URL:${colors.reset} ${url}\n`);

    // Get lighthouse function dynamically (ESM module)
    const lighthouse = await getLighthouse();

    let chrome;
    try {
        // Launch Chrome
        chrome = await chromeLauncher.launch({
            chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox'],
        });

        console.log(`${colors.blue}Chrome launched on port ${chrome.port}${colors.reset}\n`);
        console.log('Running Lighthouse audit (this may take 30-60 seconds)...\n');

        // Run Lighthouse
        const result = await lighthouse(url, {
            port: chrome.port,
            output: 'html',
            logLevel: 'error',
        }, CONFIG.lighthouseConfig);

        const { lhr } = result;
        const categories = lhr.categories;

        // Display scores
        console.log(`${colors.bold}═══════════════════════════════════════════${colors.reset}`);
        console.log(`${colors.bold}           LIGHTHOUSE SCORES                ${colors.reset}`);
        console.log(`${colors.bold}═══════════════════════════════════════════${colors.reset}\n`);

        console.log(`  Performance:     ${formatScore(categories.performance.score)}`);
        console.log(`  Accessibility:   ${formatScore(categories.accessibility.score)}`);
        console.log(`  Best Practices:  ${formatScore(categories['best-practices'].score)}`);
        console.log(`  SEO:             ${formatScore(categories.seo.score)}\n`);

        // Core Web Vitals
        const metrics = lhr.audits;
        console.log(`${colors.bold}───────────────────────────────────────────${colors.reset}`);
        console.log(`${colors.bold}           CORE WEB VITALS                  ${colors.reset}`);
        console.log(`${colors.bold}───────────────────────────────────────────${colors.reset}\n`);

        const fcp = metrics['first-contentful-paint']?.numericValue || 0;
        const lcp = metrics['largest-contentful-paint']?.numericValue || 0;
        const tbt = metrics['total-blocking-time']?.numericValue || 0;
        const cls = metrics['cumulative-layout-shift']?.numericValue || 0;
        const si = metrics['speed-index']?.numericValue || 0;
        const tti = metrics['interactive']?.numericValue || 0;

        console.log(`  FCP (First Contentful Paint):   ${formatTime(fcp)}`);
        console.log(`  LCP (Largest Contentful Paint): ${formatTime(lcp)} ${lcp <= 2500 ? colors.green + '✅' : lcp <= 4000 ? colors.yellow + '🟡' : colors.red + '❌'}${colors.reset}`);
        console.log(`  TBT (Total Blocking Time):      ${formatTime(tbt)} ${tbt <= 200 ? colors.green + '✅' : tbt <= 600 ? colors.yellow + '🟡' : colors.red + '❌'}${colors.reset}`);
        console.log(`  CLS (Cumulative Layout Shift):  ${typeof cls === 'number' ? cls.toFixed(3) : 'N/A'} ${cls <= 0.1 ? colors.green + '✅' : cls <= 0.25 ? colors.yellow + '🟡' : colors.red + '❌'}${colors.reset}`);
        console.log(`  Speed Index:                    ${formatTime(si)}`);
        console.log(`  TTI (Time to Interactive):      ${formatTime(tti)}\n`);

        // Save HTML report
        const reportDir = path.join(process.cwd(), 'lighthouse-reports');
        if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const reportPath = path.join(reportDir, `lighthouse-${timestamp}.html`);
        fs.writeFileSync(reportPath, result.report);

        console.log(`${colors.bold}───────────────────────────────────────────${colors.reset}`);
        console.log(`${colors.green}📊 Report saved: ${reportPath}${colors.reset}\n`);

        // Check thresholds
        let passed = true;
        const failures = [];

        for (const [category, threshold] of Object.entries(CONFIG.thresholds)) {
            const score = Math.round(categories[category].score * 100);
            if (score < threshold) {
                passed = false;
                failures.push(`${category}: ${score} (threshold: ${threshold})`);
            }
        }

        if (passed) {
            console.log(`${colors.green}${colors.bold}✅ All thresholds passed!${colors.reset}\n`);
        } else {
            console.log(`${colors.red}${colors.bold}❌ Threshold failures:${colors.reset}`);
            failures.forEach(f => console.log(`   - ${f}`));
            console.log();
        }

        // Top opportunities for improvement
        console.log(`${colors.bold}───────────────────────────────────────────${colors.reset}`);
        console.log(`${colors.bold}        TOP OPPORTUNITIES                   ${colors.reset}`);
        console.log(`${colors.bold}───────────────────────────────────────────${colors.reset}\n`);

        const opportunities = Object.values(lhr.audits)
            .filter(audit =>
                audit.details?.type === 'opportunity' &&
                audit.details?.overallSavingsMs > 0
            )
            .sort((a, b) => b.details.overallSavingsMs - a.details.overallSavingsMs)
            .slice(0, 5);

        if (opportunities.length > 0) {
            opportunities.forEach(audit => {
                const savings = formatTime(audit.details.overallSavingsMs);
                console.log(`  • ${audit.title}`);
                console.log(`    ${colors.yellow}Potential savings: ${savings}${colors.reset}\n`);
            });
        } else {
            console.log(`  ${colors.green}No major opportunities found!${colors.reset}\n`);
        }

        return {
            scores: {
                performance: Math.round(categories.performance.score * 100),
                accessibility: Math.round(categories.accessibility.score * 100),
                bestPractices: Math.round(categories['best-practices'].score * 100),
                seo: Math.round(categories.seo.score * 100),
            },
            metrics: { fcp, lcp, tbt, cls, si, tti },
            passed,
            reportPath,
        };

    } catch (error) {
        console.error(`${colors.red}Error running Lighthouse:${colors.reset}`, error.message);
        throw error;
    } finally {
        if (chrome) {
            await chrome.kill();
        }
    }
}

// CLI
async function main() {
    const args = process.argv.slice(2);
    let url = CONFIG.defaultUrl;

    if (args.includes('--prod')) {
        url = CONFIG.prodUrl;
    } else if (args[0] && args[0].startsWith('http')) {
        url = args[0];
    }

    try {
        const result = await runLighthouse(url);
        process.exit(result.passed ? 0 : 1);
    } catch (error) {
        process.exit(1);
    }
}

main();
