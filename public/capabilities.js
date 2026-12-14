(() => {
const root = document.querySelector('#capabilities')?.shadowRoot;
if (!root) return;
const heights=[15,28,45,21,32,19,34,25,40,22,48,30,20,36,25,15,29,39,24,46,34,19,28,12,24,16];root.querySelector('#wave').innerHTML=heights.map(h=>`<i style="--h:${h}px"></i>`).join('');const apps=[['Codex','openai'],['Claude Code','claudecode'],['Cursor','cursor'],['ChatGPT','openai'],['Claude','claude'],['WorkBuddy',''],['Kimi','kimi'],[document.documentElement.lang === 'zh-CN' ? '豆包' : 'Doubao',''],['Gemini','googlegemini']];root.querySelector('#apps').innerHTML=apps.map(([n,s])=>`<div class="app">${s?`<img alt="" src="https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons/${s}.svg" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><b hidden>${n[0]}</b>`:`<b>${n[0]}</b>`}<span>${n}</span></div>`).join('');
})();

(() => {
  const root = document.querySelector('#capabilities');
  if (!root) return;
  const cards = [...root.shadowRoot.querySelectorAll('.card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const states = cards.map(card => ({ card, x: 0, y: 0, lift: 0, vx: 0, vy: 0, vl: 0, tx: 0, ty: 0, tl: 0 }));
  let frame = 0;
  const schedule = () => {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(render);
  };
  function render() {
    frame = 0;
    if (reduced.matches) return;
    const rect = root.getBoundingClientRect();
    const mobile = innerWidth <= 520;
    const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - rect.top) / innerHeight));
    let settling = false;
    states.forEach((state, index) => {
      const scroll = Math.sin(progress * 2.3 - index * 0.53) * (mobile ? 3 : 9) +
        progress * (mobile ? 2 : 5) * ((index % 3) - 1);
      state.card.style.setProperty('--scroll-y', scroll.toFixed(2) + 'px');
      for (const [value, speed, target] of [['x', 'vx', 'tx'], ['y', 'vy', 'ty'], ['lift', 'vl', 'tl']]) {
        state[speed] = (state[speed] + (state[target] - state[value]) * 0.16) * 0.67;
        state[value] += state[speed];
        settling ||= Math.abs(state[target] - state[value]) + Math.abs(state[speed]) > 0.015;
      }
      state.card.style.setProperty('--lift', state.lift.toFixed(2) + 'px');
      state.card.style.setProperty('--inner-x', state.x.toFixed(2) + 'px');
      state.card.style.setProperty('--inner-y', state.y.toFixed(2) + 'px');
      state.card.style.setProperty('--detail-x', (state.x * 0.5).toFixed(2) + 'px');
      state.card.style.setProperty('--detail-y', (state.y * 0.5).toFixed(2) + 'px');
    });
    if (settling) schedule();
  }
  for (const state of states) {
    state.card.classList.add('is-animated');
    state.card.addEventListener('pointermove', event => {
      if (!finePointer.matches || event.pointerType === 'touch' || reduced.matches) return;
      const rect = state.card.getBoundingClientRect();
      state.tx = Math.max(-4, Math.min(4, (event.clientX - rect.left) / rect.width * 8 - 4));
      state.ty = Math.max(-4, Math.min(4, (event.clientY - rect.top) / rect.height * 8 - 4));
      state.tl = -5;
      schedule();
    });
    const reset = () => {
      state.tx = state.ty = state.tl = 0;
      schedule();
    };
    state.card.addEventListener('pointerleave', reset);
    state.card.addEventListener('pointercancel', reset);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  schedule();
})();
