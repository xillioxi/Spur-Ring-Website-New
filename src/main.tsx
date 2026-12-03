import React, {useRef} from 'react'
import {createRoot} from 'react-dom/client'
import './style.css'

function AgentStory() {
  return (
    <section id="agents" className="section story" aria-labelledby="story-title">
      <div className="eyebrow">SPUR IN USE</div>
      <h2 id="story-title">From first thought to design review.</h2>
      <p className="storyIntro">Follow one idea from a voice note to the meeting room in this example.</p>
      <div className="moments">
        <article className="moment">
          <img src="/images/wear.webp" alt="A wearer lifting her ring to speak" loading="lazy" />
          <div className="note">
            <h3>On the way in</h3>
            <p>“Let’s try a one-handed lid for the case. Start an outline for Friday’s review.”</p>
          </div>
        </article>
        <article className="moment">
          <img src="/images/desk.webp" alt="An open laptop on a desk" loading="lazy" />
          <div className="note">
            <h3>Back at your desk</h3>
            <h4>Charging case review</h4>
            <ol><li>Sketch a thumb recess.</li><li>Prototype two lid shapes.</li><li>Test each with one hand.</li></ol>
          </div>
        </article>
        <article className="moment">
          <img src="/images/studio.webp" alt="Daylight filling a shared workspace" loading="lazy" />
          <div className="note">
            <h3>Before the review</h3>
            <p>“Which lid did we pick?”</p>
            <details><summary>Recall the decision</summary>
              <p>The recessed lid. Testers could find the edge and open it with one thumb.</p>
            </details>
          </div>
        </article>
      </div>
    </section>
  )
}
function Brand(){return <a href="#ring" className="brand" aria-label="Spur home">spur<span>.</span></a>}
function App(){
  const dialog=useRef<HTMLDialogElement>(null)
  const open=()=>dialog.current?.showModal()
  return <><header><div className="bar"><Brand/><nav aria-label="Main navigation"><a href="#ring">The ring</a><a href="#agents">Agent system</a><a href="#signals">Body signals</a></nav><button className="navcta" onClick={open}>Pre-order <span>↗</span></button></div></header>
  <main><section className="hero" id="ring"><img className="heroPhoto" src="/images/hero.webp" alt="Silver, black and gold Spur rings on a circular display"/><div className="shade"/><div className="heroContent"><div className="eyebrow"><i/> SPUR RING</div><h1>Turn your<br/>instant intent<br/>into <em>action.</em></h1><p>A wearable interface for your AI agents.<br/>Speak your intent. Let the cloud do the work.</p><a className="primary" href="#agents">Explore the ring <span>↓</span></a></div><div className="caption">SPUR RING <b>/</b> FINISH STUDY</div></section>
  <AgentStory/>
  <section className="signals section" id="signals"><div><div className="eyebrow"><i/> BODY SIGNALS</div><h2>Understand<br/>your body.</h2><p>Sleep, activity and recovery add another layer of context to your personal agent.</p><div className="metrics">{['Sleep','Heart rate','HRV','Activity','Temperature','Recovery'].map(x=><span key={x}>{x}</span>)}</div></div><img loading="lazy" src="/images/dock.webp" alt="Spur Ring resting in its open charging case"/></section>
  </main><footer><Brand/><a href="#ring">Back to top ↑</a></footer>
  <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div className="modal"><div className="micro"><i/> SPUR RING</div><h2>Pre-order</h2><p>Pre-orders haven’t opened yet. Check back here for pricing and availability.</p><button className="primary" onClick={()=>dialog.current?.close()}>Back to the ring</button></div></dialog></>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
