import Image from "next/image"
import {useRef,useState} from "react"
import {ArrowLeft,ArrowRight,ArrowDownRight} from "lucide-react"
import "./people.css"

const team = [
  {name:"Mira Sen",role:"General dentist",bio:"Mira likes to start away from the dental chair. She’ll ask what’s on your mind and agree on a signal for taking a break.",extra:"If it’s been a while since your last visit, you can start by talking through what you’d like to happen today and what you’d prefer to leave for later."},
  {name:"Eli Brooks",role:"Dentist · Smile aesthetics",bio:"Eli starts with what you like about your smile. He uses sketches to talk through the little details you want to keep or change.",extra:"Bring a question about colour, shape or spacing. Eli can walk you through the differences between options and what looking after each one involves."},
  {name:"Nora Ellis",role:"Dental hygienist",bio:"Nora works with the routine you already have. She’ll ask what gets in the way and help you choose one change that feels manageable.",extra:"If you’re unsure about a brush or a flossing tool, bring it along. Nora can demonstrate how to use it and give you time to practise."}
]

function Philosophy(){
 return <section id="philosophy" aria-labelledby="principle">
  <div className="wrap principle-grid">
   <div>
    <div className="label"><span aria-hidden="true">✳</span> Our philosophy</div>
    <h2 id="principle">Space to ask.<em>Time to decide.</em></h2>
    <p>What can wait? What would change if you went ahead? We’ll make room for those questions, explain the trade-offs and give you a plan to take home.</p>
    <a href="#team" className="link">Meet the team <ArrowDownRight/></a>
   </div>
   <div className="conversation">
    <Image src="/listening.webp" unoptimized width={1448} height={1086} alt="A dentist listening to a visitor in the sunlit Forma studio."/>
    <svg viewBox="0 0 122 102" aria-hidden="true"><path d="M9 31Q49 98 115 36M4 37L16 24M105 29L118 42M42 5L41 17M72 6L71 18" stroke="currentColor" strokeWidth="7" fill="none" strokeLinecap="round"/></svg>
   </div>
  </div>
 </section>
}

export default function People(){
 const [index,setIndex]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const start=useRef<[number,number]|null>(null)
 const person=team[index]
 function shift(n:number){setIndex(i=>(i+n+team.length)%team.length)}
 return <>
  <Philosophy/>
  <section id="team" aria-labelledby="team-title" aria-roledescription="carousel" onKeyDown={e=>{
    if(dialog.current?.open)return
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      e.preventDefault()
      shift(e.key==="ArrowLeft"?-1:1)
    }
  }}>
   <div className="wrap team-inner">
    <h2 id="team-title">Meet the <em>team.</em></h2>
    <div className="people-grid">
     <div className="headshot"
      onTouchStart={e=>{start.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null}}
      onTouchCancel={()=>{start.current=null}}
      onTouchEnd={e=>{
        if(!start.current)return
        const dx=e.changedTouches[0].clientX-start.current[0]
        const dy=e.changedTouches[0].clientY-start.current[1]
        if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5))shift(dx<0?1:-1)
        start.current=null
      }}>
      <Image key={index} unoptimized src={"/profile-"+index+".webp"} width={504} height={680} alt={person.name+", fictional practitioner"}/>
     </div>
     <div className="profile-copy">
      <div className="label">Fictional practitioner</div>
      <div aria-live="polite" aria-atomic="true">
       <h3 key={index}>{person.name}</h3>
       <strong>{person.role}</strong>
       <p>{person.bio}</p>
      </div>
      <button className="link" onClick={()=>dialog.current?.showModal()}>View profile <ArrowRight/></button>
     </div>
     <div className="portraits" role="group" aria-label="Choose a team member">
      {team.map((t,i)=><button key={t.name} aria-pressed={index===i} aria-label={"Show "+t.name} onClick={()=>setIndex(i)}>
       <Image unoptimized src={"/profile-"+i+".webp"} width={504} height={680} alt=""/>
      </button>)}
     </div>
     <div className="profile-nav">
      <button aria-label="Previous practitioner" onClick={()=>shift(-1)}><ArrowLeft/></button>
      <span>0{index+1} / 0{team.length}</span>
      <button aria-label="Next practitioner" onClick={()=>shift(1)}><ArrowRight/></button>
     </div>
    </div>
   </div>
  </section>
  <dialog className="profile-dialog" ref={dialog} aria-labelledby="profile-name">
    <div className="label">Fictional practitioner</div>
    <h2 id="profile-name">{person.name}</h2>
    <strong>{person.role}</strong>
    <p>{person.bio}</p><p>{person.extra}</p>
    <button className="pill" onClick={()=>dialog.current?.close()}>Back to the team</button>
  </dialog>
 </>
}
