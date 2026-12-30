"use client"
import Image from "next/image"
import CareSections from "./care-sections"
import People from "./people"
import Visit from "./visit"
import Smiles from "./smiles"
import Motion from "./motion"
import {Consultation, Contact, Footer} from "./closing"
import {useRef,useState} from "react"
import {ArrowUpRight,ArrowDown,Menu,X,Smile,Sparkles,AlignHorizontalSpaceAround} from "lucide-react"

const care=[
 {name:"Everyday care",photo:"smile",Icon:Smile,copy:"Modern dentistry and aesthetics, designed around you.",detail:"Start with a conversation about your routine, your questions and what would make visits easier."},
 {name:"Aesthetics",photo:"glow",Icon:Sparkles,copy:"Explore whitening and bonding at your own pace.",detail:"Talk through what you’d like to change and which options you’d like to understand better."},
 {name:"Alignment",photo:"align",Icon:AlignHorizontalSpaceAround,copy:"Curious about clear aligners? Start with a conversation.",detail:"Ask how aligners fit into daily life and what an assessment involves."}
]
function Seal(){
 return <svg className="seal" viewBox="0 0 120 120" aria-hidden="true">
 <circle cx="60" cy="60" r="59" fill="var(--paper)"/>
 <defs><path id="ring" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0"/></defs>
 <text fontSize="10.5" fontWeight="800" fill="currentColor"><textPath href="#ring" textLength="269">FORMA DENTAL ✳ FORMA DENTAL ✳ </textPath></text>
 <g fill="currentColor"><ellipse cx="50" cy="52" rx="3.7" ry="8"/><ellipse cx="70" cy="52" rx="3.7" ry="8"/></g>
 <path d="M38 65Q59 97 82 65" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg>
}
export default function Home(){
 const [active,setActive]=useState(0)
 const [open,setOpen]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const current=care[active]
 const [topic,setTopic]=useState("")
 const [session,setSession]=useState(0)
 function preview(index:number,title:string){
   setActive(index)
   setTopic(title)
   setOpen(false)
   dialog.current?.showModal()
 }
 function book(){preview(active,"")}
 return <><main id="top">
 <Motion/>
 <div className="campaign" data-care={active}>
 <header className="wrap flex items-center justify-between" onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);document.getElementById("menu")?.focus()}}}>
 <a className="brand" href="#">forma<span>.</span><small>Dental &amp; Aesthetics</small></a>
 <nav id="navigation" className={open?"shown":""} onClick={()=>setOpen(false)}>
 <a href="#meet">Meet Forma</a><a href="#treatments">Treatments</a><a href="#finder">Find your care</a><a href="#first-visit">First visit</a>
 </nav>
 <button className="pill top" onClick={book}>Book a visit <ArrowUpRight/></button>
 <button id="menu" aria-label="Menu" aria-controls="navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </header>
 <section className="hero wrap" aria-label="Dental care">
 <div className="intro">
 <h1>Your smile.<em>Your way.<svg viewBox="0 0 300 26" aria-hidden="true"><path d="M4 22 Q125 -7 293 10 Q158 6 62 24" fill="var(--coral)"/></svg></em></h1>
 <p aria-live="polite"><span key={active}>{current.copy}</span></p>
 <button className="pill" onClick={book}>Book a consultation <ArrowUpRight/></button>
 </div>
 <div className="art" aria-hidden="true">
 {care.map((item,i)=><Image unoptimized key={item.photo} className={i===active?"portrait selected":"portrait"} alt="" src={"/"+item.photo+".webp"} width={1254} height={1254} loading="eager" fetchPriority={i===0?"high":"low"}/>)}
 <svg className="rays" viewBox="0 0 90 80"><path d="M10 16L44 42M46 4L61 32M5 58L34 61" fill="none" stroke="var(--coral)" strokeWidth="8" strokeLinecap="round"/></svg>
 <Seal/></div>
 <div id="care" role="group" aria-label="Choose your care" tabIndex={-1}>
 <div className="label">Choose your care <ArrowDown size={15}/></div>
 <div className="choices flex">{care.map(({name,Icon},i)=><button key={name} aria-pressed={i===active} onClick={()=>setActive(i)}><Icon size={18}/>{name}</button>)}</div>
 </div>
 </section></div>
 <section className="meet wrap" id="meet">
 <div className="photo"><Image unoptimized src="/studio.webp" width="1448" height="1086" alt="Sunlight falling across a cream dental chair and curved oak cabinetry in the imagined Forma studio."/></div>
 <div className="story"><div className="label"><span aria-hidden="true">✳</span> Meet Forma</div>
 <h2>Come as <em>you are.</em></h2>
 <p>Maybe it’s been a while. Maybe you have a question you’ve never felt comfortable asking. At Forma, we start by pulling up a chair and listening.</p>
 <p>From a routine check-up to a change you’ve been considering for years, we’ll talk through your options in plain language. You set the pace.</p>
 <button className="link" onClick={book}>Plan your first visit <ArrowUpRight/></button>
 </div>
 </section>
 <CareSections preview={preview}/>
 <People/>
 <Visit book={book}/>
 <Smiles book={book}/>
 <Consultation key={session} topic={topic || current.name} interests={care.map(c=>c.name)}/>
 <Contact/>
 <dialog ref={dialog} aria-labelledby="visit">
 <button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
 <div className="label">Consultation preview</div>
 <h2 id="visit">Your first <em>visit.</em></h2>
 <strong>{topic || current.name}</strong><p>{current.detail}</p>
 <p>Fictional portfolio demo. Nothing is sent or booked.</p>
 <a className="pill schedule" href="#consultation" onClick={event=>{
   event.preventDefault()
   dialog.current?.close()
   setSession(n=>n+1)
   if(location.hash!=="#consultation")history.pushState(null,"","#consultation")
   requestAnimationFrame(()=>{
     const destination=document.getElementById("consultation")
     destination?.focus({preventScroll:true})
     destination?.scrollIntoView({behavior:"instant",block:"start"})
   })
 }}>Try demo booking <ArrowDown/></a>
 <a className="link" href="#care" onClick={()=>dialog.current?.close()}>Change care choice <ArrowDown/></a>
 </dialog>
 </main><Footer/></>
}


