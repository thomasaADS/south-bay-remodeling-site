import test from "node:test";
import assert from "node:assert/strict";
import { emptyConsultation, validateCompactConsultation, validateContactCapture } from "../lib/consultation";
import { consultationEmail } from "../lib/consultation-email";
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
