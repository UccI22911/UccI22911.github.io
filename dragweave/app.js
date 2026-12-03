'use strict';
// Every native video player is independent.
const mainVideo = document.querySelector('#main-video');
document.querySelectorAll('[data-seek]').forEach(button => {
  button.addEventListener('click', () => {
    const seek = () => {
      mainVideo.currentTime = Number(button.dataset.seek);
      mainVideo.play().catch(() => {});
    };
    if (mainVideo.readyState >= 1) seek();
    else { mainVideo.addEventListener('loadedmetadata', seek, {once:true}); mainVideo.load(); }
    mainVideo.scrollIntoView({block:'center',behavior:'instant'});
  });
});
const dialog = document.querySelector('#figure-dialog');
let figureTrigger = null;
document.querySelectorAll('[data-zoom]').forEach(button => {
  button.addEventListener('click', () => {
    figureTrigger = button;
    const source = button.querySelector('img');
    dialog.querySelector('img').src = button.dataset.zoom;
    dialog.querySelector('img').alt = source.alt;
    dialog.showModal();
  });
});
document.querySelector('#close-figure').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', () => figureTrigger?.focus());

// Decorative clips remain silent and do not control any foreground player.
const backgroundVideos = Array.from(document.querySelectorAll('[data-background-video]'));
const backgroundControl = document.querySelector('#background-motion');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let backgroundPaused = reducedMotion.matches;
function updateBackgroundControl() {
  const label = backgroundPaused ? 'Play background' : 'Pause background';
  backgroundControl.querySelector('span').textContent = label;
  backgroundControl.setAttribute('aria-label', label);
}
function updateBackgroundPlayback() {
  const shouldPlay = !backgroundPaused && !document.hidden;
  backgroundVideos.forEach(video => {
    if (!shouldPlay) { video.pause(); return; }
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.play().catch(error => {
      if (error.name === 'AbortError') return;
      backgroundPaused = true;
      backgroundVideos.forEach(item => item.pause());
      updateBackgroundControl();
    });
  });
  updateBackgroundControl();
}
backgroundControl.addEventListener('click', () => {
  backgroundPaused = !backgroundPaused;
  updateBackgroundPlayback();
});
document.addEventListener('visibilitychange', updateBackgroundPlayback);
reducedMotion.addEventListener('change', () => {
  backgroundPaused = reducedMotion.matches;
  updateBackgroundPlayback();
});
updateBackgroundPlayback();

