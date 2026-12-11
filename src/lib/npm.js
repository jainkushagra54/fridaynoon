import { execFileSync } from 'node:child_process';

function runnpm(args) {
    try {
        // basically running the npm commands onto cli
        return execFileSync('npm', args, {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
            shell: process.platform === 'win32',
        });
    } catch (err) {
        if (err.stdout) return err.stdout;
        throw err;
    }
}

export { runnpm };