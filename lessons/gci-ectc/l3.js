(function () {
/* Glass core lecture 3: propagation loss, decibels, the cut-back method and bend loss. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l3", title: "Propagation loss, decibels, the cut-back method and bend loss", short: "3. Loss and the cut-back method",
labels: { note: "Check yourself" },
big: String.raw`The paper's headline loss is about 0.5 dB/cm, measured by the cut-back method, with about 2 dB lost at each facet. This lecture makes those words exact. Decibels turn a chain of losses into a sum. The cut-back method separates the loss that grows with length from the loss that does not, by fitting a straight line to total loss against length. Then come two questions the paper raises but does not answer: where does 0.5 dB/cm come from when the bulk glass itself loses ten thousand times less, and how tightly can such a weak guide bend before the light leaks out? The second answer, centimetres rather than micrometres, is why glass routing uses mirrors and gentle curves.`,
bridge: String.raw`Builds on Lecture 1 (V number and the weak mode). Losses in silicon waveguides are in PIC Part 2 Lesson 2, and link budgets in PIC Part 1. The bend loss formula is Marcuse (1976). Paper numbers: 0.493 dB/cm lowest, about 0.5 dB/cm average over four depths, about 2 dB per facet, 9.68 cm length, 8.84 dB total.`,
cards: [

{s: "1. Decibels", t: "Decibels turn a chain of losses into a sum",
intu: String.raw`Light loses a fixed fraction of its power per centimetre, so power falls exponentially. Multiplying many fractions is awkward, and logarithms turn products into sums. That is all a decibel is. Loss in dB is ten times the log of the power ratio, and absolute power in dBm is the same thing measured against 1 mW. Drag the launched power, the facet loss, the loss per centimetre and the length. The bars add up in dB, and the readout converts back to milliwatts and to the fraction of light that survives. With the paper's numbers, only about 13 percent of the light gets through the 9.68 cm link.`,
eq: String.raw`\[ L_{\mathrm{dB}} = -10\log_{10}\frac{P_{\mathrm{out}}}{P_{\mathrm{in}}}, \qquad P_{\mathrm{dBm}} = 10\log_{10}\frac{P}{1\ \mathrm{mW}}, \qquad P(z) = P_0 e^{-\alpha z}, \quad \alpha_{\mathrm{dB/cm}} = 4.343\,\alpha_{\mathrm{1/cm}} \]`,
sym: [[String.raw`\(L_{\mathrm{dB}}\)`, "loss in decibels, positive for a loss"], [String.raw`\(P_{\mathrm{dBm}}\)`, "power relative to 1 mW in decibels"], [String.raw`\(\alpha\)`, "power attenuation coefficient"], ["4.343", "equal to 10 / ln 10"]],
how: [String.raw`Each element multiplies the power by a transmission \(T_i\). The total is \(\prod T_i\).`, String.raw`Taking \(-10\log_{10}\) turns the product into a sum of losses in dB.`, String.raw`For propagation, \(-10\log_{10}e^{-\alpha z} = 4.343\,\alpha z\), so the loss in dB is linear in length.`],
say: String.raw`Losses in dB add along a link, so the 9.68 cm link loses 2 plus 4.84 plus 2, which is 8.84 dB, leaving about 13 percent of the light.`,
num: String.raw`3 dB is half the power, 10 dB a tenth, 20 dB a hundredth. 0.5 dB/cm is \(\alpha = 0.115\) cm⁻¹, a 1/e length of 8.7 cm. 0 dBm is 1 mW, −20 dBm is 10 µW.`,
note: String.raw`A colleague says "the loss is −8.84 dBm". What is wrong with that sentence, and how would you say it correctly?`,
r(fig, ctl) {
  ctl.innerHTML = sl("P", "Launched power (dBm)", -10, 10, 0.1, 0) + sl("C", "Loss per facet (dB)", 0, 5, 0.05, 2) + sl("a", "Propagation loss (dB/cm)", 0, 2, 0.01, 0.5) + sl("L", "Length (cm)", 0, 20, 0.01, 9.68) + `<div id="ro"></div>`;
  const u = () => {
    const P = +$("P").value, C = +$("C").value, a = +$("a").value, L = +$("L").value; $("Pv").textContent = P.toFixed(1) + " dBm"; $("Cv").textContent = C.toFixed(2) + " dB"; $("av").textContent = a.toFixed(2) + " dB/cm"; $("Lv").textContent = L.toFixed(2) + " cm";
    const tot = 2 * C + a * L, out = P - tot, x0 = 70, y0 = 30, w = 540, h = 160, ymin = -30, ymax = 10, Y = C3.Y(y0, h, ymin, ymax);
    let s = C3.frame(x0, y0, w, h, 0, 4, ymin, ymax, [], [-30, -20, -10, 0, 10], "", "power (dBm)", null, v => v.toFixed(0));
    const steps = [["laser", P], ["after facet 1", P - C], ["after waveguide", P - C - a * L], ["after facet 2", out]], bw = w / 4;
    steps.forEach(([n, v], i) => { s += `<rect x="${x0 + i * bw + 20}" y="${Y(Math.max(v, ymin))}" width="${bw - 40}" height="${Y(ymin) - Y(Math.max(v, ymin))}" fill="${[PB, PA, PC, PP][i]}" fill-opacity="0.55"/>` + tx(x0 + i * bw + bw / 2, y0 + h + 16, n, "middle") + tx(x0 + i * bw + bw / 2, Y(Math.max(v, ymin)) - 6, f2(v, 2), "middle"); });
    fig.innerHTML = svg(y0 + h + 30, s);
    $("ro").innerHTML = GW.ro([["total loss", f2(tot, 2) + " dB"], ["output", f2(out, 2) + " dBm = " + f2(Math.pow(10, out / 10) * 1000, 1) + " µW"], ["fraction through", f2(100 * Math.pow(10, -tot / 10), 1) + " %"], ["1/e length", a > 0 ? f2(4.343 / a, 1) + " cm" : "infinite"]]);
  };
  ["P", "C", "a", "L"].forEach(i => $(i).oninput = u); u();
}},

{s: "2. Cut-back", t: "The cut-back method: a straight line through noisy points",
intu: String.raw`You cannot measure propagation loss directly, because every measurement also includes the two facets. The cut-back trick is to measure the same waveguide at several lengths, cutting and repolishing the end each time. Total loss is then a straight line in length. The slope is the loss per centimetre and the intercept is the two facet losses together. Real cuts are never identical, so each point carries its own coupling error. Drag the number of lengths and the scatter and watch the fitted slope and its uncertainty. A few long lengths far apart pin the slope much better than many short ones bunched together.`,
eq: String.raw`\[ L_{\mathrm{tot}}(\ell_i) = \alpha_{\mathrm{dB}}\,\ell_i + 2C + \epsilon_i, \qquad \hat\alpha = \frac{\sum(\ell_i - \bar\ell)(L_i - \bar L)}{\sum(\ell_i - \bar\ell)^2}, \qquad \sigma_{\hat\alpha} = \frac{\sigma_\epsilon}{\sqrt{\sum(\ell_i - \bar\ell)^2}} \]`,
sym: [[String.raw`\(\ell_i\)`, "waveguide length of measurement i"], [String.raw`\(L_{\mathrm{tot}}\)`, "measured insertion loss in dB"], [String.raw`\(C\)`, "loss of one facet, assumed the same for every cut"], [String.raw`\(\epsilon_i\)`, "scatter from realignment and facet quality"], [String.raw`\(\hat\alpha, \sigma_{\hat\alpha}\)`, "least squares slope and its standard error"]],
how: ["Write each measurement as a line plus an error.", "Minimize the sum of squared errors over slope and intercept. Setting both derivatives to zero gives the formulas.", String.raw`The slope error shrinks with the spread of lengths, \(\sum(\ell_i - \bar\ell)^2\), not just with the number of points.`, "Half the intercept is the loss per facet, which includes mode mismatch, Fresnel reflection and facet roughness."],
say: String.raw`The cut-back method fits total loss against length: the slope is the propagation loss and half the intercept is the loss per facet, and its accuracy depends on how widely the lengths are spread.`,
num: String.raw`Five lengths from 2 to 9.68 cm with 0.2 dB scatter give a slope error near 0.03 dB/cm. Five lengths from 8 to 9.68 cm give about 0.15 dB/cm, almost a third of the answer.`,
note: String.raw`Cut-back destroys the sample. Name one non-destructive way to separate propagation loss from coupling loss, and say what it assumes.`,
r(fig, ctl) {
  ctl.innerHTML = sl("n", "Number of lengths", 2, 10, 1, 5) + sl("lmin", "Shortest length (cm)", 0.5, 9, 0.1, 2) + sl("sig", "Scatter per point (dB)", 0, 1, 0.01, 0.2) + btns([["1", "new data"]], "seed") + `<div id="ro"></div>`;
  let seed = 7; ctl.querySelector("button[data-seed]").onclick = () => { seed += 1; u(); };
  const u = () => {
    const n = +$("n").value, lmin = +$("lmin").value, sig = +$("sig").value, a0 = 0.5, C0 = 2; $("nv").textContent = n; $("lminv").textContent = lmin.toFixed(1) + " cm"; $("sigv").textContent = sig.toFixed(2) + " dB";
    const r = GW.rng(seed * 7919), ls = range(lmin, 9.68, n), Ls = ls.map(l => a0 * l + 2 * C0 + sig * GW.gauss(r));
    const lb = ls.reduce((a, b) => a + b, 0) / n, Lb = Ls.reduce((a, b) => a + b, 0) / n, sxx = ls.reduce((a, l) => a + (l - lb) ** 2, 0), sxy = ls.reduce((a, l, i) => a + (l - lb) * (Ls[i] - Lb), 0);
    const ah = sxx > 0 ? sxy / sxx : NaN, bh = Lb - ah * lb, res = Ls.map((L, i) => L - ah * ls[i] - bh), se = n > 2 ? Math.sqrt(res.reduce((a, b) => a + b * b, 0) / (n - 2)) : sig, sa = se / Math.sqrt(sxx);
    const x0 = 70, y0 = 24, w = 540, h = 190, X = C3.X(x0, w, 0, 10), Y = C3.Y(y0, h, 0, 10);
    let s = C3.frame(x0, y0, w, h, 0, 10, 0, 10, [0, 2, 4, 6, 8, 10], [0, 2, 4, 6, 8, 10], "length (cm)", "insertion loss (dB)", v => v.toFixed(0), v => v.toFixed(0));
    s += `<line x1="${X(0)}" y1="${Y(2 * C0)}" x2="${X(10)}" y2="${Y(2 * C0 + a0 * 10)}" stroke="var(--p)" stroke-dasharray="3 4"/>`;
    if (isFinite(ah)) s += `<line x1="${X(0)}" y1="${Y(bh)}" x2="${X(10)}" y2="${Y(bh + ah * 10)}" stroke="${PC}" stroke-width="2.4"/>`;
    ls.forEach((l, i) => s += `<circle cx="${X(l)}" cy="${Y(Ls[i])}" r="5" fill="${PB}"/>`);
    s += C3.legend(x0 + 20, y0 + 18, [["fit", PC], ["truth 0.5 dB/cm, 2 dB/facet", "var(--p)", "3 4"]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["fitted loss", f2(ah, 3) + " ± " + f2(sa, 3) + " dB/cm"], ["fitted facet loss", f2(bh / 2, 2) + " dB"], ["spread Σ(ℓ − ℓ̄)²", f2(sxx, 1) + " cm²"]]);
  };
  ["n", "lmin", "sig"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Where 0.5 dB/cm comes from", t: "Bulk glass loss against waveguide loss",
intu: String.raw`Is 0.5 dB/cm the glass, or the waveguide? Bulk scattering in a good glass comes from frozen density fluctuations, Rayleigh scattering, which falls as the fourth power of wavelength. Use fused silica as a yardstick, about 0.8 dB/km at 1 µm. Scale it to 637 nm and convert to dB/cm. Drag the wavelength and compare the bulk floor with the paper's measured number on a log scale. The gap is four orders of magnitude, so nearly all the loss comes from the writing: index fluctuations along the line from pulse to pulse and depth, colour centre absorption from defects the laser creates, and light leaking from a weakly held mode. Annealing and higher contrast attack these.`,
eq: String.raw`\[ \alpha_R(\lambda) \approx A_R\,\left(\frac{1\ \mu\mathrm{m}}{\lambda}\right)^{4}, \quad A_R \approx 0.8\ \mathrm{dB/km}, \qquad \alpha_{\mathrm{wg}} = \alpha_R + \alpha_{\mathrm{abs}} + \alpha_{\mathrm{scat}} + \alpha_{\mathrm{leak}} \]`,
sym: [[String.raw`\(\alpha_R\)`, "Rayleigh scattering of the bulk glass"], [String.raw`\(A_R\)`, "Rayleigh coefficient, the fused silica value used as a yardstick"], [String.raw`\(\alpha_{\mathrm{abs}}\)`, "absorption by laser induced defects (colour centres)"], [String.raw`\(\alpha_{\mathrm{scat}}\)`, "scattering from index variations along the written line"], [String.raw`\(\alpha_{\mathrm{leak}}\)`, "leakage of a weakly confined mode at bends and imperfections"]],
how: [String.raw`Rayleigh scattering by sub wavelength fluctuations radiates power proportional to \(\omega^4\), so the loss scales as \(\lambda^{-4}\).`, String.raw`Convert: 1 dB/km is \(10^{-5}\) dB/cm.`, "Compare with the measured value and attribute the rest to the waveguide itself."],
say: String.raw`The bulk glass contributes only around a ten thousandth of the measured 0.5 dB per centimetre, so the loss is set by how the waveguide is written, not by the glass.`,
num: String.raw`At 637 nm: \(0.8/0.637^4 \approx 4.9\) dB/km \(= 4.9\times10^{-5}\) dB/cm, about \(10^{-4}\) of 0.5 dB/cm. At 1310 nm the same yardstick gives \(2.7\times10^{-6}\) dB/cm. Eagle XG is a different glass, so treat this as an order of magnitude.`,
note: String.raw`Ref. [15] of the paper reports about 0.15 dB/cm in other glasses. If scattering from index fluctuations dominated, would you expect the loss at 1310 nm to be higher or lower than at 637 nm, and why?`,
r(fig, ctl) {
  ctl.innerHTML = sl("lam", "Wavelength (nm)", 400, 1600, 1, 637) + sl("m", "Measured loss (dB/cm)", 0.05, 2, 0.01, 0.5) + `<div id="ro"></div>`;
  const u = () => {
    const lam = +$("lam").value / 1000, m = +$("m").value; $("lamv").textContent = (lam * 1000).toFixed(0) + " nm"; $("mv").textContent = m.toFixed(2) + " dB/cm";
    const aR = 0.8 / lam ** 4 * 1e-5, x0 = 70, y0 = 24, w = 540, h = 190, lmin = 0.4, lmax = 1.6, ymin = -7, ymax = 1;
    let s = C3.frame(x0, y0, w, h, lmin, lmax, ymin, ymax, [0.45, 0.637, 1.0, 1.31, 1.55], [-7, -5, -3, -1, 1], "wavelength (µm)", "loss (dB/cm, log)", v => v.toFixed(2), v => "10^" + v);
    const ls = range(lmin, lmax, 120);
    s += plot(x0, y0, w, h, ls, ls.map(l => Math.log10(0.8 / l ** 4 * 1e-5)), lmin, lmax, ymin, ymax, PB, 2.4);
    const X = C3.X(x0, w, lmin, lmax), Y = C3.Y(y0, h, ymin, ymax);
    s += `<circle cx="${X(lam)}" cy="${Y(Math.log10(m))}" r="7" fill="${PC}"/><circle cx="${X(lam)}" cy="${Y(Math.log10(aR))}" r="6" fill="${PB}"/><line x1="${X(lam)}" x2="${X(lam)}" y1="${Y(Math.log10(m))}" y2="${Y(Math.log10(aR))}" stroke="${PA}" stroke-dasharray="4 3" stroke-width="2"/>`;
    s += C3.legend(x0 + 230, y0 + 18, [["Rayleigh yardstick", PB], ["measured waveguide", PC]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["bulk Rayleigh", GW.sci(aR, 1) + " dB/cm"], ["waveguide / bulk", GW.sci(m / aR, 1)], ["share of loss from bulk", GW.sci(100 * aR / m, 1) + " %"]]);
  };
  ["lam", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Bend loss", t: "How tightly a weak guide can bend",
intu: String.raw`In a bend, the part of the mode on the outside must travel faster to keep up. Beyond some radius from the centre of the bend it would have to exceed the speed of light in the cladding, so it radiates away. The weaker the guide, the further its tail reaches and the sooner that happens. The loss rises exponentially as the radius falls, so a guide goes from lossless to useless over a small range of radius. Drag the contrast, the equivalent V and the wavelength. At 0.15 percent the critical radius is centimetres. At the V near 1 that the measured mode implied in Lecture 1, it is more than ten centimetres.`,
eq: String.raw`\[ \alpha_b = \frac{\sqrt{\pi}\,\kappa^2 \exp\!\left(-\dfrac{2\gamma^3}{3\beta^2}R\right)}{2\,\gamma^{3/2} V^2 \sqrt{R}\,K_1^2(W)}, \qquad \kappa = \frac{U}{a},\ \gamma = \frac{W}{a} \]<div class="eqnote">Marcuse (1976), LP01 of a step index fiber, power loss per unit length</div>`,
sym: [[String.raw`\(R\)`, "bend radius"], [String.raw`\(\beta\)`, "propagation constant of the mode"], [String.raw`\(\gamma\)`, "decay rate of the field in the cladding"], [String.raw`\(\kappa\)`, "transverse wavenumber in the core"], [String.raw`\(\alpha_b\)`, "bend loss, converted to dB/cm in the readout"]],
how: [String.raw`Map the bent guide to a straight one with a tilted index, \(n(x)(1 + x/R)\).`, String.raw`The tilted cladding index rises above \(n_{\mathrm{eff}}\) at a distance \(x_r \approx R\,(n_{\mathrm{eff}} - n_2)/n_2\), the radiation caustic.`, String.raw`The field reaching \(x_r\) decays as \(e^{-\gamma x}\) with a WKB correction that gives the \(\gamma^3 R/\beta^2\) exponent.`],
say: String.raw`Bend loss rises exponentially as the radius falls, with an exponent set by the cube of the cladding decay rate, so a weakly guiding 0.15 percent waveguide needs bend radii of centimetres.`,
num: String.raw`637 nm, 0.15 percent: 0.1 dB/cm is reached at \(R \approx 15\) mm for \(V = 2.4\), 19 mm for \(V = 2.0\), and about 150 mm for \(V = 1.15\). At 1 percent and \(V = 2.0\), only 1.4 mm.`,
note: String.raw`The paper's Fig. 1 turns light from lateral to vertical with a 45 degree mirror instead of a bend. Using this card, explain why.`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Contrast Δ (%)", 0.1, 2, 0.01, 0.15) + sl("V", "Equivalent V", 1, 2.4, 0.01, 2.0) + btns([["0.45", "450 nm"], ["0.637", "637 nm"], ["1.31", "1310 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.637; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.637");
  const u = () => {
    const D = +$("D").value / 100, V = +$("V").value; $("Dv").textContent = (D * 100).toFixed(2) + " %"; $("Vv").textContent = V.toFixed(2);
    const a = V * lam / (2 * Math.PI * GW.NA(D)), crit = GW.bisect(R => Math.log(GW.bendLoss(R, a, lam, D)) - Math.log(0.1), 10, 1e6);
    const lo = Math.log10(Math.max(100, crit / 4)), hi = Math.log10(crit * 4), x0 = 70, y0 = 24, w = 540, h = 190, ymin = -4, ymax = 3;
    const lr = range(lo, hi, 160), ys = lr.map(l => Math.log10(Math.max(GW.bendLoss(Math.pow(10, l), a, lam, D), 1e-30)));
    const tk = range(lo, hi, 5);
    let s = C3.frame(x0, y0, w, h, lo, hi, ymin, ymax, tk, [-4, -2, 0, 2], "bend radius (mm, log)", "bend loss (dB/cm, log)", v => (Math.pow(10, v) / 1000).toPrecision(2), v => "10^" + v);
    s += plot(x0, y0, w, h, lr, ys, lo, hi, ymin, ymax, PC, 2.6) + `<line x1="${x0}" x2="${x0 + w}" y1="${C3.Y(y0, h, ymin, ymax)(-1)}" y2="${C3.Y(y0, h, ymin, ymax)(-1)}" stroke="${PT}" stroke-dasharray="5 4"/>` + tx(x0 + w - 4, C3.Y(y0, h, ymin, ymax)(-1) - 6, "0.1 dB/cm", "end");
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["core radius a", f2(a, 2) + " µm"], ["radius for 0.1 dB/cm", f2(crit / 1000, 2) + " mm"], ["loss of a 90° bend there", f2(0.1 * Math.PI / 2 * crit / 1e4, 2) + " dB"]]);
  };
  ["D", "V"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`Decibels turn a chain of transmissions into a sum, so the 9.68 cm link loses 2 + 4.84 + 2 = 8.84 dB and passes about 13 percent of the light. The cut-back method fits insertion loss against length: the slope is the propagation loss, half the intercept is the facet loss, and the slope is only as good as the spread of lengths. Bulk Rayleigh scattering is about \(10^{-4}\) of the measured 0.5 dB/cm, so the loss is in the writing. A weak guide radiates in bends with a loss that rises exponentially as the radius falls, and at 0.15 percent the safe radius is centimetres, which is why glass links turn with mirrors.`,
sheet: [
[String.raw`\[ L_{\mathrm{dB}} = -10\log_{10}(P_{\mathrm{out}}/P_{\mathrm{in}}), \quad P_{\mathrm{dBm}} = 10\log_{10}(P/1\,\mathrm{mW}) \]`, "Decibels"],
[String.raw`\[ \alpha_{\mathrm{dB}} = 4.343\,\alpha \]`, "dB per length from the attenuation coefficient"],
[String.raw`\[ L_{\mathrm{tot}} = \alpha_{\mathrm{dB}}\ell + 2C, \quad \sigma_{\hat\alpha} = \sigma_\epsilon/\sqrt{\textstyle\sum(\ell_i - \bar\ell)^2} \]`, "Cut-back fit and its slope error"],
[String.raw`\[ \alpha_R \propto \lambda^{-4} \]`, "Rayleigh scattering"],
[String.raw`\[ \alpha_b \propto \frac{1}{\sqrt{R}}\exp\!\left(-\frac{2\gamma^3}{3\beta^2}R\right) \]`, "Bend loss (Marcuse)"]],
consts: String.raw`Paper: 0.493 dB/cm best, about 0.5 dB/cm average, about 2 dB per facet, 9.68 cm. Yardstick: fused silica Rayleigh coefficient about 0.8 dB/km at 1 µm. Bend loss uses the round step equivalent guide of Lecture 1 with \(n_2 = 1.506\).`,
teach: [
  "Write L = −10 log10(Pout/Pin) and add 2 + 0.5 × 9.68 + 2 = 8.84 dB on the board.",
  "Draw insertion loss against length with scattered points and a fitted line. Label slope and intercept.",
  "Say why widely spread lengths matter, with the slope error formula.",
  "Write α_R ∝ λ⁻⁴ and compare 5×10⁻⁵ dB/cm with 0.5 dB/cm.",
  "Draw a bent guide with the tail crossing the radiation caustic and write the exponential in R.",
  "Say: centimetre bends at 0.15 percent, millimetre bends at 1 percent."
],
qa: [
  ["Why is the facet loss in cut-back an average?", "Each cut and polish makes a slightly different facet, and each realignment couples slightly differently. The fit assumes one value of C for all cuts and puts the differences into the scatter."],
  ["Is 0.5 dB/cm good?", "For laser written glass waveguides at visible wavelengths it is typical, and the paper compares it with earlier borosilicate results. For a 20 cm panel link it is 10 dB, which is why the projections assume 0.15 to 0.2 dB/cm."],
  ["Why does higher index contrast reduce loss?", "A better confined mode samples less of the rough, partly modified boundary and radiates less at bends and imperfections. The paper says this directly in its Results."],
  ["What is a colour centre?", "A point defect, such as a broken bond with a trapped electron or hole, that absorbs light in the visible or ultraviolet. Laser writing creates them, and annealing removes many of them."]
],
mistakes: [
  "Writing a loss in dBm. dBm is an absolute power, dB is a ratio.",
  "Adding fractions of power instead of decibels, or decibels of fields instead of power.",
  "Taking the cut-back intercept as the loss of one facet. It is the sum of two.",
  "Assuming silicon photonics bend radii apply to glass waveguides."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Section III", "D. Marcuse, Curvature loss formula for optical fibers, J. Opt. Soc. Am. 66, 216 (1976)", "A. W. Snyder and J. D. Love, Optical Waveguide Theory (Chapman and Hall, 1983), Ch. 23", "G. P. Agrawal, Fiber-Optic Communication Systems, 4th ed. (Wiley, 2010), Ch. 2 (fiber loss)", "PIC Part 2 Lesson 2 (sidewall roughness and waveguide loss)"]
});
})();
