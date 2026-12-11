import { rungit, isgitrepo } from '../lib/git.js';
import { startofweek } from '../lib/time.js';

const LIMIT = 20;

// says days ago
function daysago(date) {
    const days = Math.floor((Date.now() - date.getTime()) / 86400000);
    if (days === 0) return 'today';
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
}

// get the local branch with name and latest commit
function getstalebranches(since) {
    const out = rungit(['for-each-ref', 'refs/heads', '--format=%(refname:short)|%(committerdate:iso-strict)']);

    // just parse it
    return out
        .split('\n')
        .filter(Boolean)
        .map((line) => {
            const [name, date] = line.split('|');
            return { name, date: new Date(date) };
        })
        // keeps only before monday
        .filter((b) => b.date < since)
        .sort((a, b) => a.date - b.date);
}

// everything saved with `git stash`
// get its name(%gd) , date(%ci) , message(%s)
function getstashes() {
    const out = rungit(['stash', 'list', '--format=%gd|%ci|%s']);

    // parsing
    return out
        .split('\n')
        .filter(Boolean)
        .map((line) => {
            const [ref, date, message] = line.split('|');
            return { ref, date: new Date(date), message };
        });
}

// search tracked files; git grep exits with an error when it finds nothing
function grepcode(pattern) {
    let out;
    try {
        out = rungit(['grep', '-n', '-I', '-E', pattern, '--', '.', ':(exclude)*.min.js']);
    } catch {
        return [];
    }
    return out
        // line by line
        .split('\n')
        // line empty check
        .filter(Boolean)
        // parsing
        .map((line) => {
            const first = line.indexOf(':');
            const second = line.indexOf(':', first + 1);
            return {
                file: line.slice(0, first),
                line: line.slice(first + 1, second),
                text: line.slice(second + 1).trim().slice(0, 80),
            };
        });
}

function printmatches(title, matches) {
    console.log(`\n${title}: ${matches.length}`);
    if (matches.length === 0) {
        console.log('  None.');
        return;
    }
    const shown = matches.slice(0, LIMIT);
    const w = Math.max(...shown.map((m) => `${m.file}:${m.line}`.length)) + 2;
    // parsing in structural manner
    for (const m of shown) console.log(`  ${`${m.file}:${m.line}`.padEnd(w)} ${m.text}`);
    // if long do ....and
    if (matches.length > LIMIT) console.log(`  ...and ${matches.length - LIMIT} more`);
}

function sweep() {
    // basic check
    if (!isgitrepo()) {
        console.error('Not a git repository. Run fridaynoon inside a project folder.');
        process.exitCode = 1;
        return;
    }

    const since = startofweek();
    const sinceText = since.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });

    // stale branches
    const branches = getstalebranches(since);
    console.log(`Stale branches (not updated since ${sinceText}): ${branches.length}`);
    if (branches.length === 0) console.log('  None.');
    // for alignment
    const bw = Math.max(0, ...branches.map((b) => b.name.length)) + 2;
    for (const b of branches) console.log(`  ${b.name.padEnd(bw)} last commit ${daysago(b.date)}`);
    
    // stashes
    const stashes = getstashes();
    console.log(`\nStashes: ${stashes.length}`);
    if (stashes.length === 0) console.log('  None.');
    // for alignment
    for (const s of stashes) console.log(`  ${s.ref.padEnd(12)} ${daysago(s.date).padEnd(13)} ${s.message}`);

    // TODOs and console.logs
    printmatches('TODO / FIXME', grepcode('TODO|FIXME'));
    printmatches('console.log', grepcode('console\\.log'));
}

export { sweep };