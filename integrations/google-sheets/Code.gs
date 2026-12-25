// Deploy as the approved Sheet owner; only signed server requests may write.
function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  const secret = props.getProperty("CONSULTATION_SHEET_SECRET");
  const spreadsheetId = props.getProperty("CONSULTATION_SPREADSHEET_ID");
  const tab = props.getProperty("CONSULTATION_TAB_NAME") || "FORMA inquiries";
  const json = (result) => ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  try {
    if (!secret || secret.length < 32 || !spreadsheetId || !e.postData || e.postData.contents.length > 24000) return json({ status: "invalid" });
    const body = JSON.parse(e.postData.contents);
    if (typeof body.payload !== "string" || typeof body.signature !== "string") return json({ status: "invalid" });
    const bytes = Utilities.computeHmacSha256Signature(body.payload, secret);
    const expected = bytes.map(b => ("0" + ((b + 256) % 256).toString(16)).slice(-2)).join("");
    let mismatch = expected.length ^ body.signature.length;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ (body.signature.charCodeAt(i) || 0);
    if (mismatch) return json({ status: "invalid" });
    const p = JSON.parse(body.payload);
    if (!/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(p.requestId) || ![1, 2, 3].includes(p.stage) || !Number.isFinite(p.timestamp) || Math.abs(Date.now() - p.timestamp) > 120000) return json({ status: "invalid" });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName(tab);
      if (!sheet) return json({ status: "invalid" });
      const headers = ["Lead ID","Stage","First saved","Last updated","Source page","Name","Phone","Project type","City","ZIP","Planning stage","Timeline","Budget","Notes","Email","Contact method","Contact consent"];
      if (sheet.getLastRow() < 1) sheet.appendRow(headers);
      if (JSON.stringify(sheet.getRange(1,1,1,headers.length).getValues()[0]) !== JSON.stringify(headers)) return json({ status: "invalid" });
      let row = 0;
      if (sheet.getLastRow() > 1) {
        const hits = sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(p.requestId).matchEntireCell(true).findAll();
        if (hits.length > 1) return json({status:"invalid"});
        if (hits.length === 1) row = hits[0].getRow();
      }
      if (!row && p.stage !== 1 && !(p.stage === 3 && p.staged === false)) return json({ status: "invalid" });
      const old = row ? sheet.getRange(row,1,1,headers.length).getValues()[0] : null;
      if (old && Number(old[1]) > p.stage) return json({status:"stale",requestId:p.requestId,stage:p.stage});
      if (old && Number(old[1]) < p.stage && (Number(old[1])+1 !== p.stage || p.staged !== true)) return json({status:"invalid"});
      const clean = v => { const s = String(v ?? ""); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; };
      const d = p.data, now = new Date().toISOString();
      const values = [p.requestId,p.stage,old ? old[2] : now,now,"https://formadpb.com"+p.sourcePath,d.name,d.phone,d.projectTypes.join(", "),d.city,d.zip,d.planningStage,d.timeline,d.budget,d.description,d.email,d.contactMethod,d.consent?"Confirmed":"Not confirmed"].map((v,i)=>i===1?v:clean(v));
      if (old && (String(old[4]) !== String(values[4]) || String(old[5]) !== String(d.name) || String(old[6]) !== String(d.phone))) return json({status:"invalid"});
      if (old && Number(old[1]) === p.stage) {
        // First accepted payload for each stage is immutable; identical retries
        // return unchanged, edited stale requests are refused.
        const equal = old.slice(4).every((v,i)=>String(v)===String(values[4+i]).replace(/^'(?=[=+\-@\t\r])/,""));
        return json({status:equal?"unchanged":"invalid",requestId:p.requestId,stage:p.stage});
      }
      const target = sheet.getRange(row || sheet.getLastRow()+1,1,1,headers.length);
      target.setNumberFormat("@"); target.setValues([values]); SpreadsheetApp.flush();
      return json({status:"saved",requestId:p.requestId,stage:p.stage});
    } finally { lock.releaseLock(); }
  } catch (_) { return json({ status: "unconfirmed" }); }
}