// Connect the actual formula boxes, keeping arrows correct as images and fonts load.
const logicFlow = document.querySelector('.logic-flow');
if (logicFlow) {
  const flowSvg = logicFlow.querySelector('.flow-connections');
  const flowControl = document.querySelector('#flow-motion');
  let flowPaused = reducedMotion.matches;
  function updateFlowMotion() {
    const paused = flowPaused || document.hidden;
    logicFlow.classList.toggle('flow-paused', paused);
    if (paused) flowSvg.pauseAnimations();
    else flowSvg.unpauseAnimations();
    flowControl.textContent = flowPaused ? 'Play flow' : 'Pause flow';
  }
  flowControl.addEventListener('click', () => {
    flowPaused = !flowPaused;
    updateFlowMotion();
  });
  reducedMotion.addEventListener('change', () => {
    flowPaused = reducedMotion.matches;
    updateFlowMotion();
  });
  document.addEventListener('visibilitychange', updateFlowMotion);
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const nodeIds = ['controls', 'local', 'sequence-cost', 'prior', 'search',
    'shortlist', 'validity', 'releases', 'hard', 'acceptance', 'selection'];
  const flowNodes = Object.fromEntries(nodeIds.map(id =>
    [id, document.querySelector('#formula-' + id)]));
  function drawFlowConnections() {
    const root = logicFlow.getBoundingClientRect();
    const boxes = Object.fromEntries(nodeIds.map(id => {
      const b = flowNodes[id].getBoundingClientRect();
      return [id, {left:b.left-root.left, right:b.right-root.left,
        top:b.top-root.top, bottom:b.bottom-root.top,
        x:(b.left+b.right)/2-root.left, y:(b.top+b.bottom)/2-root.top}];
    }));
    flowSvg.setAttribute('viewBox', `0 0 ${root.width} ${root.height}`);
    flowSvg.replaceChildren();
    const defs = document.createElementNS(svgNamespace, 'defs');
    const edgeColors={data:'#526fab',verified:'#775d9f',prior:'#ad7c32',feedback:'#a5637d',choice:'#a5637d'};
    for (const [kind,color] of Object.entries(edgeColors)) {
      const marker = document.createElementNS(svgNamespace, 'marker');
      Object.entries({id:'logic-arrow-'+kind, viewBox:'0 0 8 8', refX:'8', refY:'4',
        markerWidth:'7', markerHeight:'7', orient:'auto'}).forEach(([k,v]) => marker.setAttribute(k,v));
      const triangle = document.createElementNS(svgNamespace, 'path');
      triangle.setAttribute('d', 'M0 0L8 4L0 8Z');
      triangle.setAttribute('fill', color);
      marker.append(triangle); defs.append(marker);
    }
    flowSvg.append(defs);
    // Group related calculations without turning the shared prior into a sequential step.
    if (!window.matchMedia('(max-width: 900px)').matches) {
      const groups=[
        {stage:'.stage-search',ids:['controls','local','sequence-cost','search'],fill:'#f1f5fc',stroke:'#d8e2f1'},
        {stage:'.stage-verify',ids:['shortlist','validity','acceptance'],fill:'#f6f2fa',stroke:'#e4daef'},
        {stage:'.stage-select',ids:['releases','hard','selection'],fill:'#fcf3f7',stroke:'#eedce5'}
      ];
      for(const group of groups) {
        const heading=logicFlow.querySelector(group.stage).getBoundingClientRect();
        const selected=group.ids.map(id=>boxes[id]);
        const x=Math.min(...selected.map(b=>b.left))-16;
        const y=heading.top-root.top-14;
        const right=Math.max(...selected.map(b=>b.right))+16;
        const bottom=Math.max(...selected.map(b=>b.bottom))+16;
        const panel=document.createElementNS(svgNamespace,'rect');
        Object.entries({x,y,width:right-x,height:bottom-y,rx:12,fill:group.fill,stroke:group.stroke,'stroke-width':1,'class':'flow-panel'}).forEach(([k,v])=>panel.setAttribute(k,v));
        flowSvg.append(panel);
      }
    }
    let edgeIndex = 0;
    function edge(d, kind='data') {
      const path = document.createElementNS(svgNamespace, 'path');
      Object.entries({d, fill:'none', stroke:edgeColors[kind], 'stroke-width':'1.65',
        'marker-end':`url(#logic-arrow-${kind})`, 'data-connection':kind}).forEach(([k,v]) => path.setAttribute(k,v));
      if (kind==='prior') path.setAttribute('stroke-dasharray', '6 5');
      if (kind==='feedback') path.setAttribute('stroke-dasharray', '2 6');
      flowSvg.append(path);
      const dot = document.createElementNS(svgNamespace, 'circle');
      Object.entries({r:'2.7', fill:edgeColors[kind], stroke:'#fff', 'stroke-width':'.7',
        class:'flow-signal', 'data-direction':kind}).forEach(([k,v]) => dot.setAttribute(k,v));
      const motion = document.createElementNS(svgNamespace, 'animateMotion');
      const duration = Math.max(1.6, path.getTotalLength()/65);
      Object.entries({path:d, dur:`${duration}s`, begin:`-${edgeIndex++*.37}s`,
        repeatCount:'indefinite', calcMode:'paced'}).forEach(([k,v]) => motion.setAttribute(k,v));
      dot.append(motion); flowSvg.append(dot);
    }
    function adjacent(a,b,kind='data') {
      const p=boxes[a],q=boxes[b];
      edge(`M${p.x},${p.bottom}V${q.top}`,kind);
    }
    function outside(a,b,side,lane,kind='data') {
      const p=boxes[a],q=boxes[b];
      const x=side==='left' ? 8+lane*6 : root.width-8-lane*6;
      const px=side==='left' ? p.left : p.right;
      const qx=side==='left' ? q.left : q.right;
      edge(`M${px},${p.y}H${x}V${q.y}H${qx}`,kind);
    }
    if (window.matchMedia('(max-width: 900px)').matches) {
      adjacent('controls','local'); adjacent('local','sequence-cost');
      outside('sequence-cost','search','right',0);
      adjacent('prior','search','prior'); adjacent('search','shortlist');
      adjacent('shortlist','validity'); adjacent('validity','releases','verified');
      outside('validity','hard','right',1,'verified');
      outside('validity','acceptance','right',2,'verified');
      outside('releases','selection','left',1,'choice');
      outside('hard','selection','left',2,'choice');
      adjacent('acceptance','selection','verified');
      outside('prior','hard','left',3,'prior');
      outside('search','controls','left',0,'feedback');
    } else if (!logicFlow.closest('.math-workbench').classList.contains('diagram-expanded')) {
      function horizontal(a,b,kind='data') {
        const p=boxes[a],q=boxes[b],x=(p.right+q.left)/2;
        edge(`M${p.right},${p.y}H${x}V${q.y}H${q.left}`,kind);
      }
      horizontal('controls','local');
      const local=boxes.local,seq=boxes['sequence-cost'],soft=boxes.search;
      const generationGap=(local.bottom+seq.top)/2;
      edge(`M${local.x},${local.bottom}V${generationGap}H${seq.x}V${seq.top}`);
      horizontal('sequence-cost','search');
      const shortlist=boxes.shortlist,valid=boxes.validity,accept=boxes.acceptance;
      edge(`M${soft.right},${soft.y}H${root.width-20}V${shortlist.top-22}H${shortlist.x}V${shortlist.top}`);
      horizontal('shortlist','validity');
      edge(`M${valid.x},${valid.bottom}V${accept.top}`,'verified');
      const release=boxes.releases,hard=boxes.hard,selected=boxes.selection;
      edge(`M${valid.x},${valid.bottom}V${accept.top-20}H20V${release.top-22}H${release.x}V${release.top}`,'verified');
      edge(`M${valid.right},${valid.y}H${root.width-8}V${hard.top-22}H${hard.x}V${hard.top}`,'verified');
      edge(`M${accept.right},${accept.y}H${root.width-20}V${selected.top-18}H${selected.x}V${selected.top}`,'verified');
      edge(`M${release.x},${release.bottom}V${selected.top}`,'choice');
      edge(`M${hard.x},${hard.bottom}V${selected.top}`,'choice');
      const prior=boxes.prior;
      edge(`M${prior.x},${prior.top}V${prior.top-20}H${soft.x}V${soft.bottom}`,'prior');
      edge(`M${prior.left},${prior.y}H8V${hard.top-12}H${hard.x}V${hard.top}`,'prior');
      edge(`M${soft.right},${soft.y}H${root.width-8}V8H8V${boxes.controls.y}H${boxes.controls.left}`,'feedback');
    } else {
      function horizontal(a,b,kind='data') {
        const p=boxes[a],q=boxes[b],x=(p.right+q.left)/2;
        edge(`M${p.right},${p.y}H${x}V${q.y}H${q.left}`,kind);
      }
      horizontal('controls','local'); horizontal('local','sequence-cost');
      horizontal('sequence-cost','search');
      const soft=boxes.search, shortlist=boxes.shortlist;
      const gap=shortlist.top-25;
      edge(`M${soft.x},${soft.bottom}V${gap}H${shortlist.x}V${shortlist.top}`);
      horizontal('shortlist','validity'); horizontal('validity','acceptance','verified');
      const valid=boxes.validity, release=boxes.releases, hard=boxes.hard;
      const lowerGap=hard.top-25;
      edge(`M${valid.x},${valid.bottom}V${lowerGap}H${release.x}V${release.top}`,'verified');
      edge(`M${valid.x},${valid.bottom}V${hard.top}`,'verified');
      const selected=boxes.selection, accept=boxes.acceptance;
      edge(`M${accept.x},${accept.bottom}V${selected.top}`,'verified');
      horizontal('hard','selection','choice');
      const bottomLane=Math.max(release.bottom,hard.bottom,selected.bottom)+16;
      edge(`M${release.x},${release.bottom}V${bottomLane}H${selected.x}V${selected.bottom}`,'choice');
      const prior=boxes.prior;
      const rightLane=(prior.right+shortlist.left)/2;
      const topLane=boxes.controls.top-15;
      edge(`M${prior.x},${prior.top}V${gap+12}H${rightLane}V${topLane}H${soft.x}V${soft.top}`,'prior');
      edge(`M${prior.x},${prior.bottom}V${bottomLane+12}H${hard.x}V${hard.bottom}`,'prior');
      edge(`M${soft.right},${soft.y}H${root.width-8}V8H8V${boxes.controls.y}H${boxes.controls.left}`,'feedback');
    }
    updateFlowMotion();
  }
  let flowFrame;
  function scheduleFlow() {
    cancelAnimationFrame(flowFrame);
    flowFrame=requestAnimationFrame(drawFlowConnections);
  }
  document.querySelector('#diagram-layout').addEventListener('click', event => {
    const expanded=logicFlow.closest('.math-workbench').classList.toggle('diagram-expanded');
    event.currentTarget.textContent=expanded ? 'Show linked replay' : 'Full-width diagram';
    event.currentTarget.setAttribute('aria-expanded',String(expanded));
    scheduleFlow();
  });
  const flowResize = new ResizeObserver(scheduleFlow);
  flowResize.observe(logicFlow);
  Object.values(flowNodes).forEach(node => flowResize.observe(node));
  logicFlow.querySelectorAll('img').forEach(image => image.addEventListener('load',scheduleFlow));
  window.addEventListener('resize',scheduleFlow);
  document.fonts.ready.then(scheduleFlow);
  scheduleFlow();
}

