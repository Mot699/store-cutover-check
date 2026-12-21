function read(s,side){
 const map=new Map(), lines=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n')
 if(lines.at(-1)==='')lines.pop()
 if(lines.length>1001)throw Error(side+' exceeds 1,000 rows.')
 for(let i=0;i<lines.length;i++){
  const fields=lines[i].split(',').map(v=>/^"[^"]*"$/.test(v)?v.slice(1,-1):v)
  if(i===0){
   if(fields.join(',')!=='sku,location,quantity')throw Error(side+' needs the header sku,location,quantity.')
   continue
  }
  let [sku,location,qty]=fields
  if(fields.length!==3||![sku,location].every(v=>v===v.trim()&&/^[a-zA-Z0-9][a-zA-Z0-9._ /-]{0,119}$/.test(v)))throw Error(side+' line '+(i+1)+': use three fields and simple alphanumeric codes, with no leading or trailing spaces.')
  let key=sku+','+location
  if(!map.has(key))map.set(key,[])
  map.get(key).push([i+1,/^-?[0-9]{1,12}$/.test(qty)?Number(qty):null])
 }
 if(!map.size)throw Error(side+' has no inventory rows.')
 return map
}
export function check(a,b){
 const store=read(a,'Store'),warehouse=read(b,'Warehouse'),keys=[...new Set([...store.keys(),...warehouse.keys()])].sort()
 const rows=keys.map(key=>{
  const issue=[],lines=[],values=[]
  for(const [side,table] of [['store',store],['warehouse',warehouse]]){
   const records=table.get(key)||[]
   lines.push(records.map(r=>r[0]).join(' '))
   if(!records.length)issue.push('missing_'+side)
   if(records.length>1)issue.push('duplicate_'+side)
   if(records.some(r=>r[1]===null))issue.push('invalid_'+side)
   values.push(records.length===1?records[0][1]??'':'')
  }
  const delta=issue.length?'':values[0]-values[1]
  return [...key.split(','),...values,delta,...lines,issue.join(' ')||(delta?'difference':'match')]
 })
 const count=rows.filter(r=>r.at(-1)==='difference').length,matched=rows.filter(r=>r.at(-1)==='match').length
 const cols=['sku','location','store_qty','warehouse_qty','store_minus_warehouse','store_lines','warehouse_lines','status']
 return {cols,rows,heading:count+' differences · '+(rows.length-count-matched)+' to review',summary:matched+' matched. Delta = store minus warehouse. Import SKU and location as text.',text:[cols,...rows].map(r=>r.join(',')).join('\n')+'\n',ext:'csv'}
}
