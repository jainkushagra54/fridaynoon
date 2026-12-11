import { existsSync } from 'node:fs';
import { runnpm } from '../lib/npm.js';

// json response parse
function parsejson(text) {
    try { return JSON.parse(text); } catch { return {}; }
}

// newer versions
function getoutdated() {
    const data = parsejson(runnpm(['outdated', '--json']));
    return Object.entries(data).map(([name, info]) => ({
        name, current: info.current, latest: info.latest,
    }));
}

// security problems
// running npm commands for it
function getadvisories() {
    const data = parsejson(runnpm(['audit', '--json']));
    const vulns = data.vulnerabilities || {};
    return Object.entries(vulns).map(([name, v]) => {
        const first = v.via.find((x) => typeof x === 'object');
        return { name, severity: v.severity, title: first ? first.title : `via ${v.via.join(', ')}` };
    });
}

// last 48 hours published
async function getfresh(hours = 48) {
    const data = parsejson(runnpm(['ls', '--depth=0', '--json']));
    const installed = Object.entries(data.dependencies || {})
        .filter(([, info]) => info.version)
        .map(([name, info]) => ({ name, version: info.version }));

    const cutoff = Date.now() - hours * 60 * 60 * 1000;

    const results = await Promise.all(installed.map(async ({ name, version }) => {
        try {
            const res = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}`);
            if (!res.ok) return null;
            const meta = await res.json();
            const published = new Date(meta.time?.[version]);
            return published.getTime() > cutoff ? { name, version, published } : null;
        } catch {
            return null;
        }
    }));

    return results.filter(Boolean);
}

async function deps() {
    if (!existsSync('package.json')) {
        console.error('No package.json here. Run fridaynoon deps in a Node project folder.');
        process.exitCode = 1;
        return;
    }
    if (!existsSync('node_modules')) {
        console.error('No node_modules found. Run npm install first.');
        process.exitCode = 1;
        return;
    }

    console.error('Checking dependencies...');
    const outdated = getoutdated();
    const advisories = existsSync('package-lock.json') ? getadvisories() : null;
    const fresh = await getfresh();

    // outdated
    console.log(`\nOutdated (${outdated.length})`);
    if (outdated.length === 0) console.log('  All up to date.');
    const w = Math.max(0, ...outdated.map((d) => d.name.length)) + 2;
    for (const d of outdated) console.log(`  ${d.name.padEnd(w)} ${d.current ?? 'missing'} → ${d.latest}`);

    // advisories
    if (advisories === null) {
        console.log('\nSecurity advisories\n  Skipped: no package-lock.json (npm audit needs one).');
    } else {
        console.log(`\nSecurity advisories (${advisories.length})`);
        if (advisories.length === 0) console.log('  None found.');
        for (const a of advisories) console.log(`  ${a.severity.padEnd(9)} ${a.name}: ${a.title}`);
    }

    // fresh releases
    console.log(`\nReleased in the last 48 hours (${fresh.length})`);
    if (fresh.length === 0) console.log('  None.');
    for (const f of fresh) {
        const hoursAgo = Math.round((Date.now() - f.published.getTime()) / 3600000);
        console.log(`  ${f.name}@${f.version}  published ${hoursAgo}h ago`);
    }
}

export { deps };