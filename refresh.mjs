import {parseHTML} from 'linkedom'
import {writeFileSync} from 'node:fs'
const season='selectedSeason=422501378&selectedFixtureGroupAgeGroup=0'
const paths={
 fixtures:'fixtures/1/100.html?'+season+'&previousSelectedFixtureGroupAgeGroup=&selectedFixtureGroupKey=&previousSelectedFixtureGroupKey=&selectedDateCode=all&selectedRelatedFixtureOption=3&selectedClub=&previousSelectedClub=&selectedTeam=&selectedFixtureDateStatus=&selectedFixtureStatus=',
 results:'results/1/100.html?'+season+'&previousSelectedFixtureGroupAgeGroup=&selectedFixtureGroupKey=&previousSelectedFixtureGroupKey=&selectedDateCode=all&selectedRelatedFixtureOption=3&selectedClub=&previousSelectedClub=&selectedTeam=',
 table:'table.html?league=222911&selectedSeason=422501378&selectedDivision=974332122&selectedCompetition=0&selectedFixtureGroupKey=1_98564436',
 stats:'statLeaders/1/100.html?'+season+'&selectedDivision=974332122&selectedStatisticDisplayMode=1&selectedOrgStatRecordingTypeID_ForSort=2324544',
 referees:'referees/1/100.html?'+season+'&previousSelectedFixtureGroupAgeGroup=&selectedFixtureGroupKey=&previousSelectedFixtureGroupKey=&selectedDateCode=all&selectedRelatedFixtureOption=2&selectedReferee=&previousSelectedReferee='
}
export async function read(path){
 const u=new URL(path,'https://fulltime.thefa.com/')
 if(u.origin!=='https://fulltime.thefa.com')throw Error('Unexpected host')
 const r=await fetch(u,{signal:AbortSignal.timeout(25000),redirect:'error'})
 if(!r.ok)throw Error('HTTP '+r.status)
 const doc=parseHTML(await r.text()).document
 if(!/Grimsby/i.test(doc.title))throw Error('Missing league title')
 return doc
}
if(process.argv[1].endsWith('refresh.mjs')){
 const status={}
 for(const [key,path] of Object.entries(paths)){
 try{const doc=await read(path);status[key]=doc.querySelectorAll(key==='results'?'.score-col':'tbody tr').length}
 catch(e){status[key]=e.message}
 console.log(key,status[key])
 }
 writeFileSync('feed.json',JSON.stringify({diagnostic:true,status},null,2))
}
export {paths}
