/* Lesson 6.2: n_eff, group index and birefringence. */
addLesson("fdtd", "a6", {
level: "Core", num: "Lesson 6.2",
id: "fdtd-6-2", title: "n_eff, group index and birefringence", short: "6.2 n_eff and group index",
big: String.raw`The effective index \(n_\text{eff} = \beta/k_0\) says how fast the phase of a mode advances: the light behaves as if it travelled through a uniform material of that index. It sits between the cladding and core indices and rises as the waveguide gets thicker or wider and the mode moves into the core. Two related numbers matter just as much. The group index \(n_g\) sets the speed of a pulse and the spacing of resonances, and it is larger than \(n_\text{eff}\) in a high-contrast waveguide even without any material dispersion. The difference between the TE-like and TM-like effective indices, the birefringence, is the physical engine of every polarization splitter.`,
bridge: String.raw`Okamoto Ch. 2, Chrostowski and Hochberg Ch. 3. Effective indices of strips here use the effective index method, which is approximate. Tidy3D's mode solver gives the exact values for the real cross-section.`,
cards: [
{s: "1. n_eff and thickness", t: "From cladding index to core index",
intu: String.raw`The curves are the effective indices of the two fundamental slab modes against thickness, for the core index you choose, at 795 nm. A very thin slab barely holds the mode, most of it is in the air and \(n_\text{eff}\) is close to 1. A thick slab holds the mode almost entirely and \(n_\text{eff}\) approaches the core index. TM is always below TE in a slab, because its main electric field crosses the interfaces and is pushed into the air by the boundary condition on the normal field. The dashed line marks the thickness you set.`,
eq: String.raw`\[ n_\text{clad} \lt n_\text{eff} \lt n_\text{core}, \qquad \lim_{t\to0} n_\text{eff} = n_\text{clad}, \quad \lim_{t\to\infty} n_\text{eff} = n_\text{core} \]`,
sym: [["t", "slab thickness"], ["TE, TM", "electric field parallel to the slab, or mainly normal to it"]],
how: ["Solve the TE and TM slab conditions for each thickness.", String.raw`Plot \(n_\text{eff}\) against thickness.`, "Read off how confined the mode is at your thickness."],
say: "The effective index measures how much of the mode sits in the core. It approaches the cladding index for a thin slab and the core index for a thick one, and TM lies below TE.",
num: "160 nm, index 3.492, 795 nm: TE0 3.07, TM0 2.58 (exact slab values).",
r(fig, ctl) {
  ctl.innerHTML = sl("t", "Thickness (nm)", 40, 600, 5, 160) + sl("n", "Core index", 1.5, 3.6, 0.01, 3.49) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const t = +$("t").value, n = +$("n").value; $("tv").textContent = t; $("nv").textContent = n.toFixed(2);
    const ts = range(20, 600, 120), te = ts.map(x => C2.slabN(n, 1, x, 795, 0, "TE")), tm = ts.map(x => C2.slabN(n, 1, x, 795, 0, "TM"));
    let s = C3.frame(70, 20, 560, 180, 20, 600, 1, 3.7, [100, 200, 300, 400, 500, 600], [1, 2, 3], "thickness (nm)", "n_eff") + plot(70, 20, 560, 180, ts, te, 20, 600, 1, 3.7, "var(--blue)", 2.5) + plot(70, 20, 560, 180, ts, tm, 20, 600, 1, 3.7, "var(--coral)", 2.5);
    const X = C3.X(70, 560, 20, 600), Y = C3.Y(20, 180, 1, 3.7);
    s += `<line x1="${X(t)}" x2="${X(t)}" y1="20" y2="200" stroke="var(--teal)" stroke-dasharray="4 3"/><line x1="70" x2="630" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--b)" stroke-dasharray="3 3"/>` + FD.txt(626, Y(n) - 4, "core index", "ts", "end");
    s += C3.legend(90, 266, [["TE0", "var(--blue)"], ["TM0", "var(--coral)"]]);
    fig.innerHTML = svg(276, s);
    const a = C2.slabN(n, 1, t, 795, 0, "TE"), b = C2.slabN(n, 1, t, 795, 0, "TM");
    $("ro").innerHTML = FD.ro([["TE0 n_eff", a ? FD.f(a, 3) : "-"], ["TM0 n_eff", b ? FD.f(b, 3) : "-"], ["fraction of TE0 power in the core", a ? FD.f(C2.slabConfinement(n, 1, t, 795, 0, a) * 100, 0) + " %" : "-"]]);
  };
  $("t").oninput = u; $("n").oninput = u; u();
}},
{s: "2. Strips", t: "TE-like and TM-like in a membrane strip",
intu: String.raw`A strip in a membrane confines light in two directions, so its modes are TE-like and TM-like, not pure. The effective index method estimates them: first the slab index of the membrane, then a second slab problem across the width using that index. Move the width. For a 160 nm membrane the TE-like mode (E mostly along the width) is below the TM-like mode for narrow strips and above it for wide ones. The two curves cross where the strip is close to square, because a square strip looks the same after a 90° turn. The method is approximate, Tidy3D's 2D mode solver gives the exact numbers.`,
eq: String.raw`\[ n_\text{slab} = n_\text{eff}^\text{TE or TM}(t), \qquad n_\text{eff}^\text{strip} \approx n_\text{eff}\big(\text{slab of index } n_\text{slab},\ \text{width } w\big) \]`,
sym: [["EIM", "effective index method, two slab problems in sequence"], ["TE-like", "E mainly along the width, in the plane of the membrane"], ["TM-like", "E mainly normal to the membrane"]],
how: ["Solve the vertical slab (thickness t) for the polarization of interest.", String.raw`Use its \(n_\text{eff}\) as the core index of a horizontal slab of width w, with the field orientation turned.`, "The result approximates the strip mode. It is best for wide strips."],
say: String.raw`A membrane strip has TE-like and TM-like modes, and the effective index method estimates their \(n_\text{eff}\) from two slab problems. Their order flips near a square cross-section.`,
num: "160 nm membrane, index 3.492, 795 nm, EIM: at 200 nm width TE-like ≈ 2.43, TM-like ≈ 2.24. They cross near 170 nm.",
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Strip width (nm)", 100, 600, 5, 200) + `<div class="readout" id="ro"></div>`;
  const ws = range(100, 600, 101), te = ws.map(w => C2.eim(3.492, 1, 160, w, 795, "TE")), tm = ws.map(w => C2.eim(3.492, 1, 160, w, 795, "TM"));
  const u = () => {
    const w = +$("w").value; $("wv").textContent = w;
    let s = C3.frame(70, 20, 560, 180, 100, 600, 1.4, 3.2, [100, 200, 300, 400, 500, 600], [1.5, 2, 2.5, 3], "strip width (nm), membrane 160 nm", "n_eff (EIM)") + plot(70, 20, 560, 180, ws, te, 100, 600, 1.4, 3.2, "var(--blue)", 2.5) + plot(70, 20, 560, 180, ws, tm, 100, 600, 1.4, 3.2, "var(--coral)", 2.5);
    const X = C3.X(70, 560, 100, 600); s += `<line x1="${X(w)}" x2="${X(w)}" y1="20" y2="200" stroke="var(--teal)" stroke-dasharray="4 3"/>`;
    s += C3.legend(90, 266, [["TE-like", "var(--blue)"], ["TM-like", "var(--coral)"]]);
    fig.innerHTML = svg(276, s);
    const a = C2.eim(3.492, 1, 160, w, 795, "TE"), b = C2.eim(3.492, 1, 160, w, 795, "TM");
    $("ro").innerHTML = FD.ro([["TE-like", a ? FD.f(a, 3) : "-"], ["TM-like", b ? FD.f(b, 3) : "-"], ["Δn_eff = TE − TM", a && b ? FD.f(a - b, 3) : "-"]]);
  };
  $("w").oninput = u; u();
}},
{s: "3. Group index", t: "The speed of a pulse, not of the phase",
intu: String.raw`The phase of a mode moves at \(c/n_\text{eff}\), but a pulse, the envelope of many wavelengths, moves at \(c/n_g\). The group index follows from how \(n_\text{eff}\) changes with wavelength. Even with a material index that is the same at every wavelength, as here, \(n_\text{eff}\) falls toward longer wavelengths because the mode spreads into the air, so \(n_g\) is larger than \(n_\text{eff}\). That waveguide dispersion is strong in high-contrast membranes. The curves are computed from the exact slab equation across the PBS band.`,
eq: String.raw`\[ n_g = n_\text{eff} - \lambda\,\frac{dn_\text{eff}}{d\lambda} = \frac{c}{v_g} \]`,
sym: [[String.raw`\(n_g\)`, "group index"], [String.raw`\(v_g\)`, "group velocity, the speed of a pulse"], [String.raw`\(dn_\text{eff}/d\lambda\)`, "negative for a guided mode, even with no material dispersion"]],
how: [String.raw`Group velocity: \(v_g = d\omega/d\beta\).`, String.raw`With \(\beta = 2\pi n_\text{eff}/\lambda\): \(c/v_g = n_\text{eff} - \lambda\,dn_\text{eff}/d\lambda\).`, String.raw`\(n_\text{eff}\) falls with \(\lambda\), so the second term adds.`],
say: String.raw`The group index is \(n_\text{eff}\) minus λ times its slope with wavelength. In a high-contrast waveguide it is larger than \(n_\text{eff}\) from waveguide dispersion alone.`,
num: String.raw`Slab of 160 nm, index 3.492: at 795 nm TE0 has \(n_\text{eff}\) ≈ 3.07 and \(n_g\) ≈ 3.65, TM0 has 2.58 and 4.52, above the material index.`,
r(fig, ctl) {
  let pol = "TE"; ctl.innerHTML = btns([["TE", "TE0"], ["TM", "TM0"]], "p") + sl("t", "Thickness (nm)", 80, 400, 5, 160) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "p", pol); const t = +$("t").value; $("tv").textContent = t;
    const ls = range(735, 835, 41), ne = ls.map(l => C2.slabN(3.492, 1, t, l, 0, pol)), d = 0.05;
    const ng = ls.map((l, i) => ne[i] - l * (C2.slabN(3.492, 1, t, l + d, 0, pol) - C2.slabN(3.492, 1, t, l - d, 0, pol)) / (2 * d));
    const lo = Math.min(...ne) - 0.1, hi = Math.max(...ng) + 0.1;
    let s = C3.frame(70, 20, 560, 180, 735, 835, lo, hi, [735, 765, 795, 835], [], "wavelength (nm)", "index") + plot(70, 20, 560, 180, ls, ne, 735, 835, lo, hi, "var(--blue)", 2.5) + plot(70, 20, 560, 180, ls, ng, 735, 835, lo, hi, "var(--purple)", 2.5);
    s += FD.txt(76, 36, "range " + FD.f(lo, 2) + " to " + FD.f(hi, 2)) + C3.legend(90, 266, [["n_eff", "var(--blue)"], ["n_g", "var(--purple)"], ["material index 3.492 at every λ", "var(--b)"]]);
    fig.innerHTML = svg(276, s);
    $("ro").innerHTML = FD.ro([["n_eff at 795 nm", FD.f(ne[24], 3)], ["n_g at 795 nm", FD.f(ng[24], 3)], ["dn_eff/dλ", FD.f((ne[40] - ne[0]) / 100 * 1000, 3) + " per µm"]]);
  };
  $("t").oninput = u; ctl.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { pol = b.dataset.p; u(); }); u();
}},
{s: "4. Birefringence", t: "Two polarizations drifting out of step",
intu: String.raw`Launch TE-like and TM-like light into the same strip. Their phases advance at different rates, so after a length \(L_\pi\) one is half a cycle behind the other. Move the position slider to see the two phasors drift apart. This phase difference is what a polarization splitter uses. A two-mode interference splitter or an MMI needs a length set by \(L_\pi\), and a free-form PBS must create a phase and path difference of the same order inside its design region. For a 200 nm by 160 nm strip the effective index method gives \(\Delta n_\text{eff} \approx 0.19\) and \(L_\pi\) of about 2 µm, close to the 2.5 µm design region of the PBS.`,
eq: String.raw`\[ \Delta\phi(x) = \frac{2\pi}{\lambda_0}\,\Delta n_\text{eff}\,x, \qquad L_\pi = \frac{\lambda_0}{2\,\Delta n_\text{eff}} \]`,
sym: [[String.raw`\(\Delta n_\text{eff}\)`, "birefringence, TE-like minus TM-like"], [String.raw`\(L_\pi\)`, "length for a phase difference of π"]],
how: [String.raw`Each mode gains phase 2π \(n_\text{eff}\) x / λ0.`, "Subtract the two.", "Set the difference to π to get the beat half-length."],
say: "The birefringence is the difference of the TE-like and TM-like effective indices, and the length for a π phase difference is λ0 over twice the birefringence.",
num: String.raw`\(\Delta n_\text{eff} = 0.19\): \(L_\pi = 795/(2\times0.19) \approx 2.1\) µm (EIM estimate).`,
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Strip width (nm)", 120, 600, 5, 200) + sl("x", "Position along the strip (µm)", 0, 6, 0.05, 1) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const w = +$("w").value, x = +$("x").value; $("wv").textContent = w; $("xv").textContent = x.toFixed(2);
    const a = C2.eim(3.492, 1, 160, w, 795, "TE"), b = C2.eim(3.492, 1, 160, w, 795, "TM"), dn = a - b, Lp = 0.795 / (2 * Math.abs(dn));
    const pa = 2 * Math.PI * a * x / 0.795, pb = 2 * Math.PI * b * x / 0.795, dphi = pa - pb;
    let s = `<circle cx="150" cy="120" r="80" fill="none" stroke="var(--b)"/>` + arrow(150, 120, 150 + 78 * Math.cos(pa), 120 - 78 * Math.sin(pa), "var(--blue)", 3) + arrow(150, 120, 150 + 60 * Math.cos(pb), 120 - 60 * Math.sin(pb), "var(--coral)", 3);
    s += FD.txt(150, 222, "phasors at this position", "ts", "middle");
    const X = C3.X(290, 340, 0, 6), xs = range(0, 6, 300);
    s += C3.frame(290, 40, 340, 140, 0, 6, -1, 1, [0, 2, 4, 6], [-1, 0, 1], "x (µm)", "cos Δφ") + plot(290, 40, 340, 140, xs, xs.map(v => Math.cos(2 * Math.PI * dn * v / 0.795)), 0, 6, -1, 1, "var(--purple)", 2);
    s += `<line x1="${X(x)}" x2="${X(x)}" y1="40" y2="180" stroke="var(--teal)"/>`;
    s += C3.legend(290, 236, [["TE-like", "var(--blue)"], ["TM-like", "var(--coral)"]]);
    fig.innerHTML = svg(246, s);
    $("ro").innerHTML = FD.ro([["Δn_eff (EIM)", FD.f(dn, 3)], ["L_π", isFinite(Lp) ? FD.f(Lp, 2) + " µm" : "infinite"], ["Δφ here", FD.f(((dphi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / Math.PI, 2) + " π"]]);
  };
  $("w").oninput = u; $("x").oninput = u; u();
}},
FD.ckpt({ step: 2, t: "The two inputs of the PBS",
  intu: String.raw`The PBS is fed TE-like and TM-like light in two separate runs. Their effective indices in the 200 nm input strip differ by about 0.19 (effective index method estimate), which gives a beat half-length of about 2 µm. That is the length scale on which the design region can separate them, and it explains why a 2.5 µm square is enough. Their group indices set how fast each pulse crosses the device and so how long each run must last. Tidy3D can return both numbers from the same mode solve.`,
  code: ["mode_spec = td.ModeSpec(num_modes=2, target_neff=3.0, group_index_step=True)", "modes = ModeSolver(simulation=sim, plane=plane, mode_spec=mode_spec, freqs=freqs).solve()", "modes.n_eff.sel(mode_index=0)      # effective index against frequency", "modes.n_group.sel(mode_index=0)    # group index, from a small frequency step", "modes.pol_fraction                 # TE and TM fractions, to name the modes"],
  hi: [0, 3, 4],
  on: ["design", "ports", "fwd", "fwdTM"], cap: "TE-like and TM-like light must leave through different ports: their n_eff differ by about 0.19",
  eq: String.raw`\[ L_\pi = \frac{\lambda_0}{2\,\Delta n_\text{eff}} \approx \frac{0.795}{2 \times 0.19} \approx 2.1\ \mu\text{m} \lesssim 2.5\ \mu\text{m} \]`,
  sym: [[String.raw`\(\Delta n_\text{eff}\)`, "TE-like minus TM-like, 200 nm strip, EIM estimate"]],
  how: ["Solve both modes of the input strip.", "Compute the birefringence and the beat length.", "Compare with the size of the design region."],
  say: "The TE-like and TM-like modes of the input strip differ in effective index by roughly 0.2, a beat half-length of about 2 µm, so a 2.5 µm design region has enough length to separate them.",
  num: "The EIM numbers are estimates. The 2D mode solver gives the exact values for the real strip."
})
],
summary: String.raw`\(n_\text{eff} = \beta/k_0\) lies between the cladding and core indices and grows with confinement. In a slab TM is below TE. A membrane strip has TE-like and TM-like modes whose order flips near a square cross-section. The group index \(n_g = n_\text{eff} - \lambda\,dn_\text{eff}/d\lambda\) exceeds \(n_\text{eff}\) from waveguide dispersion alone. The birefringence \(\Delta n_\text{eff}\) sets the length \(L_\pi = \lambda_0/(2\Delta n_\text{eff})\) over which two polarizations drift a half cycle apart, the scale of any polarization splitter.`,
sheet: [
[String.raw`\[ n_\text{eff} = \beta/k_0 \]`, "Effective index"],
[String.raw`\[ n_g = n_\text{eff} - \lambda\frac{dn_\text{eff}}{d\lambda} \]`, "Group index"],
[String.raw`\[ L_\pi = \frac{\lambda_0}{2\Delta n_\text{eff}} \]`, "Beat half-length of two modes"]],
consts: String.raw`Membrane: 160 nm, index 3.492 (method value), air cladding, \(\lambda_0 = 795\) nm.`,
teach: [
  String.raw`Draw \(n_\text{eff}\) against thickness rising from the cladding index to the core index. Put TM under TE.`,
  "Draw a square strip and say: TE-like and TM-like swap places near the square shape.",
  String.raw`Write \(n_g\) = \(n_\text{eff}\) − λ dn_eff/dλ and say why it is larger than \(n_\text{eff}\) in a membrane.`,
  "Draw two phasors turning at different rates and write L_π = λ0/(2Δn).",
  "Conclude: the birefringence of about 0.2 gives a 2 µm scale, the size of the PBS design region."
],
qa: [
  ["Why is TM below TE in a slab?", "The TM field is mainly normal to the interfaces, and the normal displacement must be continuous, so the electric field jumps up by the permittivity ratio in the air. More of its energy sits outside the core, so its effective index is lower."],
  ["Why is the group index larger than the material index of the core in some waveguides?", String.raw`Because of waveguide dispersion: as the wavelength changes, the fraction of the mode in the core changes, which adds a large slope dn_eff/dλ. In thin high-contrast membranes this effect alone can push \(n_g\) above the material index.`],
  ["How accurate is the effective index method?", "It is good for wide strips and rough for narrow, near-square ones, where the field is not separable. It is a design guide. The numbers that go in the thesis come from the full 2D mode solver."],
  ["What sets the length of a polarization splitter?", "The birefringence. A device that relies on phase must be about a beat length L_π = λ0/(2Δn_eff) long, so stronger birefringence allows a shorter device."]
],
mistakes: [
  String.raw`Using \(n_\text{eff}\) where \(n_g\) is needed, for example to estimate free spectral range or pulse delay.`,
  "Calling the modes of a strip TE and TM. They are TE-like and TM-like.",
  "Quoting EIM numbers as exact.",
  "Forgetting that the ordering of TE-like and TM-like changes with width."
],
videos: [FD.vid("f4", "Mode injection and the n_eff that Tidy3D reports."), FD.vid("r5337", "Waveguide analysis lectures, including slab and effective index methods.")],
sources: [FD.R.okamoto, FD.R.chrost, FD.R.td + ": ModeSpec.group_index_step, ModeSolverData.n_eff, n_group, pol_fraction"]
});
