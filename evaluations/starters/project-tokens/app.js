"use strict";
const toggle = document.querySelector('#toggle');
const panel = document.querySelector('#panel');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  panel.inert = !open;
  panel.setAttribute('aria-hidden', String(!open));
  panel.classList.toggle('is-open', open);
});
