"use strict";

// Broken behavior is confined to explicitly labeled teaching previews.
document.querySelectorAll("[data-scroll-drag]").forEach((example) => {
  const card = example.querySelector("[data-axis-card]");
  const stage = example.querySelector(".scroll-stage");
  const status = example.querySelector("[data-axis-status]");
  let pointer = null;
  let start = 0;
  function settle() {
    const old = pointer;
    pointer = null;
    card.classList.remove("is-dragging");
    card.style.transform = "translateX(0)";
    if (old !== null && card.hasPointerCapture(old)) card.releasePointerCapture(old);
  }
  card.addEventListener("pointerdown", (event) => {
    if (pointer !== null || !event.isPrimary || event.button !== 0) return;
    const transform = getComputedStyle(card).transform;
    const offset = transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
    start = event.clientX - offset;
    pointer = event.pointerId;
    card.classList.add("is-dragging");
    card.setPointerCapture(pointer);
    status.textContent = "Pointer captured. Move horizontally or try vertical scrolling.";
  });
  card.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointer) return;
    const limit = stage.clientWidth * 0.3;
    const distance = Math.max(-limit, Math.min(limit, event.clientX - start));
    card.style.transform = `translateX(${distance}px)`;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    card.addEventListener(type, (event) => {
      if (event.pointerId !== pointer) return;
      settle();
      status.textContent = type === "pointerup"
        ? "Drag finished. Ready for another gesture."
        : "Pointer released. The browser can continue scrolling.";
    });
  }
  example.querySelector("[data-axis-reset]").addEventListener("click", () => {
    settle();
    stage.scrollTo({ top: 0, behavior: "instant" });
    status.textContent = "Card and scroll position reset.";
  });
});

document.querySelectorAll("[data-event-toast]").forEach((example) => {
  const broken = example.dataset.eventToast === "broken";
  const toast = example.querySelector(".event-toast");
  const trigger = example.querySelector("[data-event-show]");
  const status = example.querySelector("[data-event-status]");
  const disable = example.querySelector("[data-disable-animation]");
  let pendingClose = false;
  function finishClose() {
    pendingClose = false;
    if (toast.contains(document.activeElement)) trigger.focus();
    toast.inert = true;
    toast.setAttribute("aria-hidden", "true");
    status.textContent = "Closed · no notification controls in the tab order.";
  }
  function updateAnimation() {
    example.classList.toggle("no-animation", disable.checked);
  }
  disable.addEventListener("change", updateAnimation);
  updateAnimation();
  trigger.addEventListener("click", () => {
    pendingClose = false;
    toast.hidden = false;
    toast.inert = false;
    toast.setAttribute("aria-hidden", "false");
    // Establish the initial frame; state never depends on the subsequent event.
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    status.textContent = "Open · Draft saved.";
  });
  example.querySelector("[data-event-close]").addEventListener("click", () => {
    toast.classList.remove("is-visible");
    if (broken) {
      pendingClose = true;
      status.textContent = "Waiting for transitionend · dismiss control is still focusable.";
    } else finishClose();
  });
  toast.addEventListener("transitionend", (event) => {
    if (broken && pendingClose && event.target === toast && event.propertyName === "opacity") finishClose();
  });
});
