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
  const [step,setStep]=useState(0)
  const [drag,setDrag]=useState<number|null>(null)
  const gesture=useRef<{id:number,x:number,y:number,width:number,sliding:boolean}|null>(null)
  const viewport=useRef<HTMLDivElement>(null)
  const suppressClick=useRef(false)
  const options=goal===null?treatments.map((_,i)=>i):goals[goal].items
  const selected=item===null?null:treatments[item]
  const goalName=goal===null?"Open to any treatment":goals[goal].name

  function slide(to:number){
    setDrag(null)
    if(to===step || to<0 || to>2)return
    setStep(to)
    requestAnimationFrame(()=>{
      const panel=viewport.current
      panel?.querySelector<HTMLElement>("[aria-current] h3")?.focus({preventScroll:true})
      if(panel && panel.getBoundingClientRect().top<0){
        panel.closest(".questions")?.scrollIntoView({block:"start",behavior:"instant"})
      }
    })
  }

  function finishDrag(e:React.PointerEvent<HTMLElement>){
    const start=gesture.current
    if(!start || start.id!==e.pointerId)return
    gesture.current=null
    setDrag(null)
    if(!start.sliding || e.type!=="pointerup")return
    const dx=e.clientX-start.x
    suppressClick.current=true
    if(Math.abs(dx)>Math.min(70,start.width*.16))slide(step-Math.sign(dx))
  }

  return <section id="finder" aria-labelledby="finder-heading">
    <div className="wrap finder-grid" data-dragging={drag!==null}
      style={{"--position":step+(drag??0)} as React.CSSProperties}
      onKeyDown={e=>{
        if(e.altKey || e.ctrlKey || e.metaKey)return
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
          e.preventDefault()
          slide(step+(e.key==="ArrowRight"?1:-1))
        }
      }}
      onPointerDown={e=>{
        if(!e.isPrimary || e.button!==0)return
        suppressClick.current=false
        gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,width:viewport.current!.clientWidth,sliding:false}
      }}
      onPointerMove={e=>{
        const start=gesture.current
        if(!start || start.id!==e.pointerId)return
        const dx=start.x-e.clientX
        const dy=start.y-e.clientY
        if(!start.sliding){
          if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
          if(Math.abs(dx)<Math.abs(dy)*1.25){gesture.current=null;return}
          start.sliding=true
          e.currentTarget.setPointerCapture(e.pointerId)
        }
        setDrag(Math.max(-Math.min(step,1),Math.min(2-step,1,dx/start.width)))
      }}
      onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onLostPointerCapture={e=>{if(e.target===e.currentTarget)finishDrag(e)}}
      onClickCapture={e=>{
        if(suppressClick.current && e.detail>0){e.preventDefault();e.stopPropagation()}
        suppressClick.current=false
      }}>
      <div className="finder-title">
        <h2 id="finder-heading">Find your <em>care.</em></h2>
        <div className="sculpture" aria-hidden>
          <Image src="/molar.webp" draggable={false} unoptimized alt="" width={900} height={900}/>
          <span>✦</span><span>✦</span>
        </div>
      </div>
      <div className="questions">
        <ol className="progress-row" aria-label="Care finder steps">
          {["Your goal","Treatment","Review"].map((label,i)=>
            <li key={label} aria-current={i===step?"step":undefined} className={i<step?"complete":""}>
              <span>Step {i+1}</span>{label}
            </li>)}
        </ol>
        <div className="finder-window" ref={viewport}>
          <div className="finder-track">
            <div inert={step!==0} aria-current={step===0||undefined}>
              <h3 tabIndex={-1}><span className="sr-only">Step 1 of 3. </span>What brings you in?</h3>
              <p className="finder-note">Choose a goal, then swipe left or select Next.</p>
              {goals.map((g,i)=><button className="option" key={g.name} aria-pressed={i===goal}
                onClick={()=>{if(goal!==i){setGoal(i);setItem(null)}}}>
                {g.name}<span className="choice-mark" aria-hidden>{i===goal?"✓":""}</span>
              </button>)}
            </div>
            <div inert={step!==1} aria-current={step===1||undefined}>
              <h3 tabIndex={-1}><span className="sr-only">Step 2 of 3. </span>What would you like to explore?</h3>
              <p className="finder-note">{goalName}</p>
              <div className={options.length>4?"all-options":""}>
                {options.map(i=><button className="option" key={i} aria-pressed={item===i} onClick={()=>setItem(i)}>
                  {treatments[i].title}<span className="choice-mark" aria-hidden>{item===i?"✓":""}</span>
                </button>)}
              </div>
            </div>
            <div inert={step!==2} aria-current={step===2||undefined}>
              <h3 tabIndex={-1}><span className="sr-only">Step 3 of 3. </span>{selected?.title??"General consultation"}</h3>
              <p className="finder-note">{goalName}</p>
              <p>{selected?.text??"You can start with a conversation about your goals. Slide back to pick a specific treatment, or leave the choice open."}</p>
              <button className="pill" onClick={()=>preview(selected?.area??0,selected?.title??"Not sure yet")}>Book a consultation <ArrowUpRight/></button>
            </div>
          </div>
        </div>
        <div className="back-row">
          <button disabled={step===0} onClick={()=>slide(step-1)}><ArrowLeft size={18}/> Back</button>
          {step===2?<button onClick={()=>{slide(0);setGoal(null);setItem(null)}}>Start over</button>:
            <button onClick={()=>slide(step+1)}>Next <ArrowRight size={18}/></button>}
        </div>
      </div>
    </div>
  </section>
}

export default function CareSections(props:Preview){
  return <><Treatments {...props}/><Finder {...props}/></>
}
