import test from "node:test";
import assert from "node:assert/strict";
import { sendConsultationWebhook } from "../lib/consultation-webhook";
import { emptyConsultation } from "../lib/consultation";
test("flat webhook uses exact string contract, follows redirects and requires ok:true",async()=>{
 const old=globalThis.fetch;
 const env={CONSULTATION_WEBHOOK_URL:"https://script.google.com/macros/s/fake/exec",CONSULTATION_WEBHOOK_SECRET:"synthetic-test-only"};
 const data={...emptyConsultation,name:"Test Visitor",phone:"4085550101",projectTypes:["Kitchen remodeling","Painting"]};
 try{
 globalThis.fetch=async(_input,init)=>{
  assert.equal(init?.redirect,"follow");
  assert.deepEqual(JSON.parse(String(init?.body)),{secret:env.CONSULTATION_WEBHOOK_SECRET,name:data.name,phone:data.phone,email:"",project:"Kitchen remodeling, Painting",city:"",page:"https://formadpb.com/service-areas/palo-alto",utm_source:"test",utm_campaign:"",gclid:""});
  return Response.json({ok:true});
 };
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{utm_source:"test"},env),"accepted");
 globalThis.fetch=async()=>Response.json({ok:false});
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{},env),"unconfirmed");
 globalThis.fetch=async()=>Response.json({ok:"true"});
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{},env),"unconfirmed");
 assert.equal(await sendConsultationWebhook(data,"/",{},{}),"unavailable");
 }finally{globalThis.fetch=old}
});
