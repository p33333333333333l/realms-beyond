const assert = require('node:assert/strict')
const fs = require('node:fs')
const source = fs.readFileSync(require.resolve('../railway/frostline.js'), 'utf8')
const keys = new Map([...source.matchAll(/frostText\('([^']+)', '([^']+)'\)/g)].map(([, key, fallback]) => ['wanzi.frostline.' + key, fallback]))
for (const lang of ['zh_cn', 'en_us']) {
    const text = require(`../overrides/client/kubejs/assets/wanzi/lang/${lang}.json`)
    for (const [key, fallback] of keys) {
        assert.ok(text[key]?.trim(), `${lang}: ${key}`)
        if (lang === 'zh_cn') assert.equal(text[key], fallback)
        else assert.notEqual(text[key], fallback)
    }
}
