import {readFileSync,statSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {compare,flag,csv,limit} from './routes.mjs'
import {check} from './stock.mjs'

export function inspect(dir){
  function load(name){
    const path=join(dir,name+'.csv')
    if(statSync(path).size>limit)throw Error('Oversize file '+name)
    return new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(path))
  }
  const routes=compare(load('old'),load('new'))
  const stock=check(load('store'),load('warehouse'))
  const routeFlags=routes.filter(flag)
  const stockFlags=stock.rows.filter(r=>r.at(-1)!=='match')
  const issues=new Map()
  function issue(market,sku,kind,reason){
    const key=JSON.stringify([market,sku])
    if(!issues.has(key))issues.set(key,{market,sku,url:new Set(),qty:new Set()})
    issues.get(key)[kind].add(reason)
  }
  for(const [status,market,type,id] of routeFlags)if(type==='product')issue(market,id,'url',status)
  for(const row of stockFlags)issue(row[1],row[0],'qty',row.at(-1))
  const overlap=[...issues.values()].filter(x=>x.url.size&&x.qty.size)
  return {routes,stock,routeFlags,stockFlags,overlap}
}
function main(){
  const [, ,dir,out]=process.argv
  if(!dir||!out)throw Error('Usage: node check.mjs input-directory new-report-directory')
  const r=inspect(dir)
  mkdirSync(out)
  writeFileSync(join(out,'routes.csv'),csv(r.routes))
  writeFileSync(join(out,'inventory.csv'),r.stock.text)
  const review=r.overlap.map(x=>JSON.stringify({market:x.market,sku:x.sku,route:[...x.url],inventory:[...x.qty]}))
  writeFileSync(join(out,'both.jsonl'),review.join('\n')+(review.length?'\n':''))
  console.log('Route rows to review', r.routeFlags.length)
  console.log('Inventory keys to review',r.stockFlags.length)
  console.log('Product keys on both lists',r.overlap.length)
  if(r.routeFlags.length||r.stockFlags.length)process.exitCode=2
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{main()}catch(e){console.error(e.message);process.exitCode=1}
}