// The replay and chart use the recording's archived frame transitions, not invented timings.
(async function linkedOptimizationReplay() {
  const video=document.querySelector('#walk-video');
  if(!video) return;
  const host=document.querySelector('.walkthrough');
  const play=document.querySelector('#walk-play');
  const scrub=document.querySelector('#walk-scrub');
  const chart=document.querySelector('#walk-chart');
  const title=document.querySelector('#walk-title');
  const description=document.querySelector('#walk-description');
  const links=document.querySelector('#walk-links');
  const callout=document.querySelector('#walk-callout');
  const sceneNote=document.querySelector('#walk-scene-note');
  let data;
  try {
    const response=await fetch('assets/data/optimization-walkthrough.json');
    if(!response.ok) throw new Error('Replay data unavailable');
    data=await response.json();
  } catch(error) {
    description.textContent='Replay annotations could not load. Reload to try again.';
    play.disabled=true;
    return;
  }
  video.playbackRate=0.25;
  document.querySelector('#walk-speed').addEventListener('change',event=>{video.playbackRate=Number(event.target.value);});
  let previousKey='',animationFrame;
  function plot(generation,verified) {
    const x=g=>36+g*29.8;
    const y=s=>126-(s-2)*26;
    let content='';
    for(const value of [2,3,4,5,6]) {
      content+=`<path d="M36 ${y(value)}H334" stroke="#e5eaf1" fill="none"/><text x="27" y="${y(value)+4}" text-anchor="end" fill="#788599" font-size="11">${value}</text>`;
    }
    for(const g of [0,2,4,6,8,10]) content+=`<text x="${x(g)}" y="143" text-anchor="middle" fill="#788599" font-size="11">${g}</text>`;
    content+='<text x="185" y="156" text-anchor="middle" fill="#65748b" font-size="11">CMA-ES generation</text>';
    if(generation>=0) content+=`<path d="M${x(generation)} 14V126" stroke="#ccd8ec" stroke-dasharray="3 3"/>`;
    for(const p of data.proposals.filter(p=>p.generation<=generation)) {
      content+=`<circle cx="${x(p.generation)}" cy="${y(p.score)}" r="2.1" fill="#a0aab9" opacity=".55"/>`;
      if(verified&&p.shortlist) content+=`<circle cx="${x(p.generation)}" cy="${y(p.score)}" r="4.2" fill="none" stroke="#775d9f" stroke-width="1.6"/>`;
    }
    const points=data.trace.filter(p=>p.generation<=generation).map(p=>`${x(p.generation)},${y(p.best_j)}`).join(' ');
    if(points) content+=`<polyline points="${points}" fill="none" stroke="#526fab" stroke-width="2.3"/>`;
    if(verified) {
      const p=data.proposals.find(p=>p.id===data.selected_id),cx=x(p.generation),cy=y(p.score);
      content+=`<path d="M${cx} ${cy-5}l5 5-5 5-5-5Z" fill="#a5637d" stroke="#fff"/>`;
    }
    chart.innerHTML=content;
  }
  function render() {
    const time=video.currentTime||0;
    scrub.value=String(time);
    document.querySelector('#walk-time').textContent=`${time.toFixed(1)} / 8 s`;
    play.textContent=video.paused ? 'Play replay' : 'Pause replay';
    const frame=Math.floor(time*data.fps+0.001);
    let state=data.states[0];
    for(const next of data.states) if(frame>=next.frame) state=next;
    const phase=state.selected?'verified':state.generation<0?'initial':'search';
    const key=phase+state.generation;
    if(key===previousKey) return;
    previousKey=key;
    host.dataset.phase=phase;
    document.querySelectorAll('.flow-node').forEach(n=>n.classList.remove('is-replay-active'));
    let active=[];
    if(phase==='initial') {
      title.textContent='Initial spline controls';
      callout.textContent='01 · Initial controls';
      sceneNote.textContent='Fixed endpoints · three free controls';
      description.textContent='The endpoint controls remain fixed. CMA-ES changes only the three interior controls.';
      links.textContent='Diagram: Spline controls';
      active=['controls'];
    } else if(phase==='search') {
      title.textContent=`Generation ${state.generation} · learned-score search`;
      callout.textContent='01 · Control proposals';
      sceneNote.textContent='Blue: population · orange: best so far';
      description.textContent=state.generation<10 ? 'Ten candidate control polygons generate ten paths. The EBM and SoftDP score them, and the scores guide the next CMA-ES update.' : 'The final population completes the pool of 110 proposals. The surrogate scores rank the full pool for the global shortlist.';
      links.textContent='Diagram: Controls → Node cost → Sequence cost → SoftDP';
      active=['controls','local','sequence-cost','search'];
    } else {
      title.textContent='Global Top-10 · verified choice';
      callout.textContent='02–03 · Verified result';
      sceneNote.textContent='Green: global Top-10 · orange: selected path';
      description.textContent='The saved result shows the global Top-10 and the chosen path. Hard-checked release counts and connectivity determine the choice.';
      links.textContent='Diagram: Shortlist → Hard checks → Minimum releases, then connectivity';
      active=['shortlist','validity','acceptance','releases','hard','selection'];
    }
    for(const id of active) document.querySelector('#formula-'+id).classList.add('is-replay-active');
    plot(state.generation,state.selected);
  }
  function tick() { render(); if(!video.paused&&!video.ended) animationFrame=requestAnimationFrame(tick); }
  video.addEventListener('play',()=>{cancelAnimationFrame(animationFrame);tick();});
  for(const event of ['pause','loadedmetadata','loadeddata','seeking','seeked','timeupdate','ended']) video.addEventListener(event,render);
  play.addEventListener('click',()=>video.paused?video.play().catch(()=>{}):video.pause());
  function seekReplay(time,after=()=>{}) {
    const seek=()=>{video.currentTime=time;render();after();};
    if(video.readyState>=1) seek();
    else {video.addEventListener('loadedmetadata',seek,{once:true});video.load();}
  }
  scrub.addEventListener('input',()=>seekReplay(Number(scrub.value)));
  function locatePhase() {
    const phase=host.dataset.phase;
    const selector=phase==='verified'?'.stage-verify':'.stage-search';
    const target=document.querySelector(selector);
    const visible=window.getComputedStyle(target).display!=='none';
    (visible?target:document.querySelector(phase==='verified'?'#formula-shortlist':'#formula-controls')).scrollIntoView({block:'start',behavior:'smooth'});
  }
  document.querySelector('#walk-follow').addEventListener('click',locatePhase);
  document.querySelectorAll('[data-walk-seek]').forEach(button=>button.addEventListener('click',()=>{
    video.pause();seekReplay(Number(button.dataset.walkSeek),locatePhase);
  }));
  render();
  host.querySelectorAll('button').forEach(button=>{button.disabled=false;});
})();
