'use strict';
const data=window.DRAGWEAVE_RESULTS;
const metric=document.querySelector('#metric');
const descriptions={rank:'Spearman correlation with the hard connectivity score. Higher is better.',repair:'Fraction of repair runs that become graph-valid. Higher is better.',refine:'Fraction of refinement runs reaching zero releases. Higher is better.'};
const metricStories={
 "rank": {
  "motivation": "Which proposal objective orders paths most consistently with hard-checked connectivity?",
  "setup": "At each of 36–40 endpoint pairs per object, score a fixed pool of one straight and 30 perturbed splines. These pairs are separate from optimization tasks. Spearman correlation is averaged over pools where it is defined.",
  "result": "The branch-aware sequence surrogate has the highest mean within-pool rank agreement on every object. The single-sequence objective has the lowest mean rank agreement.",
  "analysis": "Pointwise scoring evaluates waypoints independently. The single-sequence objective keeps one best sequence. SoftDP aggregates sequence alternatives, while the branch-agnostic ablation removes branch identity."
 },
 "repair": {
  "motivation": "Which learned proposal objective most often restores a graph-valid drag sequence?",
  "setup": "Compare all four objectives on the same 60 repair tasks per object, with three seeds per task. Each run scores 110 proposals and hard-verifies its global Top-10. Selection first minimizes releases, then the hard connectivity score.",
  "result": "Pointwise scoring has the highest mean repair success among the four objectives. The sequence surrogate also improves repair success over random splines at the same ten-proposal verification budget.",
  "analysis": "Pointwise scoring can favor different feasible modes at successive waypoints. The sequence surrogate rewards linked alternatives under a low-release prior. Repair reports graph validity, while the downstream studies separately test complete motions."
 },
 "refine": {
  "motivation": "Which proposal objective most often removes the releases required by an input trajectory?",
  "setup": "Compare the same four objectives on 60 refinement tasks per object, with three seeds and a ten-proposal verification shortlist. A run succeeds in this view when the accepted trajectory needs zero releases.",
  "result": "The branch-aware sequence surrogate has the highest mean zero-release refinement rate. Removing branch identity lowers that mean rate. ESDP-CMA also improves zero-release refinement over random splines.",
  "analysis": "The low-release prior and sequence aggregation favor connected alternatives across waypoints. This addresses mode consistency along the whole trajectory. The pointwise objective has the strongest mean repair result, while the full sequence surrogate leads mean zero-release refinement."
 }
};
function renderResults(){
 const type=metric.value,body=document.querySelector('#results-table tbody');body.replaceChildren();
 for(const row of data.rows){const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=row.object;tr.append(th);const values=['pos','no_branch','best','esdp'].map(k=>row[type+'_'+k]);const best=Math.max(...values);
 values.forEach(value=>{const td=document.createElement('td');td.textContent=value.toFixed(3);if(value===best){td.className='best';const accessible=document.createElement('span');accessible.className='sr-only';accessible.textContent=' (row maximum)';td.append(accessible);}tr.append(td);});body.append(tr);}
 document.querySelector('#metric-description').textContent=descriptions[type];
 for(const [key,text] of Object.entries(metricStories[type]))document.querySelector('#metric-'+key).textContent=text;
}
metric.addEventListener('change',()=>{renderResults();document.querySelector('#live-message').textContent='Results updated: '+metric.selectedOptions[0].textContent;});renderResults();
const tabs=Array.from(document.querySelectorAll('[role=tab]'));
function selectTab(tab){tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;const panel=document.querySelector('#'+t.getAttribute('aria-controls'));panel.hidden=!selected;if(!selected)panel.querySelectorAll('video').forEach(v=>v.pause());});}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();selectTab(tabs[next]);tabs[next].focus();});});
const mainVideo=document.querySelector('#main-video');
document.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{const seek=()=>{mainVideo.currentTime=Number(button.dataset.seek);mainVideo.play().catch(()=>{});};if(mainVideo.readyState>=1)seek();else{mainVideo.addEventListener('loadedmetadata',seek,{once:true});mainVideo.load();}mainVideo.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
const hero=document.querySelector('#hero-video'),heroButton=document.querySelector('#hero-play');
heroButton.addEventListener('click',()=>{if(hero.paused)hero.play().catch(()=>{});else hero.pause();});hero.addEventListener('play',()=>heroButton.textContent='Pause preview');hero.addEventListener('pause',()=>heroButton.textContent='Play preview');
// Explicit playback avoids downloading and animating the hero for every visitor.
const dialog=document.querySelector('#figure-dialog');let figureTrigger=null;
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{figureTrigger=button;const source=button.querySelector('img');dialog.querySelector('img').src=button.dataset.zoom;dialog.querySelector('img').alt=source.alt;dialog.showModal();}));
document.querySelector('#close-figure').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});dialog.addEventListener('close',()=>figureTrigger?.focus());
// Keep one user-started soundtrack active at a time.
document.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>{document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();});}));
