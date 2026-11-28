/* Lesson 3.3: Periodic and Bloch boundaries. */
addLesson("fdtd", "a3", {
level: "Core", num: "Lesson 3.3",
id: "fdtd-3-3", title: "Periodic and Bloch boundaries", short: "3.3 Periodic and Bloch",
big: String.raw`When a structure repeats forever with period \(a\), Floquet's theorem says its fields repeat too, up to a phase: \(\mathbf{E}(x + a) = \mathbf{E}(x)\,e^{ik_xa}\). So one unit cell is enough if the boundary copies the field from one side to the other with that phase. With \(k_x = 0\) this is a periodic boundary, with \(k_x \ne 0\) a Bloch boundary, which is how an angled plane wave is simulated in one cell. Two traps come with it. In a broadband FDTD run \(k_x\) is fixed, so the angle changes with frequency. And a unit cell only describes an infinite structure under an infinite beam, not a finite grating under a focused fiber beam. Tidy3D also uses periodic boundaries quietly for every 2D simulation.`,
bridge: String.raw`Taflove and Hagness Ch. 13 (periodic structures), Tidy3D "Setting up boundary conditions" and <code>Boundary.bloch_from_source</code>. Studied after Lesson 4.3 because the Bloch phase is set by the angled source.`,
cards: [
{s: "1. Floquet and Bloch", t: "One cell, with a phase between its sides",
intu: String.raw`The row shows identical unit cells of a periodic structure. Move \(k_x a\). Each arrow is the phase of the field in that cell relative to the first. At \(k_xa = 0\) every cell is identical: a periodic boundary. For any other value the field in the next cell is the same pattern multiplied by \(e^{ik_xa}\): a Bloch boundary copies the field across the cell with that phase. Values of \(k_xa\) that differ by \(2\pi\) describe the same field, so only \(-\pi \lt k_xa \le \pi\) is needed.`,
eq: String.raw`\[ \mathbf{E}(x + a) = \mathbf{E}(x)\,e^{ik_xa}, \qquad k_x a \in (-\pi, \pi] \]`,
sym: [["a", "period"], [String.raw`\(k_x\)`, "Bloch wavevector along the period"], [String.raw`\(k_xa = 0\)`, "periodic boundary"]],
how: ["A structure invariant under a shift by a has fields that are eigenfunctions of that shift (Floquet theorem).", "The eigenvalue of a shift is a pure phase.", "So the boundary condition is: field at the right edge = field at the left edge times the phase."],
say: String.raw`A Bloch boundary copies the field from one side of the unit cell to the other with a phase \(e^{ik_xa}\). The periodic boundary is the special case \(k_x = 0\).`,
num: String.raw`\(k_xa = \pi\) means neighbouring cells are exactly out of phase, the edge of the first Brillouin zone.`,
r(fig, ctl) {
  ctl.innerHTML = sl("k", "k_x a (in units of π)", -1, 1, 0.01, 0.3);
  const u = () => {
    const k = +$("k").value; $("kv").textContent = k.toFixed(2) + " π"; let s = "";
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 100; s += `<rect x="${x}" y="40" width="100" height="70" fill="none" stroke="var(--b)"/><circle cx="${x + 50}" cy="75" r="18" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
      const ph = k * Math.PI * i; s += `<circle cx="${x + 50}" cy="170" r="32" fill="none" stroke="var(--b)"/>` + arrow(x + 50, 170, x + 50 + 30 * Math.cos(ph), 170 - 30 * Math.sin(ph), "var(--coral)", 2.6);
    }
    s += FD.txt(340, 28, "identical unit cells", "ts", "middle") + FD.txt(340, 222, "phase of the field in each cell relative to the first", "ts", "middle");
    fig.innerHTML = svg(232, s);
  };
  $("k").oninput = u; u();
}},
{s: "2. Angles drift with frequency", t: "A fixed Bloch vector is a different angle at every wavelength",
intu: String.raw`To send a plane wave at angle \(\theta\) into a periodic cell, the Bloch vector must equal its tangential wavenumber, \(k_x = k_0\sin\theta\). An FDTD run with a broadband pulse uses one \(k_x\) for every frequency, because the boundary is fixed. So the angle is exact only at the centre frequency and changes across the band. Set the design angle and see the angle actually simulated at each wavelength. For a narrow band or small angles the drift is small, for a wide band at large angles it is not, and the fix is one run per frequency or a source that accounts for it.`,
eq: String.raw`\[ k_x = \frac{2\pi}{\lambda_c}\sin\theta_c \ \text{fixed} \quad\Rightarrow\quad \sin\theta(\lambda) = \frac{\lambda}{\lambda_c}\sin\theta_c \]`,
sym: [[String.raw`\(\theta_c, \lambda_c\)`, "angle and wavelength the Bloch vector is set for"], [String.raw`\(\theta(\lambda)\)`, "angle actually simulated at another wavelength"]],
how: ["Set kx from the centre wavelength and the angle.", "At another wavelength, the same kx means a different angle.", "Solve sin θ = kx/k0 for each wavelength."],
say: "With Bloch boundaries in a broadband run the tangential wavevector is fixed, so the incidence angle varies with wavelength. It is exact only at the centre.",
num: "735 to 835 nm around 795 nm, as in the PBS band.",
r(fig, ctl) {
  ctl.innerHTML = sl("th", "Angle at 795 nm (degrees)", 0, 60, 1, 30) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const th = +$("th").value; $("thv").textContent = th + "°";
    const ls = range(735, 835, 60), a = ls.map(l => { const v = l / 795 * Math.sin(th * Math.PI / 180); return v <= 1 ? Math.asin(v) * 180 / Math.PI : NaN; });
    let s = C3.frame(70, 20, 560, 180, 735, 835, 0, 70, [735, 765, 795, 835], [0, 20, 40, 60], "wavelength (nm)", "angle simulated (deg)") + plot(70, 20, 560, 180, ls, a, 735, 835, 0, 70, "var(--coral)", 2.5) + plot(70, 20, 560, 180, [735, 835], [th, th], 735, 835, 0, 70, "var(--teal)", 1.4, "5 4");
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = FD.ro([["angle at 735 nm", FD.f(a[0], 2) + "°"], ["angle at 835 nm", isFinite(a[59]) ? FD.f(a[59], 2) + "°" : "evanescent"], ["spread across the band", FD.f((a[59] - a[0]) || 0, 2) + "°"]]);
  };
  $("th").oninput = u; u();
}},
{s: "3. When a unit cell is enough", t: "Infinite structure, infinite beam",
intu: String.raw`A unit cell with periodic or Bloch boundaries describes an infinite periodic structure lit by an infinite plane wave. Pick a case. A uniform grating under a plane wave: one cell is exact. A finite, apodized grating under a focused fiber beam: the cells differ and the beam is finite, so the whole structure must be simulated. In between, a unit cell is still useful for quick band and angle studies, as long as you remember what it leaves out. Tidy3D also applies a periodic boundary automatically along any axis of zero size, which is how 2D simulations work.`,
eq: String.raw`\[ \text{unit cell valid} \iff \varepsilon(x + a) = \varepsilon(x) \ \text{everywhere and the source is a Bloch wave} \]`,
sym: [["apodized", "a grating whose period or fill factor changes along its length"], ["2D in Tidy3D", "a 3D simulation of zero size along one axis, with periodic boundaries there"]],
how: ["Is the structure periodic everywhere?", "Is the source a plane wave (or a Bloch wave)?", "If both, simulate one cell. If not, simulate the whole thing."],
say: "A unit cell with Bloch boundaries is exact only for an infinite periodic structure under plane-wave light. A finite apodized grating under a Gaussian beam needs the full device.",
num: "tidy3d 2.11.2 warns and switches to periodic when a PML is set along an axis of zero size.",
r(fig, ctl) {
  let c = "uni"; ctl.innerHTML = btns([["uni", "Uniform grating, plane wave"], ["apo", "Apodized grating, fiber beam"], ["2d", "A 2D simulation"]], "c") + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "c", c); let s = "";
    if (c === "uni") { for (let i = 0; i < 14; i++) s += `<rect x="${40 + i * 43}" y="120" width="22" height="30" fill="var(--blue)" opacity="${i === 6 ? 1 : 0.35}"/>`; s += `<rect x="${40 + 6 * 43 - 2}" y="40" width="47" height="140" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="5 3"/>`; for (let i = 0; i < 8; i++) s += arrow(60 + i * 75, 50, 80 + i * 75, 100, "var(--purple)", 1.6); s += FD.txt(340, 210, "one cell (dashed) with Bloch boundaries represents the whole row", "ts", "middle"); }
    if (c === "apo") { let x = 40; for (let i = 0; i < 14; i++) { const f = 0.25 + 0.04 * i; s += `<rect x="${x}" y="120" width="${43 * f}" height="30" fill="var(--blue)"/>`; x += 43; } s += `<path d="M260 40 Q300 110 340 40" fill="var(--purple)" opacity="0.25"/>` + FD.txt(300, 34, "fiber beam", "ts", "middle") + FD.txt(340, 210, "cells differ and the beam is finite: no unit cell represents it", "ts", "middle"); }
    if (c === "2d") { s += `<rect x="60" y="60" width="560" height="120" fill="var(--blue-bg)" stroke="var(--blue)"/>` + FD.txt(340, 50, "simulated plane xz, size 0 along y", "ts", "middle") + `<line x1="60" x2="620" y1="190" y2="190" stroke="var(--coral)" stroke-width="2"/>` + FD.txt(340, 210, "along y: periodic, so the structure is infinitely long in y", "ts", "middle"); }
    fig.innerHTML = svg(222, s);
    $("ro").innerHTML = FD.ro([["unit cell valid?", c === "uni" ? "yes" : c === "apo" ? "no, simulate the full device" : "yes, the invariant axis is periodic by construction"]]);
  };
  ctl.querySelectorAll("button").forEach(b => b.onclick = () => { c = b.dataset.c; u(); }); u();
}},
FD.ckpt({ step: 3, t: "Where periodic boundaries appear in your codes",
  intu: String.raw`The PBS has no periodic boundaries: it is a finite device in open space with PML on every face. Periodic boundaries appear in the grating coupler scripts, in the 2D side-view simulations of a grating, where the box has zero size along the grating lines and Tidy3D makes that axis periodic, so the model is a grating infinitely long in \(y\). The fiber beam there is a finite Gaussian and the apodized grating is not periodic along \(x\), so \(x\) keeps a PML and the full grating is simulated.`,
  code: ["# 2D side view of a grating coupler: x along the grating, z vertical, zero size along y", "sim2d = td.Simulation(size=(Lx, 0, Lz), ...,", "    boundary_spec=td.BoundarySpec(x=td.Boundary.pml(), y=td.Boundary.periodic(), z=td.Boundary.pml()))", "", "# an angled plane wave in one unit cell would instead use", "td.Boundary.bloch_from_source(source=plane_wave, domain_size=period, axis=0)"],
  hi: [2],
  on: ["design", "ports", "pml"], cap: "the PBS itself: PML on every face, no periodic boundaries",
  eq: String.raw`\[ \text{2D model: } \partial/\partial y = 0 \ \Longleftrightarrow \ \text{periodic along } y \text{ with zero size} \]`,
  sym: [["Boundary.periodic", String.raw`\(k_x = 0\) Bloch boundary`], ["<code>bloch&#95;from&#95;source</code>", "sets the Bloch vector from an angled source"]],
  how: ["Ask whether the structure really repeats along an axis.", "If it is invariant along that axis, a 2D model with periodic boundaries is exact for that axis.", "Keep PML along every axis where light leaves."],
  say: "The PBS uses no periodic boundaries. They appear in the 2D grating models, where the invariant axis is periodic, while the grating axis keeps a PML because the grating is finite and apodized.",
  num: "In the thesis grating scripts Boundary.periodic is set along y, the axis the side-view models do not resolve."
})
],
summary: String.raw`Floquet's theorem lets one unit cell stand for an infinite periodic structure, with a boundary that copies the field across the cell with the phase \(e^{ik_xa}\) (Bloch) or without one (periodic, \(k_x = 0\)). An angled plane wave needs \(k_x = k_0\sin\theta\), and in a broadband run the fixed \(k_x\) makes the angle drift with wavelength. A unit cell is valid only for an infinite periodic structure under plane-wave light. Tidy3D treats any zero-size axis as periodic, which is how 2D simulations are built.`,
sheet: [
[String.raw`\[ \mathbf{E}(x + a) = \mathbf{E}(x)\,e^{ik_xa} \]`, "Bloch boundary condition"],
[String.raw`\[ k_x = k_0\sin\theta \]`, "Bloch vector for an angled plane wave"],
[String.raw`\[ \sin\theta(\lambda) = \frac{\lambda}{\lambda_c}\sin\theta_c \]`, String.raw`Angle drift at fixed \(k_x\)`]],
teach: [
  "Draw a row of identical cells and box one of them.",
  String.raw`Write E(x + a) = E(x) e^{i \(k_x\) a}: the boundary copies the field with a phase.`,
  String.raw`Say \(k_x\) = 0 is periodic, and \(k_x\) = k0 sin θ gives an angled plane wave.`,
  String.raw`Warn: in a broadband run \(k_x\) is fixed, so the angle changes with wavelength.`,
  "Finish: only valid for an infinite structure under a plane wave. A 2D model is periodic along its missing axis."
],
qa: [
  ["Can you simulate your grating coupler with one period?", "Only for quick studies of the band and the diffraction angle. The real coupler is apodized and is lit by a finite fiber beam, so its efficiency needs the full structure."],
  ["Why does a broadband Bloch simulation not give a constant angle?", "Because the boundary fixes the tangential wavevector, while the angle depends on the ratio of that wavevector to k0, which changes with frequency."],
  ["Why does Tidy3D put periodic boundaries on a 2D simulation?", "A zero-size axis means the fields do not vary along it. A periodic boundary with zero size is exactly that condition, while a PML along an axis with no cells would make no sense."]
],
mistakes: [
  "Using a unit cell for a finite or apodized structure.",
  "Running a wide band at a large angle with Bloch boundaries and quoting one angle.",
  "Putting a PML along a zero-size axis and expecting it to absorb.",
  "Forgetting that a unit-cell result is per period, and needs scaling to a finite device."
],
videos: [FD.vid("f3", "Periodic and Bloch boundaries for a photonic crystal slab, in Tidy3D."), FD.vid("f101page", "Course page with the notebook for the photonic crystal slab.")],
sources: [FD.R.taflove + ", Ch. 13 (analysis of periodic structures)", FD.R.td + ": Boundary.periodic, Boundary.bloch, Boundary.bloch_from_source, \"Setting up boundary conditions\"", "Tidy3D 2.11.2 behaviour: a zero-size axis with PML is switched to periodic, with a warning"]
});
