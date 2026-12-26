const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

function install() {
    let handle;
    class Client {
        user = { avatarURL: () => 'fixture-avatar' };
        on(event, fn) { if (event === 'messageCreate') handle = fn; }
        login() {}
    }
    vm.runInNewContext(readFileSync(join(__dirname, '..', 'main.js'), 'utf8'), {
        require(id) {
            if (id === 'discord.js') return { Client, GatewayIntentBits: {}, Partials: {} };
            if (['kuroshiro', 'kuroshiro-analyzer-kuromoji'].includes(id)) return require(id);
            throw Error('unexpected import: ' + id);
        },
        console: { log() {} },
    });
    assert.equal(typeof handle, 'function');
    return handle;
}

test('bot, webhook, system and direct messages never trigger a reply', async () => {
    const handle = install();
    for (const update of [{ author: { bot: true } }, { webhookId: '1' }, { system: true }, { guild: null }]) {
        await handle({ guild: {}, author: {}, content: '69', reply: () => assert.fail('unexpected reply'), ...update });
    }
});

test('dictionary and punctuation normalization feed one reply; a clean message is ignored', async () => {
    const handle = install(), replies = [];
    const post = content => handle({ guild: {}, author: {}, content, reply: x => replies.push(x) });
    await post('空が青い');
    assert.equal(replies.length, 0);
    await post('6、9と0721');
    assert.equal(replies.length, 1);
    const description = replies[0].embeds[0].description;
    for (const term of ['69', '0721']) assert.ok(description.includes(term), description);
});

test('the README caps a reply at three distinct detected terms', async () => {
    const terms = ['69', '3p', '0721', '4545'];
    const replies = [];
    await install()({ guild: {}, author: {}, content: terms.join('、'), reply: x => replies.push(x) });
    assert.equal(replies.length, 1);
    const text = replies[0].embeds[0].description;
    // The cap is specified, not the choice of which three are displayed.
    assert.equal(terms.filter(term => text.includes(term)).length, 3, text);
});
