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
