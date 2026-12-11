import { writeFileSync } from 'node:fs';
import { isgitrepo, getcommitssince } from '../lib/git.js';
import {startofweek , startoflastweek , dayname} from '../lib/time.js';
import { confirmsend, askapikey, summarize } from '../lib/ai.js';

async function recap(options = {}) {
    if (!isgitrepo()) {
        console.error('Not a git repository. Run fridaynoon inside a project folder.');
        process.exitCode = 1;
        return;
    }

    let since , until;
    // this is getting lastweek only
    if(options.lastWeek) {
        since = startoflastweek(); 
        until = startofweek();
    }
    // this is getting this week uptill now
    else {
        since = startofweek();
        until = undefined;
    }

    const commits = getcommitssince(since, until, { all: options.all });
    if (commits.length === 0) {
        console.log(options.lastWeek ? 'No commits last week.' : 'No commits this week.');
        return;
    }

    const messages = commits.map((c) => c.message);
    const ok = await confirmsend(messages, { yes: options.yes });
    if (!ok) {
        console.log('Cancelled. Nothing was sent.');
        return;
    }

    const apiKey = await askapikey();
    if (!apiKey) {
        console.error('No API key provided. Nothing was sent.');
        process.exitCode = 1;
        return;
    }

    const weekLabel = 'week of ' + since.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    let markdown;
    try {
        console.error('Generating recap...');
        markdown = await summarize(messages, apiKey, weekLabel);
    } catch (err) {
        console.error(err.message);
        process.exitCode = 1;
        return;
    }

    if (options.output) {
        writeFileSync(options.output, markdown + '\n');
        console.log(`Recap written to ${options.output}`);
    } else {
        console.log(markdown);
    }
}

export { recap };