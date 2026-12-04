"use strict";
const toggle = document.querySelector('#toggle');
const panel = document.querySelector('#panel');
const status = document.querySelector('#status');
let open = false;
toggle.addEventListener('click', () => {
  open = !open;
  toggle.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  panel.setAttribute('aria-hidden', String(!open));
  if (open) { panel.hidden = false; void panel.offsetWidth; }
  panel.classList.toggle('is-open', open);
  if (!open) setTimeout(() => { panel.hidden = true; }, 220);
  status.textContent = open ? 'Open' : 'Closed';
});
