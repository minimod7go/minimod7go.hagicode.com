// The home page's cover shelf: the published covers on a curved rack, drawn with three.js. The server
// renders a plain scrolling list of links; this replaces it only when WebGL2 is available. Loaded on
// demand by Shelf.astro, and frames are drawn only while something moves.
import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  DoubleSide,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';

const RADIUS = 4.2; // of the rack, in card heights
const GAP = 0.16;
const FOCAL = 2.5;
const LIFT = 0.1; // raises the row to leave room for the reflection
const MAX_ANGLE = 1.35;
const DEPTH = 0.09; // thickness of a cover
const TILT = { x: 0.11, y: 0.17 }; // radians the centre cover turns towards the mouse
const EMPTY = 0x1b1e2a; // a cover that has not loaded yet

interface Card {
  href: string;
  title: string;
  game: string;
  src: string;
  width: number; // in card heights
  center: number; // distance along the rack
  texture?: Texture;
  requested?: boolean;
  mesh: Mesh<BoxGeometry, (MeshBasicMaterial | MeshLambertMaterial)[]>;
  front: MeshBasicMaterial;
  edge: MeshLambertMaterial;
  mirror: Mesh<PlaneGeometry, MeshBasicMaterial>;
}

// A soft spot of light, black (adds nothing) towards its edges.
function glare() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 120);
  gradient.addColorStop(0, '#fff3c4');
  gradient.addColorStop(1, '#000');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  return new CanvasTexture(canvas);
}

// Opacity of the reflection, strongest along the edge that touches the cover.
function fade() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createLinearGradient(0, canvas.height, 0, 0);
  gradient.addColorStop(0, '#474747');
  gradient.addColorStop(0.45, '#000');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return new CanvasTexture(canvas);
}

