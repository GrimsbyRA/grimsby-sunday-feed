import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
execFileSync('npm',['install','--no-save','--ignore-scripts','--no-audit','--no-fund','playwright-core@1.56.1'])
const {chromium}=await import('playwright-core')
const codes={table:[495425192,201051399,588488180],fixtures:[602995745,657845804,808163992],results:[476923867,284495163,275203332]}
const server=http.createServer((req,res)=>{
 const id=Number(req.url.slice(1))
 if(!Object.values(codes).flat().includes(id)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end('<div id="lrep'+id+'">Loading</div><script>var lrcode="'+id+'"</script><script src="https://fulltime.thefa.com/client/api/cs1.js"></script>')
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const data={checked:new Date().toISOString(),season:'2026-27'}
 for(const [key,list] of Object.entries(codes)){
 data[key]=[]
 for(const code of list){
 const page=await browser.newPage()
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('https://fulltime.thefa.com/'))console.log('FA widget HTTP',r.status())})
 await page.goto('http://127.0.0.1:'+server.address().port+'/'+code)
 await page.waitForSelector('#lrep'+code+' table',{timeout:15000})
 const rows=await page.locator('#lrep'+code+' tr').evaluateAll(trs=>trs.filter(tr=>!tr.querySelector('table')).map(tr=>({id:new URL(tr.querySelector('a')?.href||'https://fulltime.thefa.com').searchParams.get('id'),cells:Array.from(tr.cells,c=>c.innerText.replace(/\s+/g,' ').trim())})).filter(r=>r.id||/^\d+$/.test(r.cells[0])||/^\w{3} \d{1,2} \w{3} \d{4}/.test(r.cells[0])))
 await page.close()
 console.log(key,code,rows.length)
 if(key==='table'&&rows.length!==[8,10,11][data.table.length])throw Error('Check team count')
 data[key].push(rows)
 }}
 if(!data.results.flat().some(r=>r.id)||!data.fixtures.flat().some(r=>r.id))throw Error('Incomplete match data')
 fs.writeFileSync('feed.json',JSON.stringify(data,null,2))
}finally{await browser.close();server.close()}
