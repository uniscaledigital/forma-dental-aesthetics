import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react"
import "./visit.css"

const steps = [
  ["A little about you", "Tell us what brought you in. If you’re nervous, we can agree on a signal to pause before you even sit in the chair."],
  ["A closer look", "We’ll explain the check-up before we start. If we suggest a scan or an X-ray, we’ll talk about why and ask you first."],
  ["A plan to take home", "We’ll write down the options you discussed, what to prioritise and what can wait. You decide when to take the next step."]
]
const rooms = [
  {id:"arrival",name:"Reception",alt:"A curved oak desk beneath two pendant lights beside an arched hallway."},
  {id:"lounge",name:"The lounge",alt:"Coral chairs and a curved sofa by a tall olive tree."},
  {id:"nook",name:"Consultation",alt:"Two chairs at a round table near a sunlit window."},
  {id:"studio",name:"Treatment studio",alt:"A cream dental chair surrounded by pale oak cabinets."}
]

function Sketch({step}:{step:number}){
 return <svg aria-hidden="true" className="sketch" viewBox="0 0 140 124" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
 {step===0?<><path fill="var(--paper)" d="M38 91C-6 65 20 11 74 13C138 14 149 87 81 97Q70 109 37 115Q48 104 48 95Z"/><path d="M60 42v8m25-8v8M49 62Q70 92 96 62M116 19l7-11m4 20 10-4"/></>:
 step===1?<><circle cx="53" cy="50" r="39" fill="var(--paper)"/><path d="M81 78l39 32q11 3 7-10L88 70M52 26Q54 48 74 49Q54 50 52 72Q49 51 31 49Q49 48 52 26ZM105 23h20m-10-10v20"/></>:
 <><path fill="var(--paper)" d="M31 11H95L114 31V113H31Z"/><path d="M95 11V32H114M46 43h24m-24 14h48M48 82l12 12 30-27m30-12 12-4m-9 15 10 3"/></>}
 </svg>
}

function Journey({book}:{book:()=>void}){
 const section=useRef<HTMLElement>(null)
 useEffect(()=>{
   const root=section.current!
   let cancelled=false
   let dispose: (()=>void)|undefined
   const media=window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 660px)")
   // Native sticky positioning keeps each step in the reading order.
   // ScrollTrigger only scales the preceding sheet as the next one arrives.
   async function enhance(){
     const [{gsap},{ScrollTrigger}]=await Promise.all([import("gsap"),import("gsap/ScrollTrigger")])
     if(cancelled)return
     gsap.registerPlugin(ScrollTrigger)
     const mm=gsap.matchMedia()
     mm.add(media.media,()=>{
       const cards=Array.from(root.querySelectorAll<HTMLElement>(".visit-sheet"))
       cards.slice(1).forEach((next,i)=>{
         gsap.to(cards[i].firstElementChild,{
           scale:.93,transformOrigin:"center top",ease:"none",
           scrollTrigger:{trigger:next,start:"top 85%",end:"top 26%",scrub:true,invalidateOnRefresh:true}
         })
       })
       const resize=new ResizeObserver(()=>ScrollTrigger.refresh())
       resize.observe(document.querySelector("main")!)
       return ()=>resize.disconnect()
     })
     dispose=()=>mm.revert()
   }
   void enhance()
   return ()=>{cancelled=true;dispose?.()}
 },[])
 return <section id="first-visit" ref={section} aria-labelledby="journey-title">
  <div className="wrap visit-layout">
   <div className="visit-intro">
    <div className="label"><span aria-hidden>✳</span> What to expect</div>
    <h2 id="journey-title">Your first <em>visit.</em></h2>
    <p>From hello to heading home, here’s how a first appointment unfolds.</p>
    <button className="pill" onClick={book}>Book a visit <ArrowUpRight/></button>
   </div>
   <ol className="visit-stack">
    {steps.map(([title,copy],i)=><li className="visit-sheet" key={title}>
      <div className="sheet-face">
       <div className="sheet-top"><span aria-hidden>0{i+1}</span><Sketch step={i}/></div>
       <h3>{title}</h3><p>{copy}</p>
      </div>
    </li>)}
   </ol>
  </div>
 </section>
}

function Studio(){
 const [current,setCurrent]=useState(0)
 const viewer=useRef<HTMLDialogElement>(null)
 const start=useRef<[number,number]|null>(null)
 const room=rooms[current]
 function move(by:number){setCurrent(n=>(n+by+rooms.length)%rooms.length)}
 return <section id="inside" aria-labelledby="inside-title">
  <div className="wrap">
   <div className="inside-head">
    <h2 id="inside-title">Inside <em>Forma.</em></h2>
    <p>Take a look around our imagined studio, from the front desk to the dental chair.</p>
   </div>
   <div className="studio-grid">
    {rooms.map((r,i)=><button key={r.id} aria-label={"Enlarge "+r.name} aria-haspopup="dialog" onClick={()=>{setCurrent(i);viewer.current?.showModal()}}>
     <Image unoptimized src={"/"+r.id+".webp"} width={1448} height={1086} alt={r.alt}/>
     <span>{r.name}<Expand size={17}/></span>
    </button>)}
   </div>
  </div>
  <dialog className="studio-viewer" aria-label="Inside Forma gallery" ref={viewer}
    onKeyDown={e=>{if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1)}}>
   <button className="dismiss" aria-label="Close gallery" onClick={()=>viewer.current?.close()}><X/></button>
   <Image unoptimized src={"/"+room.id+".webp"} width={1448} height={1086} alt={room.alt}
    onTouchStart={e=>{start.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null}}
    onTouchCancel={()=>{start.current=null}}
    onTouchEnd={e=>{
      if(start.current===null)return
      const dx=e.changedTouches[0].clientX-start.current[0]
      const dy=e.changedTouches[0].clientY-start.current[1]
      if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.5))move(dx<0?1:-1)
      start.current=null
    }}/>
   <div className="viewer-nav">
    <button aria-label="Previous room" onClick={()=>move(-1)}><ArrowLeft/></button>
    <div aria-live="polite" aria-atomic="true">{room.name}<small>0{current+1} / 0{rooms.length}</small></div>
    <button aria-label="Next room" onClick={()=>move(1)}><ArrowRight/></button>
   </div>
  </dialog>
 </section>
}
export default function Visit({book}:{book:()=>void}){
 return <><Journey book={book}/><Studio/></>
}


