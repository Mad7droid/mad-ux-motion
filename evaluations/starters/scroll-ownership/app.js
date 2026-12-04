"use strict";
const card = document.querySelector('#card');
let dragging = false;
let start = 0;
card.addEventListener('pointerdown', event => { dragging = true; start = event.clientX; });
card.addEventListener('pointermove', event => {
  if (dragging) card.style.transform = `translateX(${event.clientX - start}px)`;
});
card.addEventListener('pointerup', () => { dragging = false; card.style.transform = 'translateX(0)'; });
document.querySelector('#reset').addEventListener('click', () => {
  dragging = false;
  card.style.transform = 'translateX(0)';
  document.querySelector('#status').textContent = 'Ready';
});
