(function () {
/* Glass core lecture 5: coupled mode theory, supermodes and the crosstalk pitch (Eq. 1 and Fig. 6b of the paper). */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;
/* LP01 U and W depend only on V, so cache them and solve the pitch from K0 alone */
const UW = {}; const uw = V => { const k = V.toFixed(3); if (!UW[k]) { const U = GW.U01(V); UW[k] = [U, Math.sqrt(V * V - U * U)]; } return UW[k]; };
const lnKap = (V, a, D, d) => { const [U, W] = uw(V); return Math.log(Math.sqrt(2 * D) / a * U * U / (V * V * V) / (GW.K1(W) ** 2)) + GW.lnK0(W * d / a); };
const pitchV = (V, lam, D, kt) => { const a = V * lam / (2 * Math.PI * GW.NA(D)); return GW.bisect(d => lnKap(V, a, D, d) - Math.log(kt), 2 * a, 3000); };
const kTarget = (xtdB, Lcm) => Math.atan(Math.sqrt(Math.pow(10, xtdB / 10))) / (Lcm * 1e4); // per µm

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l5", title: "Coupled mode theory, supermodes and the crosstalk pitch", short: "5. Crosstalk and pitch",
labels: { note: "Check yourself" },
big: String.raw`Put two identical waveguides side by side and light leaks from one to the other through the overlap of their evanescent tails. Over a long enough distance all of it moves across, and then back. Coupled mode theory describes this as a slow beat between two supermodes, one even and one odd, whose effective indices differ by a tiny \(\Delta n\). The paper's Eq. 1 is exactly that beat, solved for the length at which a chosen fraction has crossed. Demanding less than −20 dB over 20 cm needs a supermode splitting below about \(10^{-7}\), and because the tails decay exponentially, that sets a minimum centre to centre pitch of tens of micrometres. This lecture rebuilds Eq. 1, the coupling against gap, the paper's Fig. 6b trend, and the escape route of slightly different guides.`,
bridge: String.raw`Directional couplers and coupled mode theory for silicon are in PIC Part 1 Lesson 4. This lecture uses the weak guidance results of Lecture 1 and Snyder's closed form coupling coefficient for two parallel step index fibers (Snyder 1972, Snyder and Love Ch. 18 and 29). The paper's Fig. 6b was computed with Lumerical MODE, so the curves here are an independent analytic check, with the core chosen at a fixed V because the paper does not give its core radii.`,
cards: [

{s: "1. Supermodes", t: "Two guides, two supermodes, one slow beat",
intu: String.raw`Light launched in guide 1 is not a mode of the pair. It is the sum of the even supermode and the odd supermode, in equal parts. The even one travels slightly faster in index terms, so along the run they slip in phase. After half a beat they have slipped by π, and their sum now sits entirely in guide 2. That distance is the coupling length. Drag the supermode splitting. At \(\Delta n = 10^{-5}\) the light swaps over in 3 cm, so a 20 cm link would be a mess. At \(10^{-7}\) it hardly starts to move. The plot covers the paper's 20 cm run.`,
eq: String.raw`\[ \frac{dA_1}{dz} = -i\kappa A_2, \quad \frac{dA_2}{dz} = -i\kappa A_1 \;\Rightarrow\; P_2(z) = \sin^2(\kappa z), \quad \beta_\pm = \beta \pm \kappa, \quad \Delta n = \frac{\beta_+ - \beta_-}{k_0} = \frac{\kappa\lambda_0}{\pi}, \quad L_c = \frac{\pi}{2\kappa} = \frac{\lambda_0}{2\Delta n} \]`,
sym: [[String.raw`\(A_1, A_2\)`, "mode amplitudes in guide 1 and guide 2"], [String.raw`\(\kappa\)`, "coupling coefficient, per unit length"], [String.raw`\(\beta_\pm\)`, "propagation constants of the even and odd supermodes"], [String.raw`\(\Delta n\)`, "supermode index splitting, the Δn of the paper's Eq. 1"], [String.raw`\(L_c\)`, "coupling length, full transfer from guide 1 to guide 2"]],
how: ["Write the total field as each guide's mode times a slowly varying amplitude, put it into the wave equation and keep first order terms in the overlap.", String.raw`For identical guides the self terms cancel and the two equations above remain. Their solutions are \(A_1 = \cos\kappa z\), \(A_2 = -i\sin\kappa z\).`, String.raw`The eigenvectors of the coupling matrix are \((1, \pm 1)/\sqrt2\), the supermodes, with eigenvalues \(\pm\kappa\). So the splitting in index is \(2\kappa/k_0 = \kappa\lambda_0/\pi\).`],
say: String.raw`Two identical coupled waveguides exchange power as sine squared of kappa z, which is the beat between an even and an odd supermode split in effective index by kappa lambda over pi.`,
num: String.raw`At 637 nm: \(\Delta n = 10^{-5}\) gives \(L_c = 3.2\) cm. \(\Delta n = 10^{-6}\) gives 32 cm. \(\Delta n = 10^{-7}\) gives 3.2 m, so after 20 cm only 1 percent has crossed.`,
note: String.raw`Coupled mode theory says the power returns to guide 1 after \(2L_c\). Could you exploit that to build a 20 cm link with a small pitch? What would make it fragile?`,
r(fig, ctl) {
  ctl.innerHTML = sl("ld", "Supermode splitting log₁₀ Δn", -8, -4, 0.01, -6) + `<div id="ro"></div>`;
  const lam = 0.637;
  const u = () => {
    const dn = Math.pow(10, +$("ld").value); $("ldv").textContent = GW.sci(dn, 2);
    const k = Math.PI * dn / lam * 1e4, zs = range(0, 20, 500), x0 = 70, y0 = 24, w = 540, h = 180; // k per cm
    let s = C3.frame(x0, y0, w, h, 0, 20, 0, 1, [0, 5, 10, 15, 20], [0, 0.5, 1], "distance (cm)", "power fraction", v => v.toFixed(0), v => v.toFixed(1));
    s += plot(x0, y0, w, h, zs, zs.map(z => Math.cos(k * z) ** 2), 0, 20, 0, 1, PB, 2.4) + plot(x0, y0, w, h, zs, zs.map(z => Math.sin(k * z) ** 2), 0, 20, 0, 1, PC, 2.4);
    s += C3.legend(x0 + 300, y0 + 18, [["guide 1", PB], ["guide 2", PC]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    const x20 = Math.sin(k * 20) ** 2;
    $("ro").innerHTML = GW.ro([["κ", GW.sci(k, 2) + " /cm"], ["coupling length L_c", f2(Math.PI / (2 * k), 2) + " cm"], ["crossed after 20 cm", f2(100 * x20, 3) + " % (" + f2(GW.dB(x20), 1) + " dB)"]]);
  };
  $("ld").oninput = u; u();
}},

{s: "2. The paper's Eq. 1", t: "Eq. 1: how small must the splitting be?",
intu: String.raw`The paper writes the crosstalk condition as a length: \(L = (\lambda_0/\pi\Delta n)\tan^{-1}\sqrt{P_2/P_1}\). It is card 1 rearranged. The ratio of the two powers is \(\tan^2\kappa L\), so set it to the allowed crosstalk and solve. Turn it around and you get the largest splitting a link of length L can tolerate. Drag the crosstalk budget and the length. For −20 dB over 20 cm at 637 nm the answer is about \(10^{-7}\), an index difference you would never see in a mode solver unless you asked for many digits. That is the number the pitch must deliver.`,
eq: String.raw`\[ \frac{P_2}{P_1} = \tan^2(\kappa L) \;\Rightarrow\; L = \frac{\lambda_0}{\pi\Delta n}\tan^{-1}\sqrt{\frac{P_2}{P_1}} \;\Rightarrow\; \Delta n_{\max} = \frac{\lambda_0}{\pi L}\tan^{-1}\sqrt{X}, \quad X = 10^{\mathrm{XT_{dB}}/10} \]`,
sym: [[String.raw`\(P_1, P_2\)`, "power left in the launched guide and power in its neighbour"], [String.raw`\(L\)`, "link length, 20 cm in the paper"], [String.raw`\(X\)`, "allowed crosstalk as a power ratio, 0.01 for −20 dB"], [String.raw`\(\Delta n_{\max}\)`, "largest supermode splitting that meets the budget"]],
how: [String.raw`From card 1, \(P_1 = \cos^2\kappa L\) and \(P_2 = \sin^2\kappa L\), so \(P_2/P_1 = \tan^2\kappa L\).`, String.raw`Invert and substitute \(\kappa = \pi\Delta n/\lambda_0\).`, String.raw`For small crosstalk \(\tan^{-1}\sqrt X \approx \sqrt X\), so \(\Delta n_{\max} \approx \lambda_0\sqrt{X}/(\pi L)\): ten times less crosstalk needs only \(\sqrt{10}\) times less splitting.`],
say: String.raw`Eq. 1 is the coupled mode beat solved for length, and for minus 20 dB over 20 cm at 637 nm it requires a supermode splitting below about one part in ten million.`,
num: String.raw`637 nm, −20 dB, 20 cm: \(\Delta n_{\max} = 1.0\times10^{-7}\), \(\kappa_{\max} = 0.50\) m⁻¹. At 1310 nm: \(2.1\times10^{-7}\). At −30 dB: \(3.2\times10^{-8}\) at 637 nm.`,
note: String.raw`In Eq. 1 the paper calls \(\Delta n\) "the effective index difference between two coupled modes". Explain why this is not the 0.15 percent core contrast, and estimate the ratio between them.`,
r(fig, ctl) {
  ctl.innerHTML = sl("xt", "Crosstalk budget (dB)", -40, -10, 0.5, -20) + sl("L", "Link length (cm)", 1, 50, 0.5, 20) + btns([["0.45", "450 nm"], ["0.637", "637 nm"], ["1.31", "1310 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.637; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.637");
  const u = () => {
    const xt = +$("xt").value, L = +$("L").value; $("xtv").textContent = xt.toFixed(1) + " dB"; $("Lv").textContent = L.toFixed(1) + " cm";
    const kt = kTarget(xt, L), dn = kt * lam / Math.PI, x0 = 70, y0 = 24, w = 540, h = 180, Ls = range(1, 50, 200);
    let s = C3.frame(x0, y0, w, h, 1, 50, -9, -5, [1, 10, 20, 30, 40, 50], [-9, -8, -7, -6, -5], "link length (cm)", "largest Δn (log)", v => v.toFixed(0), v => "10^" + v);
    for (const [l, c] of [[0.45, PB], [0.637, PC], [1.31, PP]]) s += plot(x0, y0, w, h, Ls, Ls.map(LL => Math.log10(kTarget(xt, LL) * l / Math.PI)), 1, 50, -9, -5, c, l === lam ? 3 : 1.4);
    s += `<circle cx="${C3.X(x0, w, 1, 50)(L)}" cy="${C3.Y(y0, h, -9, -5)(Math.log10(dn))}" r="6" fill="${PA}"/>` + C3.legend(x0 + 250, y0 + 18, [["450 nm", PB], ["637 nm", PC], ["1310 nm", PP]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["largest Δn", GW.sci(dn, 2)], ["largest κ", GW.sci(kt * 1e6, 2) + " /m"], ["coupling length at that κ", f2(Math.PI / (2 * kt) / 1e4, 0) + " cm"]]);
  };
  ["xt", "L"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Coupling against gap", t: "Coupling falls exponentially with pitch",
intu: String.raw`Where does the splitting come from? From how much of guide 1's tail reaches guide 2's core. The tail decays as \(K_0(Wd/a)\), roughly \(e^{-Wd/a}\), so κ falls exponentially with the centre to centre pitch d. On a log plot it is nearly a straight line, and the slope is the cladding decay rate W/a. The horizontal line is the budget from card 2. Where they cross is the minimum pitch. Drag the contrast and the equivalent V. A weaker guide has a slower tail and needs a much larger pitch, which is the price of the large mode from Lecture 1.`,
eq: String.raw`\[ \kappa(d) = \frac{\sqrt{2\Delta}}{a}\,\frac{U^2}{V^3}\,\frac{K_0(Wd/a)}{K_1^2(W)} \;\approx\; \frac{\sqrt{2\Delta}}{a}\frac{U^2}{V^3 K_1^2(W)}\sqrt{\frac{\pi a}{2Wd}}\;e^{-Wd/a} \]<div class="eqnote">Snyder (1972), two identical weakly guiding step index cores, centre separation d</div>`,
sym: [[String.raw`\(d\)`, "centre to centre pitch"], [String.raw`\(U, W, V\)`, "the LP01 parameters of Lecture 1"], [String.raw`\(W/a\)`, "decay rate of the evanescent tail in the cladding"]],
how: [String.raw`κ is the overlap of guide 2's index perturbation with the product of the two modes, \(\kappa = \frac{k_0^2}{2\beta}\iint_{\mathrm{core\,2}}(n_1^2 - n_2^2)\psi_1\psi_2\,dA\).`, String.raw`In core 2, guide 1's field is its \(K_0\) tail, which the addition theorem for Bessel functions lets you integrate exactly.`, String.raw`The large argument form \(K_0(x) \approx \sqrt{\pi/2x}\,e^{-x}\) shows the exponential.`],
say: String.raw`The coupling coefficient falls almost exponentially with the pitch, at the decay rate W over a of the evanescent tail, so the minimum pitch is set by how fast the mode decays outside the core.`,
num: String.raw`637 nm, 0.15 percent, \(V = 2.0\) (a = 2.46 µm): \(W/a = 0.52\) µm⁻¹, minimum pitch about 20 µm. At \(V = 1.15\) (the mode measured in Lecture 1), W/a drops to about 0.24 µm⁻¹ and the pitch grows to about 34 µm.`,
note: String.raw`The paper used 50 µm lateral pitch. Using this card, is that conservative for a mode of 9 µm, or about right? What does the answer depend on?`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Contrast Δ (%)", 0.05, 2, 0.01, 0.15) + sl("V", "Equivalent V", 1, 2.4, 0.01, 2.0) + btns([["0.45", "450 nm"], ["0.637", "637 nm"], ["1.31", "1310 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.637; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.637");
  const u = () => {
    const D = +$("D").value / 100, V = +$("V").value; $("Dv").textContent = (D * 100).toFixed(2) + " %"; $("Vv").textContent = V.toFixed(2);
    const a = V * lam / (2 * Math.PI * GW.NA(D)), kt = kTarget(-20, 20), p = pitchV(V, lam, D, kt), dmax = Math.max(40, Math.ceil(p * 1.6 / 10) * 10);
    const ds = range(2 * a, dmax, 200), x0 = 70, y0 = 24, w = 540, h = 180, ymin = -10, ymax = -1;
    let s = C3.frame(x0, y0, w, h, 0, dmax, ymin, ymax, range(0, dmax, 5), [-10, -8, -6, -4, -2], "pitch d (µm)", "κ (per µm, log)", v => v.toFixed(0), v => "10^" + v);
    s += plot(x0, y0, w, h, ds, ds.map(d => lnKap(V, a, D, d) / Math.LN10), 0, dmax, ymin, ymax, PC, 2.6);
    const Y = C3.Y(y0, h, ymin, ymax), X = C3.X(x0, w, 0, dmax);
    s += `<line x1="${x0}" x2="${x0 + w}" y1="${Y(Math.log10(kt))}" y2="${Y(Math.log10(kt))}" stroke="${PT}" stroke-dasharray="5 4"/>` + tx(x0 + w - 4, Y(Math.log10(kt)) - 6, "−20 dB over 20 cm", "end");
    s += `<line x1="${X(p)}" x2="${X(p)}" y1="${y0}" y2="${y0 + h}" stroke="${PA}" stroke-dasharray="3 3"/>`;
    fig.innerHTML = svg(y0 + h + 44, s);
    const [U, W] = uw(V), mfd = 2 * a * GW.marcuse(V), xt50 = Math.sin(Math.exp(lnKap(V, a, D, 50)) * 2e5) ** 2;
    $("ro").innerHTML = GW.ro([["core radius, MFD", f2(a, 2) + ", " + f2(mfd, 1) + " µm"], ["tail decay W/a", f2(W / a, 3) + " /µm"], ["minimum pitch", f2(p, 1) + " µm"], ["crosstalk at 50 µm, 20 cm", f2(GW.dB(xt50), 0) + " dB"]]);
  };
  ["D", "V"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Pitch against contrast", t: "Minimum pitch against index contrast: the trend of Fig. 6b",
intu: String.raw`Now sweep the contrast for the three wavelengths, as the paper does from 0.01 to 2 percent. Each point solves card 3 for the pitch that just meets −20 dB over 20 cm. Two trends appear. Higher contrast pulls the tail in, so the pitch falls roughly as \(1/\sqrt{\Delta}\). Shorter wavelengths have smaller modes at the same contrast, so blue light packs tighter than infrared. The paper reports about 40 µm at 1310 nm and 0.15 percent. Pick V to see how much the answer depends on where in the single mode range the real guide sits.`,
eq: String.raw`\[ d_{\min}(\Delta, \lambda):\quad \kappa(d_{\min}) = \frac{1}{L}\tan^{-1}\sqrt{X}, \qquad d_{\min} \approx \frac{a}{W}\ln\frac{C}{\kappa_{\max}} \propto \frac{\lambda}{\sqrt{\Delta}} \]`,
sym: [[String.raw`\(d_{\min}\)`, "smallest pitch that meets the crosstalk budget"], [String.raw`\(C\)`, "the prefactor of the exponential in card 3"], [String.raw`\(\kappa_{\max}\)`, "the budget from card 2"]],
how: [String.raw`At fixed V, \(a \propto \lambda/\sqrt{\Delta}\), and \(U, W\) are fixed.`, String.raw`So the decay length \(a/W\) scales as \(\lambda/\sqrt\Delta\), and so does the pitch, apart from a slowly varying logarithm.`, "Each curve is a root find of the exact Snyder formula, not the approximation."],
say: String.raw`The minimum pitch for a fixed crosstalk budget scales roughly as wavelength over the square root of the index contrast, which is why higher contrast and shorter wavelength both pack more links.`,
num: String.raw`0.15 percent, \(V = 2.0\): about 14.5 µm at 450 nm, 20 µm at 637 nm, 38 µm at 1310 nm, close to the paper's 40 µm. At 1 percent and 637 nm, about 9 µm.`,
note: String.raw`Table I of the paper uses 80 µm at 637 nm as "conservative" and 30 µm as aggressive. Using this card, how much margin does 30 µm have at 0.15 percent if the guide sits at V = 1.2?`,
r(fig, ctl) {
  ctl.innerHTML = sl("V", "Equivalent V", 1, 2.4, 0.01, 2.0) + sl("D", "Marker at Δ (%)", 0.01, 2, 0.01, 0.15) + `<div id="ro"></div>`;
  const lams = [[0.45, PB, "450 nm"], [0.637, PC, "637 nm"], [1.31, PP, "1310 nm"]], lD = range(-4, Math.log10(0.02), 50), kt = kTarget(-20, 20);
  const u = () => {
    const V = +$("V").value, D = +$("D").value / 100; $("Vv").textContent = V.toFixed(2); $("Dv").textContent = (D * 100).toFixed(2) + " %";
    const x0 = 70, y0 = 24, w = 540, h = 200, ymin = 0, ymax = Math.log10(1000);
    let s = C3.frame(x0, y0, w, h, -4, Math.log10(0.02), ymin, ymax, [-4, -3, -2, Math.log10(0.02)], [0, 1, 2, 3], "index contrast Δ (log)", "minimum pitch (µm, log)", v => (100 * Math.pow(10, v)).toFixed(v < -3.5 ? 2 : 1) + " %", v => Math.pow(10, v).toFixed(0));
    for (const [lam, c] of lams) s += plot(x0, y0, w, h, lD, lD.map(l => Math.log10(pitchV(V, lam, Math.pow(10, l), kt))), -4, Math.log10(0.02), ymin, ymax, c, 2.4);
    const X = C3.X(x0, w, -4, Math.log10(0.02)); s += `<line x1="${X(Math.log10(D))}" x2="${X(Math.log10(D))}" y1="${y0}" y2="${y0 + h}" stroke="${PA}" stroke-dasharray="4 3"/>`;
    s += C3.legend(x0 + 250, y0 + 18, lams.map(([, c, n]) => [n, c]));
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro(lams.map(([lam, , n]) => [n, f2(pitchV(V, lam, D, kt), 1) + " µm"]));
  };
  ["V", "D"].forEach(i => $(i).oninput = u); u();
}},

{s: "5. Detuning", t: "Slightly different guides barely talk",
intu: String.raw`Everything so far assumed identical guides. Laser written guides at different depths, or written on different days, differ slightly in effective index. A mismatch \(\delta\) in propagation constant stops the slow beat from completing: the power that crosses peaks at \(\kappa^2/(\kappa^2 + \delta^2)\) and then returns. Because the budget κ is only \(5\times10^{-7}\) per µm, an index mismatch of \(10^{-6}\) is already enough to cap the crosstalk far below −20 dB. Drag the mismatch. This is good news for crosstalk, but it cuts both ways: it is the same physics that makes directional couplers in glass hard to control.`,
eq: String.raw`\[ \frac{dA_1}{dz} = -i\kappa A_2 e^{-2i\delta z}, \qquad P_2(z) = \frac{\kappa^2}{\kappa^2 + \delta^2}\sin^2\!\left(\sqrt{\kappa^2 + \delta^2}\,z\right), \qquad \delta = \frac{\beta_1 - \beta_2}{2} = \frac{\pi\,\Delta n_{\mathrm{eff}}}{\lambda_0} \]`,
sym: [[String.raw`\(\delta\)`, "half the propagation constant mismatch of the two guides"], [String.raw`\(\Delta n_{\mathrm{eff}}\)`, "difference in effective index between the two guides on their own"], [String.raw`\(\kappa^2/(\kappa^2 + \delta^2)\)`, "the most power that can ever cross"]],
how: ["Keep the self terms in the coupled equations. Removing a common phase leaves a phase factor that rotates at the mismatch.", String.raw`Solve the 2 by 2 system. The eigenvalues become \(\pm\sqrt{\kappa^2 + \delta^2}\), so the beat is faster but incomplete.`, String.raw`When \(\delta \gg \kappa\), the peak crossing is about \((\kappa/\delta)^2\), tiny.`],
say: String.raw`A mismatch delta between the guides limits the power that can ever cross to kappa squared over kappa squared plus delta squared, so tiny index differences strongly suppress crosstalk in long weak links.`,
num: String.raw`At 637 nm with \(\kappa = 5\times10^{-7}\) µm⁻¹: \(\Delta n_{\mathrm{eff}} = 10^{-7}\) caps crossing at 50 percent, \(10^{-6}\) at about 1 percent, \(10^{-5}\) at about 0.01 percent. Depth to depth variation in a written array is plausibly of order \(10^{-5}\), an estimate, not a measured value.`,
note: String.raw`If the mismatch fluctuates randomly along the 20 cm instead of being constant, does the protection still work? Think about what happens to the phase \(2\delta z\).`,
r(fig, ctl) {
  ctl.innerHTML = sl("lk", "Coupling log₁₀ κ (per µm)", -8, -5, 0.01, Math.log10(5e-7)) + sl("ln", "Mismatch log₁₀ Δn_eff", -9, -4, 0.01, -6) + `<div id="ro"></div>`;
  const lam = 0.637;
  const u = () => {
    const k = Math.pow(10, +$("lk").value), dn = Math.pow(10, +$("ln").value); $("lkv").textContent = GW.sci(k, 2); $("lnv").textContent = GW.sci(dn, 2);
    const d = Math.PI * dn / lam, g = Math.sqrt(k * k + d * d), zs = range(0, 20, 600), P2 = zs.map(z => k * k / (g * g) * Math.sin(g * z * 1e4) ** 2), P0 = zs.map(z => Math.sin(k * z * 1e4) ** 2);
    const x0 = 70, y0 = 24, w = 540, h = 180, ymin = -60, ymax = 0;
    let s = C3.frame(x0, y0, w, h, 0, 20, ymin, ymax, [0, 5, 10, 15, 20], [-60, -40, -20, 0], "distance (cm)", "power in guide 2 (dB)", v => v.toFixed(0), v => v.toFixed(0));
    s += plot(x0, y0, w, h, zs.slice(1), P0.slice(1).map(GW.dB), 0, 20, ymin, ymax, PB, 1.6, "5 4") + plot(x0, y0, w, h, zs.slice(1), P2.slice(1).map(GW.dB), 0, 20, ymin, ymax, PC, 2.2);
    s += `<line x1="${x0}" x2="${x0 + w}" y1="${C3.Y(y0, h, ymin, ymax)(-20)}" y2="${C3.Y(y0, h, ymin, ymax)(-20)}" stroke="${PT}" stroke-dasharray="5 4"/>` + C3.legend(x0 + 230, y0 + h - 12, [["mismatched", PC], ["identical", PB, "5 4"]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["δ / κ", f2(d / k, 2)], ["most that can cross", f2(GW.dB(k * k / (g * g)), 1) + " dB"], ["at 20 cm", f2(GW.dB(P2[P2.length - 1]), 1) + " dB"]]);
  };
  ["lk", "ln"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`Two coupled waveguides exchange power as \(\sin^2\kappa z\), the beat of an even and an odd supermode split by \(\Delta n = \kappa\lambda_0/\pi\). The paper's Eq. 1 is that beat solved for length, and −20 dB over 20 cm at 637 nm needs \(\Delta n \lt 10^{-7}\). The coupling falls almost exponentially with pitch, at the cladding decay rate W/a, so weaker guides and longer wavelengths need larger pitch, roughly as \(\lambda/\sqrt\Delta\). Snyder's formula reproduces the paper's trend, about 20 µm at 637 nm and 38 µm at 1310 nm for 0.15 percent at V = 2. A small mismatch between guides caps the crossing at \(\kappa^2/(\kappa^2 + \delta^2)\), which helps crosstalk but makes couplers hard.`,
sheet: [
[String.raw`\[ P_2 = \sin^2\kappa z, \quad \Delta n = \kappa\lambda_0/\pi, \quad L_c = \lambda_0/(2\Delta n) \]`, "Identical guides and supermodes"],
[String.raw`\[ L = \frac{\lambda_0}{\pi\Delta n}\tan^{-1}\sqrt{P_2/P_1} \]`, "The paper's Eq. 1"],
[String.raw`\[ \kappa = \frac{\sqrt{2\Delta}}{a}\frac{U^2}{V^3}\frac{K_0(Wd/a)}{K_1^2(W)} \]`, "Snyder coupling coefficient"],
[String.raw`\[ d_{\min} \propto \lambda/\sqrt\Delta \]`, "Pitch scaling"],
[String.raw`\[ P_2^{\max} = \frac{\kappa^2}{\kappa^2 + \delta^2}, \quad \delta = \pi\Delta n_{\mathrm{eff}}/\lambda_0 \]`, "Mismatched guides"]],
consts: String.raw`Budget −20 dB over 20 cm, from the paper. Cladding index 1.506, round step cores at a fixed equivalent V (my choice, the paper does not give core radii). Wavelengths 450, 637 and 1310 nm.`,
teach: [
  "Draw two cores, an even and an odd supermode, and write Δn = κλ/π.",
  "Draw P1 and P2 as cos² and sin² and mark L_c.",
  "Write Eq. 1 and plug in −20 dB and 20 cm: Δn below 10⁻⁷.",
  "Draw log κ against pitch as a straight line and a horizontal budget line. Mark their crossing.",
  "Say: pitch goes as λ/√Δ, and mismatch caps crossing at κ²/(κ² + δ²)."
],
qa: [
  ["Why is the crosstalk criterion so strict, −20 dB over 20 cm?", "Each link has neighbours on several sides, and crosstalk adds up from all of them and appears as noise at the receiver. A −20 dB budget per neighbour keeps the summed penalty modest, and 20 cm is a panel scale run."],
  ["Does the vertical neighbour couple differently?", "Yes. The mode is taller than it is wide, so its tail reaches further vertically, and the vertical pitch must be larger, which is why the paper used 100 µm vertically against 50 µm laterally."],
  ["How would you check card 4 with a mode solver?", String.raw`Put two cores in a Tidy3D ModeSolver, solve for two modes, and take the difference of their effective indices as \(\Delta n\). Sweep the gap and find where it crosses \(10^{-7}\). You will need a fine grid and tight tolerances, because \(10^{-7}\) is near the solver's numerical noise.`],
  ["Do more than two neighbours change the answer?", "In a large array, light spreads to many guides like a discrete wave, but at the very weak coupling here each neighbour takes power almost independently, so the per neighbour budget is a good first estimate."]
],
mistakes: [
  "Using the core index contrast as the Δn of Eq. 1. It is the supermode splitting, about 10⁴ times smaller here.",
  "Assuming crosstalk falls linearly with pitch. It falls exponentially.",
  "Comparing pitches at different V without saying so. The weak guide's pitch can be more than twice the strong guide's.",
  "Taking a mode solver's Δn at face value near 10⁻⁷ without checking its convergence."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Eq. 1 and Fig. 6b", "A. W. Snyder, Coupled-mode theory for optical fibers, J. Opt. Soc. Am. 62, 1267 (1972)", "A. W. Snyder and J. D. Love, Optical Waveguide Theory (Chapman and Hall, 1983), Ch. 18 and 29", "A. Yariv, Coupled-mode theory for guided-wave optics, IEEE J. Quantum Electron. 9, 919 (1973)", "K. Okamoto, Fundamentals of Optical Waveguides, 2nd ed. (Academic Press, 2006), Ch. 4", "PIC Part 1 Lesson 4 (directional couplers and coupled mode theory)"]
});
})();
