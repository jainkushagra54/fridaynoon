import { isgitrepo , getcommitssince} from '../lib/git.js'
import {startofweek , startoflastweek , dayname} from '../lib/time.js';

function countcommits(commits) {
    const byDay = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    const byAuthor = {};

    for (const c of commits) {
        byDay[dayname(c.date)]++;
        byAuthor[c.author] = (byAuthor[c.author] || 0) + 1;
    }

    return { total: commits.length, byDay, byAuthor };
}
function week(options = {}) {
    // if not a git repo
    if(!isgitrepo()) {
        console.error("Not a git repository. Run fridaynoon inside a project folder.");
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
    
    
    // get commits
    const commits = getcommitssince(since , until , {all: options.all});
    
    // if no commit this week
    if(commits.length === 0) {
        // checking if its last week or this week
        console.log(options.lastWeek ? "No commits last week" : "No commits this week");
        return;
    }
    
    const counts = countcommits(commits);
    
    // output
    const label = options.lastWeek ? 'Last week' : 'This week';
    const startText = since.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
    console.log(`${label} (since ${startText})   ${counts.total} commits`);
    console.log('');
    
    const max = Math.max(...Object.values(counts.byDay));
    for (const [day, count] of Object.entries(counts.byDay)) {
        const bar = '█'.repeat(Math.round((count / max) * 30));
        console.log(`${day}  ${bar} ${count}`);
    }
    
    console.log('');
    console.log('By author:');
    const authors = Object.entries(counts.byAuthor).sort((a, b) => b[1] - a[1]);
    for (const [author, count] of authors) {
        console.log(`  ${author.padEnd(12)} ${count}`);
    }

}


export {week , countcommits}