import { execFileSync } from "node:child_process";

function rungit(args) {
    // /similar to git + argument(wahterver is it) + encdoing (git log --oneline)
    const op = execFileSync('git' , args , {
        encoding: "utf-8",
        stdio: ['ignore' , 'pipe' , 'pipe']
    });
    return op.trim();
}

function isgitrepo() {
    try {
        return rungit(['rev-parse','--is-inside-work-tree']) === 'true';
    }
    catch {
        // not git obv
        return false;
    }
}

function parselogtext(text) {
    return text
            // split in lines
            .split('\n')
            // removed extra lines
            .filter(Boolean)
            // now on every line deconstricted all things and returned
            .map((line) => {
                const [hash , author , date , message] = line.split('\t');
                return {hash , author , date: new Date(date) , message};
            });
}

function getcommitssince(since , until , {all = false} = {}) {
    // a sereis of git commands
    const args = ['log',`--since=${since.toISOString()}`,'--no-merges','--pretty=format:%h%x09%an%x09%aI%x09%s'];
    if(until) args.push(`--until=${until.toISOString()}`);
    if(all) args.push('--all');

    try {
        return parselogtext(rungit(args));
    } catch {
        return [];
    }
}

export {rungit , isgitrepo , parselogtext , getcommitssince};