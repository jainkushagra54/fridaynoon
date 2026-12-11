import readline from 'node:readline/promises';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';
const MODEL = 'gemini-3.5-flash-lite';

async function ask(question) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question(question);
    rl.close();
    return answer.trim();
}

async function confirmsend(messages, { yes = false } = {}) {
    if (yes) return true; // --yes skips the question

    if (!process.stdin.isTTY) {
        console.error('Not an interactive terminal, so fridaynoon cannot ask for confirmation.');
        return false;
    }

    console.log(`This will send ${messages.length} commit messages (no code) to Google Gemini:`);
    for (const m of messages.slice(0, 5)) console.log(`  ${m}`);
    if (messages.length > 5) console.log(`  ...and ${messages.length - 5} more`);

    const answer = await ask('Send? (y/N) ');
    return answer.toLowerCase() === 'y'; // anything except y (including just Enter) means no
}

// ask the user to paste their key; it's used for this run only and never saved
async function askapikey() {
    if (!process.stdin.isTTY) return null;
    const key = await ask('Paste your Gemini API key (get one at https://aistudio.google.com/apikey): ');
    return key || null;
}

// send the commit messages to Gemini and return the Markdown it writes
async function summarize(messages, apiKey, weekLabel) {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content:
                        `You write weekly engineering recaps from git commit messages. ` +
                        `Start with the heading "# Weekly recap — ${weekLabel}". ` +
                        `Then use sections "## =>Features", "## ->Fixes", "## ->Improvements" and "## ->Other", skipping empty ones. ` +
                        `Merge related commits into one bullet. Summarize dependency bumps and bot commits in a single bullet. ` +
                        `Use only information in the commits; do not invent details. ` +
                        `Return only the Markdown, with no code fences.`,
                },
                { role: 'user', content: messages.join('\n') },
            ],
        }),
    });

    if (!res.ok) {
        if (res.status === 400 || res.status === 401 || res.status === 403) {
            throw new Error('Gemini rejected the request. Check if API key is correct.');
        }
        if (res.status === 429) throw new Error('Gemini rate limit reached');
        const body = await res.text();
        throw new Error(`Gemini request failed (${res.status}): ${body.slice(0, 200)}`);
    }

    const data = await res.json();
    let text = data.choices?.[0]?.message?.content ?? '';
    text = text.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/, '');
    return text.trim();
}

export { confirmsend, askapikey, summarize };