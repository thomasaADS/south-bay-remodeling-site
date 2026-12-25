import test from "node:test";
import assert from "node:assert/strict";
import { emptyConsultation, validateCompactConsultation, validateContactCapture } from "../lib/consultation";
import { consultationEmail } from "../lib/consultation-email";
import { saveConsultationRow } from "../lib/consultation-sheet";
import { createHmac } from "node:crypto";
const id="3f1c9677-0ce9-4c82-b4bb-141c1c5fb079";
const lead={...emptyConsultation,name:"Test Visitor",phone:"4085550101",contactMethod:"Phone",consent:true,projectTypes:["Kitchen remodeling"]};
test("compact validation and fixed source/recipient with no dummy reply address",()=>{
 assert.deepEqual(validateCompactConsultation(lead),{});
 assert.ok(validateCompactConsultation({...lead,phone:"bad"}).phone);
 assert.ok(validateCompactConsultation({...lead,consent:false}).consent);
 assert.deepEqual(validateContactCapture({...lead,projectTypes:[]}),{});
 const email=consultationEmail(lead,id,"FORMA Website <inquiries@notify.formadpb.com>","/service-areas/palo-alto");
 assert.deepEqual(email.to,["Office@formadpb.com"]);
 assert.equal("reply_to" in email,false);
 assert.ok(email.text.includes("https://formadpb.com/service-areas/palo-alto"));
});
test("sheet transport signs request, validates exact acknowledgement, never claims success on mismatch",async()=>{
 const old=globalThis.fetch, url=process.env.CONSULTATION_SHEET_URL, secret=process.env.CONSULTATION_SHEET_SECRET;
 try{
  process.env.CONSULTATION_SHEET_URL="https://script.google.com/macros/s/fake_test/exec";
  process.env.CONSULTATION_SHEET_SECRET="local-test-only-secret-32-characters";
  globalThis.fetch=async (_input,init)=>{
   const body=JSON.parse(String(init?.body));
   assert.equal(body.signature,createHmac("sha256",process.env.CONSULTATION_SHEET_SECRET!).update(body.payload).digest("hex"));
   const payload=JSON.parse(body.payload);assert.equal(payload.requestId,id);assert.equal(payload.sourcePath,"/service-areas/palo-alto");assert.equal(payload.stage,3);
   return Response.json({status:"saved",requestId:id,stage:3});
  };
  assert.equal(await saveConsultationRow(lead,id,"/service-areas/palo-alto",3),"saved");
  globalThis.fetch=async()=>Response.json({status:"saved",requestId:"wrong",stage:3});
  assert.equal(await saveConsultationRow(lead,id,"/service-areas/palo-alto",3),"unconfirmed");
  delete process.env.CONSULTATION_SHEET_SECRET;
  assert.equal(await saveConsultationRow(lead,id,"/service-areas/palo-alto",3),"unavailable");
 }finally{globalThis.fetch=old; if(url===undefined)delete process.env.CONSULTATION_SHEET_URL;else process.env.CONSULTATION_SHEET_URL=url;if(secret===undefined)delete process.env.CONSULTATION_SHEET_SECRET;else process.env.CONSULTATION_SHEET_SECRET=secret;}
});
