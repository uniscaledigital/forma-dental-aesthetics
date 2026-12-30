import Image from "next/image"
import {useEffect,useLayoutEffect,useRef,useState} from "react"
import {ArrowLeft,ArrowRight,ArrowUp,ArrowUpRight,ChevronDown,Check,X} from "lucide-react"
import {treatments} from "./care-sections"
import "./closing.css"

const times=["09:00","10:30","12:00","14:00","15:30","17:00"]
const longDate=(d:Date)=>d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"})
function weekdays(){
  const day=new Date()
  day.setHours(12,0,0,0)
  const list:Date[]=[]
  while(list.length<15){
    day.setDate(day.getDate()+1)
    if(day.getDay()!==0 && day.getDay()!==6)list.push(new Date(day))
  }
  return list
}
function CalendarArt(){
 return <svg className="calendar-art" aria-hidden viewBox="0 0 200 150" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
  <g transform="rotate(-10 96 78)">
   <rect x="33" y="28" width="127" height="110" rx="14" fill="currentColor"/>
   <rect x="27" y="21" width="127" height="110" rx="14" fill="var(--paper)"/>
   <path d="M27 55V35Q27 21 41 21H140Q154 21 154 35V55Z" fill="var(--coral)"/>
   <path d="M56 11V34M125 11V34" strokeWidth="8"/>
   <path d="M77 75v6m26-6v6M63 91Q88 125 117 91"/>
  </g>
  <path d="M159 65Q161 91 187 93Q162 96 159 122Q156 96 131 93Q157 90 159 65Z" fill="var(--lilac)"/>
  <path d="M6 36l9 6M17 19l6 9m150 9 10-10m-9 24 16-4"/>
 </svg>
}

