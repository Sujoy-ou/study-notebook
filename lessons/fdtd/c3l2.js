/* Lesson 3.2: The perfectly matched layer. */
/* Measure the reflection of a 1D graded PML: a right-going pulse, a probe, and the returning amplitude in dB. */
function FD32_measure(L, m, smax, S) {
  const N = 700, sim = new FD.Yee1(N, S, null, { bc: "pml", pml: L, order: m, smax });
  const g = x => Math.exp(-Math.pow((x - 220) / 8, 2));
  for (let i = 0; i < N; i++) { sim.ez[i] = g(i); sim.hy[i] = -g(i + 0.5 + 0.5 * S); }
  let inc = 0, back = 0; const probe = 330, tEnd = (N - probe) * 2 + 200;
  while (sim.t * S < tEnd) { sim.step(null); const tt = sim.t * S, v = Math.abs(sim.ez[probe]); if (tt < 200) inc = Math.max(inc, v); else if (tt > 260) back = Math.max(back, v); }
  return { R: back / inc, sim };
}

addLesson("fdtd", "a3", {
level: "Core", num: "Lesson 3.2",
id: "fdtd-3-2", title: "The perfectly matched layer", short: "3.2 The PML",
big: String.raw`A perfectly matched layer (PML) is an artificial absorbing material placed around the box. Mathematically it is a stretch of the coordinate into the complex plane: inside it every outgoing wave keeps oscillating but also decays, and because the stretch changes only the coordinate, the interface with the real region produces no reflection at all, for any angle and any frequency. That is true for the continuous equations. On the grid the layer is only a few cells thick, so its absorption is turned up gradually with a polynomial grading, and two small errors remain: a reflection from the grading itself and a leftover wave that crosses the layer, bounces off its back and returns. A convolutional PML adds two more parameters so that evanescent and very low-frequency waves are absorbed too.`,
bridge: String.raw`Berenger (1994), Roden and Gedney (2000), Johnson's PML notes, Taflove and Hagness Ch. 7. Tidy3D's default PML in version 2.11: 12 layers, sigma order 3, sigma max 1.5, kappa max 3, alpha 0.`,
cards: [
{s: "1. Complex stretching", t: "A coordinate that turns waves into decaying waves",
intu: String.raw`Step through. A wave \(e^{i(kx - \omega t)}\) leaves the box along \(x\). Replace \(x\) inside the layer by a complex coordinate \(\tilde x = x + \frac{i}{\omega}\int\sigma\,dx'\). The wave becomes \(e^{ikx}\) times a real exponential that decays. Because \(k = \omega/c\), the decay rate \(\sigma/c\) does not depend on frequency. The equations outside the layer are untouched, and the stretched solution matches the real one at the interface exactly, so nothing reflects, at any angle, for any frequency. In practice the stretch becomes extra loss terms in the update equations.`,
eq: String.raw`\[ \tilde x = x + \frac{i}{\omega}\int_0^x \sigma(x')\,dx' \quad\Rightarrow\quad e^{ik\tilde x} = e^{ikx}\, \exp\!\left(-\frac{k_x}{\omega}\int_0^x \sigma\,dx'\right) \]`,
sym: [[String.raw`\(\sigma(x)\)`, "PML conductivity profile, zero outside the layer"], [String.raw`\(k_x\)`, "wavenumber component normal to the layer"], [String.raw`\(\tilde x\)`, "the complex-stretched coordinate"]],
how: [String.raw`Write \(\partial/\partial x \to \frac{1}{s_x}\partial/\partial x\) with \(s_x = 1 + i\sigma/\omega\).`, String.raw`A wave \(e^{ik_x x}\) then satisfies the same equations with \(x\) replaced by \(\tilde x\).`, String.raw`The imaginary part of \(\tilde x\) gives decay \(\exp(-\frac{k_x}{\omega}\int\sigma)\), with \(k_x/\omega = \cos\theta/c\).`, "At the interface the field and its derivative are continuous by construction: no reflection."],
say: "A PML is a complex coordinate stretch. Outgoing waves decay inside it, and in the continuous equations the interface does not reflect at any angle or frequency.",
num: String.raw`Decay rate \(\sigma\cos\theta/c\): independent of frequency, weaker at grazing angles.`,
r(fig, ctl) {
  const cap = ["A wave travelling right, toward the edge of the box.", "Inside the layer (grey) x is stretched into the complex plane: the wave decays while it keeps its wavelength.", "The decay starts smoothly at the interface, so no reflected wave is created.", "On a grid the layer is only a few cells thick, so σ is graded up from zero to keep the reflection from the grading small."];
  LC.steps(ctl, 4, k => {
    const xs = range(0, 1, 500), x0 = 0.55, sig = x => x < x0 ? 0 : Math.pow((x - x0) / (1 - x0), k === 3 ? 3 : 1) * 1;
    let I = 0; const env = xs.map((x, i) => { if (i) I += sig(x) * (xs[1] - xs[0]); return k === 0 ? 1 : Math.exp(-I * 9); });
    let s = k >= 1 ? `<rect x="${40 + x0 * 600}" y="30" width="${(1 - x0) * 600}" height="170" fill="var(--gray-bg)"/>` + FD.txt(40 + x0 * 600 + 8, 46, "PML") : "";
    s += plot(40, 30, 600, 170, xs, xs.map((x, i) => env[i] * Math.cos(2 * Math.PI * x * 9)), 0, 1, -1.2, 1.2, "var(--blue)", 2);
    if (k >= 1) s += plot(40, 30, 600, 170, xs, env, 0, 1, -1.2, 1.2, "var(--coral)", 1.4, "5 4");
    if (k === 3) s += plot(40, 30, 600, 170, xs, xs.map(sig), 0, 1, -1.2, 1.2, "var(--purple)", 2);
    s += C3.legend(60, 228, k === 3 ? [["field", "var(--blue)"], ["envelope", "var(--coral)"], ["σ(x), cubic grading", "var(--purple)"]] : [["field", "var(--blue)"], ["envelope", "var(--coral)"]]);
    fig.innerHTML = svg(238, s);
    return cap[k];
  });
}},
{s: "2. Tune a real PML", t: "Layers, grading order and strength",
intu: String.raw`This runs a real 1D FDTD: a pulse moves right into a graded PML backed by a PEC wall, and the probe measures how much comes back, in dB. Change the three knobs. If \(\sigma_\text{max}\) is too small, the wave crosses the layer, reflects off the back wall and returns (the theory line). If it is too large or the grading too steep, the wave sees a sudden change from cell to cell and reflects at the grading itself. The best setting balances the two, and more layers give a lower floor. A good PML reaches −60 to −100 dB.`,
eq: String.raw`\[ \sigma(x) = \sigma_\text{max}\left(\frac{x}{d}\right)^m, \qquad R(0) \approx \exp\!\left(-\frac{2\,\sigma_\text{max}\,d}{(m+1)\,\varepsilon_0 c}\right) \]`,
sym: [["d", "PML thickness"], ["m", "grading order, typically 3 or 4"], [String.raw`\(R(0)\)`, "round-trip reflection at normal incidence for the continuous layer backed by a PEC wall"]],
how: ["Grade σ up from zero so the change per cell is small.", "Integrate σ across the layer for the round-trip attenuation.", "The measured reflection is the larger of the round-trip term and the discretization term."],
say: "A discrete PML has two error sources, the round trip through a weak layer and the reflection from too steep a grading, and its parameters balance the two.",
num: "Here the normalized σ is the loss per cell, σΔt/ε0. The theory line uses the same units.",
r(fig, ctl) {
  ctl.innerHTML = sl("L", "Layers", 4, 40, 1, 12) + sl("m", "Grading order m", 1, 5, 1, 3) + sl("sm", "σ max (loss per cell)", 0.05, 3, 0.05, 0.8) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const L = +$("L").value, m = +$("m").value, sm = +$("sm").value, S = 0.5; $("Lv").textContent = L; $("mv").textContent = m; $("smv").textContent = sm.toFixed(2);
    const smaxes = range(0.05, 3, 16), meas = smaxes.map(v => 20 * Math.log10(Math.max(FD32_measure(L, m, v, S).R, 1e-8)));
    const theo = smaxes.map(v => 20 * Math.log10(Math.exp(-2 * v * L / ((m + 1) * S))));
    let s = C3.frame(70, 20, 560, 180, 0, 3, -120, 0, [0, 1, 2, 3], [-120, -80, -40, 0], "σ max (loss per cell)", "reflection (dB)") + plot(70, 20, 560, 180, smaxes, theo, 0, 3, -120, 0, "var(--purple)", 1.6, "5 4") + plot(70, 20, 560, 180, smaxes, meas, 0, 3, -120, 0, "var(--coral)", 2.5);
    const X = C3.X(70, 560, 0, 3); s += `<line x1="${X(sm)}" x2="${X(sm)}" y1="20" y2="200" stroke="var(--teal)"/>`;
    s += C3.legend(90, 266, [["measured FDTD", "var(--coral)"], ["round trip only (theory)", "var(--purple)"]]);
    fig.innerHTML = svg(276, s);
    const r = FD32_measure(L, m, sm, S).R;
    $("ro").innerHTML = FD.ro([["measured at your σ max", FD.f(20 * Math.log10(Math.max(r, 1e-8)), 1) + " dB"], ["best on this curve", FD.f(Math.min(...meas), 1) + " dB"]]);
  };
  ["L", "m", "sm"].forEach(i => $(i).oninput = u); u();
}},
{s: "3. Angles and evanescent waves", t: "Where a PML is weakest",
intu: String.raw`The decay rate inside the layer is proportional to \(\cos\theta\), so waves that skim along the layer are absorbed slowly and reflect more. Move the angle slider and the layer count. Evanescent waves, which decay instead of oscillating, are not absorbed at all by the simple stretch, because they have no real \(k_x\) to multiply. The complex frequency shifted PML (CFS or convolutional PML) adds a real stretch \(\kappa\) that speeds up the decay of evanescent fields and a shift \(\alpha\) that stops absorption of very low frequencies. The practical rule follows: keep structures and their evanescent tails away from the PML, and let waveguides cross it at a right angle.`,
eq: String.raw`\[ R(\theta) = R(0)^{\cos\theta}, \qquad s_x = \kappa_x + \frac{\sigma_x}{\alpha_x - i\omega\varepsilon_0} \ \ (\text{CFS-PML}) \]`,
sym: [[String.raw`\(\kappa\)`, "real stretch, helps evanescent waves"], [String.raw`\(\alpha\)`, "frequency shift, stops absorption near zero frequency"]],
how: [String.raw`The attenuation integral contains \(k_x = k\cos\theta\).`, String.raw`So the round-trip factor becomes \(R(0)^{\cos\theta}\), which tends to 1 as \(\theta \to 90°\).`, "For evanescent waves the stretch alone gives no decay, the κ term is needed."],
say: "A PML is weakest at grazing incidence and for evanescent waves. That is why structures should cross it at normal incidence and stay clear of it otherwise.",
num: String.raw`If \(R(0) = -80\) dB then \(R(60°) = -40\) dB and \(R(85°) \approx -7\) dB.`,
r(fig, ctl) {
  ctl.innerHTML = sl("R0", "R(0) of the layer (dB)", -120, -20, 5, -80) + sl("th", "Angle (degrees)", 0, 89, 1, 60) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const R0 = +$("R0").value, th = +$("th").value; $("R0v").textContent = R0 + " dB"; $("thv").textContent = th + "°";
    const a = range(0, 89.5, 200), R = a.map(t => R0 * Math.cos(t * Math.PI / 180));
    let s = C3.frame(70, 20, 560, 180, 0, 90, -120, 0, [0, 30, 60, 90], [-120, -80, -40, 0], "angle of incidence (degrees)", "reflection (dB)") + plot(70, 20, 560, 180, a, R, 0, 90, -120, 0, "var(--coral)", 2.5);
    const X = C3.X(70, 560, 0, 90); s += `<line x1="${X(th)}" x2="${X(th)}" y1="20" y2="200" stroke="var(--teal)"/>`;
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = FD.ro([["reflection at your angle", FD.f(R0 * Math.cos(th * Math.PI / 180), 1) + " dB"], ["as an amplitude", FD.sci(Math.pow(10, R0 * Math.cos(th * Math.PI / 180) / 20), 1)]]);
  };
  $("R0").oninput = u; $("th").oninput = u; u();
}},
{s: "4. How far away?", t: "Keep evanescent tails out of the PML",
intu: String.raw`A membrane parallel to a PML leaks part of its guided mode into the layer through the evanescent tail, and the PML absorbs it: the mode gets an artificial loss that does not exist in reality. Move the PML closer. The fraction of the mode power that reaches the PML falls as \(e^{-2\gamma g}\), with \(\gamma\) the decay rate of the tail (Lesson 2.3). For the TE\(_0\) mode of a 160 nm membrane of index 3.49 at 795 nm the decay length is about 44 nm, so half a wavelength of clearance already makes this power tiny. Modes close to cutoff have long tails and need much more room.`,
eq: String.raw`\[ \frac{P_\text{tail in PML}}{P_\text{mode}} \approx C\,e^{-2\gamma g}, \qquad \gamma = k_0\sqrt{n_\text{eff}^2 - n_\text{clad}^2} \]`,
sym: [["g", "gap between the membrane surface and the PML"], [String.raw`\(\gamma\)`, "decay rate of the evanescent tail"]],
how: ["Compute the mode and its decay rate.", "Choose the gap so the tail power at the PML is negligible.", "Check by moving the PML and watching the reported numbers (Lesson 2.4)."],
say: "Structures must stay far enough from a parallel PML that their evanescent tails are negligible there, otherwise the PML adds artificial loss.",
num: "A rule of thumb is at least half a wavelength between any structure and a PML that it does not cross.",
r(fig, ctl) {
  ctl.innerHTML = sl("g", "Gap to the PML (nm)", 20, 600, 5, 200) + sl("ne", "Mode n_eff", 1.05, 3.4, 0.01, 3.07) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const g = +$("g").value, ne = +$("ne").value; $("gv").textContent = g; $("nev").textContent = ne.toFixed(2);
    const gam = 2 * Math.PI / 795 * Math.sqrt(ne * ne - 1), zs = range(0, 700, 400), X = C3.X(60, 560, 0, 700);
    const prof = zs.map(z => z < 80 ? Math.cos(z / 80 * 0.9) : Math.cos(0.9) * Math.exp(-gam * (z - 80)));
    let s = `<rect x="${X(0)}" y="30" width="${X(80) - X(0)}" height="160" fill="var(--blue-bg)"/>` + FD.txt(X(40), 24, "half membrane", "ts", "middle");
    s += `<rect x="${X(80 + g)}" y="30" width="${Math.max(0, 620 - X(80 + g))}" height="160" fill="var(--gray-bg)"/>` + FD.txt(Math.min(600, X(80 + g) + 6), 46, "PML");
    s += C3.frame(60, 30, 560, 160, 0, 700, 0, 1.05, [0, 200, 400, 600], [0, 1], "z from the membrane centre (nm)", "|E|") + plot(60, 30, 560, 160, zs, prof, 0, 700, 0, 1.05, "var(--blue)", 2);
    fig.innerHTML = svg(236, s);
    const frac = Math.exp(-2 * gam * g);
    $("ro").innerHTML = FD.ro([["decay length 1/γ", FD.f(1 / gam, 0) + " nm"], ["relative tail power at the PML", FD.sci(frac, 1)], ["verdict", frac < 1e-6 ? "safe" : frac < 1e-3 ? "probably fine, check" : "too close"]]);
  };
  $("g").oninput = u; $("ne").oninput = u; u();
}},
FD.ckpt({ step: 3, t: "The PML around the PBS",
  intu: String.raw`The PBS box has the default PML on all faces. The input and output waveguides cross it at a right angle, the best case, and their modes are absorbed as if the waveguides went on forever. Above and below the membrane there is air between the membrane and the PML, and the TE-like and TM-like tails must have decayed before they reach it. The TM-like mode of a thin membrane has the weaker confinement, so it is the one to check. If a run ever looks lossy without reason, move the PML away and compare.`,
  code: ["td.PML()                       # num_layers=12, sigma order 3, sigma max 1.5, kappa max 3, alpha 0", "td.PML(num_layers=24)          # thicker, if reflections show up", "td.StablePML()                 # 40 layers, more robust for dispersive media", "td.Absorber()                  # adiabatic absorber, 40 layers, not a PML but very robust", "boundary_spec = td.BoundarySpec.all_sides(boundary=td.PML())"],
  hi: [0, 4],
  on: ["design", "ports", "pml"], cap: "waveguides cross the PML at 90 degrees, everything else keeps its distance",
  eq: String.raw`\[ \text{Tidy3D default: } 12 \text{ layers},\ \sigma \propto (x/d)^3,\ \kappa_\text{max} = 3 \]`,
  sym: [["StablePML, Absorber", "slower to absorb but more robust, 40 layers by default"]],
  how: ["Start with the default PML.", "Keep the membrane at least about half a wavelength from the top and bottom PML.", "If results change when the PML moves, increase the distance or the layers."],
  say: "The PBS uses the default 12-layer PML on all faces, with the waveguides crossing it at normal incidence and the membrane far enough from the top and bottom layers.",
  num: "Defaults read from tidy3d 2.11.2: PMLParams <code>sigma_order</code> 3, <code>sigma_max</code> 1.5, <code>kappa_order</code> 3, <code>kappa_max</code> 3.0, <code>alpha_max</code> 0."
})
],
summary: String.raw`A PML stretches the coordinate into the complex plane, \(\tilde x = x + \frac{i}{\omega}\int\sigma\), so outgoing waves decay at a frequency-independent rate and the continuous interface never reflects. On the grid, polynomial grading \(\sigma \propto (x/d)^m\) balances the round-trip reflection \(\exp(-2\sigma_\text{max}d/((m+1)\varepsilon_0c))\) against the reflection from the grading. The PML is weakest at grazing incidence, \(R(\theta) = R(0)^{\cos\theta}\), and for evanescent waves, which the CFS form with \(\kappa\) and \(\alpha\) handles. Waveguides should cross the PML at a right angle and everything else stay clear of it.`,
sheet: [
[String.raw`\[ \tilde x = x + \frac{i}{\omega}\int_0^x \sigma\,dx' \]`, "Complex coordinate stretch"],
[String.raw`\[ \sigma(x) = \sigma_\text{max}(x/d)^m \]`, "Polynomial grading"],
[String.raw`\[ R(0) \approx \exp\!\Big(-\frac{2\sigma_\text{max}d}{(m+1)\varepsilon_0c}\Big), \quad R(\theta) = R(0)^{\cos\theta} \]`, "Round-trip reflection of a PEC-backed PML"],
[String.raw`\[ s_x = \kappa_x + \frac{\sigma_x}{\alpha_x - i\omega\varepsilon_0} \]`, "CFS (convolutional) PML stretch factor"]],
teach: [
  "Draw a wave entering a grey layer and decaying while it keeps its wavelength.",
  "Write x tilde = x + (i/ω)∫σ. Show how e^{ik x tilde} splits into an oscillation and a decay.",
  "Say why it does not reflect: the equations are only stretched, so the solutions match at the interface.",
  "On the grid: grade σ, and name the two errors, round trip and grading reflection.",
  "End with the rules: waveguides cross it at 90 degrees, tails stay clear of it, grazing waves are its weakness."
],
qa: [
  ["Why is it called perfectly matched?", "Because in the continuous equations the layer's impedance matches free space for every angle and frequency, so the interface reflects nothing. Only the discretization and the finite thickness leave a small reflection."],
  ["Why does Tidy3D also offer StablePML and an adiabatic absorber?", "A standard PML can become unstable with some dispersive materials or structures extending into it at angles. The stable PML and the absorber trade absorption speed for robustness, and they need more layers, 40 by default."],
  ["How do you check the PML is good enough?", "Move it further away and add layers. If the reported transmission does not change within the precision you quote, the PML is not affecting the result. You can also look for light coming back in the field monitors."],
  ["What happens if a waveguide ends just before the PML?", "Its mode reflects off the waveguide end and radiates, which both reflects light back into the device and leaks scattered light. Waveguides should run through the PML to the edge of the box."]
],
mistakes: [
  "Letting a waveguide stop short of the PML.",
  "Placing the PML right on top of a membrane, inside the evanescent tail.",
  "Turning σ max up to get more absorption, and getting more grading reflection instead.",
  "Assuming PML problems only appear as reflections. A PML too close to a guided mode shows up as false loss."
],
videos: [FD.vid("f6", "The whole lecture. It judges PML performance by the reflected amplitude, not intensity."), FD.vid("r5304", "Lecture 3c (the perfectly matched layer) and Lecture 5d (convolutional PML).")],
sources: [FD.R.berenger, FD.R.roden, FD.R.sjpml, FD.R.taflove + ", Ch. 7 (perfectly matched layer absorbing boundary conditions)", FD.R.td + ": PML, StablePML, Absorber, PMLParams; the example \"Suppressing artificial reflections with absorber and PML boundaries\""]
});
