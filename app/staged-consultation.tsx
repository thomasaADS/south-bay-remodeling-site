"use client";
import { useRef, useState, type FormEvent } from "react";
import { emptyConsultation, projectTypes, planningStages, timelines, budgets, validateContactCapture, validateConsultation, type Consultation } from "@/lib/consultation";
import { pageConsultationAttribution, sendConsultation } from "@/lib/consultation-delivery";
import { business } from "./business";

export function StagedConsultation() {
  const [data, setData] = useState<Consultation>({...emptyConsultation, contactMethod:"Phone"});
  const [step,setStep] = useState(1), [pending,setPending] = useState(false), [done,setDone] = useState(false), [message,setMessage] = useState("");
  const id = useRef<string>(null), sending = useRef(false), converted = useRef(false);
  const update = <K extends keyof Consultation>(key:K,value:Consultation[K]) => setData(current=>({...current,[key]:value}));
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(sending.current || done) return;
    const errors = step===1?validateContactCapture(data):validateConsultation(data, step===2?0:1);
    if(Object.keys(errors).length){setMessage(Object.values(errors)[0] || "Please check your answers.");return;}
    if(!id.current) id.current=crypto.randomUUID();
    sending.current=true;setPending(true);setMessage("");
    try {
      const payload = { ...data, sourcePath:"/",kind:"staged",stage:step,...pageConsultationAttribution() };
      const result=await sendConsultation(payload,id.current);
      if(result.status!=="accepted"){setMessage("We could not confirm that this step was saved. Retry the same answers or contact FORMA at "+business.phoneDisplay+".");return;}
      if(step===1 && !converted.current){
        converted.current=true;
        try {window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:"generate_lead"});}catch{}
      }
      if(step===3){setDone(true);setData({...emptyConsultation,contactMethod:"Phone"});}else setStep(step+1);
    }finally{setPending(false);sending.current=false;}
  }
  function input(key:"name"|"phone"|"city"|"zip"|"email", label:string, type="text", required=true,maxLength=100){
    return <div className="form-field"><label htmlFor={"staged-"+key}>{label}</label><input id={"staged-"+key} name={key} type={type} required={required} maxLength={maxLength} value={data[key]} onChange={e=>update(key,e.target.value)} data-clarity-mask="true" autoComplete={key==="phone"?"tel":key==="city"?"address-level2":key==="zip"?"postal-code":key}/></div>;
  }
  function choice(key:"planningStage"|"timeline"|"budget", label:string, options:readonly string[]){
    return <div className="form-field"><label htmlFor={"staged-"+key}>{label}</label><select id={"staged-"+key} required value={data[key]} onChange={e=>update(key,e.target.value)}><option value="">Select an option</option>{options.map(v=><option key={v}>{v}</option>)}</select></div>;
  }
  if(done)return <div className="consultation-form" role="status"><h3>Your project details have been accepted.</h3><p>Thank you. Your details were accepted with your original consultation reference.</p></div>;
  return <form data-clarity-mask="true" className="consultation-form" aria-labelledby="staged-title" onSubmit={submit}>
    <p className="form-kicker">Step {step} of 3</p><h3 id="staged-title">{["Let’s start a conversation.","Tell us about your project.","Share your planning details."][step-1]}</h3>
    <p className="form-intro">{step===1?"When you continue, we save your contact details so FORMA can follow up, even if you leave the form.":"Your contact request was accepted. These details update that same inquiry."}</p>
    <fieldset disabled={pending} className="form-body">
    {step===1 && <>{input("name","Full name")}{input("phone","Phone number","tel",true,40)}<label className="form-consent"><input type="checkbox" required checked={data.consent} onChange={e=>update("consent",e.target.checked)}/> <span>I agree that FORMA may contact me about this project. See our <a href="/privacy-policy">Privacy Policy</a> and <a href="/terms-of-use">Terms of Use</a>.</span></label></>}
    {step===2 && <><fieldset className="project-options"><legend>Choose project types</legend><div className="project-option-grid">{projectTypes.map(v=><label className="project-option" key={v}><input type="checkbox" checked={data.projectTypes.includes(v)} onChange={e=>update("projectTypes",e.target.checked?[...data.projectTypes,v]:data.projectTypes.filter(x=>x!==v))}/>{v}</label>)}</div></fieldset>{input("city","Property city")}{input("zip","ZIP code (optional)","text",false,5)}</>}
    {step===3 && <>{choice("planningStage","Planning stage",planningStages)}{choice("timeline","Approximate timeline",timelines)}{choice("budget","Budget range",budgets)}{input("email","Email (optional)","email",false,254)}<div className="form-field"><label htmlFor="staged-notes">Project notes (optional)</label><textarea id="staged-notes" value={data.description} maxLength={2000} onChange={e=>update("description",e.target.value)} data-clarity-mask="true"/></div></>}
    <div className="form-trap" aria-hidden="true"><label htmlFor="staged-website">Leave blank</label><input id="staged-website" value={data.website} onChange={e=>update("website",e.target.value)} autoComplete="off" tabIndex={-1}/></div>
    <div className="form-actions"><button className="button button-dark" type="submit">{pending?"Saving…":step===3?"Save project details":"Continue"}</button></div>
    </fieldset>{message&&<p role="alert" className="field-error">{message}</p>}
  </form>;
}
