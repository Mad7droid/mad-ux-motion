"use strict";
const toast = document.querySelector('#toast');
const show = document.querySelector('#show');
const status = document.querySelector('#status');
show.addEventListener('click', () => {
  toast.inert = false;
  toast.setAttribute('aria-hidden', 'false');
  toast.classList.add('is-open');
  status.textContent = 'Draft saved';
});
document.querySelector('#dismiss').addEventListener('click', () => {
  toast.classList.remove('is-open');
  toast.addEventListener('transitionend', () => {
    toast.inert = true;
    toast.setAttribute('aria-hidden', 'true');
    status.textContent = 'Closed';
  }, { once: true });
});
