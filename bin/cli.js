#!/usr/bin/env node
import { Command } from 'commander';
import { week } from '../src/commands/week.js';
import { recap } from '../src/commands/recap.js';
import { deps } from '../src/commands/deps.js';
import { sweep } from '../src/commands/sweep.js';

const program = new Command();

program
    .name('fridaynoon')
    .description('Your week in git, before the weekend')
    .version('0.1.0');

program
    .command('week')
    .description('Commits this week, by day and author')
    .option('--last-week', 'show the previous week instead')
    .option('--all', 'include commits from all branches')
    .action(week);

program
    .command('recap')
    .description('AIwritten Markdown summary of this week\'s commits (Gemini)')
    .option('--last-week', 'recap the previous week instead')
    .option('--all', 'include commits from all branches')
    .option('-o, --output <file>', 'write the recap to a file')
    .option('-y, --yes', 'skip the confirmation prompt')
    .action(recap);

program
    .command('deps')
    .description('Outdated packages, security advisories and fresh releases')
    .action(deps);

program
    .command('sweep')
    .description('Stale branches, stashes, TODOs and console.logs (report only)')
    .action(sweep);

await program.parseAsync();