function setup(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return;
  }

  const scene = new Scene();
  // The same lens at every size; only the viewing distance changes.
  const view = new PerspectiveCamera((2 * Math.atan(1 / FOCAL) * 180) / Math.PI, 1, 0.1, 100);
  const plane = new PlaneGeometry(1, 1);
  const alphaMap = fade();
  const loader = new TextureLoader();
  // Its front face sits at the origin, so a cover turns about its own picture.
  const box = new BoxGeometry(1, 1, 1).translate(0, 0, -0.5);
  const see = { transparent: true, depthWrite: false };
  // Only the edges are lit; the pictures keep the Workshop colours.
  const lamp = new DirectionalLight(0xffe27a, 2.6);
  lamp.position.set(-2, 3, 2);
  scene.add(new AmbientLight(0x8d93b5, 1.1), lamp);
  const sheen = new Mesh(
    plane,
    new MeshBasicMaterial({ ...see, map: glare(), blending: AdditiveBlending }),
  );
  sheen.rotation.order = 'YXZ';
  sheen.renderOrder = 1;
  scene.add(sheen);

  const cover = () => {
    const front = new MeshBasicMaterial(see);
    const edge = new MeshLambertMaterial({ ...see, color: 0x59607f });
    // BoxGeometry's faces: right, left, top, bottom, front, back.
    const mesh = new Mesh(box, [edge, edge, edge, edge, front, edge]);
    mesh.rotation.order = 'YXZ';
    const mirror = new Mesh(plane, new MeshBasicMaterial({ ...see, side: DoubleSide, alphaMap }));
    scene.add(mesh, mirror);
    return { mesh, front, edge, mirror };
  };

  let length = 0;
  const cards: Card[] = [...root.querySelectorAll<HTMLAnchorElement>('[data-card]')].map((a) => {
    const img = a.querySelector('img')!;
    const width = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
    const card = {
      href: a.href,
      title: a.dataset.title!,
      game: a.dataset.game!,
      src: img.getAttribute('src')!,
      width,
      center: length + width / 2,
      ...cover(),
    };
    length += width + GAP;
    return card;
  });
  if (!cards.length) return;

  const title = root.querySelector<HTMLElement>('[data-shelf-title]')!;
  const game = root.querySelector<HTMLElement>('[data-shelf-game]')!;
  const count = root.querySelector<HTMLElement>('[data-shelf-count]')!;
  const open = root.querySelector<HTMLAnchorElement>('[data-shelf-open]')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let target = cards[0].center;
  // Starts a few covers back and rolls in once.
  let position = still.matches ? target : target - 5;
  let current = -1;
  let frame = 0;
  let previous = 0;
  let aspect = 1;
  let camera = 1;

  const wrap = (distance: number) => distance - length * Math.round(distance / length);
  const nearest = (at: number) =>
    cards.reduce((best, card, i) => (Math.abs(wrap(card.center - at)) < Math.abs(wrap(cards[best].center - at)) ? i : best), 0);

  function request() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function load(card: Card) {
    card.requested = true;
    loader.load(card.src, (texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      card.texture = texture;
      for (const material of [card.front, card.mirror.material]) {
        material.map = texture;
        material.needsUpdate = true;
      }
      request();
    });
  }

  // Where a card sits on the rack, from the viewer's current position.
  function place(card: Card) {
    const distance = wrap(card.center - position);
    const angle = distance / RADIUS;
    const scale = 1 + 0.1 * Math.max(0, 1 - Math.abs(distance) / 1.6);
    return {
      card,
      distance,
      angle,
      x: RADIUS * Math.sin(angle),
      z: RADIUS * (Math.cos(angle) - 1),
      width: card.width * scale,
      height: scale,
    };
  }

  const visible = () =>
    cards
      .map(place)
      .filter((p) => Math.abs(p.angle) < MAX_ANGLE)
      .sort((a, b) => Math.abs(b.distance) - Math.abs(a.distance));

  function draw() {
    for (const card of cards) card.mesh.visible = card.mirror.visible = false;
    sheen.visible = false;
    for (const p of visible()) {
      const { card } = p;
      if (!card.requested) load(card);
      const off = Math.min(1, Math.abs(p.angle) / MAX_ANGLE);
      const light = 1 - 0.7 * Math.min(1, off * 1.6);
      const opacity = 1 - Math.max(0, off - 0.75) * 4;
      // How much this cover is the one in the middle, from 0 to 1.
      const focus = Math.max(0, 1 - Math.abs(p.distance) / 1.2);
      // Every cover stands on the same floor, so the taller centre one grows upwards.
      const floor = LIFT - 0.5;
      card.mesh.visible = card.mirror.visible = true;
      card.mesh.position.set(p.x, floor + p.height / 2, p.z);
      card.mesh.rotation.set(-tilt.y * TILT.x * focus, p.angle + tilt.x * TILT.y * focus, 0);
      card.mesh.scale.set(p.width, p.height, DEPTH);
      card.mirror.position.set(p.x, floor - 0.015 - p.height / 2, p.z);
      card.mirror.rotation.y = p.angle;
      card.mirror.scale.set(p.width, -p.height, 1);
      for (const material of [card.front, card.mirror.material]) {
        if (card.texture) material.color.setRGB(light, light, light, SRGBColorSpace);
        else material.color.setHex(EMPTY);
        material.opacity = opacity;
      }
      // Edges dim with their picture, or they read as bright bars at the sides.
      card.edge.color.setHex(0x59607f).multiplyScalar(light * light);
      card.edge.opacity = opacity;
      if (focus > 0 && tilt.strength > 0.01) {
        sheen.visible = true;
        sheen.position.copy(card.mesh.position);
        sheen.rotation.copy(card.mesh.rotation);
        sheen.scale.set(p.width, p.height, 1);
        sheen.material.opacity = 0.18 * tilt.strength * focus;
        sheen.material.map!.offset.set(-tilt.x * 0.5, -tilt.y * 0.5);
      }
    }
    renderer.render(scene, view);
  }

  function caption() {
    const index = nearest(target);
    if (index === current) return;
    current = index;
    const card = cards[index];
    title.textContent = card.title;
    game.textContent = card.game;
    count.textContent = `${index + 1} / ${cards.length}`;
    open.href = card.href;
  }

  // Where the mouse is over the shelf (-1 to 1 each way), eased towards `aim`.
  const tilt = { x: 0, y: 0, strength: 0 };
  const aim = { x: 0, y: 0, strength: 0 };

  function follow(x: number, y: number, strength: number) {
    Object.assign(aim, { x, y, strength });
    request();
  }

  function tick(time: number) {
    frame = 0;
    const elapsed = previous ? Math.min(0.05, (time - previous) / 1000) : 1 / 60;
    previous = time;
    const delta = target - position;
    if (still.matches || Math.abs(delta) < 0.001) position = target;
    else position += delta * (1 - Math.exp(-elapsed * 8));
    let leaning = false;
    for (const key of ['x', 'y', 'strength'] as const) {
      const gap = aim[key] - tilt[key];
      if (Math.abs(gap) < 0.002) tilt[key] = aim[key];
      else {
        tilt[key] += gap * (1 - Math.exp(-elapsed * 10));
        leaning = true;
      }
    }
    draw();
    if (position !== target || leaning) request();
    else previous = 0;
  }

  function show(index: number) {
    const card = cards[(index + cards.length) % cards.length];
    target += wrap(card.center - target);
    caption();
    request();
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(width, height, false);
    aspect = width / height;
    // Far enough that a 16:9 cover also fits a narrow screen.
    camera = Math.max(FOCAL / 1.36, (16 / 9) * 1.1 * FOCAL / (2 * aspect * 0.84));
    view.aspect = aspect;
    view.position.z = camera;
    view.updateProjectionMatrix();
    request();
  }

  const raycaster = new Raycaster();
  const pointer = new Vector2();

  // Index of the card under a pointer. Meshes are where the last frame drew them.
  function hit(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    raycaster.setFromCamera(pointer, view);
    const [first] = raycaster.intersectObjects(cards.filter((card) => card.mesh.visible).map((card) => card.mesh));
    return first ? cards.findIndex((card) => card.mesh === first.object) : -1;
  }

  let drag: { id: number; x: number; from: number; moved: boolean; velocity: number; at: number } | null = null;

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    target = position;
    drag = { id: event.pointerId, x: event.clientX, from: position, moved: false, velocity: 0, at: event.timeStamp };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag || drag.id !== event.pointerId) {
      canvas.style.cursor = hit(event) < 0 ? 'grab' : 'pointer';
      if (event.pointerType !== 'touch' && !still.matches) {
        const bounds = canvas.getBoundingClientRect();
        follow(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          1 - ((event.clientY - bounds.top) / bounds.height) * 2,
          1,
        );
      }
      return;
    }
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (!drag.moved) return;
    canvas.style.cursor = 'grabbing';
    follow(0, 0, 0);
    const next = drag.from - (dx * 2 * camera) / (FOCAL * canvas.clientHeight);
    drag.velocity = (next - position) / Math.max(0.008, (event.timeStamp - drag.at) / 1000);
    drag.at = event.timeStamp;
    position = target = next;
    caption();
    request();
  });
  canvas.addEventListener('pointerup', (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const { moved, velocity, at } = drag;
    drag = null;
    canvas.style.cursor = 'grab';
    if (moved) {
      // A flick carries on; a drag that paused before release does not.
      const throwBy = event.timeStamp - at < 80 ? Math.max(-6, Math.min(6, velocity * 0.18)) : 0;
      show(nearest(position + throwBy));
      return;
    }
    const index = hit(event);
    if (index < 0) show(nearest(position));
    else if (index === nearest(position)) location.assign(cards[index].href);
    else show(index);
  });
  canvas.addEventListener('pointerleave', () => follow(0, 0, 0));
  canvas.addEventListener('pointercancel', () => {
    drag = null;
    show(nearest(position));
  });

  // Sideways scrolling turns the rack; vertical scrolling stays with the page.
  let settle = 0;
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      target += event.deltaX / 300;
      caption();
      request();
      clearTimeout(settle);
      settle = window.setTimeout(() => show(nearest(target)), 160);
    },
    { passive: false },
  );

  root.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    show(nearest(target) + step);
  });
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-shelf-step]'))
    button.addEventListener('click', () => show(nearest(target) + Number(button.dataset.shelfStep)));

  canvas.addEventListener('webglcontextlost', () => {
    root.classList.remove('is-3d');
  });

  root.classList.add('is-3d');
  new ResizeObserver(resize).observe(canvas);
  resize();
  caption();
}

export default setup;