export function Consultation({topic,interests}:{topic:string,interests:string[]}){
 const [days,setDays]=useState<Date[]>([])
 const [offset,setOffset]=useState(0)
 const [choice,choose]=useState(topic)
 const [day,pickDay]=useState<Date>()
 const [time,pickTime]=useState("")
 const [error,setError]=useState("")
 const [complete,setComplete]=useState(false)
 const [locked,lock]=useState(false)
 useEffect(()=>{
   if(!locked)return
   const timer=setTimeout(()=>lock(false),400)
   return ()=>clearTimeout(timer)
 },[locked])
 const panel=useRef<HTMLDivElement>(null)
 const options=[...interests,...treatments.map(t=>t.title),"Not sure yet"]
 useEffect(()=>{
   const timer=setTimeout(()=>setDays(weekdays()),0)
   return ()=>clearTimeout(timer)
 },[])
 useLayoutEffect(()=>{
   if(error)panel.current?.querySelector<HTMLElement>('[role="alert"]')?.focus()
 },[error])
 const visible=days.slice(offset,offset+5)
 function clearSlot(){pickDay(undefined);pickTime("");setError("")}
 function finish(done:boolean){
   setComplete(done)
   requestAnimationFrame(()=>panel.current?.focus())
 }
 function invalid(message:string){
   setError(message)
   panel.current?.querySelector<HTMLElement>('[role="alert"]')?.focus()
 }
 return <section id="consultation" aria-labelledby="booking-heading" tabIndex={-1}>
  <div className="wrap booking-layout">
   <div className="booking-intro">
    <div className="label"><span aria-hidden>✳</span> Consultation</div>
    <h2 id="booking-heading">Let’s find <em>a time.</em></h2>
    <p>Try a sample booking. Choose what you’d like to talk about and a time that suits you.</p>
    <CalendarArt/>
   </div>
   <div className="planner" ref={panel} tabIndex={-1} role="group" aria-label={complete?"Demo complete. Nothing booked.":"Demo booking"}>
    {complete && day ? <div className="receipt">
     <Check size={50} aria-hidden/>
     <h3>Demo complete.</h3>
     <p>No appointment was booked. Nothing was sent.</p>
     <dl><dt>Visit</dt><dd>{choice}</dd><dt>Day</dt><dd>{longDate(day)}</dd><dt>Time</dt><dd>{time}</dd></dl>
     <button className="pill" disabled={locked} onClick={()=>finish(false)}>Edit selection <ArrowLeft/></button>
     <button className="reset-demo" disabled={locked} onClick={()=>{clearSlot();choose(interests[0]);setOffset(0);setDays(weekdays());finish(false)}}>Start again</button>
    </div> :
    <form autoComplete="off" onSubmit={e=>{
      e.preventDefault()
      if(complete)return
      if(!options.includes(choice))return invalid("Choose a visit topic.")
      if(!day)return invalid("Choose a day for your sample visit.")
      if(!weekdays().some(d=>d.getTime()===day.getTime())){
        clearSlot();setOffset(0);setDays(weekdays());return invalid("That date has passed. Choose another day.")
      }
      if(!times.includes(time))return invalid("Choose a time for your sample visit.")
      lock(true);finish(true)
    }}>
     <label htmlFor="reason">What brings you in?</label>
     <div className="reason"><select id="reason" value={choice} onChange={e=>choose(e.target.value)}>
       {options.map(t=><option key={t}>{t}</option>)}
     </select><ChevronDown aria-hidden/></div>
     <fieldset><legend>Choose a day</legend>
      <div className="date-row">
       <button type="button" aria-label="Earlier dates" disabled={!offset} onClick={()=>{clearSlot();setOffset(offset-5)}}><ArrowLeft size={20}/></button>
       <span aria-live="polite">{visible.length>0 && visible[0].toLocaleDateString("en-GB",{day:"numeric",month:"short"})+" – "+visible[4].toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</span>
       <button type="button" aria-label="Later dates" disabled={offset+5>=days.length} onClick={()=>{clearSlot();setOffset(offset+5)}}><ArrowRight size={20}/></button>
      </div>
      <div className="day-grid">{visible.map(d=><label key={d.getTime()}>
       <input type="radio" name="day" aria-label={longDate(d)} checked={day===d} onChange={()=>{pickDay(d);setError("")}}/>
       {d.toLocaleDateString("en-GB",{weekday:"short"})}<b>{d.getDate()}</b>
      </label>)}</div>
     </fieldset>
     <fieldset><legend>Choose a time</legend>
      <div className="time-grid">{times.map(t=><label key={t}>
       <input type="radio" name="time" checked={time===t} onChange={()=>{pickTime(t);setError("")}}/>{t}
      </label>)}</div>
     </fieldset>
     {error&&<p tabIndex={-1} role="alert">{error}</p>}
     <button className="pill" type="submit" disabled={!days.length}>Confirm demo visit <ArrowUpRight/></button>
     <small>Demo only. Nothing is sent or reserved.</small>
    </form>}
   </div>
  </div>
 </section>
}

export function Contact(){
 return <section id="contact" aria-labelledby="contact-heading"><div className="wrap contact-layout">
  <div className="entrance"><Image alt="Arched oak entrance to the imagined Forma studio, with an olive tree and a view into reception." width={1254} height={1254} src="/entrance.webp" unoptimized/></div>
  <div className="contact-copy">
   <div className="label"><span aria-hidden>✳</span> Contact</div>
   <h2 id="contact-heading">Say <em>hello.</em></h2>
   <p>Forma is a fictional studio. These sample details and opening hours are for the demo only.</p>
   <dl>
    <div><dt>Studio</dt><dd>12 Forma Lane<br/>Olive Square</dd></div>
    <div><dt>Reception</dt><dd>hello@forma.example<br/>+1 202 555 0146</dd></div>
    <div><dt>Mon – Fri</dt><dd>09:00 – 18:00</dd></div>
    <div><dt>Sat – Sun</dt><dd>Closed</dd></div>
   </dl>
   <a className="link" href="#inside">Look inside <ArrowUpRight/></a>
  </div>
 </div></section>
}
const groups=[
 [["Meet Forma","meet"],["Our philosophy","philosophy"],["The team","team"],["Inside Forma","inside"]],
 [["Treatments","treatments"],["Find your care","finder"],["Smile gallery","smiles"],["Your first visit","first-visit"]],
 [["FAQs","faqs"],["Contact","contact"],["Demo booking","consultation"]]
]
export function Footer(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [privacy,setPrivacy]=useState(true)
 return <footer><div className="wrap">
  <div className="foot-top">
   <div className="foot-intro">Dental &amp;<br/><em>Aesthetics</em></div>
   {groups.map((group,i)=><div key={i}>{group.map(([name,id])=><a key={id} href={"#"+id}>{name}</a>)}</div>)}
   <a className="up" href="#top" aria-label="Back to top"><ArrowUp/></a>
  </div>
  <svg className="big-brand" viewBox="0 0 1200 346" aria-label="Forma" role="img">
   <text x="0" y="324" textLength="1180" lengthAdjust="spacingAndGlyphs">forma.</text>
  </svg>
  <div className="legal"><small>Forma Dental &amp; Aesthetics · Fictional portfolio demo</small>
   <button onClick={()=>{setPrivacy(true);dialog.current?.showModal()}}>Privacy</button>
   <button onClick={()=>{setPrivacy(false);dialog.current?.showModal()}}>Terms</button>
  </div>
 </div>
 <dialog ref={dialog} aria-labelledby="notice">
  <button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
  <h2 id="notice">{privacy?"Privacy":"Terms"}</h2>
  <p>{privacy?"The demo asks for no personal or medical details. Your choices stay in this page’s memory. Refreshing clears them. No booking request is sent.":"Forma is a fictional design demonstration. Its practitioners, portraits, location and opening hours are illustrative. This site offers no clinical advice or real appointments."}</p>
 </dialog></footer>
}


