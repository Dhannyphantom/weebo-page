/**
 * Sparse animated line scene that lives in the free space beside each exhibit.
 * Cheap on purpose: gradient strokes, no masks, transform-only motion, paused off-screen.
 * Seeded, so the server and the browser draw exactly the same picture.
 */
const rnd = (s: number) => {
  let x = s >>> 0 || 1;
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
};

const SPK = "M12 0C12.9 7.2 16.8 11.1 24 12 16.8 12.9 12.9 16.8 12 24 11.1 16.8 7.2 12.9 0 12 7.2 11.1 11.1 7.2 12 0Z";

export const scene = (id: string, i: number, ink = "#14181F") => {
  const r = rnd(i * 977 + 31);
  const u = id + i;
  const n = (v: number) => v.toFixed(0);
  const cs = [ink, "#38C6FF", "#FF4F9A"];
  const df = cs
    .map(
      (c, k) =>
        `<linearGradient id="gl${u}${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="440"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".28" stop-color="${c}"/><stop offset=".72" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`,
    )
    .join("");
  let ln = "";
  for (let k = 0; k < 5; k++) {
    const c = k % 3;
    const x0 = 30 + r() * 300;
    const dx = -(100 + r() * 110);
    const bd = (r() - 0.5) * 70;
    ln += `<path class="gl-l" d="M${n(x0)} -30Q${n(x0 + dx / 2 + bd)} 215 ${n(x0 + dx)} 470" pathLength="1" stroke="url(#gl${u}${c})" stroke-width="${(0.8 + r()).toFixed(1)}" opacity="${(c ? 0.6 + r() * 0.25 : 0.28 + r() * 0.14).toFixed(2)}" style="--dl:${(k * 0.14).toFixed(2)}s"/>`;
  }
  const cx = 130 + r() * 100;
  const cy = 170 + r() * 100;
  const rg = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(110 + r() * 30)}" fill="none" stroke="${ink}" stroke-width="1.2" stroke-dasharray="1.5 11" stroke-linecap="round" opacity=".35"/><g class="gl-r" style="--sp:${n(110 + r() * 40)}s"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(70 + r() * 18)}" fill="none" stroke="#38C6FF" stroke-width="1.5" stroke-dasharray="46 20 6 20" opacity=".5"/></g>`;
  let sp = "";
  let dt = "";
  for (let k = 0; k < 2; k++) {
    const x = 70 + r() * 220;
    const y = 90 + r() * 260;
    const s = 0.8 + r() * 0.6;
    sp += `<g transform="translate(${n(x)} ${n(y)}) scale(${s.toFixed(2)}) translate(-12 -12)"><g class="gl-s" style="--dl:-${(r() * 4).toFixed(1)}s;--t:${(6 + r() * 3).toFixed(1)}s"><path d="${SPK}" fill="#38C6FF" transform="translate(-1.6 -1.6)"/><path d="${SPK}" fill="#FF4F9A" transform="translate(1.6 1.6)"/><path d="${SPK}" fill="#C6FF3D" stroke="${ink}" stroke-width="1.1"/></g></g>`;
  }
  for (let k = 0; k < 3; k++) {
    dt += `<circle cx="${n(40 + r() * 280)}" cy="${n(60 + r() * 320)}" r="3.4" fill="#C6FF3D" stroke="${ink}" stroke-width="1.5"/>`;
  }
  return `<svg viewBox="0 0 360 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${df}</defs>${rg}${ln}${sp}${dt}</svg>`;
};
