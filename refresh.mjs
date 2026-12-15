import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
execFileSync('npm',['install','--no-save','--ignore-scripts','--no-audit','--no-fund','playwright-core@1.56.1'])
const {chromium}=await import('playwright-core')
const codes={table:[495425192,201051399,588488180],fixtures:[602995745,657845804,808163992],results:[476923867,284495163,275203332]}
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const data={checked:new Date().toISOString(),season:'2026-27'}
 for(const [key,list] of Object.entries(codes)){
 data[key]=[]
 for(const code of list){
 const page=await browser.newPage()
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('https://fulltime.thefa.com/'))console.log('FA widget HTTP',r.status())})
 page.on('requestfailed',r=>console.log('resource',new URL(r.url()).hostname,r.failure()?.errorText));await page.goto('https://grimsby-sunday-league.netlify.app/'+key+(data[key].length+1)+'.html',{waitUntil:'domcontentloaded'});console.log(key,code,await page.title())
 await page.waitForSelector('#lrep'+code+' table',{timeout:15000})
 const rows=await page.locator('#lrep'+code+' tr').evaluateAll(trs=>trs.filter(tr=>!tr.querySelector('table')).map(tr=>({id:new URL(tr.querySelector('a')?.href||'https://fulltime.thefa.com').searchParams.get('id'),cells:Array.from(tr.cells,c=>c.innerText.replace(/\s+/g,' ').trim())})).filter(r=>r.id||/^\d+$/.test(r.cells[0])||/^\w{3} \d{1,2} \w{3} \d{4}/.test(r.cells[0])))
 await page.close()
 console.log(key,code,rows.length)
 if(key==='table'&&rows.length!==[8,10,11][data.table.length])throw Error('Check team count')
 data[key].push(rows)
 }}
 if(!data.results.flat().some(r=>r.id)||!data.fixtures.flat().some(r=>r.id))throw Error('Incomplete match data')
 fs.writeFileSync('feed.json',JSON.stringify(data,null,2))
}finally{await browser.close();}
