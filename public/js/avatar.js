// Original LINGUORA character: calm half-lidded eyes, asymmetric indigo bob, speech-bubble hair pin.
const SVG = `
<svg viewBox="0 0 200 200" role="img" aria-label="Karakter LINGUORA">
  <circle cx="100" cy="100" r="96" fill="#2a2756"/>
  <circle class="halo" cx="100" cy="100" r="96" fill="none" stroke-width="5"/>
  <path d="M44 112C34 54 68 28 104 30c38 1 62 28 56 78l8 44c-14 4-24 0-30-8l-78 2c-6 8-18 11-28 6z" fill="#3d3785"/>
  <path d="M62 200c2-28 18-40 38-40s36 12 38 40z" fill="#e9e6f7"/>
  <path d="M86 150h28v18c-8 8-20 8-28 0z" fill="#f2cdb9"/>
  <path d="M82 164c10 9 26 9 36 0l5 12c-14 10-32 10-46 0z" fill="#c9c3ea"/>
  <ellipse cx="100" cy="104" rx="44" ry="50" fill="#fbdccb"/>
  <path d="M52 100C50 56 76 40 104 42c30 1 48 22 46 56-18-6-30-20-36-36-12 22-34 34-62 38z" fill="#4a43a0"/>
  <path d="M114 62c6 16 18 30 36 36l-2-16c-12-4-22-12-28-26z" fill="#4fd1c5"/>
  <g class="blink"><g>
    <ellipse cx="82" cy="108" rx="9" ry="8" fill="#fff"/><ellipse cx="120" cy="108" rx="9" ry="8" fill="#fff"/>
    <g class="pupils"><circle cx="83" cy="110" r="5.5" fill="#2a2756"/><circle cx="119" cy="110" r="5.5" fill="#2a2756"/><circle cx="85" cy="108" r="1.6" fill="#fff"/><circle cx="121" cy="108" r="1.6" fill="#fff"/></g>
    <g class="lid"><path d="M71 106q11-8 22 0v-9H71zM109 106q11-8 22 0v-9h-22z" fill="#fbdccb"/><path d="M72 106q10-6 21 0M109 106q11-6 21 0" stroke="#2a2756" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
  </g></g>
  <path d="M72 94q10-3 20 0" stroke="#3d3785" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path class="brow-r" d="M110 94q10-3 20 0" stroke="#3d3785" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path class="mouth" d="M93 132h14" stroke="#9c4f56" stroke-width="3" stroke-linecap="round"/>
  <path class="smile" d="M91 130q10 7 20-3" stroke="#9c4f56" stroke-width="3" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth-open" cx="100" cy="133" rx="7" ry="6" fill="#9c4f56"/>
  <path d="M134 58h22a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4h-11l-7 6v-6h-4a4 4 0 0 1-4-4V62a4 4 0 0 1 4-4z" fill="#ff7a6b"/>
</svg>`;

export function createAvatar() {
  const box = document.createElement('div');
  box.innerHTML = SVG; // static markup only
  const svg = box.firstElementChild;
  svg.classList.add('avatar');
  let timer;
  return {
    node: svg,
    setState(state) { for (const s of ['listening', 'thinking', 'speaking']) svg.classList.toggle(s, s === state); },
    amuse() { svg.classList.add('amused'); clearTimeout(timer); timer = setTimeout(() => svg.classList.remove('amused'), 2500); },
  };
}
