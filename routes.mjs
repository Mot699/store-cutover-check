const header = ['market','type','id','url']
export const limit = 12 * 1024 * 1024
export function parse(text, side) {
  if (new Blob([text]).size>limit) throw Error(side+' exceeds 12 MiB.')
  const rows=[]
  let first=true
  for (const [index,line] of text.replace(/^\uFEFF/,'').split(/\r\n?|\n/).entries()) {
    if (!line.trim()) continue
    function fail(message){ throw Error(side+' line '+(index+1)+' · '+message) }
    const cells=[]
    const field=/(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y
    let m
    do {
      m=field.exec(line)
      if (!m || cells.length===4) fail('Expected four fields. Quote any commas.')
      cells.push((m[1]??m[2]).replaceAll('""','"').trim())
    } while(m[3])
    if(first) {
      if(cells.join(',').toLowerCase()!==header.join(',')||cells.length!==4) fail('Use market,type,id,url as the header.')
      first=false
      continue
    }
    if(rows.length===50000) fail('Limit of 50,000 records per export.')
    if(cells.length!==4 || cells.some(x=>!x||/[\x00-\x1f\x7f]/.test(x))) fail('Fill in all four fields without control characters.')
    const [market,type,id,url]=cells
    if(!/^https?:\/\/[^/?#\s\\]+(\/[^\s#\\]*)?$/i.test(url)||url.split('/')[2].includes('@')) fail('Use a full HTTP(S) address without credentials, spaces or fragments.')
    let canonical
    try {canonical=new URL(url).href} catch {fail('Invalid URL.')}
    rows.push({market,type,id,url,canonical,line:index+1,key:JSON.stringify([market,type,id]),item:JSON.stringify([type,id])})
  }
  if(!rows.length) throw Error(side+' needs a header and at least one record.')
  return rows
}
function group(rows,field){
  const index=new Map()
  for(const r of rows){
    if(!index.has(r[field])) index.set(r[field],[])
    index.get(r[field]).push(r)
  }
  return index
}
export const columns=['status','market','type','id','old_line','old_url','new_line','new_url']
export function compare(before,after){
  const a=parse(before,'Old export'), b=parse(after,'New export')
  const old=group(a,'key'), fresh=group(b,'key'), oldUrl=group(a,'canonical'), newUrl=group(b,'canonical'), items=group(b,'item')
  const result=[]
  function add(status,r,x,y){
    result.push([status,r.market,r.type,r.id,x?.line??'',x?.url??'',y?.line??'',y?.url??''])
  }
  for(const x of a){
    const matches=fresh.get(x.key)??[]
    const y=matches.length===1?matches[0]:null
    let status
    if(old.get(x.key).length>1 || matches.length>1) status='Duplicate key'
    else if(oldUrl.get(x.canonical).length>1 || (y && newUrl.get(y.canonical).length>1)) status='Shared URL'
    else if(newUrl.has(x.canonical)&&y?.canonical!==x.canonical) status='Old URL reused'
    else if(!y) status=items.has(x.item)?'Other market only':'Missing'
    else if(x.canonical===y.canonical) status='Unchanged'
    else if(oldUrl.has(y.canonical)) status='Target was an old URL'
    else status='Candidate'
    add(status,x,x,status==='Duplicate key'?null:y)
  }
  for(const y of b){
    if(fresh.get(y.key).length>1 || (old.get(y.key)?.length??0)>1) add('Duplicate key',y,null,y)
    else if(!old.has(y.key)) add(newUrl.get(y.canonical).length>1?'Shared URL':oldUrl.has(y.canonical)?'Old URL reused':'New only',y,null,y)
  }
  return result
}
export const flag=row=>!['Candidate','Unchanged','New only'].includes(row[0])
function quote(value){
  let s=String(value)
  if(/^[=+@\-＝＋＠－]/u.test(s)) s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
}
export function csv(rows){
  return '\uFEFF'+[columns,...rows].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n'
}
