// REPLACEMENT doPost + helpers ONLY. Keep the bound script's existing
// SHEET, FIELDS, HEADERS, STATUSES, COLORS, setup(), reply(), and testLead().
// Existing SECRET remains; set FORMA_SPREADSHEET_ID in Script Properties.
// Web-app context cannot use getActiveSpreadsheet(). Do not rerun setup().
const FORMA_EXTRA_HEADERS = ["Lead ID","Form Stage","Updated (Pacific)","ZIP","Planning Stage","Timeline","Budget","Project Details","Contact Method","Contact Consent"];
const FORMA_DETAIL_FIELDS = ["zip","planning_stage","timeline","budget","description","contact_method","consent"];
const FORMA_LEAD_UUID = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

function formaSafeString(value, limit) {
  return typeof value === "string" ? value.slice(0,limit) : "";
}
function formaCell(value, limit) {
  const v = formaSafeString(value,limit);
  // Preserve leading zero, +phone, and formula-like values as plain text.
  return v ? "'" + v : "";
}
function formaMatches(cell, value, limit) {
  const s = formaSafeString(value,limit);
  return String(cell) === s || String(cell) === "'" + s;
}
function formaAuth(actual, expected) {
  if (typeof actual !== "string" || !expected) return false;
  let diff = actual.length ^ expected.length;
  for (let i=0;i<expected.length;i++) diff |= expected.charCodeAt(i) ^ (actual.charCodeAt(i)||0);
  return diff === 0;
}
function formaEnsureHeaders(sh) {
  // Existing operational columns must remain unchanged. Fail closed if the
  // target tab is unexpected or the proposed appended columns are occupied.
  const end = HEADERS.length + FORMA_EXTRA_HEADERS.length;
  if (JSON.stringify(sh.getRange(1,1,1,HEADERS.length).getValues()[0]) !== JSON.stringify(HEADERS)) return false;
  if (sh.getMaxColumns() < end) sh.insertColumnsAfter(sh.getMaxColumns(),end-sh.getMaxColumns());
  const range=sh.getRange(1,HEADERS.length+1,1,FORMA_EXTRA_HEADERS.length);
  const existing=range.getValues()[0];
  if (existing.every((v,i)=>v===FORMA_EXTRA_HEADERS[i])) return true;
  if (!existing.every(v=>v==="")) return false;
  if (sh.getLastRow()>1) {
    const cells=sh.getRange(2,HEADERS.length+1,sh.getLastRow()-1,FORMA_EXTRA_HEADERS.length);
    if (!cells.isBlank()) return false;
  }
  range.setValues([FORMA_EXTRA_HEADERS]);
  return true;
}
function doPost(e) {
  let lock;
  try {
    if (!e || !e.postData || typeof e.postData.contents !== "string" || e.postData.contents.length>24000) return reply({ok:false,error:"invalid"});
    const d=JSON.parse(e.postData.contents);
    if (!d || typeof d!=="object" || Array.isArray(d) || !formaAuth(d.secret,PropertiesService.getScriptProperties().getProperty("SECRET"))) return reply({ok:false,error:"unauthorized"});
    lock=LockService.getScriptLock();
    lock.waitLock(10000);
    const sheetId=PropertiesService.getScriptProperties().getProperty("FORMA_SPREADSHEET_ID");
    if(typeof sheetId!=="string" || !/^[A-Za-z0-9_-]{20,150}$/.test(sheetId)) return reply({ok:false,error:"sheet_configuration"});
    const sh=SpreadsheetApp.openById(sheetId).getSheetByName(SHEET);
    if (!sh) return reply({ok:false,error:"sheet_missing"});
    // Preserve original flat caller compatibility; this path is append-only.
    if (d.lead_id===undefined && d.stage===undefined) {
      sh.appendRow([new Date(),STATUSES[0]].concat(FIELDS.map(f=>formaCell(d[f],1000))));
      SpreadsheetApp.flush();return reply({ok:true});
    }
    if (typeof d.lead_id!=="string" || !FORMA_LEAD_UUID.test(d.lead_id) || !["1","2","3"].includes(d.stage) || !FIELDS.every(f=>typeof d[f]==="string") || !FORMA_DETAIL_FIELDS.every(f=>typeof d[f]==="string") || !d.name.trim() || (!d.phone.trim()&&!d.email.trim())) return reply({ok:false,error:"invalid"});
    const id=d.lead_id.toLowerCase(), stage=Number(d.stage), last=sh.getLastRow(), width=HEADERS.length+FORMA_EXTRA_HEADERS.length;
    if (!formaEnsureHeaders(sh)) return reply({ok:false,error:"header_conflict"});
    let row=0;
    if(last>1){
      const hits=sh.getRange(2,13,last-1,1).createTextFinder(id).matchEntireCell(true).findAll();
      if(hits.length>1)return reply({ok:false,error:"duplicate_reference"});
      if(hits.length===1)row=hits[0].getRow();
    }
    const now=new Date();
    const extras=[id,stage,now].concat(FORMA_DETAIL_FIELDS.map(f=>formaCell(d[f],f==="description"?2000:1000)));
    const ack=(state)=>reply({ok:true,upsert:true,lead_id:id,stage:String(stage),state});
    if(!row){
      // Full contact information is supplied at every stage. A later stage may
      // create a missing row when the original stage reached Office by email only.
      sh.appendRow([now,STATUSES[0]].concat(FIELDS.map(f=>formaCell(d[f],1000)),[""],extras));
      SpreadsheetApp.flush();return ack("saved");
    }
    const old=sh.getRange(row,1,1,width).getValues()[0], oldStage=Number(old[13]);
    if(![1,2,3].includes(oldStage) || !formaMatches(old[2],d.name,1000) || !formaMatches(old[3],d.phone,1000) || !formaMatches(old[7],d.page,1000)) return reply({ok:false,error:"reference_conflict"});
    if(oldStage>stage) return ack("stale");
    if(oldStage===stage){
      // Identical retries are safe. Refuse conflicting data under the same ID
      // rather than overwriting contact details or a previously saved stage.
      const equal = [["email",4],["project",5],["city",6]].every(([f,i])=>formaMatches(old[i],d[f],1000)) && FORMA_DETAIL_FIELDS.every((f,i)=>formaMatches(old[15+i],d[f],f==="description"?2000:1000));
      return equal ? ack("unchanged") : reply({ok:false,error:"stage_conflict"});
    }
    // No overwrite of A (first date), B (staff status), C/D (first contact),
    // H:K (first source/attribution), L (staff notes), or M (lead identifier).
    // Write E:G lead details and N onward only, retaining formulas/styles.
    sh.getRange(row,5,1,3).setValues([[formaCell(d.email,1000),formaCell(d.project,1000),formaCell(d.city,1000)]]);
    sh.getRange(row,14,1,extras.length-1).setValues([extras.slice(1)]);
    SpreadsheetApp.flush();return ack("saved");
  } catch (_) { console.warn("FORMA_LEAD_WRITE_UNCONFIRMED");return reply({ok:false,error:"unconfirmed"}); }
  finally {if(lock && lock.hasLock())lock.releaseLock();}
}
