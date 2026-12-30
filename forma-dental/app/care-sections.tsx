import Image from "next/image"
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus, Minus } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import "./care.css"

export const treatments = [
  { title:"Check-ups", area:0, color:"lilac", text:"A first visit is a chance to talk about your teeth and gums. Bring questions about anything you’ve noticed since your last check-up." },
  { title:"Teeth whitening", area:1, color:"yellow", text:"Talk about the shade you have in mind, sensitivity and what to expect from whitening at home or in the studio." },
  { title:"Clear aligners", area:2, color:"mint", text:"Curious about removable trays? Ask about the assessment, how the trays fit and what wearing them day to day involves." },
  { title:"Dental implants", area:0, color:"coral", text:"Explore options for a missing tooth. A dentist can explain the assessment, the stages of an implant and alternatives to consider." },
  { title:"Veneers", area:1, color:"lilac", text:"Discuss the shape or finish you’re looking for, how much preparation a veneer might involve and how bonding compares." },
  { title:"Hygiene visits", area:0, color:"yellow", text:"Ask about professional cleaning, caring for your gums and everyday brushing techniques that fit your routine." }
]
const goals = [
  {name:"Keep my teeth healthy", items:[0,5]},
  {name:"Explore a change to my smile", items:[1,4,2]},
  {name:"Replace a missing tooth", items:[3,0]},
  {name:"I’m not sure where to start", items:[0,5,2,1,4,3]}
]
type Preview = {preview:(area:number, title:string)=>void}

function Treatments({preview}:Preview){
  const rail=useRef<HTMLDivElement>(null)
  const [expanded,setExpanded]=useState<number|null>(null)
  const [position,setPosition]=useState({start:0,end:2})
  useEffect(()=>{
    const el=rail.current!
    function measure(){
      const left=el.getBoundingClientRect().left
      const visible=Array.from(el.children).map((card,i)=>{
        const box=card.getBoundingClientRect()
        return box.left+box.width/2>=left && box.left+box.width/2<=left+el.clientWidth ? i : -1
      }).filter(i=>i>=0)
      if(visible.length) setPosition({start:visible[0],end:visible[visible.length-1]})
    }
    const observer=new ResizeObserver(measure)
    observer.observe(el)
    el.addEventListener("scroll",measure)
    return ()=>{ observer.disconnect(); el.removeEventListener("scroll",measure) }
  },[])
  function move(i:number){
    const el=rail.current!
    const card=el.children[i] as HTMLElement
    if(card) el.scrollTo({left:card.offsetLeft-(el.firstElementChild as HTMLElement).offsetLeft})
  }
  return <section id="treatments" aria-labelledby="treatment-heading">
    <div className="wrap rail-head">
      <div><div className="label"><span aria-hidden>✳</span> Treatments</div>
      <h2 id="treatment-heading">Our <em>treatments.</em></h2></div>
      <div className="rail-controls">
        <span aria-live="polite" aria-atomic="true">{position.start+1}{position.end!==position.start && "–"+(position.end+1)} / {treatments.length}</span>
        <button aria-label="Previous treatment" disabled={position.start===0} onClick={()=>move(position.start-1)}><ArrowLeft/></button>
        <button aria-label="Next treatment" disabled={position.end===treatments.length-1} onClick={()=>move(position.start+1)}><ArrowRight/></button>
      </div>
    </div>
    <div className="rail wrap" ref={rail} role="group" aria-label="Treatment cards" onKeyDown={e=>{
      const i=Number((e.target as HTMLElement).closest("article")?.dataset.index)
      const target=({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:treatments.length-1} as Record<string,number>)[e.key]
      if(target===undefined || !rail.current?.children[target])return
      e.preventDefault()
      rail.current.children[target].querySelector("button")?.focus({preventScroll:true})
      move(target)
    }}>
      {treatments.map((t,i)=>{
        const open=expanded===i
        return <article data-index={i} key={t.title} style={{backgroundColor:"var(--"+t.color+")"}} className={open?"expanded":""}
          onFocus={()=>{if(i<position.start||i>position.end)move(i)}}>
          <h3><button aria-expanded={open} aria-controls={"details-"+i} onClick={()=>setExpanded(open?null:i)}>
            <span className="tile" aria-hidden style={{backgroundPosition:(i%3)*50+"% "+(i<3?0:100)+"%"}}/>
            <span className="card-name">{t.title}<span>{open?<Minus/>:<Plus/>}</span></span>
          </button></h3>
          <div id={"details-"+i} hidden={!open}>
            <p>{t.text}</p>
            <button className="link" onClick={()=>preview(t.area,t.title)}>Plan a visit <ArrowUpRight/></button>
          </div>
        </article>
      })}
    </div>
  </section>
}

function Finder({preview}:Preview){
  const [goal,setGoal]=useState<number|null>(null)
  const [item,setItem]=useState<number|null>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const step=goal===null?1:item===null?2:3
  function change(g:number|null,i:number|null){
    setGoal(g)
    setItem(i)
    requestAnimationFrame(()=>{
      const title=heading.current
      if(!title)return
      title.focus({preventScroll:true})
      const panel=title.closest(".questions")
      if(panel && (panel.getBoundingClientRect().top<0 || title.getBoundingClientRect().bottom>window.innerHeight-80)){
        panel.scrollIntoView({block:"start",behavior:"instant"})
      }
    })
  }
  return <section id="finder" aria-labelledby="finder-heading">
    <div className="wrap finder-grid">
      <div className="finder-title">
        <h2 id="finder-heading">Find your <em>care.</em></h2>
        <div className="sculpture" aria-hidden>
          <Image src="/molar.webp" unoptimized alt="" width={900} height={900}/>
          <span>✦</span><span>✦</span>
        </div>
      </div>
      <div className="questions">
        <ol className="progress-row" aria-label="Care finder steps">
          {["Your goal","Treatment","Review"].map((label,i)=>{
            const n=i+1
            const content=<><span>Step {n}</span>{label}</>
            return <li key={label} aria-current={n===step?"step":undefined} className={n<step?"complete":""}>
              {n<step?<button onClick={()=>change(n===1?null:goal,null)}>{content}</button>:content}
            </li>
          })}
        </ol>
        <h3 key={step} tabIndex={-1} ref={heading}><span className="sr-only">Step {step} of 3. </span>{goal===null?"What brings you in?":item===null?"What would you like to explore?":treatments[item].title}</h3>
        {goal===null?<p className="finder-note">Choose a goal to see treatment options.</p>:
          <p className="finder-note">Your goal · {goals[goal].name}</p>}
        {goal===null?goals.map((g,i)=><button className="option" key={g.name} onClick={()=>change(i,null)}>{g.name}<ArrowRight/></button>):
          item===null?goals[goal].items.map(i=><button className="option" key={i} onClick={()=>change(goal,i)}>{treatments[i].title}<ArrowRight/></button>):
          <><p>{treatments[item].text}</p>
          <button className="pill" onClick={()=>preview(treatments[item].area,treatments[item].title)}>Book a consultation <ArrowUpRight/></button></>}
        {goal!==null&&<div className="back-row"><button onClick={()=>change(item===null?null:goal,null)}><ArrowLeft size={18}/> Back</button>
          {item!==null&&<button onClick={()=>change(null,null)}>Start over</button>}</div>}
      </div>
    </div>
  </section>
}

export default function CareSections(props:Preview){
  return <><Treatments {...props}/><Finder {...props}/></>
}



