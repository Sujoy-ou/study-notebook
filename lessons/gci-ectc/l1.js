(function () {
/* Glass core lecture 1: weakly guiding waveguides. Every curve comes from the LP mode equations in common.js. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l1", title: "Weakly guiding waveguides: V number, single mode and mode field diameter", short: "1. Weak guidance and the V number",
labels: { note: "Check yourself" },
big: String.raw`A laser written waveguide in glass is a fiber in disguise. The core is only about 0.15 percent denser in index than the glass around it, so light is guided very gently. The ray picture says such a guide accepts light only within a few degrees. The wave picture says the whole story is carried by one number, the V number, which mixes the core size, the wavelength and the index contrast. Below V = 2.405 the guide carries one mode, and the size of that mode, the mode field diameter, follows from V by Marcuse's formula. That is the theory behind Fig. 6a of the paper, and it tells you why a 0.15 percent guide has a mode near 10 µm while a silicon wire has one near 0.5 µm.`,
bridge: String.raw`This lecture opens the series on the ECTC 2026 paper by Mojumder, Guo, Li and Swaminathan (Penn State). The step index fiber theory follows Gloge (1971), Snyder and Love (1983) and Okamoto Ch. 3. Mode solving in general is in FDTD Chapter 6, and the strongly guiding silicon case is in PIC Part 1 Lesson 2. Paper numbers: 637 nm, about 0.15 percent index change, mode about 9 by 13 µm. The cladding index 1.506 for Eagle XG near 637 nm is a rounded value, not from the paper.`,
cards: [

{s: "1. Acceptance angle", t: "Total internal reflection with a tiny index step",
intu: String.raw`Start with rays. A ray inside the core is trapped if it hits the core wall beyond the critical angle. With a strong step, like silicon in oxide, almost every ray is trapped. With a 0.15 percent step the critical angle is within a few degrees of grazing, so only rays travelling almost parallel to the axis are guided. Outside the glass, that cone is the numerical aperture. Drag the contrast and watch the cone. At the paper's value the guide accepts light only within about 4.7 degrees of the axis, which already tells you a focused beam must be slow and wide to couple in.`,
eq: String.raw`\[ \Delta = \frac{n_1 - n_2}{n_2}, \qquad \mathrm{NA} = \sqrt{n_1^2 - n_2^2} \approx n_2\sqrt{2\Delta}, \qquad \sin\theta_{\max} = \mathrm{NA} \]`,
sym: [[String.raw`\(n_1, n_2\)`, "core and cladding index"], [String.raw`\(\Delta\)`, "relative index contrast, the paper's 0.15 percent"], ["NA", "numerical aperture, the sine of the largest accepted angle in air"], [String.raw`\(\theta_{\max}\)`, "acceptance half angle in air"]],
how: [String.raw`Total internal reflection needs the internal angle to the wall to exceed \(\theta_c = \arcsin(n_2/n_1)\).`, String.raw`Translate that to the angle with the axis inside the core, \(90^\circ - \theta_c\), and refract it out through the end face with Snell's law.`, String.raw`The result is \(\sin\theta_{\max} = \sqrt{n_1^2 - n_2^2}\). For small \(\Delta\), \(n_1^2 - n_2^2 \approx 2 n_2^2\Delta\).`],
say: String.raw`The numerical aperture of a weakly guiding waveguide is n2 times the square root of two delta, so a 0.15 percent contrast accepts light only within about 5 degrees.`,
num: String.raw`\(n_2 = 1.506\), \(\Delta = 0.15\%\): \(\mathrm{NA} = 0.083\), half angle 4.7°. A silicon wire in oxide (3.48 and 1.44) has NA above 1, so in principle it accepts every ray.`,
note: String.raw`The paper reports the index change as "about 0.15 percent". Is that \(\Delta n / n\) or \(\Delta n\) itself? Work out NA both ways and decide whether the difference matters for the conclusions.`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Contrast Δ (%)", 0.01, 2, 0.01, 0.15) + `<div id="ro"></div>`;
  const u = () => {
    const D = +$("D").value / 100; $("Dv").textContent = (D * 100).toFixed(2) + " %";
    const n1 = GW.N2 * (1 + D), NA = GW.NA(D), th = Math.asin(Math.min(NA, 1)), thc = Math.asin(GW.N2 / n1), inside = Math.PI / 2 - thc;
    let s = `<rect x="200" y="90" width="440" height="60" fill="${PB}" fill-opacity="0.18" stroke="${PB}"/>` + `<rect x="200" y="30" width="440" height="180" fill="none" stroke="var(--b)"/>`;
    s += tx(420, 84, "core n1", "middle") + tx(420, 46, "cladding n2 = 1.506", "middle");
    const L = 170, ang = Math.min(th, 0.6);
    s += `<path d="M200 120 L${200 - L * Math.cos(ang)} ${120 - L * Math.sin(ang)} L${200 - L * Math.cos(ang)} ${120 + L * Math.sin(ang)} Z" fill="${PC}" fill-opacity="0.2" stroke="${PC}"/>`;
    const step = 30 / Math.tan(Math.max(inside, 0.004)); let x = 200, y = 120, dir = -1, d = `M200 120`;
    while (x < 640) { const nx = Math.min(640, x + (dir < 0 ? (y - 90) : (150 - y)) / Math.tan(Math.max(inside, 0.004))); const ny = dir < 0 ? 90 : 150; if (nx >= 640) { const fr = (640 - x) / (nx - x); d += ` L640 ${y + (ny - y) * fr}`; break; } d += ` L${nx.toFixed(1)} ${ny}`; x = nx; y = ny; dir = -dir; }
    s += `<path d="${d}" fill="none" stroke="${PC}" stroke-width="2"/>` + tx(110, 226, `acceptance cone ±${f2(th * 180 / Math.PI, 1)}° (drawn up to 34°)`, "middle");
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = GW.ro([["n1", f2(n1, 4)], ["NA", f2(NA, 3)], ["half angle in air", f2(th * 180 / Math.PI, 2) + "°"], ["ray angle inside core", f2(inside * 180 / Math.PI, 2) + "°"]]);
  };
  $("D").oninput = u; u();
}},

{s: "2. V number", t: "The V number and the single mode condition",
intu: String.raw`Rays are only a cartoon. The real fields are modes, solutions of the wave equation that keep their shape as they travel. For a round core with a small step, the modes are the LP modes, and every one of them depends on a single number, V. The plot shows the normalized propagation constant b of LP01 and LP11 against V. b = 0 means the mode sits at the cladding index and is about to escape, b = 1 means it sits at the core index. LP11 appears at V = 2.405, the first zero of J0. Below that, only LP01 is guided. Drag the core radius and the wavelength and watch the operating point move.`,
eq: String.raw`\[ V = \frac{2\pi a}{\lambda}\,\mathrm{NA}, \qquad \text{LP}_{01}:\ \frac{U J_1(U)}{J_0(U)} = \frac{W K_1(W)}{K_0(W)}, \qquad U^2 + W^2 = V^2, \qquad b = \frac{W^2}{V^2} \approx \frac{n_{\mathrm{eff}} - n_2}{n_1 - n_2} \]`,
sym: [[String.raw`\(a\)`, "core radius"], [String.raw`\(V\)`, "normalized frequency"], [String.raw`\(U, W\)`, "transverse wavenumbers in the core and the decay rate in the cladding, both times a"], [String.raw`\(J_l, K_l\)`, "Bessel function and modified Bessel function of the second kind"], [String.raw`\(b\)`, "normalized propagation constant, between 0 and 1"], [String.raw`\(n_{\mathrm{eff}}\)`, "effective index of the mode"]],
how: [String.raw`In the weak guidance limit each field component obeys the scalar Helmholtz equation \(\nabla_t^2\psi + (k^2 n^2 - \beta^2)\psi = 0\).`, String.raw`In the core the solution that stays finite on axis is \(J_l(Ur/a)\). In the cladding the one that decays is \(K_l(Wr/a)\).`, "Match the field and its radial slope at r = a. Dividing one condition by the other gives the eigenvalue equation.", String.raw`LP11 reaches cutoff, \(W \to 0\), when \(J_0(V) = 0\), so the guide is single mode for \(V \lt 2.405\).`],
say: String.raw`A weakly guiding round core is single mode when V, which is 2 pi a over lambda times NA, is below 2.405, the first zero of J0.`,
num: String.raw`At 637 nm and 0.15 percent, \(V = 2.405\) at \(a = 2.95\) µm. At 1310 nm the same contrast allows \(a = 6.1\) µm. At 450 nm only 2.1 µm.`,
note: String.raw`If you keep the core fixed and move from 637 nm to 450 nm, does the guide stay single mode? What happens at 1310 nm?`,
r(fig, ctl) {
  ctl.innerHTML = sl("a", "Core radius a (µm)", 0.5, 8, 0.05, 2.5) + sl("D", "Contrast Δ (%)", 0.05, 1, 0.01, 0.15) + btns([["0.45", "450 nm"], ["0.637", "637 nm"], ["1.31", "1310 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.637; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.637");
  const Vs = range(0.6, 5, 120), b01 = Vs.map(V => GW.b(V, GW.U01(V))), b11 = Vs.map(V => { const U = GW.U11(V); return U == null ? NaN : GW.b(V, U); });
  const u = () => {
    const a = +$("a").value, D = +$("D").value / 100; $("av").textContent = a.toFixed(2) + " µm"; $("Dv").textContent = (D * 100).toFixed(2) + " %";
    const V = GW.V(a, lam, D), x0 = 70, y0 = 24, w = 540, h = 190;
    let s = C3.frame(x0, y0, w, h, 0.6, 5, 0, 1, [1, 2, 2.405, 3, 4, 5], [0, 0.25, 0.5, 0.75, 1], "V number", "b", v => v === 2.405 ? "2.405" : v.toFixed(0), v => v.toFixed(2));
    const X = C3.X(x0, w, 0.6, 5);
    s += `<rect x="${X(0.6)}" y="${y0}" width="${X(2.405) - X(0.6)}" height="${h}" fill="${PT}" fill-opacity="0.08"/>` + tx(X(1.5), y0 + 16, "single mode", "middle");
    s += plot(x0, y0, w, h, Vs, b01, 0.6, 5, 0, 1, PC, 2.6) + plot(x0, y0, w, h, Vs.filter((v, i) => isFinite(b11[i])), b11.filter(isFinite), 0.6, 5, 0, 1, PB, 2.6);
    if (V > 0.6 && V < 5) { const bb = GW.b(V, GW.U01(V)); s += `<line x1="${X(V)}" x2="${X(V)}" y1="${y0}" y2="${y0 + h}" stroke="${PA}" stroke-dasharray="4 3"/><circle cx="${X(V)}" cy="${C3.Y(y0, h, 0, 1)(bb)}" r="6" fill="${PA}"/>`; }
    s += C3.legend(x0 + 300, y0 + h - 12, [["LP01", PC], ["LP11", PB]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    const U = V > 0.3 ? GW.U01(V) : NaN, bb = GW.b(V, U), neff = GW.N2 + bb * GW.N2 * D;
    $("ro").innerHTML = GW.ro([["V", f2(V, 3)], ["modes", V < 2.405 ? "LP01 only" : V < 3.832 ? "LP01 and LP11" : "three or more"], ["b of LP01", f2(bb, 3)], ["n_eff − n2", GW.sci(neff - GW.N2, 2)]]);
  };
  ["a", "D"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Mode field", t: "The LP01 field and its Gaussian fit",
intu: String.raw`The LP01 field is a Bessel J0 inside the core and a decaying K0 outside. It looks almost exactly like a Gaussian, so engineers describe it with one number, the mode field diameter, the 1/e² intensity diameter of the best fitting Gaussian. The surprising part is how MFD depends on V. At large V the mode is pulled into the core. As V falls, the field leaks into the cladding and the mode grows, even though the core is shrinking. So there is a smallest possible single mode spot, and for a fixed contrast it sits near V = 1.9, a little below cutoff. Drag V and compare the exact field with Marcuse's Gaussian.`,
eq: String.raw`\[ \frac{w}{a} \approx 0.65 + \frac{1.619}{V^{3/2}} + \frac{2.879}{V^{6}}, \qquad \mathrm{MFD} = 2w \]<div class="eqnote">Marcuse (1977), good to about 1 percent for 1.2 &lt; V &lt; 2.4</div>`,
sym: [[String.raw`\(w\)`, "1/e² intensity radius of the fitted Gaussian, so 1/e field radius"], [String.raw`\(a\)`, "core radius"], ["MFD", "mode field diameter"]],
how: [String.raw`Inside, \(\psi = J_0(Ur/a)\). Outside, \(\psi = J_0(U)K_0(Wr/a)/K_0(W)\), so the field is continuous at r = a.`, String.raw`Choose the Gaussian \(e^{-r^2/w^2}\) that maximizes the overlap with \(\psi\). That is the definition of the Gaussian mode field radius.`, String.raw`Marcuse fitted the optimum \(w/a\) against V with the three term formula.`, String.raw`Since \(a = V\lambda/(2\pi\,\mathrm{NA})\), the MFD is \(\lambda/\mathrm{NA}\) times a function of V only. Halve the contrast and the mode grows by \(\sqrt{2}\).`],
say: String.raw`The LP01 mode is close to a Gaussian whose radius over the core radius depends only on V, and it grows when V drops because more of the field sits in the cladding.`,
num: String.raw`At \(V = 2.405\), \(w/a = 1.10\). At 637 nm and 0.15 percent that is an MFD of 6.5 µm from a 2.95 µm radius core. At \(V = 1.5\), \(w/a = 1.78\), and the MFD is 6.6 µm from a core of only 1.84 µm radius.`,
note: String.raw`Why does a smaller core give a bigger mode when V is small? Explain it with the decay rate \(W/a\) in the cladding.`,
r(fig, ctl) {
  ctl.innerHTML = sl("V", "V number", 0.9, 3.5, 0.01, 2.0) + `<div id="ro"></div>`;
  const u = () => {
    const V = +$("V").value; $("Vv").textContent = V.toFixed(2);
    const U = GW.U01(V), wa = GW.marcuse(V), xs = range(0, 4, 241), ex = xs.map(x => GW.lp01(V, U, x)), ga = xs.map(x => Math.exp(-((x / wa) ** 2)));
    const x0 = 70, y0 = 24, w = 540, h = 190, X = C3.X(x0, w, 0, 4);
    let s = C3.frame(x0, y0, w, h, 0, 4, 0, 1, [0, 1, 2, 3, 4], [0, 0.5, 1], "r / a", "field, 1 on axis", v => v.toFixed(0), v => v.toFixed(1));
    s += `<rect x="${X(0)}" y="${y0}" width="${X(1) - X(0)}" height="${h}" fill="${PB}" fill-opacity="0.12"/>` + tx(X(0.5), y0 + 16, "core", "middle");
    s += plot(x0, y0, w, h, xs, ex, 0, 4, 0, 1, PC, 2.6) + plot(x0, y0, w, h, xs, ga, 0, 4, 0, 1, PP, 2, "5 4");
    s += `<line x1="${X(wa)}" x2="${X(wa)}" y1="${y0}" y2="${y0 + h}" stroke="${PT}" stroke-dasharray="3 3"/>` + tx(X(wa) + 4, y0 + 34, "w / a");
    s += C3.legend(x0 + 260, y0 + 18, [["exact LP01", PC], ["Marcuse Gaussian", PP, "5 4"]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    let num = 0, den = 0; for (let i = 0; i < xs.length; i++) { const r = xs[i]; num += ex[i] * ga[i] * r; den += ex[i] * ex[i] * r; }
    let gg = 0; for (let i = 0; i < xs.length; i++) gg += ga[i] * ga[i] * xs[i];
    const W = Math.sqrt(V * V - U * U), core = (() => { let c = 0, t = 0; for (let i = 0; i < xs.length; i++) { const p = ex[i] * ex[i] * xs[i]; t += p; if (xs[i] <= 1) c += p; } return c / t; })();
    $("ro").innerHTML = GW.ro([["w / a", f2(wa, 3)], ["overlap with Gaussian", f2(100 * num * num / (den * gg), 2) + " %"], ["power in core", f2(100 * core, 1) + " %"], ["cladding decay W", f2(W, 3)]]);
  };
  $("V").oninput = u; u();
}},

{s: "4. Smallest SM spot", t: "The smallest single mode spot against index contrast",
intu: String.raw`Put cards 2 and 3 together. For a given contrast, the core radius is proportional to V, and the mode radius is the core radius times Marcuse's factor. The product \(V\cdot w/a\) has its minimum near V = 1.9, inside the single mode range, and it is only 5 percent higher at cutoff. So the smallest single mode MFD scales as \(\lambda/\mathrm{NA}\), which is \(\lambda/\sqrt{\Delta}\). This is the analytic curve behind Fig. 6a of the paper. The plot shows it for the three wavelengths the paper uses, on log axes. Move the marker to read off numbers. The lesson is plain: a laser written guide at 0.15 percent can never have a single mode spot much below 6 µm at 637 nm, and every factor of four in contrast halves it.`,
eq: String.raw`\[ \mathrm{MFD} = \frac{\lambda}{\pi\,\mathrm{NA}}\; V\,\frac{w}{a}(V), \qquad \mathrm{MFD}_{\min} = \frac{\lambda}{\pi\,\mathrm{NA}}\,\min_V\!\left[V\frac{w}{a}\right] \approx \frac{2.53\,\lambda}{\pi\,\mathrm{NA}} \approx 0.80\,\frac{\lambda}{\mathrm{NA}} \]`,
sym: [[String.raw`\(V\,w/a\)`, "mode radius in units of λ/(2π NA), a function of V only"], [String.raw`\(\mathrm{MFD}_{\min}\)`, "smallest mode field diameter a single mode round core can have at this contrast"]],
how: [String.raw`Write \(a = V\lambda/(2\pi\,\mathrm{NA})\) and \(\mathrm{MFD} = 2a\,(w/a)\).`, String.raw`The bracket \(V\,(w/a)\) is 2.64 at cutoff, falls to 2.53 near \(V = 1.9\), and rises steeply below \(V = 1.3\).`, String.raw`So the smallest single mode spot is \(2.53\lambda/(\pi\,\mathrm{NA})\). Because \(\mathrm{NA} \approx n_2\sqrt{2\Delta}\), it falls only as \(1/\sqrt{\Delta}\).`],
say: String.raw`The smallest single mode spot of a round weakly guiding core is about 0.8 lambda over NA, reached near V = 1.9, so it shrinks only as the square root of the index contrast.`,
num: String.raw`At 0.15 percent: 4.4 µm at 450 nm, 6.2 µm at 637 nm, 12.8 µm at 1310 nm. At 1 percent: 1.7, 2.4 and 4.9 µm.`,
note: String.raw`The measured mode is about 9 by 13 µm at 637 nm, bigger than 6.2 µm. Give two reasons why a real written guide sits above the curve.`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Marker at Δ (%)", 0.01, 2, 0.01, 0.15) + `<div id="ro"></div>`;
  const lams = [[0.45, PB, "450 nm"], [0.637, PC, "637 nm"], [1.31, PP, "1310 nm"]], lD = range(Math.log10(1e-4), Math.log10(0.02), 120), mfd = (lam, D) => 2.526 * lam / (Math.PI * GW.NA(D));
  const u = () => {
    const D = +$("D").value / 100; $("Dv").textContent = (D * 100).toFixed(2) + " %";
    const x0 = 70, y0 = 24, w = 540, h = 200, ymin = 0, ymax = Math.log10(80);
    let s = C3.frame(x0, y0, w, h, -4, Math.log10(0.02), ymin, ymax, [-4, -3, -2, Math.log10(0.02)], [0, 1, Math.log10(5), Math.log10(30)], "index contrast Δ (log)", "smallest SM MFD (µm, log)", v => (100 * Math.pow(10, v)).toFixed(v < -3.5 ? 2 : 1) + " %", v => Math.pow(10, v).toFixed(0));
    for (const [lam, c] of lams) s += plot(x0, y0, w, h, lD, lD.map(l => Math.log10(mfd(lam, Math.pow(10, l)))), -4, Math.log10(0.02), ymin, ymax, c, 2.4);
    const X = C3.X(x0, w, -4, Math.log10(0.02)); s += `<line x1="${X(Math.log10(D))}" x2="${X(Math.log10(D))}" y1="${y0}" y2="${y0 + h}" stroke="${PA}" stroke-dasharray="4 3"/>`;
    s += C3.legend(x0 + 250, y0 + 18, lams.map(([, c, n]) => [n, c]));
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro(lams.map(([lam, , n]) => [n, f2(mfd(lam, D), 2) + " µm"]));
  };
  $("D").oninput = u; u();
}},

{s: "5. Reading 9 × 13 µm", t: "What the measured elliptical mode tells you",
intu: String.raw`Now run the theory backwards. The paper measures a mode of about 9 µm across and 13 µm tall. If you treat each direction as if it came from a round guide of the same contrast, you can ask which V would give that size. Both answers land well below cutoff, near V of 1, where the mode spreads far into the cladding. That is a weakly confined guide: it is single mode, but loosely held, which matters for bend loss and crosstalk in the next lectures. Drag the contrast and the measured sizes to see how the inferred V moves. This is only a rough reading, because the real core is elliptical and graded.`,
eq: String.raw`\[ \text{solve}\quad 2a\,\frac{w}{a}(V) = \mathrm{MFD}, \qquad a = \frac{V\lambda}{2\pi\,\mathrm{NA}} \quad\Rightarrow\quad \frac{V\, (w/a)(V)}{\pi\,\mathrm{NA}}\,\lambda = \mathrm{MFD} \]`,
sym: [["MFD", "measured mode field diameter along one axis"], [String.raw`\(V(w/a)\)`, "a function that falls as V drops below about 2.5, so each MFD above the cutoff value has one V between 0.7 and 1.9"]],
how: ["Fix NA from the contrast.", String.raw`The product \(V\cdot (w/a)(V)\) falls steeply as V drops below 1.9, so a bisection on that branch finds the V that reproduces the measured MFD.`, "Read the core radius from that V. Do this for x and for y separately.", "Treat the result as an equivalent round guide, a fingerprint of how tightly the mode is held, not the real core shape."],
say: String.raw`Matching the measured 9 by 13 micrometre mode to a round guide at 0.15 percent gives V near 1, so the written guide is single mode but loosely confined.`,
num: String.raw`At 0.15 percent and 637 nm: 9 µm needs \(V \approx 1.15\), and 13 µm needs \(V \approx 0.99\). Only about 30 percent (x) and 16 percent (y) of the power is then inside the equivalent core.`,
note: String.raw`If the true contrast were 0.3 percent instead of 0.15 percent, would the same 9 µm mode imply a larger or smaller V? What would that mean for the crosstalk lecture?`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Contrast Δ (%)", 0.05, 1, 0.01, 0.15) + sl("mx", "Measured MFD x (µm)", 5, 16, 0.1, 9) + sl("my", "Measured MFD y (µm)", 5, 20, 0.1, 13) + `<div id="ro"></div>`;
  const lam = 0.637;
  const u = () => {
    const D = +$("D").value / 100, mx = +$("mx").value, my = +$("my").value; $("Dv").textContent = (D * 100).toFixed(2) + " %"; $("mxv").textContent = mx.toFixed(1) + " µm"; $("myv").textContent = my.toFixed(1) + " µm";
    const NA = GW.NA(D), F = V => 2 * V * lam / (2 * Math.PI * NA) * GW.marcuse(V), min = F(1.87);
    const solve = m => m <= min ? NaN : GW.bisect(V => F(V) - m, 0.7, 1.87);
    const Vx = solve(mx), Vy = solve(my), frac = V => { if (!isFinite(V)) return NaN; const U = GW.U01(V), W = Math.sqrt(V * V - U * U); return 1 - (U * U / (V * V)) * (1 - GW.K0(W) ** 2 / GW.K1(W) ** 2); };
    const sc = 9, cx = 250, cy = 130;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${mx / 2 * sc}" ry="${my / 2 * sc}" fill="${PC}" fill-opacity="0.2" stroke="${PC}" stroke-width="2"/>` + tx(cx, cy + my / 2 * sc + 18, "measured mode, 1/e²", "middle");
    const cmin = min / 2 * sc; s += `<circle cx="${cx}" cy="${cy}" r="${cmin}" fill="none" stroke="${PT}" stroke-dasharray="4 3" stroke-width="2"/>` + tx(cx - mx / 2 * sc - 10, cy + 4, "smallest SM mode (dashed)", "end");
    const bx = 430, by = 40, bw = 200;
    s += tx(bx, by, "inferred V on the single mode scale", null, "t");
    const VX = v => bx + (v - 0.7) / (2.405 - 0.7) * bw;
    s += `<line x1="${bx}" x2="${bx + bw}" y1="${by + 40}" y2="${by + 40}" stroke="var(--p)"/>` + tx(bx, by + 58, "0.7", "middle") + tx(bx + bw, by + 58, "2.405", "middle");
    if (isFinite(Vx)) s += `<circle cx="${VX(Vx)}" cy="${by + 40}" r="6" fill="${PB}"/>` + tx(VX(Vx), by + 28, "x", "middle");
    if (isFinite(Vy)) s += `<circle cx="${VX(Vy)}" cy="${by + 40}" r="6" fill="${PP}"/>` + tx(VX(Vy), by + 28, "y", "middle");
    s += tx(bx, by + 92, "core fraction of power, x and y", null, "ts") + tx(bx, by + 112, `${isFinite(Vx) ? f2(100 * frac(Vx), 0) : "none"} %   ${isFinite(Vy) ? f2(100 * frac(Vy), 0) : "none"} %`, null, "t");
    fig.innerHTML = svg(270, s);
    $("ro").innerHTML = GW.ro([["smallest SM MFD", f2(min, 2) + " µm"], ["V from x", isFinite(Vx) ? f2(Vx, 2) : "below the minimum"], ["V from y", isFinite(Vy) ? f2(Vy, 2) : "below the minimum"], ["equivalent radius x, y", `${f2(Vx * lam / (2 * Math.PI * NA), 2)}, ${f2(Vy * lam / (2 * Math.PI * NA), 2)} µm`]]);
  };
  ["D", "mx", "my"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`A laser written guide in glass has a tiny index step, so it is weakly guiding: its NA is \(n_2\sqrt{2\Delta}\), about 0.08 at 0.15 percent. The modes are LP modes, and the single number \(V = 2\pi a\,\mathrm{NA}/\lambda\) decides everything. Below 2.405 only LP01 is guided. The LP01 field is close to a Gaussian, and its radius over the core radius is Marcuse's function of V, which grows as V falls. The smallest single mode spot, about \(0.8\lambda/\mathrm{NA}\), shrinks only as the square root of the contrast. Read backwards, the paper's 9 by 13 µm mode says the guide is single mode but loosely held, with V near 1.`,
sheet: [
[String.raw`\[ \mathrm{NA} = \sqrt{n_1^2 - n_2^2} \approx n_2\sqrt{2\Delta} \]`, "Numerical aperture of a weak step"],
[String.raw`\[ V = \frac{2\pi a}{\lambda}\mathrm{NA} \lt 2.405 \]`, "Single mode condition"],
[String.raw`\[ \frac{U J_1(U)}{J_0(U)} = \frac{W K_1(W)}{K_0(W)}, \quad U^2 + W^2 = V^2 \]`, "LP01 eigenvalue equation"],
[String.raw`\[ \frac{w}{a} = 0.65 + 1.619 V^{-3/2} + 2.879 V^{-6} \]`, "Marcuse mode field radius"],
[String.raw`\[ \mathrm{MFD}_{\min} \approx 0.80\,\lambda/\mathrm{NA} \]`, "Smallest single mode spot"]],
consts: String.raw`Cladding index 1.506 (Eagle XG near 637 nm, rounded). Contrast read as \(\Delta = (n_1 - n_2)/n_2 = 0.15\%\). Wavelengths 450, 637 and 1310 nm as in the paper.`,
teach: [
  "Draw a core and a cladding with a tiny step and write NA = n2√(2Δ). Say: about 5 degrees at 0.15 percent.",
  "Write V = 2πa NA / λ and draw b against V for LP01 and LP11, marking 2.405.",
  "Sketch J0 inside and K0 outside, then a Gaussian on top, and write w/a from Marcuse.",
  "Draw MFD against V and point to the minimum near V = 1.9.",
  "Write MFDmin ≈ 0.8 λ/NA and say: four times the contrast halves the spot.",
  "Draw the 9 by 13 µm ellipse next to the 6.2 µm circle and say: single mode, loosely held."
],
qa: [
  ["Why can you use scalar LP modes instead of the full vector modes?", String.raw`Because \(\Delta \ll 1\). The vector modes HE11, TE01, TM01 and HE21 split by an amount proportional to \(\Delta\), so groups of them are degenerate to a very good approximation and combine into linearly polarized LP modes.`],
  ["Is the written core really a step?", "No. The index change is graded and elliptical, and the paper treats it as a round step only for the scaling estimate of Fig. 6a. The V number logic still holds if you use an equivalent step, and graded profiles shift the cutoff value somewhat."],
  ["Why does the smaller core give a bigger mode?", String.raw`Because the field outside decays as \(K_0(Wr/a)\), and W falls toward zero as V falls. A slow decay means a long tail in the cladding, so the mode spreads even though the core shrinks.`],
  ["Why does the paper simulate 450 nm?", "Shorter wavelengths give smaller single mode spots at the same contrast, so waveguides can be packed more densely. That is the trend the paper reports in Fig. 6b."]
],
mistakes: [
  "Quoting the core diameter as if it were the mode field diameter. Near cutoff they differ by 10 to 70 percent.",
  "Mixing up Δ and Δn. At n near 1.5 they differ by a factor of 1.5, which changes NA by 22 percent.",
  "Assuming a smaller core always gives a smaller mode. Below about V = 2.5 the opposite is true.",
  "Using the single mode cutoff 2.405 for an elliptical or graded core without checking."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), DOI 10.1109/ECTC51846.2026.00145", "D. Gloge, Weakly guiding fibers, Appl. Opt. 10, 2252 (1971)", "D. Marcuse, Loss analysis of single-mode fiber splices, Bell Syst. Tech. J. 56, 703 (1977)", "A. W. Snyder and J. D. Love, Optical Waveguide Theory (Chapman and Hall, 1983), Ch. 14 and 15", "K. Okamoto, Fundamentals of Optical Waveguides, 2nd ed. (Academic Press, 2006), Ch. 3", "FDTD shelf Chapter 6 (modes), PIC Part 1 Lesson 2 (platforms and index contrast)"]
});
})();
