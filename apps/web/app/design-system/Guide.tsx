"use client";
import {EventTour} from "@/components/EventTour";
import {useState} from "react";
import {inks,styles,design,colors} from "@/lib/press";
import {birthdays} from "@/lib/wording";
import {folios,headlines,phrases} from "@/lib/folio";
import {photos} from "@/lib/photography";
import {Specimen,starters} from "@/components/PressLibrary";
import {contrastRatio} from "@/lib/contrast";
import {PressCanvas} from "@/components/card/PressCanvas";

const brand=[
  ["Ink","241427","Text and primary actions"],["Berry","a60749","Selected links and focus"],
  ["Sun","ffd166","Feature panels"],["Mint","a8f0de","Helpful guidance"],
  ["Paper","f6f4f7","Editing surface"],["Rule","e6e1e6","Dividers"]
];
const variants=["default","blush","coral","sage","teal","crimson","peach","obsidian"];
export default function Guide(){
  const [id,pick]=useState(folios[0]!);
  const [key,change]=useState("default");
  const [title,type]=useState("");
  const [motion,play]=useState(0);
  const [compact,size]=useState(false);
  const ink=colors(id,key);
  return <main className="guide">
    <header><strong>Invite<span>Studio</span></strong>
      <nav>{["Foundations","Cards","Components","Motion","Collection"].map(t=><a key={t} href={"#"+t}>{t}</a>)}</nav>
    </header>
    <section id="Foundations" className="guide-cover">
      <div><p>InviteStudio / Product design</p><h1>Design system</h1>
      <p>One type family, a compact card and a different mood for every occasion</p></div>
      <div className="guide-stack">{[folios[1]!,folios[2]!,folios[0]!].map(t=><div key={t}><Specimen id={t} category={t.split("-")[0]!}/></div>)}</div>
    </section>
    <section><h2>Interface colours</h2>
      <div className="guide-colors">{brand.map(([name,hex,use])=><div key={hex}><div style={{background:"#"+hex}}/><b>{name}</b><code>#{hex}</code><p>{use}</p></div>)}</div>
    </section>
    <section id="Cards" className="guide-lab">
      <div><h2>Card playground</h2><p>Test a headline, switch artwork and check the actual text contrast</p>
      <label>Headline<input value={title} placeholder="Try your wording" onChange={e=>type(e.target.value)}/></label>
      <label>Design<select value={id} onChange={e=>pick(e.target.value)}>{starters.map(t=><option key={t.id} value={t.id}>{styles[design(t.id)]}</option>)}</select></label>
      <div className="press-swatches">{variants.map(v=>{const p=colors(id,v);return <button key={v} title={p.name} aria-label={p.name} aria-pressed={v===key} style={{background:p.bg}} onClick={()=>change(v)}/>})}</div>
      <p role="status"><b>{ink.name}</b> - {ink.fg} on {ink.bg} - {contrastRatio(ink.fg,ink.bg).toFixed(2)}:1</p>
      <div className="press-filters"><button aria-pressed={compact} onClick={()=>size(!compact)}>{compact?"Full size":"Thumbnail"}</button>
      <button onClick={()=>play(motion+1)}>Replay reveal</button></div>
      </div>
      <div className="guide-stage"><div className="press-enter" key={motion} style={{width:compact?174:336,maxWidth:"100%"}}>
        <PressCanvas id={id} ink={ink} lines={[id.split("-")[0]! ,title||headlines[folios.indexOf(id)]||birthdays[id]?.[1]||"Save the date",phrases[folios.indexOf(id)]||birthdays[id]?.[2]||"Come celebrate with us","14 Aug 2027 - 18:00","The Pavilion"]}/>
      </div></div>
    </section>
    <section className="guide-pair" id="Components"><div>
      <h2>Plus Jakarta Sans</h2>
      <div className="guide-type">{[[44,800,"Page title"],[28,700,"Section title"],[18,600,"Card label"],[16,500,"Body and controls"],[14,500,"Supporting text"]].map(([s,w,label])=><div key={s}><span style={{fontSize:s,fontWeight:Number(w)}}>{label}</span><code>{s}px / {w}</code></div>)}</div>
      <p>Keep names editable and optional in examples. Use a neutral headline and leave new customer fields empty.</p>
    </div><div>
      <h2>Components</h2><p>Primary, secondary, selected and unavailable states</p>
      <div className="press-filters"><button className="press-cta" onClick={()=>{pick(photos[1]!);document.getElementById("Cards")?.scrollIntoView()}}>Try a birthday card</button><button onClick={()=>{type("");pick(photos[0]!);change("default");size(false)}}>Reset</button><button disabled>Unavailable</button></div>
      <h3>Spacing</h3><div className="guide-ruler">{[4,8,12,16,24,32,48].map(s=><div key={s}><div style={{height:s}}/>{s}</div>)}</div>
      <p>Use 8–12 px between controls and 16–24 px inside panels. Keep tap targets at least 44 px where space allows.</p>
    </div></section>
    <section id="Motion" className="guide-pair"><div><h2>Motion</h2><p>Pointer feedback - 180 ms</p><p>Card reveal - 350 ms</p><p>Schedule flip - 680 ms</p><p>Respect reduced motion. Keep details available without movement.</p></div>
    <div><h2>Image and export rules</h2><p>Portrait cards use a 4:5 frame. Export at 1600 × 2000 pixels. Keep lettering out of the source photo and centre important subjects within the crop. Flag overflow before saving.</p></div></section>
    <EventTour/>
    <section id="Collection"><h2>Template collection</h2>
      <div className="press-grid">{starters.map(t=><button key={t.id} onClick={()=>{pick(t.id);document.getElementById("Cards")?.scrollIntoView()}}><Specimen {...t}/><strong>{styles[design(t.id)]}</strong></button>)}</div>
      <p>{photos.length} photographic designs - {starters.length-photos.length} illustrations - {inks.length} colour palettes</p>
    </section>
  </main>
}