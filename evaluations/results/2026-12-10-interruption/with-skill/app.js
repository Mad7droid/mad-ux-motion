"use strict";
const toggle = document.querySelector('#toggle');
const panel = document.querySelector('#panel');
const status = document.querySelector('#status');
function setOpen(open) {
  if (!open && panel.contains(document.activeElement)) {
    toggle.focus();
  }

  panel.hidden = !open;
  panel.inert = !open;
  panel.setAttribute('aria-hidden', String(!open));
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close details' : 'Open details';
  status.textContent = open ? 'Open' : 'Closed';
}

toggle.addEventListener('click', () => setOpen(panel.hidden));

function handleEscape(event) {
  if (event.key === 'Escape' && !panel.hidden) {
    event.preventDefault();
    setOpen(false);
  }
}

toggle.addEventListener('keydown', handleEscape);
panel.addEventListener('keydown', handleEscape);
