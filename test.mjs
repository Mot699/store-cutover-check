import assert from 'node:assert/strict'
import {inspect} from './check.mjs'
import {compare,flag} from './routes.mjs'
import {check} from './stock.mjs'
const r=inspect('example')
assert.deepEqual(r.overlap.map(x=>[x.market,x.sku,...x.url,...x.qty]),[['CA','007','Other market only','difference']])
assert.equal(r.routeFlags.length,5)
assert.equal(r.stockFlags.length,2)
assert.deepEqual(r.stockFlags.map(x=>x[4]),[5,-5])
const h='market,type,id,url\n'
const a=h+'CA,product,007,https://example.org/a'
assert.equal(compare(a,a).filter(flag).length,0)
assert.equal(compare(a,a.replace('007','7'))[0][0],'Old URL reused')
assert.equal(compare(a,a.replace('CA','GB').replace('/a','/b'))[0][7],'')
const b='sku,location,quantity\n007,CA,0'
assert.equal(check(b,b).rows[0].at(-1),'match')
assert.equal(check(b,b.replace('CA','GB')).rows[0].at(-1),'missing_warehouse')
console.log('All checks passed.')
