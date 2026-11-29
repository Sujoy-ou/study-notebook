/* Lesson 5.1: Dispersive models in FDTD. */
/* Lorentz or Drude permittivity at wavelength lam (nm). Frequencies as photon energies in eV. */
function FD51_eps(model, lam, p) {
  const w = 1239.84 / lam;
  if (model === "drude") { const den = w * w + p.g * p.g; return [p.einf - p.wp * p.wp / den, p.wp * p.wp * p.g / (w * den)]; }
  const a = p.w0 * p.w0 - w * w, b = p.g * w, den = a * a + b * b, f = p.de * p.w0 * p.w0;
  return [p.einf + f * a / den, f * b / den];
}
const FD51_nk = e => { const m = Math.hypot(e[0], e[1]); return [Math.sqrt((m + e[0]) / 2), Math.sqrt(Math.max(0, (m - e[0]) / 2))]; };

addLesson("fdtd", "a5", {
level: "Core", num: "Lesson 5.1",
id: "fdtd-5-1", title: "Dispersive models in FDTD", short: "5.1 Dispersive models",
big: String.raw`Real materials respond differently at different frequencies: their index changes with wavelength and they absorb near their resonances. A frequency-domain solver can simply use the measured value at each wavelength, but FDTD runs in time, where a frequency-dependent permittivity is a memory of the past fields. FDTD therefore describes a dispersive material by a sum of simple resonances (Lorentz, Drude, Debye or the general pole-residue form) and adds one small differential equation per resonance, updated every time step alongside E and H. Tidy3D fits such models to measured n and k data. Any physical model must also be causal, which ties the index and the absorption together through the Kramers-Kronig relations.`,
bridge: String.raw`Taflove and Hagness Ch. 9, Schneider Ch. 10, Tidy3D PoleResidue and the dispersion fitter. Lesson 5.2 applies this to GaAs and CeO2 near 795 nm.`,
cards: [
{s: "1. Lorentz and Drude", t: "A resonance shapes both the index and the loss",
intu: String.raw`A Lorentz oscillator is a bound charge on a spring: below its resonance it raises the permittivity, at the resonance it absorbs, above it the permittivity dips. A Drude term is a free charge with no spring, the model for metals and free carriers. Move the parameters and watch the real part (blue) and imaginary part (coral) of \(\varepsilon\) against wavelength, with 795 nm marked. Notice that every loss peak comes with a swing in the real part: one cannot exist without the other. That is causality, written as the Kramers-Kronig relations.`,
eq: String.raw`\[ \varepsilon_\text{L}(\omega) = \varepsilon_\infty + \frac{\Delta\varepsilon\,\omega_0^2}{\omega_0^2 - \omega^2 - i\gamma\omega}, \qquad \varepsilon_\text{D}(\omega) = \varepsilon_\infty - \frac{\omega_p^2}{\omega^2 + i\gamma\omega} \]`,
sym: [[String.raw`\(\omega_0\)`, "resonance frequency"], [String.raw`\(\gamma\)`, "damping, the width of the loss peak"], [String.raw`\(\Delta\varepsilon\)`, "strength of the resonance"], [String.raw`\(\omega_p\)`, "plasma frequency of the free charges"], [String.raw`\(\varepsilon_\infty\)`, "background permittivity from resonances far above the band"]],
how: [String.raw`Newton's law for a bound charge: \(\ddot x + \gamma\dot x + \omega_0^2x = qE/m\).`, String.raw`At one frequency, \(x \propto E/(\omega_0^2 - \omega^2 - i\gamma\omega)\), and the polarization \(P = Nqx\).`, String.raw`\(\varepsilon = 1 + P/(\varepsilon_0E)\) gives the Lorentz form. Remove the spring (\(\omega_0 = 0\)) for Drude.`],
say: "A Lorentz term models a bound resonance and a Drude term free carriers. Both make the permittivity complex and frequency dependent, and every absorption peak comes with a change of the real part.",
num: String.raw`Photon energies: 795 nm is 1.560 eV. The axis spans 400 to 1200 nm.`,
r(fig, ctl) {
  let model = "lor"; ctl.innerHTML = btns([["lor", "Lorentz"], ["drude", "Drude"]], "m") + sl("w0", "ω0 or ωp (eV)", 0.5, 4, 0.01, 1.6) + sl("g", "γ (eV)", 0.01, 1, 0.01, 0.15) + sl("de", "Δε (Lorentz)", 0.1, 5, 0.1, 2) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "m", model); const w0 = +$("w0").value, g = +$("g").value, de = +$("de").value; $("w0v").textContent = w0.toFixed(2); $("gv").textContent = g.toFixed(2); $("dev").textContent = de.toFixed(1);
    const p = { einf: model === "lor" ? 4 : 2, w0, wp: w0, g, de }, ls = range(400, 1200, 300), E = ls.map(l => FD51_eps(model, l, p));
    const re = E.map(e => e[0]), im = E.map(e => e[1]), lo = Math.max(-15, Math.min(...re, 0) - 0.5), hi = Math.min(20, Math.max(...re, ...im) + 0.5);
    let s = C3.frame(70, 20, 560, 180, 400, 1200, lo, hi, [400, 600, 800, 1000, 1200], [], "wavelength (nm)", "ε") + plot(70, 20, 560, 180, ls, re, 400, 1200, lo, hi, "var(--blue)", 2.4) + plot(70, 20, 560, 180, ls, im, 400, 1200, lo, hi, "var(--coral)", 2.4);
    const X = C3.X(70, 560, 400, 1200); s += `<line x1="${X(795)}" x2="${X(795)}" y1="20" y2="200" stroke="var(--teal)" stroke-dasharray="4 3"/>` + FD.txt(X(795) + 4, 34, "795 nm");
    s += FD.txt(76, 36, `${FD.f(lo, 1)} to ${FD.f(hi, 1)}`) + C3.legend(90, 266, [["Re ε", "var(--blue)"], ["Im ε (loss)", "var(--coral)"]]);
    fig.innerHTML = svg(276, s);
    const e = FD51_eps(model, 795, p), nk = FD51_nk(e);
    $("ro").innerHTML = FD.ro([["ε at 795 nm", FD.f(e[0], 3) + " + " + FD.f(e[1], 3) + "i"], ["n, κ at 795 nm", FD.f(nk[0], 3) + ", " + FD.f(nk[1], 4)]]);
  };
  ["w0", "g", "de"].forEach(i => $(i).oninput = u); ctl.querySelectorAll("button[data-m]").forEach(b => b.onclick = () => { model = b.dataset.m; u(); }); u();
}},
{s: "2. Dispersion in time", t: "One extra equation per resonance, every time step",
intu: String.raw`Step through. In time, a Lorentz material is a polarization that obeys the spring equation driven by the electric field. FDTD stores that polarization (or its current) as an extra field on the grid, updates it with a central difference like everything else, and adds its current to Ampère's law. This is the auxiliary differential equation (ADE) method. Each pole costs one or two extra arrays and a few operations per cell. Tidy3D writes every dispersive material in the pole-residue form, a sum of complex poles, so one update rule covers Lorentz, Drude, Debye and fitted data alike.`,
eq: String.raw`\[ \frac{\partial^2\mathbf{P}}{\partial t^2} + \gamma\frac{\partial\mathbf{P}}{\partial t} + \omega_0^2\mathbf{P} = \varepsilon_0\Delta\varepsilon\,\omega_0^2\,\mathbf{E}, \qquad \varepsilon_0\varepsilon_\infty\frac{\partial\mathbf{E}}{\partial t} = \nabla\times\mathbf{H} - \frac{\partial\mathbf{P}}{\partial t} \]`,
sym: [[String.raw`\(\mathbf{P}\)`, "polarization of the resonance, an extra field on the grid"], [String.raw`\(\partial\mathbf{P}/\partial t\)`, "polarization current, added to Ampère's law"], ["ADE", "auxiliary differential equation"]],
how: [String.raw`Write \(\varepsilon(\omega)\mathbf{E}\) as \(\varepsilon_\infty\mathbf{E} + \mathbf{P}/\varepsilon_0\) with P obeying the oscillator equation.`, "Discretize the oscillator equation with central differences in time.", "Each step: update H, update P from the current E, update E with the polarization current."],
say: "FDTD handles a dispersive material with an auxiliary differential equation per pole, a polarization field updated every step and coupled to Ampère's law.",
num: "Each pole adds memory for its polarization field in every cell of that material.",
r(fig, ctl) {
  const T = [
    [String.raw`\mathbf{D}(\omega) = \varepsilon_0\varepsilon(\omega)\mathbf{E}(\omega) = \varepsilon_0\varepsilon_\infty\mathbf{E} + \mathbf{P}, \qquad \mathbf{P}(\omega) = \frac{\varepsilon_0\Delta\varepsilon\,\omega_0^2}{\omega_0^2 - \omega^2 - i\gamma\omega}\mathbf{E}(\omega)`],
    [String.raw`(-i\omega \to \partial_t): \quad \ddot{\mathbf{P}} + \gamma\dot{\mathbf{P}} + \omega_0^2\mathbf{P} = \varepsilon_0\Delta\varepsilon\,\omega_0^2\mathbf{E}`],
    [String.raw`\frac{\mathbf{P}^{n+1} - 2\mathbf{P}^{n} + \mathbf{P}^{n-1}}{\Delta t^2} + \gamma\frac{\mathbf{P}^{n+1} - \mathbf{P}^{n-1}}{2\Delta t} + \omega_0^2\mathbf{P}^n = \varepsilon_0\Delta\varepsilon\,\omega_0^2\mathbf{E}^n`],
    [String.raw`\varepsilon(\omega) = \varepsilon_\infty - \sum_p\left[\frac{c_p}{j\omega + a_p} + \frac{c_p^{*}}{j\omega + a_p^{*}}\right] \quad (\text{Tidy3D PoleResidue})`]
  ];
  const cap = ["Split the response into an instant part (ε∞) and a resonant polarization P.", "In time, the frequency response becomes a driven, damped oscillator for P.", "Central differences in time give an explicit update for P, done every step.", "Tidy3D stores every dispersive model as complex poles and residues, so one update covers all of them."];
  LC.steps(ctl, 4, k => { LC.mathFig(fig, T[k]); return cap[k]; });
}},
{s: "3. Fit the data", t: "One Lorentz pole against measured GaAs",
intu: String.raw`The dots are measured room-temperature GaAs data around 795 nm, converted to \(\varepsilon = (n + i\kappa)^2\). The curves are a single Lorentz pole with a background that you control. Try to match both the real and the imaginary part over the PBS band (shaded). The best single pole, about \(\varepsilon_\infty = 10.6\), \(\omega_0 = 2.27\) eV, \(\gamma = 0.37\) eV, \(\Delta\varepsilon = 1.47\), reaches an rms error near 0.08 inside the band, but no single pole follows the band edge beyond 850 nm, where the absorption drops to zero. A fitter does this automatically with several poles and checks that the result is passive (never gains energy) and stable in time. Fitted models are only valid inside the fitted range.`,
eq: String.raw`\[ \varepsilon_\text{data} = (n + i\kappa)^2, \qquad \text{minimize } \sum_j\big|\varepsilon_\text{model}(\lambda_j) - \varepsilon_\text{data}(\lambda_j)\big|^2 \]`,
sym: [["passive", "Im ε ≥ 0 at every frequency (no gain)"], ["fitted range", "the wavelengths where the fit is trusted"]],
how: ["Convert n and k to complex ε.", "Choose a number of poles.", "Adjust the pole parameters to minimize the error, with passivity enforced."],
say: "Dispersive materials are fitted to measured n and k with a small number of poles that must be passive and stable, and the fit is valid only over the fitted range.",
num: "Data: Papatryfonos et al. 2021 (MBE GaAs, ellipsometry), via the refractiveindex.info database.",
r(fig, ctl) {
  ctl.innerHTML = sl("ei", "ε∞", 1, 13, 0.1, 10) + sl("w0", "ω0 (eV)", 1.3, 2.5, 0.005, 2.0) + sl("g", "γ (eV)", 0.01, 0.5, 0.005, 0.3) + sl("de", "Δε", 0.1, 6, 0.05, 2) + `<div class="readout" id="ro"></div>`;
  const D = FD.GAAS.papa.filter(r => r[0] < 0.9).map(r => [r[0] * 1000, r[1] * r[1] - r[2] * r[2], 2 * r[1] * r[2]]);
  const u = () => {
    const p = { einf: +$("ei").value, w0: +$("w0").value, g: +$("g").value, de: +$("de").value }; ["ei", "w0", "g", "de"].forEach(i => $(i + "v").textContent = (+$(i).value).toFixed(i === "w0" ? 3 : 2));
    const ls = range(680, 900, 200), E = ls.map(l => FD51_eps("lor", l, p)), X = C3.X(70, 560, 680, 900), Y = C3.Y(20, 160, 10, 15), Yi = C3.Y(200, 70, 0, 1.2);
    let s = `<rect x="${X(735)}" y="20" width="${X(835) - X(735)}" height="250" fill="var(--teal-bg)"/>` + C3.frame(70, 20, 560, 160, 680, 900, 10, 15, [], [10, 12, 14], "", "Re ε") + plot(70, 20, 560, 160, ls, E.map(e => e[0]), 680, 900, 10, 15, "var(--blue)", 2.2);
    s += C3.frame(70, 200, 560, 70, 680, 900, 0, 1.2, [700, 750, 800, 850, 900], [0, 1], "wavelength (nm)", "Im ε") + plot(70, 200, 560, 70, ls, E.map(e => e[1]), 680, 900, 0, 1.2, "var(--coral)", 2.2);
    let err = 0, nb = 0;
    D.forEach(([l, a, b]) => { s += `<circle cx="${X(l)}" cy="${Y(a)}" r="4" fill="var(--blue)"/><circle cx="${X(l)}" cy="${Yi(b)}" r="4" fill="var(--coral)"/>`; if (l >= 735 && l <= 835) { const e = FD51_eps("lor", l, p); err += (e[0] - a) ** 2 + (e[1] - b) ** 2; nb++; } });
    fig.innerHTML = svg(310, s);
    const e = FD51_eps("lor", 795, p), nk = FD51_nk(e);
    $("ro").innerHTML = FD.ro([["rms error in the band", FD.f(Math.sqrt(err / nb), 3)], ["model n, κ at 795 nm", FD.f(nk[0], 3) + ", " + FD.f(nk[1], 3)], ["data at 795 nm", "3.656, 0.078"]]);
  };
  ["ei", "w0", "g", "de"].forEach(i => $(i).oninput = u); u();
}},
{s: "4. When constant is fine", t: "How much does the index change across your band?",
intu: String.raw`The simplest model is a constant real permittivity, \(\varepsilon_r = n^2\). It ignores both dispersion and loss. Whether that is acceptable depends on how much the real material changes across the band and how much it absorbs. Pick a wavelength band. The dots are measured GaAs, the line the constant index you set. Below the bandgap (beyond about 870 nm at room temperature) GaAs is nearly lossless and changes slowly, so a constant is a fair approximation over a narrow band. Above the gap, around 795 nm, the index changes by several hundredths across the band and the absorption is large.`,
eq: String.raw`\[ \Delta n_\text{band} = \max_\text{band} n - \min_\text{band} n, \qquad \alpha = \frac{4\pi\kappa}{\lambda_0} \]`,
sym: [[String.raw`\(\Delta n_\text{band}\)`, "change of the real index across the band"], [String.raw`\(\alpha\)`, "intensity absorption coefficient"]],
how: ["Look up measured n and κ over the band.", "Compare the change of n with the precision you need for phases.", "Check whether κ is negligible over the path length of the device."],
say: "A constant, lossless permittivity is acceptable only when the measured index changes little across the band and the absorption over the device length is negligible. Both must be checked at the operating wavelength.",
num: String.raw`Measured GaAs at room temperature: 735 to 835 nm, \(n\) from about 3.69 to 3.60, \(\kappa\) from 0.10 to 0.06.`,
r(fig, ctl) {
  ctl.innerHTML = sl("c", "Band centre (nm)", 760, 940, 5, 795) + sl("n0", "Constant index used", 3.4, 3.8, 0.001, 3.492) + `<div class="readout" id="ro"></div>`;
  const D = FD.GAAS.papa, interp = (l, j) => { for (let i = 0; i < D.length - 1; i++) if (l / 1000 >= D[i][0] && l / 1000 <= D[i + 1][0]) { const f = (l / 1000 - D[i][0]) / (D[i + 1][0] - D[i][0]); return D[i][j] + f * (D[i + 1][j] - D[i][j]); } return NaN; };
  const u = () => {
    const c = +$("c").value, n0 = +$("n0").value; $("cv").textContent = c; $("n0v").textContent = n0.toFixed(3);
    const X = C3.X(70, 560, 680, 990), Y = C3.Y(20, 170, 3.4, 3.8), Yk = C3.Y(220, 60, 0, 0.16);
    let s = `<rect x="${X(c - 50)}" y="20" width="${X(c + 50) - X(c - 50)}" height="260" fill="var(--teal-bg)"/>` + C3.frame(70, 20, 560, 170, 680, 990, 3.4, 3.8, [], [3.4, 3.5, 3.6, 3.7, 3.8], "", "n") + C3.frame(70, 220, 560, 60, 680, 990, 0, 0.16, [700, 800, 900, 990], [0, 0.15], "wavelength (nm)", "κ");
    D.forEach(r => s += `<circle cx="${X(r[0] * 1000)}" cy="${Y(r[1])}" r="4" fill="var(--blue)"/><circle cx="${X(r[0] * 1000)}" cy="${Yk(r[2])}" r="4" fill="var(--coral)"/>`);
    s += `<line x1="70" x2="630" y1="${Y(n0)}" y2="${Y(n0)}" stroke="var(--purple)" stroke-width="2" stroke-dasharray="6 4"/>`;
    fig.innerHTML = svg(312, s);
    const ns = range(c - 50, c + 50, 21).map(l => interp(l, 1)).filter(isFinite), ks = range(c - 50, c + 50, 21).map(l => interp(l, 2)).filter(isFinite), kc = interp(c, 2);
    $("ro").innerHTML = FD.ro([["Δn across the band", ns.length ? FD.f(Math.max(...ns) - Math.min(...ns), 3) : "-"], ["n at the centre vs constant", FD.f(interp(c, 1), 3) + " vs " + FD.f(n0, 3)], ["κ at the centre", isFinite(kc) ? FD.f(kc, 4) : "-"], ["1/α at the centre", kc > 1e-6 ? FD.f(c / (4 * Math.PI * kc) / 1000, 2) + " µm" : "very long"]]);
  };
  $("c").oninput = u; $("n0").oninput = u; u();
}},
FD.ckpt({ step: 4, t: "How the membrane material enters the PBS run",
  intu: String.raw`The PBS script defines the membrane as a constant, lossless medium, permittivity \(3.492^2\). In the update equations that is the simplest case: no auxiliary fields, one number per cell. Tidy3D could instead take a dispersive, lossy GaAs model from its material library (Palik, with and without loss) or a medium built from n and κ at one frequency. Card 4 and the next lesson show why the choice must be argued at 795 nm, where GaAs is above its bandgap. Switch to the code to see the three options side by side.`,
  code: ["membrane = td.Medium(permittivity=3.492**2)                 # constant, lossless: the method setting", "", "gaas_lossy = td.material_library['GaAs']['Palik_Lossy']     # dispersive pole fit, n 3.69 k 0.082 at 795 nm", "gaas_nk    = td.Medium.from_nk(n=3.656, k=0.078, freq=td.C_0 / 0.795)   # one frequency, from measured data", "# td.material_library['GaAs']['Skauli2003'] is only valid beyond about 0.97 um"],
  hi: [0, 2, 3],
  on: ["design", "ports"], cap: "every membrane cell holds the same constant permittivity in the method settings",
  eq: String.raw`\[ \varepsilon_r = 3.492^2 = 12.19 \quad \text{vs} \quad (3.656 + 0.078i)^2 = 13.36 + 0.57i \ \ (\text{measured, 795 nm}) \]`,
  sym: [["<code>Palik&#95;Lossy</code>", "Tidy3D library fit with absorption"], ["<code>from&#95;nk</code>", "a medium matched to given n and κ at one frequency"]],
  how: ["Decide what material the guiding layer really is.", "Check its measured n and κ at the operating wavelength.", "Pick a constant, a one-frequency n, κ medium, or a dispersive fit, and justify it."],
  say: "The PBS method uses a constant lossless permittivity of 3.492 squared. Tidy3D offers dispersive and lossy GaAs models, and at 795 nm the choice has to be justified because GaAs absorbs there.",
  num: "Library values evaluated with tidy3d 2.11.2: <code>Palik_Lossy</code> gives n = 3.693, κ = 0.0825 at 795 nm. Skauli2003 warns outside its range."
})
],
summary: String.raw`Dispersive materials are modelled in FDTD as sums of resonances, Lorentz \(\Delta\varepsilon\,\omega_0^2/(\omega_0^2 - \omega^2 - i\gamma\omega)\) for bound charges and Drude \(-\omega_p^2/(\omega^2 + i\gamma\omega)\) for free carriers, which Tidy3D stores in pole-residue form. In time each pole becomes an auxiliary differential equation for a polarization field, updated every step. Models are fitted to measured n and κ, must be passive and causal, and hold only in the fitted range. A constant lossless permittivity is justified only where the measured index varies little and absorption is negligible.`,
sheet: [
[String.raw`\[ \varepsilon_\text{L} = \varepsilon_\infty + \frac{\Delta\varepsilon\,\omega_0^2}{\omega_0^2 - \omega^2 - i\gamma\omega} \]`, "Lorentz pole"],
[String.raw`\[ \varepsilon_\text{D} = \varepsilon_\infty - \frac{\omega_p^2}{\omega^2 + i\gamma\omega} \]`, "Drude term"],
[String.raw`\[ \ddot{\mathbf{P}} + \gamma\dot{\mathbf{P}} + \omega_0^2\mathbf{P} = \varepsilon_0\Delta\varepsilon\,\omega_0^2\mathbf{E} \]`, "ADE for a Lorentz pole"],
[String.raw`\[ \varepsilon = (n + i\kappa)^2, \quad \alpha = 4\pi\kappa/\lambda_0 \]`, "From measured n, κ"]],
teach: [
  "Draw a charge on a spring driven by a field. Write the Lorentz form.",
  "Sketch Re ε and Im ε around the resonance: a swing and a peak. Say: causality ties them together.",
  "Write the oscillator equation for P and say: one extra field per pole, updated every step.",
  "Say how real materials enter Tidy3D: fitted poles from n, κ data, passive and stable.",
  "End with the check: is a constant lossless index good enough at my wavelength?"
],
qa: [
  ["How does FDTD include dispersion?", "With auxiliary differential equations: each pole of the permittivity model is a polarization field obeying a damped oscillator equation, updated every time step and coupled to Ampère's law. Tidy3D uses the pole-residue form."],
  ["Why can't FDTD just use the measured n at each wavelength?", "Because the simulation runs in time, where a frequency-dependent response is a convolution with the past. A model with a few poles turns that into local differential equations that can be stepped."],
  ["What can go wrong with a fitted model?", "It can be inaccurate outside the fitted range, it can be non-passive (show gain) or it can make the run unstable. Tidy3D's fitter enforces passivity and the stable PML exists partly for these cases."],
  ["When is a constant index acceptable?", "When the measured index changes by less than your phase accuracy requires over the band, and the absorption over the device length is negligible. Below the bandgap of GaAs that is often true, above it it is not."]
],
mistakes: [
  "Using a Sellmeier or fitted model outside the wavelength range it was fitted for.",
  "Using a lossless model for a material above its bandgap without saying why.",
  "Fitting only the real part and ignoring the loss.",
  "Forgetting that a dispersive material can lower the stable time step."
],
videos: [FD.vid("f5", "The whole lecture: dispersive materials and the auxiliary equations in FDTD."), FD.vid("f101page", "The notebook of Lecture 5 with a dispersion fit.")],
sources: [FD.R.taflove + ", Ch. 9 (dispersive, nonlinear and gain materials)", FD.R.schneider + ", Ch. 10 (dispersive material)", FD.R.td + ": PoleResidue, Lorentz, Drude, material_library (GaAs Palik_Lossless, Palik_Lossy, Skauli2003), Medium.from_nk, the dispersion fitter", `K. Papatryfonos et al., "Refractive indices of MBE-grown AlxGa(1−x)As ternary alloys in the transparent wavelength region," AIP Advances 11, 025327 (2021), <a href="https://doi.org/10.1063/5.0039631" target="_blank" rel="noopener">doi:10.1063/5.0039631</a>, data via <a href="https://refractiveindex.info/?book=GaAs&page=Papatryfonos&shelf=main" target="_blank" rel="noopener">refractiveindex.info</a>`]
});
