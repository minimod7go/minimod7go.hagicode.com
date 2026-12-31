// Drives the viewer in components/Lightbox.astro.
const viewer = document.querySelector<HTMLDialogElement>('dialog.viewer')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('a[data-zoom]')];
const frame = viewer.querySelector<HTMLElement>('.frame')!;
const picture = frame.querySelector('img')!;
const caption = viewer.querySelector<HTMLElement>('[data-viewer-caption]')!;
const count = viewer.querySelector<HTMLElement>('[data-viewer-count]')!;
const mod = viewer.querySelector<HTMLAnchorElement>('[data-viewer-mod]')!;
const zoom = viewer.querySelector<HTMLButtonElement>('[data-viewer-zoom]')!;
const still = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;

// Zooms to the picture's own size, at least twice what it showed, keeping (x, y) in the middle.
function setZoom(on: boolean, x = 0.5, y = 0.5) {
  const width = on ? Math.max(picture.naturalWidth, picture.clientWidth * 2) : 0;
  frame.classList.toggle('zoomed', on);
  picture.style.width = on ? `${width}px` : '';
  zoom.setAttribute('aria-pressed', String(on));
  if (!on) return;
  frame.scrollLeft = x * picture.clientWidth - frame.clientWidth / 2;
  frame.scrollTop = y * picture.clientHeight - frame.clientHeight / 2;
}

function show(next: number) {
  index = (next + links.length) % links.length;
  const link = links[index];
  setZoom(false);
  picture.src = link.href;
  picture.alt = link.dataset.caption ?? '';
  caption.textContent = link.dataset.caption ?? '';
  count.textContent = `${index + 1} / ${links.length}`;
  mod.hidden = !link.dataset.mod;
  if (link.dataset.mod) mod.href = link.dataset.mod;
}

// Grows the thumbnail into the viewer, and back, where the browser can.
function morph(thumb: HTMLImageElement, opening: boolean, update: () => Promise<unknown> | void) {
  if (still.matches || !document.startViewTransition) return void update();
  const name = (element: HTMLElement, on: boolean) => (element.style.viewTransitionName = on ? 'zoomed-picture' : '');
  name(opening ? thumb : picture, true);
  const transition = document.startViewTransition(async () => {
    name(opening ? thumb : picture, false);
    await update();
    name(opening ? picture : thumb, true);
  });
  transition.finished.finally(() => {
    name(thumb, false);
    name(picture, false);
  });
}

function close() {
  const thumb = links[index].querySelector('img')!;
  thumb.scrollIntoView({ block: 'nearest' });
  morph(thumb, false, () => {
    viewer.close();
    links[index].focus({ preventScroll: true });
  });
}

links.forEach((link, i) =>
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    morph(link.querySelector('img')!, true, () => {
      show(i);
      viewer.showModal();
      return picture.decode().catch(() => {});
    });
  }),
);

viewer.querySelector('[data-viewer-close]')!.addEventListener('click', close);
viewer.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
for (const button of viewer.querySelectorAll<HTMLButtonElement>('[data-viewer-step]'))
  button.addEventListener('click', () => show(index + Number(button.dataset.viewerStep)));
zoom.addEventListener('click', () => setZoom(!frame.classList.contains('zoomed')));

viewer.addEventListener('keydown', (event) => {
  // While zoomed the arrows pan the picture.
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || frame.classList.contains('zoomed')) return;
  event.preventDefault();
  show(index + step);
});

let start: { x: number; y: number } | null = null;
let swiped = false;
frame.addEventListener('pointerdown', (event) => {
  swiped = false;
  start = event.pointerType === 'touch' && !frame.classList.contains('zoomed') ? { x: event.clientX, y: event.clientY } : null;
});
frame.addEventListener('pointerup', (event) => {
  if (!start) return;
  const dx = event.clientX - start.x;
  swiped = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y);
  if (swiped) show(index - Math.sign(dx));
});
frame.addEventListener('click', (event) => {
  if (swiped) return;
  if (event.target !== picture) return close();
  const box = picture.getBoundingClientRect();
  setZoom(!frame.classList.contains('zoomed'), (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
});
