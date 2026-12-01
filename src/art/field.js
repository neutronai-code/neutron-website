// A seeded, rippled toroidal shell. Compression of the angular samples creates
// visible filaments; an independent dust term loosens the outer silhouette.
export function sampleField() {
  let seed = 2026;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const points = [];
  for (let i = 0; i < 312; i++)
    for (let j = 0; j < 87; j++) {
      if (random() < 0.11) continue;
      let u = ((i + random() * 0.65) / 312) * Math.PI * 2,
        v = ((j + random() * 0.75) / 87) * Math.PI * 2;
      u +=
        0.031 * Math.sin(28 * u + v * 2 + Math.sin(3 * u - v)) +
        0.18 * Math.sin(v + 0.9 * Math.sin(2 * u));
      let dust = random() < 0.082 ? Math.pow(random(), 2) * 0.4 : 0;
      let r =
        0.445 +
        0.09 * Math.sin(2 * u - 0.7) +
        0.05 * Math.sin(3 * u + v) +
        0.022 * Math.cos(19 * u + 2 * v) +
        dust;
      let R = 1 + 0.09 * Math.sin(u * 3 - 0.8),
        cv = Math.cos(v),
        sv = Math.sin(v),
        cu = Math.cos(u),
        su = Math.sin(u);
      let x = (R + r * cv) * cu,
        y = (R + r * cv) * su,
        z = r * sv + 0.17 * Math.sin(2 * u + 0.65);
      let band =
        Math.sin(u + 0.66) * 0.98 +
        Math.sin(v - 0.4) * 0.54 +
        0.18 * Math.sin(3 * u + v);
      let shade = random(),
        color =
          band > 0.7
            ? shade > 0.35
              ? [229, 73, 26]
              : [249, 107, 43]
            : shade > 0.72
              ? [112, 116, 102]
              : shade > 0.29
                ? [46, 49, 43]
                : [18, 21, 18];
      points.push({
        x,
        y,
        z,
        nx: cv * cu,
        ny: cv * su,
        nz: sv,
        size: (0.64 + random() * 0.93) * (dust ? 0.72 : 1),
        color,
      });
    }
  return points.sort(
    (a, b) => a.z * 0.68 + a.y * 0.73 - (b.z * 0.68 + b.y * 0.73),
  );
}

// Write the whole field in a single canvas upload, rather than issuing a draw
// call for every particle. Coverage-weighted edges also work below one pixel.
export function renderField(points, buffer, w, h, time = 0, px = 0, py = 0) {
  buffer.fill(0);
  const tilt = 0.81 + 0.055 * Math.sin(time * 0.23) + py * 0.055,
    ct = Math.cos(tilt),
    st = Math.sin(tilt),
    a = -0.6 + 0.045 * Math.sin(time * 0.18) + px * 0.065,
    ca = Math.cos(a),
    sa = Math.sin(a),
    spin = 0.3 * Math.sin(time * 0.14),
    cr = Math.cos(spin),
    sr = Math.sin(spin),
    s = Math.min(w / 3.55, h / 2.96);
  for (const p of points) {
    const normal = (p.ny * cr + p.nx * sr) * st + p.nz * ct;
    if (normal < -0.1) continue;
    const yy = p.y * cr + p.x * sr,
      xx = p.x * cr - p.y * sr,
      yp = yy * ct - p.z * st;
    const x = w * 0.5 + (xx * ca - yp * sa) * s,
      y = h * 0.49 + (xx * sa + yp * ca) * s;
    const size = ((p.size * s) / 149) * (normal < 0.14 ? 0.85 : 1),
      xe = x + size,
      ye = y + size * 1.1;
    for (let row = Math.max(0, Math.floor(y)); row < ye && row < h; row++) {
      const coverageY = Math.min(ye, row + 1) - Math.max(y, row);
      for (let col = Math.max(0, Math.floor(x)); col < xe && col < w; col++) {
        const off = (row * w + col) * 4,
          alpha = coverageY * (Math.min(xe, col + 1) - Math.max(x, col));
        const oldAlpha = (buffer[off + 3] / 255) * (1 - alpha),
          sum = alpha + oldAlpha;
        for (let k = 0; k < 3; k++)
          buffer[off + k] =
            (p.color[k] * alpha + buffer[off + k] * oldAlpha) / sum;
        buffer[off + 3] = 255 * sum;
      }
    }
  }
}
