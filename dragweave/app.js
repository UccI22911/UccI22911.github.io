'use strict';
const tabs=Array.from(document.querySelectorAll('[role=tab]'));
function selectTab(tab){tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;const panel=document.querySelector('#'+t.getAttribute('aria-controls'));panel.hidden=!selected;if(!selected)panel.querySelectorAll('video').forEach(v=>v.pause());});}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',event=>{let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();selectTab(tabs[next]);tabs[next].focus();});});
const mainVideo=document.querySelector('#main-video');
document.querySelectorAll('[data-seek]').forEach(button=>button.addEventListener('click',()=>{const seek=()=>{mainVideo.currentTime=Number(button.dataset.seek);mainVideo.play().catch(()=>{});};if(mainVideo.readyState>=1)seek();else{mainVideo.addEventListener('loadedmetadata',seek,{once:true});mainVideo.load();}mainVideo.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
const hero=document.querySelector('#hero-video'),heroButton=document.querySelector('#hero-play');
heroButton.addEventListener('click',()=>{if(hero.paused)hero.play().catch(()=>{});else hero.pause();});function updateHeroButton(){const label=hero.paused?'Play preview':'Pause preview';heroButton.textContent=window.DragWeaveI18n?.t(label)||label;}hero.addEventListener('play',updateHeroButton);hero.addEventListener('pause',updateHeroButton);document.addEventListener('dragweave:languagechange',()=>{updateHeroButton();if(dialog.open&&figureTrigger)dialog.querySelector('img').alt=figureTrigger.querySelector('img').alt;});updateHeroButton();
// Explicit playback avoids downloading and animating the hero for every visitor.
const dialog=document.querySelector('#figure-dialog');let figureTrigger=null;
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{figureTrigger=button;const source=button.querySelector('img');dialog.querySelector('img').src=button.dataset.zoom;dialog.querySelector('img').alt=source.alt;dialog.showModal();}));
document.querySelector('#close-figure').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});dialog.addEventListener('close',()=>figureTrigger?.focus());
// Keep one user-started soundtrack active at a time.
const foregroundVideos=Array.from(document.querySelectorAll('video:not([data-background-video])'));
foregroundVideos.forEach(video=>video.addEventListener('play',()=>{foregroundVideos.forEach(other=>{if(other!==video)other.pause();});}));

// Decorative motion is silent, can be paused, and stops outside the title area.
const backgroundVideos=Array.from(document.querySelectorAll('[data-background-video]'));
const backgroundControl=document.querySelector('#background-motion');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let backgroundPaused=reducedMotion.matches, titleVisible=false;
function updateBackgroundControl(){
  const label=backgroundPaused?'Play background':'Pause background';
  const translated=window.DragWeaveI18n?.t(label)||label;
  backgroundControl.querySelector('span').textContent=translated;
  backgroundControl.setAttribute('aria-label',translated);
  backgroundControl.querySelector('path').setAttribute('d',backgroundPaused?'M6 3l11 7-11 7z':'M6 4h3v12H6zM12 4h3v12h-3z');
}
function updateBackgroundPlayback(){
  const shouldPlay=!backgroundPaused&&titleVisible&&!document.hidden&&!foregroundVideos.some(video=>!video.paused);
  backgroundVideos.forEach(video=>{
    if(!shouldPlay){video.pause();return;}
    if(!video.getAttribute('src'))video.src=video.dataset.src;
    video.play().catch(error=>{
      if(error.name==='AbortError')return;
      backgroundPaused=true;
      backgroundVideos.forEach(item=>item.pause());
      updateBackgroundControl();
    });
  });
  updateBackgroundControl();
}
backgroundControl.addEventListener('click',()=>{backgroundPaused=!backgroundPaused;updateBackgroundPlayback();});
new IntersectionObserver(entries=>{titleVisible=entries[0].isIntersecting;updateBackgroundPlayback();},{threshold:0.05}).observe(document.querySelector('#top'));
document.addEventListener('visibilitychange',updateBackgroundPlayback);
document.addEventListener('dragweave:languagechange',updateBackgroundControl);
reducedMotion.addEventListener('change',()=>{backgroundPaused=reducedMotion.matches;updateBackgroundPlayback();});
foregroundVideos.forEach(video=>['play','pause','ended'].forEach(event=>video.addEventListener(event,updateBackgroundPlayback)));
updateBackgroundControl();
