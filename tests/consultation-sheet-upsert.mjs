import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../integrations/google-sheets/Code.gs",import.meta.url),"utf8");
const headers=["Date (Pacific)","Status","Name","Phone","Email","Project Type","City","Source Page","UTM Source","UTM Campaign","GCLID","Notes"];
const fields=["name","phone","email","project","city","page","utm_source","utm_campaign","gclid"];
const id="3f1c9677-0ce9-4c82-b4bb-141c1c5fb079";
function fixture(){
 const rows=[headers.slice(),[new Date(),"Won","Existing staff lead","00123","","","","","","","","Staff notes"]];
 let columns=26,held=false;
 const read=(r,c)=>rows[r-1]?.[c-1]??"";
 const put=(r,c,v)=>{while(rows.length<r)rows.push([]);rows[r-1][c-1]=typeof v==="string"&&v.startsWith("'")?v.slice(1):v;};
 const sheet={getLastRow:()=>rows.length,getMaxColumns:()=>columns,insertColumnsAfter:(_n,count)=>{columns+=count;},appendRow:values=>values.forEach((v,i)=>put(rows.length+(i===0?1:0),i+1,v)),
 getRange(r,c,height,width){return{
 getValues:()=>Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>read(r+y,c+x))),
 setValues(values){for(let y=0;y<height;y++)for(let x=0;x<width;x++)put(r+y,c+x,values[y][x]);},
 isBlank:()=>Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>read(r+y,c+x))).flat().every(v=>v===""),
 createTextFinder(term){return{matchEntireCell(){return this;},findAll(){return Array.from({length:height},(_,y)=>r+y).filter(n=>read(n,c)===term).map(n=>({getRow:()=>n}));}};}
 };}};
 const ctx=vm.createContext({HEADERS:headers,FIELDS:fields,STATUSES:["New"],SHEET:"Leads",reply:x=>x,console:{warn:()=>{}},PropertiesService:{getScriptProperties:()=>({getProperty:key=>key==="SECRET"?"synthetic":key==="FORMA_SPREADSHEET_ID"?"synthetic_sheet_id_for_mock_only":null})},LockService:{getScriptLock:()=>({waitLock(){assert.equal(held,false);held=true;},hasLock:()=>held,releaseLock(){held=false;}})},SpreadsheetApp:{openById:id=>{assert.equal(id,"synthetic_sheet_id_for_mock_only");return {getSheetByName:()=>sheet};},flush(){}}});
 vm.runInContext(code,ctx);
 const post=(stage,delta={})=>ctx.doPost({postData:{contents:JSON.stringify({secret:"synthetic",lead_id:id,stage:String(stage),name:"Test Visitor",phone:"+14085550101",email:"",project:"",city:"",page:"https://formadpb.com/",utm_source:"first-source",utm_campaign:"first-campaign",gclid:"first-click",zip:"",planning_stage:"",timeline:"",budget:"",description:"",contact_method:"Phone",consent:"Confirmed",...delta})}});
 return {rows,post};
}
test("Apps Script locks and appends M:V, stage updates one row and preserves operational data",()=>{
 const {rows,post}=fixture();
 assert.equal(post(1,{secret:"incorrect"}).ok,false);
 assert.equal(rows.length,2);
 assert.equal(post(1).state,"saved");
 assert.equal(rows.length,3);
 assert.deepEqual(rows[0].slice(0,12),headers);
 assert.equal(rows[0][12],"Lead ID");
 const time=rows[2][0];
 rows[2][1]="Contacted";rows[2][11]="Staff note";
 assert.equal(post(1).state,"unchanged");
 assert.equal(post(2,{project:"Kitchen remodeling",city:"Palo Alto",utm_source:"different"}).state,"saved");
 assert.equal(post(3,{project:"Kitchen remodeling",city:"Palo Alto",email:"visitor@example.test",description:"=formula-like note"}).state,"saved");
 assert.equal(post(3,{project:"Kitchen remodeling",city:"Palo Alto",email:"visitor@example.test",description:"=formula-like note"}).state,"unchanged");
 assert.equal(post(2).state,"stale");
 assert.equal(post(3,{name:"Other person"}).ok,false);
 assert.equal(rows.length,3);
 assert.equal(rows[2][0],time);assert.equal(rows[2][1],"Contacted");assert.equal(rows[2][8],"first-source");assert.equal(rows[2][11],"Staff note");assert.equal(rows[2][13],3);assert.equal(rows[2][19],"=formula-like note");
 assert.equal(rows[1][1],"Won");assert.equal(rows[1][11],"Staff notes");
});
test("late stage repairs email-only lead; header conflict refuses writes",()=>{
 const a=fixture();assert.equal(a.post(2,{project:"Kitchen remodeling",city:"Palo Alto"}).state,"saved");assert.equal(a.rows.length,3);
 const b=fixture();b.rows[0][12]="Existing unrelated header";assert.equal(b.post(1).error,"header_conflict");assert.equal(b.rows.length,2);
 const c=fixture();c.rows[1][12]="Unrelated existing value";assert.equal(c.post(1).error,"header_conflict");assert.equal(c.rows.length,2);
});
