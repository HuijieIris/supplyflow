<script setup>
import { ref, useId } from 'vue';

const id = useId();
const scene = ref(null);
const sites = [
  { id: '01', x: 124, y: 157, scale: 1.06 },
  { id: '02', x: 380, y: 89, scale: .87 },
  { id: '03', x: 581, y: 183, scale: .93 },
];
const connections = [
  'M247 255 L279 275 L363 231',
  'M488 177 L523 198 L437 245',
  'M602 280 L535 319 L437 263',
];
const robotRoutes = [
  'M86 308 L178 357 L291 297 L277 289 L178 341 L101 299 Z',
  'M491 331 L546 361 L699 279 L685 271 L546 345 L505 323 Z',
];
const signals = [[90,263],[208,332],[298,151],[488,128],[690,226],[371,346],[306,313],[576,313],[736,285]];
const routeStyle = (path, duration, delay = 0) => ({
  '--route': `path("${path}")`, '--cycle': duration + 's', '--delay': delay + 's',
});

function move(event) {
  if (event.pointerType !== 'mouse' || !scene.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  scene.value.style.setProperty('--pan-x', ((event.clientX - rect.left) / rect.width - .5) * 12 + 'px');
  scene.value.style.setProperty('--pan-y', ((event.clientY - rect.top) / rect.height - .5) * 9 + 'px');
}
function reset() {
  scene.value?.style.removeProperty('--pan-x');
  scene.value?.style.removeProperty('--pan-y');
}
</script>

<template>
  <div class="warehouse-stage" @pointermove="move" @pointerleave="reset" aria-hidden="true">
    <svg ref="scene" class="warehouse-illustration" viewBox="0 0 790 436" fill="none">
      <defs>
        <linearGradient :id="id + '-floor'" x2=".85" y2="1">
          <stop stop-color="#162d48" /><stop offset="1" stop-color="#0a1a2d" />
        </linearGradient>
        <linearGradient :id="id + '-wall'" x2=".8" y2="1">
          <stop stop-color="#345d82" stop-opacity=".84" /><stop offset="1" stop-color="#17314e" stop-opacity=".96" />
        </linearGradient>
        <linearGradient :id="id + '-glass'" x2="0" y2="1">
          <stop stop-color="#2a537c" stop-opacity=".87" /><stop offset="1" stop-color="#102138" stop-opacity=".92" />
        </linearGradient>
        <linearGradient :id="id + '-scan'" x2="0" y2="1">
          <stop stop-color="#8cc9ff" stop-opacity="0" /><stop offset=".52" stop-color="#8cc9ff" stop-opacity=".6" /><stop offset="1" stop-color="#8cc9ff" stop-opacity="0" />
        </linearGradient>
        <clipPath :id="id + '-facade'"><path d="M0 22 75 64v78L0 100zM75 64l88-48v78l-88 48z" /></clipPath>
        <g :id="id + '-parcel'">
          <path d="m-9 0 9-5 10 5-10 6z" fill="#9bbdd9" />
          <path d="M-9 0v8l9 5V6z" fill="#284d74" />
          <path d="M0 6 10 0v8L0 13z" fill="#426d92" />
        </g>
        <g :id="id + '-agv'">
          <ellipse cy="8" rx="20" ry="7" fill="#050d19" fill-opacity=".6" />
          <path d="m-19-1 18-10 21 11-18 11z" fill="#b6d5f1" stroke="#d4ebff" stroke-width=".7" />
          <path d="M-19-1v9l21 12v-9z" fill="#264b73" />
          <path d="m2 11 18-11v9L2 20z" fill="#4477a2" />
          <path d="m7 13 8-4" stroke="#a7dbff" stroke-width="2" stroke-linecap="round" />
          <path d="m-9-1 8-5 9 5-8 5z" fill="#487caf" />
        </g>
        <g :id="id + '-warehouse'">
          <path d="m-30 97 121-66 108 58-123 72z" fill="#0c2137" stroke="#32516e" />
          <path d="M-30 97v8l106 64v-8zM76 161l123-72v8L76 169z" fill="#112a44" stroke="#254968" />
          <path d="M0 22 75 64v78L0 100z" :fill="'url(#' + id + '-wall)'" stroke="#6389a8" />
          <path d="M75 64l88-48v78l-88 48z" :fill="'url(#' + id + '-glass)'" stroke="#628db4" />
          <path d="M0 22 86-25l77 41-88 48z" fill="#234665" stroke="#81a8ca" />
          <path d="m13 23 73-40 62 33-74 40z" fill="#18334e" stroke="#486d8c" />
          <path d="m30 23 56-31 45 24-56 31z" fill="#315b7b" stroke="#648cab" />
          <path d="M44 15l45 24m-30-32 45 24m-29-32 44 24" stroke="#173a57" />
          <path d="M6 40 69 75m-63-21 63 35m-63-21 63 35M18 33v74m17-64v74m18-64v74" stroke="#537b9f" stroke-opacity=".7" />
          <path d="m15 83 15 9v23l-15-8zm22 12 17 9v23l-17-9z" fill="#09192b" stroke="#7095b6" />
          <path d="m83 73 70-38m-70 54 70-38m-70 54 70-38m-70 54 70-38M83 73v48m18-58v48m17-57v47m18-57v47m17-56v47" stroke="#78a6ca" stroke-opacity=".78" />
          <path d="m88 80 8-4v8l-8 4zm19 5 7-4v8l-7 4zm17-26 7-4v8l-7 4zm17 7 7-4v8l-7 4zm-53 46 8-4v8l-8 4zm36-19 7-4v8l-7 4z" fill="#81b9e1" fill-opacity=".76" />
          <path d="M0 22 75 64l88-48" stroke="#a1c4df" stroke-opacity=".7" />
        </g>
      </defs>

      <!-- Perspective grid and raised site platforms -->
      <path d="M20 242 378 42l392 201-376 179z" :fill="'url(#' + id + '-floor)'" stroke="#416180" />
      <path d="M20 242v9l374 180v-9zm374 180 376-179v9L394 431z" fill="#102139" stroke="#27415d" />
      <path d="m70 265 359-195M123 290 483 98M177 316l363-189M232 343l366-187M286 370l365-187M342 397l368-184M76 211l374 184M132 179l375 188M187 148l380 190M245 116l381 193M303 84l387 194" stroke="#496684" stroke-opacity=".32" />
      <circle v-for="([x,y], index) in signals" :key="x" :cx="x" :cy="y" r="2" fill="#8cc9ff" class="logistics-particle" :style="{ '--cycle': (7 + index * .8) + 's', '--delay': (-index * 1.3) + 's' }" />

      <path v-for="path in robotRoutes" :key="path" :d="path" stroke="#6a87a4" stroke-opacity=".35" stroke-dasharray="3 6" />
      <g v-for="(path, index) in connections" :key="path">
        <path :d="path" stroke="#428ed4" stroke-width="7" stroke-opacity=".12" />
        <path :d="path" stroke="#6ab0f2" stroke-width="1.4" stroke-opacity=".75" />
        <circle v-for="n in 2" :key="n" r="3" fill="#b1dcff" class="logistics-traveler logistics-signal"
          :style="routeStyle(path, 4.9 + index * 1.65, -n * 2 - index)" />
      </g>

      <g v-for="site in sites" :key="site.id" :transform="`translate(${site.x} ${site.y}) scale(${site.scale})`">
        <use :href="'#' + id + '-warehouse'" />
        <g :clip-path="'url(#' + id + '-facade)'">
          <rect x="-2" y="8" width="167" height="23" :fill="'url(#' + id + '-scan)'" class="logistics-scan"
            :style="{ '--cycle': (8 + Number(site.id) * 2.3) + 's', '--delay': (-Number(site.id) * 2.1) + 's' }" />
        </g>
        <g v-if="site.id === '02'" transform="translate(98 129)">
          <path d="m0 0 22-12 31 17-22 12z" fill="#244968" stroke="#719ac0" />
          <path d="m0 0v14l31 17V17m0 14 22-12V5" stroke="#719ac0" />
          <path d="m6-2 27 15m-21-19 27 15m-21-19 27 15" stroke="#9fbedb" stroke-opacity=".8" />
          <path d="m10 6 15 8m12 0 10-6" stroke="#9fbedb" />
        </g>
        <g v-else-if="site.id === '03'" transform="translate(-4 98)">
          <path d="m-18 12 34-18 35 19-34 19z" fill="#244460" stroke="#6e93b6" />
          <path d="m-18 12v6l35 20 34-19v-6M17 32v6" stroke="#527c9e" />
          <path d="m-8 12 24-13 26 14-24 13z" stroke="#96b8d5" stroke-dasharray="3 3" />
        </g>
        <circle cx="-10" cy="111" r="3" fill="#92bfe6" />
      </g>

      <!-- Conveyor and sorting spur -->
      <path d="m322 282 113 61 101-54-9-5-92 49-111-59z" fill="#3c6284" stroke="#729ac0" />
      <path d="M323 278 435 338 528 287" stroke="#b1cbe0" stroke-opacity=".6" stroke-dasharray="1 5" stroke-width="5" />
      <path d="m435 337 52 29 53-29" stroke="#496e8e" stroke-width="7" />
      <path d="m435 337 52 29 53-29" stroke="#9cbdda" stroke-opacity=".6" stroke-dasharray="1 5" stroke-width="4" />
      <use v-for="n in 4" :key="n" :href="'#' + id + '-parcel'" class="logistics-traveler logistics-cargo"
        :style="routeStyle('M322 271 L435 331 L529 280', 10.4, -n * 2.6)" />
      <use :href="'#' + id + '-parcel'" x="380" y="300" class="logistics-static" />
      <use :href="'#' + id + '-parcel'" x="473" y="312" class="logistics-static" />
      <use v-for="(path, index) in robotRoutes" :key="path" :href="'#' + id + '-agv'" class="logistics-traveler"
        :style="routeStyle(path, 25 + index * 9, -5 - index * 12)" />
      <use :href="'#' + id + '-agv'" x="160" y="344" class="logistics-static" />
      <use :href="'#' + id + '-agv'" x="650" y="299" class="logistics-static" />

      <!-- AI dispatch hub -->
      <g transform="translate(398 245)">
        <ellipse rx="57" ry="29" stroke="#77bbfc" class="logistics-pulse" style="--cycle: 5.6s; --delay: -1.5s" />
        <ellipse rx="57" ry="29" stroke="#77bbfc" class="logistics-pulse" style="--cycle: 5.6s; --delay: -4.3s" />
        <path d="m-51 1 51-28L51 1 0 30z" fill="#143451" stroke="#6da7d9" />
        <path d="M-51 1v8L0 39v-9zm51 29L51 1v8L0 39z" fill="#224b72" stroke="#587fa3" />
        <path d="m-28-4 28-15L28-4 0 12z" fill="#669ed0" stroke="#b0d9fb" />
        <path d="M-28-4v9L0 21v-9zm28 16L28-4v9L0 21z" fill="#376f9d" stroke="#78a9d1" />
      </g>

      <!-- Decorative telemetry, deliberately without operational values -->
      <g transform="translate(33 92)">
        <path d="M125 62l32 23v32" stroke="#537b9c" stroke-dasharray="3 4" />
        <rect width="139" height="69" rx="7" :fill="'url(#' + id + '-glass)'" stroke="#658db1" />
        <circle cx="12" cy="14" r="3" fill="#8dbfe5" /><text x="22" y="18" class="logistics-label">设备监测</text>
        <path d="M12 31h114M12 45h114M12 59h114" stroke="#7090af" stroke-opacity=".28" />
        <path d="m12 54 17-10 15 5 17-15 16 8 17-10 14 5 18-8" stroke="#9acaff" stroke-width="1.6" class="logistics-chart-line" />
      </g>
      <g transform="translate(618 94)">
        <path d="M19 65 3 84v25" stroke="#537b9c" stroke-dasharray="3 4" />
        <rect width="137" height="69" rx="7" :fill="'url(#' + id + '-glass)'" stroke="#658db1" />
        <circle cx="12" cy="14" r="3" fill="#8dbfe5" /><text x="22" y="18" class="logistics-label">园区协同</text>
        <path d="M13 56h111" stroke="#7797b5" stroke-opacity=".5" />
        <rect v-for="(height, index) in [12,20,16,25,21,29,24]" :key="index" :x="15 + index * 15"
          :y="55 - height" width="8" :height="height" rx="1.5" fill="#7eb4e5" class="logistics-chart-bar"
          :style="{ '--cycle': (3 + index * .59) + 's', '--delay': (-index * .78) + 's' }" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.warehouse-stage { display: grid; place-items: center; width: 100%; min-width: 0; }
.warehouse-illustration {
  display: block;
  width: min(100%, 880px);
  height: auto;
  max-height: 52vh;
  margin: 0;
  transform: translate3d(var(--pan-x, 0), var(--pan-y, 0), 0);
  transition: transform .45s cubic-bezier(.2,.7,.3,1);
}
.logistics-traveler { offset-path: var(--route); offset-rotate: 0deg; offset-anchor: 0 0; animation: logistics-travel var(--cycle) var(--delay) linear infinite; }
.logistics-cargo { animation-name: logistics-conveyor; }
.logistics-signal { animation-name: logistics-data; }
.logistics-static { display: none; }
.logistics-pulse { transform-origin: center; transform-box: fill-box; animation: logistics-pulse var(--cycle) var(--delay) ease-out infinite; }
.logistics-scan { animation: logistics-scan var(--cycle) var(--delay) ease-in-out infinite; }
.logistics-particle { animation: logistics-particle var(--cycle) var(--delay) ease-in-out infinite; }
.logistics-chart-bar { transform-origin: center bottom; transform-box: fill-box; animation: logistics-bars var(--cycle) var(--delay) ease-in-out infinite alternate; }
.logistics-chart-line { transform-origin: center bottom; transform-box: fill-box; animation: logistics-bars 7.2s ease-in-out infinite alternate; }
@keyframes logistics-travel { to { offset-distance: 100%; } }
@keyframes logistics-conveyor { 0% { opacity: 0; } 5%, 94% { opacity: 1; } 100% { opacity: 0; offset-distance: 100%; } }
@keyframes logistics-data { 0% { opacity: 0; } 12%, 83% { opacity: .92; } 100% { opacity: 0; offset-distance: 100%; } }
@keyframes logistics-pulse { from { opacity: .3; transform: scale(.75); } to { opacity: 0; transform: scale(1.65); } }
@keyframes logistics-scan {
  0%, 24% { opacity: 0; transform: translateY(-18px); }
  33% { opacity: .55; }
  64%, 100% { opacity: 0; transform: translateY(128px); }
}
@keyframes logistics-particle { 0%, 100% { opacity: .16; } 55% { opacity: .75; transform: translate(3px, -5px); } }
@keyframes logistics-bars { from { transform: scaleY(.78); opacity: .65; } to { transform: scaleY(1); opacity: .95; } }
@media (min-width: 1100px) {
  .warehouse-stage { width: calc(100% + min(7vw, 110px)); margin-inline: calc(min(7vw, 110px) / -2); }
}
@media (max-width: 700px) { .warehouse-illustration { max-height: none; } }
@media (prefers-reduced-motion: reduce) {
  .warehouse-illustration { transform: none; transition: none; }
  .warehouse-illustration * { animation: none; }
  .logistics-traveler, .logistics-scan, .logistics-pulse { display: none; }
  .logistics-static { display: block; }
}
</style>
