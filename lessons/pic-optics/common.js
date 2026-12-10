/* Shared tools for the Coupling optics part of the PIC shelf (pic-optics lessons).
   Gaussian beam q parameters and ABCD propagation (Kogelnik and Li 1966), Self's lens formula (1983),
   the Joyce and DeLoach (1984) overlap with axial offset, a Bessel J1 series, and a seeded random generator. */
const OPT = {};
OPT.col = { PC: "#D85A30", PB: "#378ADD", PT: "#1D9E75", PP: "#7F77DD", PA: "#BA7517" };
OPT.tx = (x, y, t, a, cls) => `<text class="${cls || "ts"}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
OPT.f = (v, d) => Number.isFinite(v) ? v.toFixed(d == null ? 2 : d) : "none";
/* complex helpers, z = [re, im] */
OPT.inv = ([a, b]) => { const m = a * a + b * b; return [a / m, -b / m]; };
/* q parameter of a beam with waist radius w0 at distance z past the waist (all lengths in the same unit, lambda in medium) */
OPT.q0 = (w0, lam) => [0, Math.PI * w0 * w0 / lam];
/* beam radius and wavefront radius from q */
OPT.wOf = (q, lam) => { const m = q[0] * q[0] + q[1] * q[1]; return Math.sqrt(lam * m / (Math.PI * q[1])); };
OPT.ROf = q => { const iq = OPT.inv(q); return Math.abs(iq[0]) < 1e-15 ? Infinity : 1 / iq[0]; };
OPT.prop = (q, d) => [q[0] + d, q[1]];
OPT.lens = (q, f) => { const iq = OPT.inv(q); return OPT.inv([iq[0] - 1 / f, iq[1]]); };
/* Self (1983): waist w0, zR, at distance s before a thin lens of focal length f. Returns the output waist and its distance after the lens. */
OPT.self = (w0, zR, s, f) => { const d = s - f, den = d * d + zR * zR, m = f / Math.sqrt(den); return { m, w: m * w0, s2: f + d * f * f / den }; };
/* Joyce and DeLoach (1984): two Gaussians with waist radii w1, w2 whose waists are a distance z apart along the axis (lambda in the medium) */
OPT.eta = (w1, w2, z, lam) => { const a = w1 / w2 + w2 / w1, b = lam * z / (Math.PI * w1 * w2); return 4 / (a * a + b * b); };
/* Bessel J1 by its power series, good to 1e-9 for |u| below 20 */
OPT.J1 = u => { let s = 0, t = u / 2; for (let m = 0; m < 60; m++) { s += t; t *= -(u * u / 4) / ((m + 1) * (m + 2)); } return s; };
OPT.airy = u => Math.abs(u) < 1e-9 ? 1 : 2 * OPT.J1(u) / u;
OPT.rng = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
OPT.gauss = r => { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
OPT.dB = x => 10 * Math.log10(Math.max(x, 1e-30));
OPT.ro = items => `<div class="readout">${items.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>`;
