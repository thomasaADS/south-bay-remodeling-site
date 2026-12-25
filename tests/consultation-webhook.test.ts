import test from "node:test";
import assert from "node:assert/strict";
import { sendConsultationWebhook } from "../lib/consultation-webhook";
import { emptyConsultation } from "../lib/consultation";
test("flat webhook uses exact string contract, follows redirects and requires ok:true",async()=>{
 const old=globalThis.fetch;
 const env={CONSULTATION_WEBHOOK_URL:"https://script.google.com/macros/s/fake/exec",CONSULTATION_WEBHOOK_SECRET:"synthetic-test-only"};
 const id="3f1c9677-0ce9-4c82-b4bb-141c1c5fb079";
 const data={...emptyConsultation,name:"Test Visitor",phone:"4085550101",projectTypes:["Kitchen remodeling","Painting"]};
 try{
 globalThis.fetch=async(_input,init)=>{
  assert.equal(init?.redirect,"follow");
  assert.deepEqual(JSON.parse(String(init?.body)),{secret:env.CONSULTATION_WEBHOOK_SECRET,name:data.name,phone:data.phone,email:"",project:"Kitchen remodeling, Painting",city:"",page:"https://formadpb.com/service-areas/palo-alto",utm_source:"test",utm_campaign:"",gclid:"",lead_id:id,stage:"3",zip:"",planning_stage:"",timeline:"",budget:"",description:"",contact_method:"Email",consent:"Not confirmed"});
  return Response.json({ok:true});
 };
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{utm_source:"test"},id,3,false,env),"accepted");
 globalThis.fetch=async()=>Response.json({ok:false});
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{},id,3,false,env),"unconfirmed");
 globalThis.fetch=async()=>Response.json({ok:"true"});
 assert.equal(await sendConsultationWebhook(data,"/service-areas/palo-alto",{},id,3,false,env),"unconfirmed");
 assert.equal(await sendConsultationWebhook(data,"/",{},id,3,false,{}),"unavailable");
 globalThis.fetch=async()=>Response.json({ok:true});
 assert.equal(await sendConsultationWebhook(data,"/",{},id,1,true,env),"unconfirmed");
 globalThis.fetch=async()=>Response.json({ok:true,upsert:true,lead_id:id,stage:"1"});
 assert.equal(await sendConsultationWebhook(data,"/",{},id,1,true,env),"accepted");
 }finally{globalThis.fetch=old}
});

import { POST } from "../app/api/consultation/route";
test("route sends sheet first and independently falls back; ambiguous write holds on dual failure", async()=>{
 const original=globalThis.fetch;
 const keys=["CONSULTATION_WEBHOOK_URL","CONSULTATION_WEBHOOK_SECRET","CONSULTATION_EMAIL_PROVIDER","CONSULTATION_FROM_EMAIL","RESEND_API_KEY","CONSULTATION_SHEET_STAGED_ENABLED"] as const;
 const old=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
 const id="3f1c9677-0ce9-4c82-b4bb-141c1c5fb079";
 const body={...emptyConsultation,kind:"short",sourcePath:"/service-areas/palo-alto",contactMethod:"Phone",name:"Test Visitor",phone:"4085550101",projectTypes:["Kitchen remodeling"],consent:true};
 const req=()=>new Request("https://formadpb.com/api/consultation",{method:"POST",headers:{origin:"https://formadpb.com","content-type":"application/json","idempotency-key":id},body:JSON.stringify(body)});
 try {
  process.env.CONSULTATION_WEBHOOK_URL="https://script.google.com/macros/s/fake/exec";
  process.env.CONSULTATION_WEBHOOK_SECRET="test";
  process.env.CONSULTATION_EMAIL_PROVIDER="resend";
  process.env.CONSULTATION_FROM_EMAIL="inquiries@notify.formadpb.com";
  process.env.RESEND_API_KEY="re_synthetic";
  delete process.env.CONSULTATION_SHEET_STAGED_ENABLED;
  for(const [sheet,email,expected] of [[true,true,"both"],[false,true,"email"],[true,false,"sheet"],[false,false,"unconfirmed"]] as const){
   const seen:string[]=[];
   globalThis.fetch=async(input)=>{
    const url=String(input);
    seen.push(url.includes("script.google.com")?"sheet":"email");
    return url.includes("script.google.com")?Response.json({ok:sheet}):email?Response.json({id:"49a3999c-0ce1-4ea6-ab68-afcd6dc2e794"}):Response.json({error:"unavailable"},{status:429});
   };
   const response=await POST(req()), payload=await response.json();
   assert.deepEqual(seen,["sheet","email"]);
   if(expected==="unconfirmed") {assert.equal(response.status,502);assert.equal(payload.status,"unconfirmed");assert.equal(payload.accepted,false);}
   else {assert.equal(response.status,200);assert.equal(payload.delivery,expected);assert.equal(payload.accepted,true);}
  }
 }finally{globalThis.fetch=original;for(const k of keys){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];}}
});
