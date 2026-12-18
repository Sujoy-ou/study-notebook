/* Shared tools for the glass core lecture series (gci-ectc lessons).
   Bessel functions (power series for J, Abramowitz and Stegun 9.8 polynomials for I and K),
   the LP01 and LP11 eigenvalue equations of a weakly guiding step index fiber (Gloge 1971),
   Marcuse's mode field fit (1977), Snyder's coupling coefficient for two parallel fibers (1972),
   Marcuse's bend loss formula (1976) and the Gaussian overlap formulas used for butt coupling. */
const GW = {};
GW.col = { PC: "#D85A30", PB: "#378ADD", PT: "#1D9E75", PP: "#7F77DD", PA: "#BA7517" };
GW.tx = (x, y, t, a, cls) => `<text class="${cls || "ts"}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
GW.f = (v, d) => Number.isFinite(v) ? v.toFixed(d == null ? 2 : d) : "none";
GW.dB = x => 10 * Math.log10(Math.max(x, 1e-300));
GW.ro = items => `<div class="readout">${items.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}</div>`;
GW.sci = (v, d) => { if (!Number.isFinite(v) || v === 0) return String(v); const e = Math.floor(Math.log10(Math.abs(v))); return (v / Math.pow(10, e)).toFixed(d == null ? 2 : d) + "×10^" + e; };
/* Eagle XG cladding index near 637 nm, a rounded value used across the series */
GW.N2 = 1.506;

/* ---------- Bessel functions ---------- */
GW.Jn = (n, u) => { let t = Math.pow(u / 2, n), s = 0; for (let k = 1; k <= n; k++) t /= k; for (let m = 0; m < 80; m++) { s += t; t *= -(u * u / 4) / ((m + 1) * (m + 1 + n)); if (Math.abs(t) < 1e-17 * Math.abs(s)) break; } return s; };
GW.J0 = u => GW.Jn(0, u);
GW.J1 = u => GW.Jn(1, u);
GW.I0 = x => { const t = (x / 3.75) ** 2; return 1 + t * (3.5156229 + t * (3.0899424 + t * (1.2067492 + t * (0.2659732 + t * (0.0360768 + t * 0.0045813))))); };
GW.I1 = x => { const t = (x / 3.75) ** 2; return x * (0.5 + t * (0.87890594 + t * (0.51498869 + t * (0.15084934 + t * (0.02658733 + t * (0.00301532 + t * 0.00032411)))))); };
GW.K0 = x => {
  if (x <= 2) { const y = x * x / 4; return -Math.log(x / 2) * GW.I0(x) - 0.57721566 + y * (0.42278420 + y * (0.23069756 + y * (0.03488590 + y * (0.00262698 + y * (0.00010750 + y * 0.00000740))))); }
  const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.00251540 + y * 0.00053208))))));
};
GW.K1 = x => {
  if (x <= 2) { const y = x * x / 4; return (x * Math.log(x / 2) * GW.I1(x) + 1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 + y * -0.00004686)))))) / x; }
  const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (0.23498619 + y * (-0.03655620 + y * (0.01504268 + y * (-0.00780353 + y * (0.00325614 + y * -0.00068245))))));
};
/* log K0 for large arguments, so tiny couplings can be plotted without underflow */
GW.lnK0 = x => { if (x <= 2) return Math.log(GW.K0(x)); const y = 2 / x; return -x - 0.5 * Math.log(x) + Math.log(1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.00251540 + y * 0.00053208)))))); };

/* ---------- weakly guiding step index fiber ---------- */
GW.bisect = (f, a, b) => { let fa = f(a); for (let i = 0; i < 90; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
/* NA from the relative contrast D = (n1 - n2) / n2 */
GW.NA = (D, n2) => { n2 = n2 || GW.N2; const n1 = n2 * (1 + D); return Math.sqrt(n1 * n1 - n2 * n2); };
GW.V = (a, lam, D, n2) => 2 * Math.PI * a / lam * GW.NA(D, n2);
/* LP01: U J1(U)/J0(U) = W K1(W)/K0(W), U in (0, min(V, 2.405)) */
GW.U01 = V => { const hi = Math.min(V, 2.404825) - 1e-9; return GW.bisect(U => { const W = Math.sqrt(V * V - U * U); return U * GW.J1(U) / GW.J0(U) - W * GW.K1(W) / GW.K0(W); }, 1e-7, hi); };
/* LP11: U J0(U)/J1(U) = -W K0(W)/K1(W), U in (2.405, min(V, 3.832)); null below cutoff */
GW.U11 = V => { if (V <= 2.404826) return null; const hi = Math.min(V, 3.831706) - 1e-9; return GW.bisect(U => { const W = Math.sqrt(Math.max(V * V - U * U, 1e-18)); return U * GW.J0(U) / GW.J1(U) + W * GW.K0(W) / GW.K1(W); }, 2.404826 + 1e-9, hi); };
/* normalized propagation constant b = W^2 / V^2 */
GW.b = (V, U) => 1 - (U * U) / (V * V);
/* Marcuse (1977): w / a for the Gaussian that best fits LP01 */
GW.marcuse = V => 0.65 + 1.619 * Math.pow(V, -1.5) + 2.879 * Math.pow(V, -6);
/* LP01 field at r / a, normalized to 1 on axis */
GW.lp01 = (V, U, x) => { const W = Math.sqrt(V * V - U * U); return x <= 1 ? GW.J0(U * x) : GW.J0(U) * GW.K0(W * x) / GW.K0(W); };
/* Snyder: coupling coefficient (per unit length of a) for two identical fibers, centre separation d */
GW.kappa = (a, lam, D, d, n2) => { const V = GW.V(a, lam, D, n2), U = GW.U01(V), W = Math.sqrt(V * V - U * U); return Math.sqrt(2 * D) / a * U * U / (V * V * V) * GW.K0(W * d / a) / (GW.K1(W) ** 2); };
GW.lnKappa = (a, lam, D, d, n2) => { const V = GW.V(a, lam, D, n2), U = GW.U01(V), W = Math.sqrt(V * V - U * U); return Math.log(Math.sqrt(2 * D) / a * U * U / (V * V * V) / (GW.K1(W) ** 2)) + GW.lnK0(W * d / a); };
/* smallest centre separation with kappa below a target (per µm) */
GW.pitch = (a, lam, D, kt, n2) => GW.bisect(d => GW.lnKappa(a, lam, D, d, n2) - Math.log(kt), 2 * a, 2000);
/* Marcuse (1976) bend loss of LP01 in dB per cm, lengths in µm */
GW.bendLoss = (R, a, lam, D, n2) => {
  n2 = n2 || GW.N2; const n1 = n2 * (1 + D), k = 2 * Math.PI / lam, V = GW.V(a, lam, D, n2), U = GW.U01(V), W = Math.sqrt(V * V - U * U);
  const beta = Math.sqrt((k * n1) ** 2 - (U / a) ** 2), g = W / a, kap = U / a;
  const alpha = Math.sqrt(Math.PI) * kap * kap * Math.exp(-2 * g ** 3 * R / (3 * beta * beta)) / (2 * Math.pow(g, 1.5) * V * V * Math.sqrt(R) * GW.K1(W) ** 2);
  return alpha * 4.343e4;
};

/* ---------- Gaussian overlaps (1/e² intensity radii) ---------- */
GW.size1 = (w1, w2) => 2 * w1 * w2 / (w1 * w1 + w2 * w2);
GW.offset1 = (w1, w2, d) => Math.exp(-2 * d * d / (w1 * w1 + w2 * w2));
GW.tilt1 = (w1, w2, th, lam, n) => { n = n || 1; return Math.exp(-2 * (Math.PI * n * th / lam) ** 2 * w1 * w1 * w2 * w2 / (w1 * w1 + w2 * w2)); };
GW.fresnel = (n1, n2) => ((n1 - n2) / (n1 + n2)) ** 2;

/* ---------- seeded random numbers for simulated measurements ---------- */
GW.rng = seed => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
GW.gauss = r => { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
