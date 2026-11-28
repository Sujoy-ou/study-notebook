/* Lesson 6.3: Overlap integrals and mode normalization. */
addLesson("fdtd", "a6", {
level: "Core", num: "Lesson 6.3",
id: "fdtd-6-3", title: "Overlap integrals and mode normalization", short: "6.3 Overlap integrals",
big: String.raw`How much of a field is in a given mode? The modes of a waveguide are orthogonal, so any field on a cross-section can be split into a sum of modes plus radiation, and the weight of each mode is an overlap integral of the field with that mode. Normalize each mode to unit power and the squared magnitude of its weight is the power it carries. That one idea is behind the mode monitor of Tidy3D, the coupling efficiency between a fiber and a grating, the loss at a junction between two different waveguides, and the figure of merit of the PBS: the power in the right mode at the right port.`,
bridge: String.raw`Okamoto Ch. 4, Chrostowski and Hochberg Ch. 2. The 1D overlaps here use the electric field only, which is exact for TE slab modes in the same plane. The vector form with E and H is on the equation sheet.`,
cards: [
{s: "1. One overlap", t: "How much of a Gaussian becomes the mode",
intu: String.raw`The blue curve is the TE\(_0\) mode of a slab and the coral curve a Gaussian beam hitting it head-on, as from a lens or a fiber. The overlap integral says what fraction of the Gaussian's power ends up in the mode, ignoring reflection. Move the Gaussian off centre: the overlap falls. Change its width: there is a best width where the two shapes match, and both too narrow and too wide lose power. A mode cannot take more than the part of the incoming field that looks like it.`,
eq: String.raw`\[ \eta = \frac{\left|\int E_1^{*}(z)\,E_2(z)\,dz\right|^2}{\int |E_1|^2\,dz\;\int |E_2|^2\,dz} \le 1 \]`,
sym: [[String.raw`\(E_1, E_2\)`, "the incoming field and the mode on the same plane"], [String.raw`\(\eta\)`, "power coupling efficiency into the mode, before reflection and misalignment losses"]],
how: ["Sample both fields on the same plane.", "Integrate their product and square it.", "Divide by the two self-overlaps so that identical shapes give 1."],
say: "The overlap integral of an incoming field with a normalized mode gives the fraction of power coupled into that mode, and it is at most one by the Cauchy-Schwarz inequality.",
num: "Slab: 400 nm, index 2.0, 795 nm (a mode of moderate size so the Gaussian can match it).",
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Gaussian waist w0 (nm)", 60, 900, 5, 300) + sl("o", "Offset (nm)", -500, 500, 5, 0) + `<div class="readout" id="ro"></div>`;
  const ne = C2.slabN(2, 1, 400, 795, 0, "TE"), zs = range(-2000, 2000, 1601), mode = C2.slabProfile(2, 1, 400, 795, 0, "TE", ne, zs).main;
  const u = () => {
    const w = +$("w").value, o = +$("o").value; $("wv").textContent = w; $("ov").textContent = o;
    const g = zs.map(z => Math.exp(-Math.pow((z - o) / w, 2))), eta = FD.overlap(mode, g);
    const ws = range(60, 900, 60), best = ws.map(x => FD.overlap(mode, zs.map(z => Math.exp(-Math.pow(z / x, 2)))));
    const X = C3.X(60, 560, -1200, 1200);
    let s = `<rect x="${X(-200)}" y="30" width="${X(200) - X(-200)}" height="160" fill="var(--blue-bg)"/>` + C3.frame(60, 30, 560, 160, -1200, 1200, 0, 1.05, [-1200, -600, 0, 600, 1200], [], "z (nm)", "") + plot(60, 30, 560, 160, zs, mode, -1200, 1200, 0, 1.05, "var(--blue)", 2.4) + plot(60, 30, 560, 160, zs, g, -1200, 1200, 0, 1.05, "var(--coral)", 2.4);
    s += C3.legend(80, 252, [["slab mode TE0", "var(--blue)"], ["incoming Gaussian", "var(--coral)"]]);
    fig.innerHTML = svg(262, s);
    let bi = 0; best.forEach((v, i) => { if (v > best[bi]) bi = i; });
    $("ro").innerHTML = FD.ro([["overlap η", FD.f(eta * 100, 1) + " %"], ["best centred η", FD.f(best[bi] * 100, 1) + " % at w0 ≈ " + FD.f(ws[bi], 0) + " nm"]]);
  };
  $("w").oninput = u; $("o").oninput = u; u();
}},
{s: "2. Split into modes", t: "Mode decomposition: every field is a sum of modes",
intu: String.raw`A thicker slab guides four TE modes. Any field on its cross-section can be written as a sum of those modes plus radiation that leaks away. Move and resize the incoming Gaussian: the bars show the power in each guided mode, and the grey bar what is left for radiation. A centred field only excites the even modes (TE\(_0\), TE\(_2\)), because the odd ones have zero overlap with it by symmetry. The bars always add up to at most 100 %, because the modes are orthogonal. This is exactly what a mode monitor reports.`,
eq: String.raw`\[ E(z) = \sum_m a_m\,e_m(z) + E_\text{rad}(z), \qquad a_m = \frac{\int e_m^{*}E\,dz}{\int |e_m|^2dz}, \qquad \sum_m |a_m|^2 \le 1 \]`,
sym: [[String.raw`\(e_m\)`, "the m-th guided mode"], [String.raw`\(a_m\)`, String.raw`its amplitude in the field, normalized so that the power fraction is \(|a_m|^2\)`], [String.raw`\(E_\text{rad}\)`, "the radiation part, not guided"]],
how: ["Solve the modes of the waveguide.", "Project the field onto each mode with an overlap integral.", "Orthogonality makes the powers add: the sum is the guided fraction, the rest radiates."],
say: "Because waveguide modes are orthogonal, a field splits uniquely into modal amplitudes plus radiation, and the squared amplitudes are the powers in each mode.",
num: "Slab: 900 nm, index 3.49, 795 nm, four guided TE modes. Fractions are relative to the incoming power.",
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Gaussian waist (nm)", 80, 800, 10, 250) + sl("o", "Offset (nm)", -450, 450, 5, 0) + `<div class="readout" id="ro"></div>`;
  const R = FD.slabFD(3.49, 1, 900, 795, 2000, 4, 4), z = Array.from(R.z);
  const u = () => {
    const w = +$("w").value, o = +$("o").value; $("wv").textContent = w; $("ov").textContent = o;
    const g = z.map(x => Math.exp(-Math.pow((x - o) / w, 2))), P = R.vecs.map(v => FD.overlap(Array.from(v), g)), rest = Math.max(0, 1 - P.reduce((a, b) => a + b, 0));
    const X = C3.X(40, 330, -1000, 1000);
    let s = `<rect x="${X(-450)}" y="30" width="${X(450) - X(-450)}" height="160" fill="var(--blue-bg)"/>` + plot(40, 30, 330, 160, z, g, -1000, 1000, -1.1, 1.1, "var(--coral)", 2.4);
    R.vecs.forEach((v, k) => s += plot(40, 30, 330, 160, z, Array.from(v), -1000, 1000, -1.1, 1.1, FD61_COL[k], 1.2, "4 3"));
    const labs = ["TE0", "TE1", "TE2", "TE3", "rad."], vals = P.concat([rest]);
    vals.forEach((v, k) => { const h = v * 160; s += `<rect x="${410 + k * 46}" y="${190 - h}" width="34" height="${h}" fill="${k < 4 ? FD61_COL[k] : "var(--b)"}"/>` + FD.txt(427 + k * 46, 206, labs[k], "ts", "middle") + FD.txt(427 + k * 46, 184 - h, FD.f(v * 100, 0) + "%", "ts", "middle"); });
    s += FD.txt(205, 222, "field (coral) and the four modes (dashed)", "ts", "middle") + FD.txt(520, 222, "power per mode", "ts", "middle");
    fig.innerHTML = svg(232, s);
    $("ro").innerHTML = FD.ro([["guided total", FD.f((1 - rest) * 100, 1) + " %"], ["odd modes (TE1 + TE3)", FD.f((P[1] + (P[3] || 0)) * 100, 1) + " %"]]);
  };
  $("w").oninput = u; $("o").oninput = u; u();
}},
{s: "3. A junction", t: "Butt-joining two different waveguides",
intu: String.raw`Light in the fundamental mode of one slab meets a second slab of different thickness, butted against it. The field just after the joint is, to a first approximation, the field just before it. So the power that enters the fundamental mode of the second slab is the overlap of the two mode shapes, and the rest scatters into radiation and other modes. Change the second thickness. A small change costs little, a big jump in size costs a lot. This is why tapers exist (Part C): they make the change so gradual that the overlap from one slice to the next stays almost 1.`,
eq: String.raw`\[ T_{0\to0} \approx \frac{\left|\int e_A\,e_B\,dz\right|^2}{\int e_A^2\,dz\,\int e_B^2\,dz} \]`,
sym: [[String.raw`\(e_A, e_B\)`, "fundamental modes of the two slabs"], [String.raw`\(T_{0\to0}\)`, "power transmitted from the fundamental mode into the fundamental mode, neglecting reflection"]],
how: ["Assume the field is continuous across the joint.", "Project it onto the modes of the second waveguide.", "The fundamental-to-fundamental power is the squared normalized overlap."],
say: "At an abrupt junction the transmission from mode to mode is about the squared overlap of the two mode shapes, so matching mode sizes is what makes a good coupler.",
num: "First slab: 160 nm, index 3.49, 795 nm. Reflection, a few percent at most here, is ignored.",
r(fig, ctl) {
  ctl.innerHTML = sl("tb", "Second slab thickness (nm)", 40, 800, 10, 400) + `<div class="readout" id="ro"></div>`;
  const zs = range(-1500, 1500, 1201), nA = C2.slabN(3.49, 1, 160, 795, 0, "TE"), eA = C2.slabProfile(3.49, 1, 160, 795, 0, "TE", nA, zs).main;
  const u = () => {
    const tb = +$("tb").value; $("tbv").textContent = tb;
    const nB = C2.slabN(3.49, 1, tb, 795, 0, "TE"), eB = C2.slabProfile(3.49, 1, tb, 795, 0, "TE", nB, zs).main, T = FD.overlap(eA, eB);
    const X = C3.X(60, 560, -800, 800);
    let s = `<rect x="${X(-80)}" y="30" width="${X(80) - X(-80)}" height="160" fill="var(--blue)" fill-opacity="0.12"/><rect x="${X(-tb / 2)}" y="30" width="${X(tb / 2) - X(-tb / 2)}" height="160" fill="var(--coral)" fill-opacity="0.12"/>`;
    s += C3.frame(60, 30, 560, 160, -800, 800, 0, 1.05, [-800, -400, 0, 400, 800], [], "z (nm)", "") + plot(60, 30, 560, 160, zs, eA, -800, 800, 0, 1.05, "var(--blue)", 2.4) + plot(60, 30, 560, 160, zs, eB, -800, 800, 0, 1.05, "var(--coral)", 2.4);
    s += C3.legend(80, 252, [["mode of the 160 nm slab", "var(--blue)"], ["mode of the second slab", "var(--coral)"]]);
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = FD.ro([["T into TE0 of slab 2", FD.f(T * 100, 1) + " %"], ["loss", FD.f(-10 * Math.log10(T), 2) + " dB"]]);
  };
  $("tb").oninput = u; u();
}},
FD.ckpt({ step: 6, t: "The FOM of the PBS is a mode overlap at each port",
  intu: String.raw`The mode monitors at the two PBS ports do exactly card 2 on the 3D cross-section of each output strip: they project the field onto the port mode and return complex amplitudes for the forward and backward directions, normalized so that \(|a|^2\) is the power in that mode as a fraction of the source power. The figure of merit adds the TE power at the TE port, for TE input, to the TM power at the TM port, for TM input, averaged over the band. Light that leaves in the wrong mode or radiates simply does not count.`,
  code: ["mon_te = td.ModeMonitor(center=(2.8, -0.6, 0), size=(0, 1.0, 1.0), freqs=freqs,", "                        mode_spec=td.ModeSpec(num_modes=1), name='te_port')", "...", "a = data['te_port'].amps.sel(direction='+', mode_index=0)   # complex, one per frequency", "T_te = abs(a)**2                                             # power fraction in the port mode", "fom = weighted_mean(T_te_for_TE_input) + weighted_mean(T_tm_for_TM_input)"],
  hi: [3, 4],
  on: ["design", "ports", "mon"], cap: "the monitors project the field onto the port modes, like card 2",
  eq: String.raw`\[ a_\pm = \frac{1}{4}\int\left(\mathbf{E}\times\mathbf{H}_m^{*} \pm \mathbf{E}_m^{*}\times\mathbf{H}\right)\cdot\hat{\mathbf{x}}\,dA, \qquad T = |a_+|^2 \]`,
  sym: [[String.raw`\(\mathbf{E}_m, \mathbf{H}_m\)`, "port mode, normalized to unit power"], [String.raw`\(a_\pm\)`, "forward and backward amplitudes"]],
  how: ["The mode solver gives the port mode, normalized to unit power.", "The monitor computes the vector overlap at every frequency.", "Its square is the power fraction in that mode, in that direction."],
  say: "The PBS figure of merit is built from mode-monitor amplitudes, which are overlap integrals of the port fields with the normalized port modes, so only power in the correct mode counts.",
  note: "The vector overlap with E and H separates forward and backward waves and is exact for lossless waveguides. For a single scalar TE field it reduces to the overlap used in the cards of this lesson.",
  num: "The monitor positions and sizes shown are an example. The amplitudes are already normalized by the source power in Tidy3D."
})
],
summary: String.raw`The power coupling between a field and a mode is the squared normalized overlap \(\eta = |\int E_1^*E_2|^2/(\int|E_1|^2\int|E_2|^2) \le 1\). Orthogonality lets any field be split into modal amplitudes \(a_m\) plus radiation, with \(|a_m|^2\) the power in each mode, which is what a mode monitor reports. At a junction the mode-to-mode transmission is about the overlap of the two mode shapes. The PBS figure of merit is the port-mode power from these overlaps.`,
sheet: [
[String.raw`\[ \eta = \frac{\left|\int E_1^{*}E_2\,dA\right|^2}{\int|E_1|^2dA\int|E_2|^2dA} \]`, "Scalar overlap efficiency"],
[String.raw`\[ a_m = \frac{\int e_m^{*}E\,dA}{\int|e_m|^2dA}, \quad \sum_m|a_m|^2 \le 1 \]`, "Mode decomposition"],
[String.raw`\[ a_\pm = \frac{1}{4}\int(\mathbf{E}\times\mathbf{H}_m^{*} \pm \mathbf{E}_m^{*}\times\mathbf{H})\cdot\hat{\mathbf{n}}\,dA \]`, "Vector mode amplitude with unit-power modes"]],
teach: [
  "Draw a mode and a Gaussian on the same axis. Shade where they overlap.",
  "Write the overlap formula and say: identical shapes give 1, Cauchy-Schwarz says never more.",
  "Draw a field as a sum of mode shapes plus a leftover. Say: orthogonality makes the powers add.",
  "Draw a junction between a thin and a thick waveguide and their modes. The overlap is the transmission.",
  "Finish: the mode monitor does this at every frequency, and the PBS FOM is built from it."
],
qa: [
  ["Why is the overlap at most one?", "By the Cauchy-Schwarz inequality, the overlap integral of two functions is at most the product of their norms. Equality only holds when the shapes are identical up to a constant."],
  ["Why do you need both E and H in the 3D overlap?", "The vector form with E and H separates forward and backward waves and gives the power through the plane. For a pure scalar TE field in a single medium H is proportional to E and the simpler formula is enough."],
  ["What if the field contains radiation?", "Radiation is orthogonal to every guided mode, so it adds nothing to the modal amplitudes. It shows up as total flux that is not accounted for by the modes."],
  ["Why can a centred beam not excite odd modes?", "An even field times an odd mode is an odd function, whose integral over a symmetric cross-section is zero."]
],
mistakes: [
  "Forgetting the normalization by the two self-overlaps.",
  "Reporting total flux at a port as if it were the power in the fundamental mode.",
  "Using mode amplitudes from monitors whose ModeSpec differs from the source.",
  "Ignoring direction: a mode monitor gives forward and backward amplitudes, and the backward one is reflection."
],
videos: [FD.vid("f4", "Mode injection and the mode overlap in Tidy3D monitors."), FD.vid("f2", "How a transmission is computed from monitors and normalized.")],
sources: [FD.R.okamoto + " (coupled-mode theory and orthogonality)", FD.R.chrost, FD.R.td + ": ModeMonitor, ModeData.amps (direction, mode_index)", "Thesis method: Ch. 3 Eq. (3.12), the mode overlap used for the PBS figure of merit"]
});
