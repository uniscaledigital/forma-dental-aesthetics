import Image from "next/image"
import { useState } from "react"
import { ArrowUpRight, ChevronsLeftRight, Grid2x2, Play, Plus } from "lucide-react"
import "./smiles.css"

const portraits = [
  "A woman in lilac laughing against a golden backdrop.",
  "A man with curly hair and a sunflower shirt smiling.",
  "A smiling man with silver hair in a linen shirt.",
  "A woman with long silver hair and gold hoops laughing.",
  "A woman in a red blouse smiling with her eyes closed.",
  "A freckled man laughing in a white T-shirt."
]

const questions = [
  ["I haven’t been in years. Where do I start?", "Start with a first visit and tell us what’s on your mind. You don’t need to choose a treatment in advance. We’ll talk through what you’d like to get out of the appointment."],
  ["What if I’m nervous about the dentist?", "Tell us what’s made visits difficult in the past. We can walk through each step, agree on a signal to pause and take breaks when you need them."],
  ["Can I talk about my smile without committing?", "Yes. Bring the questions you have, even if you’re unsure about making a change. You can take your options home and decide in your own time."],
  ["How do I know what a visit will cost?", "In a real consultation, ask for an itemised estimate and check what’s included before you decide. This fictional studio has no price list."],
  ["Are these photos treatment results?", "No. The gallery shows AI-generated portraits. The slider compares two styles of the same drawing. Neither shows patients or predicts a treatment outcome."],
  ["Can I book an appointment here?", "Forma is a fictional portfolio project. You can explore a sample consultation, but the preview sends no information and reserves no appointment."]
]

function PortraitStrip(){
  const [still,setStill]=useState(false)
  return <div className={still?"portrait-strip still":"portrait-strip"}>
    <div className="wrap strip-head">
      <h2 id="smile-title">Smile <em>gallery.</em></h2>
      <button onClick={()=>setStill(!still)}>{still?<Play size={17}/>:<Grid2x2 size={17}/>}{still?"Play strip":"Pause & view all"}</button>
    </div>
    <div className="strip-window">
      <div className="face-track">
        {[0,1].map(copy=><div className="face-set" key={copy} aria-hidden={copy===1}>
          {portraits.map((alt,i)=><Image key={alt} src={"/face-"+i+".webp"} width={504} height={760} unoptimized alt={copy?"":alt}/>)}
        </div>)}
      </div>
    </div>
    <p className="wrap disclosure">AI-generated portraits. No patients or treatment results are shown.</p>
  </div>
}

function Drawing({colour=false}:{colour?:boolean}){
  return <svg viewBox="0 0 580 320" aria-hidden="true" className={colour?"paint":""}>
    <g stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-7 290 160)">
        <path d="M82 109C166 116 214 34 290 77C363 33 421 118 498 109C470 164 423 262 290 262S110 164 82 109Z" fill={colour?"var(--coral)":"none"}/>
        <path d="M112 121Q184 100 290 119Q386 99 468 121Q423 214 290 214Q163 214 112 121Z" fill={colour?"var(--ink)":"none"}/>
        <path d="M112 121Q184 100 290 119Q386 99 468 121Q440 153 400 153Q376 167 350 161Q324 172 290 164Q256 172 230 161Q204 167 180 153Q140 153 112 121Z" fill="var(--paper)"/>
        <path d="M290 119V164M232 112L230 161M348 112L350 161M175 112L180 153M405 112L400 153" strokeWidth="3"/>
        <path d="M239 208Q290 178 341 208Q290 221 239 208Z" fill={colour?"#ef7991":"none"} strokeWidth="3"/>
        <path d="M190 210Q211 228 238 231M253 235L265 237M345 80Q370 82 389 94" fill="none" stroke={colour?"var(--paper)":"currentColor"} strokeWidth="6"/>
      </g>
      <path d="M107 24Q109 54 141 57Q109 60 107 90Q103 60 73 57Q103 54 107 24ZM461 194Q465 234 505 238Q465 242 461 282Q457 242 417 238Q457 234 461 194Z" fill="var(--paper)"/>
      <path d="M54 85v24M42 97h24M507 186v25M495 198h24" />
    </g>
  </svg>
}

function Illustration(){
  const [percent,setPercent]=useState(50)
  return <div className="wrap compare">
    <div className="compare-copy">
      <div className="label"><span aria-hidden>✳</span> Illustration</div>
      <h3>One smile,<em>two styles.</em></h3>
      <p id="drawing-tip">Slide between a line drawing and its colour version. The smile stays exactly the same.</p>
      <div className="compare-choices" role="group" aria-label="Illustration view">
        {["Outline","Split","Colour"].map((label,i)=><button key={label} aria-pressed={percent===i*50} onClick={()=>setPercent(i*50)}>{label}</button>)}
      </div>
    </div>
    <div className="compare-image">
      <Drawing/>
      <div className="ink-layer" style={{clipPath:"inset(0 0 0 "+(100-percent)+"%)"}}><Drawing colour/></div>
      <div className="divider" data-end={percent===0||percent===100} style={{left:"clamp(24px, "+(100-percent)+"%, calc(100% - 24px))"}}><ChevronsLeftRight size={24}/></div>
      <input aria-label="Reveal outline" aria-describedby="drawing-tip" type="range" min="0" max="100" value={100-percent}
       aria-valuetext={(100-percent)+"% outline, "+percent+"% colour"} onChange={e=>setPercent(100-e.target.valueAsNumber)}/>
    </div>
  </div>
}

export default function Smiles({book}:{book:()=>void}){
  return <>
    <section id="smiles" aria-labelledby="smile-title"><PortraitStrip/><Illustration/></section>
    <section id="faqs" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div>
          <div className="label"><span aria-hidden>✳</span> FAQs</div>
          <h2 id="faq-title">Good to <em>know.</em></h2>
          <button className="pill" onClick={book}>Preview a visit <ArrowUpRight/></button>
        </div>
        <div className="questions-list">
          {questions.map(([title,answer],i)=><details key={title} open={i===0}>
            <summary>{title}<Plus aria-hidden="true"/></summary>
            <p>{answer}</p>
          </details>)}
        </div>
      </div>
    </section>
  </>
}

