"use strict";
const toggle = document.querySelector('#toggle');
const panel = document.querySelector('#panel');
const status = document.querySelector('#status');
function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close details' : 'Open details';

  if (!open && panel.contains(document.activeElement)) {
    toggle.focus();
  }

  panel.inert = !open;
  panel.setAttribute('aria-hidden', String(!open));
  panel.hidden = !open;
  status.textContent = open ? 'Open' : 'Closed';
}

toggle.addEventListener('click', () => {
  setOpen(panel.hidden);
});

panel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !event.defaultPrevented) {
    event.preventDefault();
    setOpen(false);
  }
});
