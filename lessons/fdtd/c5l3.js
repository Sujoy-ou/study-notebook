/* Lesson 5.3: Subpixel averaging (dielectric smoothing). */
const FD53_DS = range(0.30, 0.40, 26);
let FD53_CACHE = null;
function FD53_data() {
  if (!FD53_CACHE) FD53_CACHE = { st: FD53_DS.map(d => FD.slab1D({ r: 16, n: 2.5, d, lams: [1.0], sub: false })[0]), av: FD53_DS.map(d => FD.slab1D({ r: 16, n: 2.5, d, lams: [1.0], sub: true })[0]) };
  return FD53_CACHE;
}

addLesson("fdtd", "a5", {
level: "Core", num: "Lesson 5.3",
id: "fdtd-5-3", title: "Subpixel averaging", short: "5.3 Subpixel averaging",
big: String.raw`On a staircased grid every cell is either one material or the other, so an interface can only sit on a cell boundary. Move a structure by less than a cell and nothing changes, then it jumps by a whole cell. That makes results converge erratically and only to first order, and it makes the response a step function of the geometry, which ruins gradients for shape optimization. Subpixel averaging gives each cell cut by an interface an effective permittivity, and to be correct it must depend on the field direction: the arithmetic mean for field components along the interface, the harmonic mean for the component across it. Tidy3D does this polarized averaging for dielectrics by default.`,
bridge: String.raw`Farjadpour et al. (2006), Oskooi, Kottke and Johnson (2009), Tidy3D SubpixelSpec (dielectric PolarizedAveraging by default in 2.11). Lesson 2.4 showed the effect on convergence.`,
cards: [
{s: "1. Steps or a smooth curve", t: "Moving an interface by less than a cell",
intu: String.raw`A real 1D FDTD at a fixed, coarse resolution (16 cells per vacuum wavelength, 6.4 inside the slab) computes the transmission of a slab while its thickness grows from 0.30 to 0.40 wavelengths, a change of less than two cells. With staircasing the computed transmission moves in steps: it only changes when a face crosses a cell centre. With averaging it follows the exact curve smoothly, offset by the grid error. Move the marker to see the cell picture at each thickness.`,
eq: String.raw`\[ \varepsilon_\text{cell} = \begin{cases} \varepsilon(\mathbf{r}_\text{centre}) & \text{staircase} \\ f\varepsilon_1 + (1 - f)\varepsilon_2 & \text{averaged (field along the interface)} \end{cases} \]`,
sym: [["f", "fraction of the cell filled by material 1"], [String.raw`\(\varepsilon_\text{cell}\)`, "permittivity assigned to the cell"]],
how: ["Staircase: look at the cell centre only.", "Average: weight the two materials by their volume in the cell.", "The averaged value changes continuously as the interface moves."],
say: "With staircasing, a geometry change smaller than a cell does nothing until it jumps. Subpixel averaging makes the result change smoothly with the geometry.",
num: "In 1D at normal incidence the field lies along the interfaces, so the arithmetic mean is the right one here.",
r(fig, ctl) {
  ctl.innerHTML = sl("i", "Thickness (wavelengths)", 0, 25, 1, 12) + `<div class="readout" id="ro"></div>`;
  const D = FD53_data(), ex = FD53_DS.map(d => FD.slabT(2.5, d, 1.0));
  const u = () => {
    const i = +$("i").value, d = FD53_DS[i]; $("iv").textContent = d.toFixed(3);
    const lo = Math.min(...D.st, ...D.av, ...ex) - 0.03, hi = Math.max(...D.st, ...D.av, ...ex) + 0.03, X = C3.X(70, 360, 0.3, 0.4);
    let s = C3.frame(70, 20, 360, 180, 0.3, 0.4, lo, hi, [0.3, 0.35, 0.4], [], "slab thickness (λ0)", "T") + plot(70, 20, 360, 180, FD53_DS, ex, 0.3, 0.4, lo, hi, "var(--t)", 1.4, "5 4") + plot(70, 20, 360, 180, FD53_DS, D.st, 0.3, 0.4, lo, hi, "var(--coral)", 2.2) + plot(70, 20, 360, 180, FD53_DS, D.av, 0.3, 0.4, lo, hi, "var(--purple)", 2.2);
    s += `<line x1="${X(d)}" x2="${X(d)}" y1="20" y2="200" stroke="var(--teal)"/>`;
    const a = 3.3, b = a + d * 16;
    for (let k = 0; k < 11; k++) { const lo2 = k - 0.5, hi2 = k + 0.5, f = Math.max(0, Math.min(hi2, b) - Math.max(lo2, a)), st = k >= Math.round(a) && k < Math.round(b); s += `<rect x="${470 + k * 15}" y="40" width="15" height="40" fill="var(--blue)" fill-opacity="${st ? 0.8 : 0.05}" stroke="var(--b)"/><rect x="${470 + k * 15}" y="110" width="15" height="40" fill="var(--purple)" fill-opacity="${0.05 + 0.75 * f}" stroke="var(--b)"/>`; }
    s += `<rect x="${470 + (a + 0.5) * 15}" y="34" width="${(b - a) * 15}" height="122" fill="none" stroke="var(--t)" stroke-dasharray="3 2"/>` + FD.txt(552, 30, "staircase", "ts", "middle") + FD.txt(552, 172, "averaged", "ts", "middle");
    s += C3.legend(80, 262, [["exact", "var(--t)"], ["staircase", "var(--coral)"], ["averaged", "var(--purple)"]]);
    fig.innerHTML = svg(272, s);
    $("ro").innerHTML = FD.ro([["staircase T", FD.f(D.st[i], 4)], ["averaged T", FD.f(D.av[i], 4)], ["exact T", FD.f(ex[i], 4)]]);
  };
  $("i").oninput = u; u();
}},
{s: "2. Which average", t: "Arithmetic along the interface, harmonic across it",
intu: String.raw`The right average depends on which way the field points. Along an interface the tangential E is continuous, so the two materials sit side by side like capacitors in parallel and the effective permittivity is the arithmetic mean. Across an interface the normal D is continuous, so they act in series and the effective permittivity is the harmonic mean, which is always smaller. Move the fill fraction and the two permittivities. For a high-contrast interface the two averages differ a lot, which is why a single averaged scalar is not enough and Tidy3D uses polarized (anisotropic) averaging.`,
eq: String.raw`\[ \varepsilon_\parallel = f\varepsilon_1 + (1 - f)\varepsilon_2, \qquad \frac{1}{\varepsilon_\perp} = \frac{f}{\varepsilon_1} + \frac{1 - f}{\varepsilon_2} \]`,
sym: [[String.raw`\(\varepsilon_\parallel\)`, "for field components along the interface (parallel plates)"], [String.raw`\(\varepsilon_\perp\)`, "for the component normal to the interface (series plates)"]],
how: [String.raw`Tangential E is continuous: \(\langle D\rangle = \langle\varepsilon\rangle E\), the arithmetic mean.`, String.raw`Normal D is continuous: \(\langle E\rangle = \langle 1/\varepsilon\rangle D\), the harmonic mean.`, "Build a small anisotropic tensor for each boundary cell from the local interface normal."],
say: "Subpixel averaging must be anisotropic: the arithmetic mean of ε for fields along an interface and the harmonic mean for the field across it.",
num: String.raw`Half-filled cell of index 3.49 and air: \(\varepsilon_\parallel = 6.59\), \(\varepsilon_\perp = 1.85\).`,
r(fig, ctl) {
  ctl.innerHTML = sl("f", "Fill fraction f", 0, 1, 0.01, 0.5) + sl("n1", "Index of material 1", 1, 3.6, 0.01, 3.49) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const f = +$("f").value, n1 = +$("n1").value, e1 = n1 * n1, e2 = 1; $("fv").textContent = f.toFixed(2); $("n1v").textContent = n1.toFixed(2);
    const ep = f * e1 + (1 - f) * e2, en = 1 / (f / e1 + (1 - f) / e2);
    let s = `<rect x="80" y="30" width="180" height="180" fill="none" stroke="var(--t)"/><rect x="80" y="30" width="${180 * f}" height="180" fill="var(--blue)" fill-opacity="0.6"/>` + arrow(110, 230, 230, 230, "var(--coral)", 2) + FD.txt(170, 248, "E across the interface: harmonic", "ts", "middle") + arrow(275, 190, 275, 50, "var(--teal)", 2) + FD.txt(282, 120, "E along: arithmetic");
    const Y = C3.Y(30, 180, 0, 13.5);
    s += C3.frame(400, 30, 240, 180, 0, 1, 0, 13.5, [], [0, 4, 8, 12], "", "ε") + `<rect x="430" y="${Y(ep)}" width="60" height="${210 - Y(ep)}" fill="var(--teal)"/><rect x="540" y="${Y(en)}" width="60" height="${210 - Y(en)}" fill="var(--coral)"/>` + FD.txt(460, 226, "ε∥", "ts", "middle") + FD.txt(570, 226, "ε⊥", "ts", "middle");
    fig.innerHTML = svg(258, s);
    $("ro").innerHTML = FD.ro([["arithmetic ε∥", FD.f(ep, 3)], ["harmonic ε⊥", FD.f(en, 3)], ["ratio", FD.f(ep / en, 2)]]);
  };
  $("f").oninput = u; $("n1").oninput = u; u();
}},
{s: "3. Smooth geometry, smooth gradients", t: "Why shape optimization needs averaging",
intu: String.raw`Shape optimization moves the edges of polygons (tapers, grating teeth) by tiny amounts and needs the slope of the figure of merit with respect to each edge. With staircasing the response is flat between jumps: the slope is zero almost everywhere and infinite at the jumps, useless to a gradient optimizer. With averaging the response is smooth and the slope is meaningful. The plot shows the slope of the transmission of card 1 against thickness, from finite differences of the two curves. Pixel topology optimization is different: its pixels are the cells, so the permittivity is already a smooth function of the design variables.`,
eq: String.raw`\[ \frac{dT}{dd} \approx \frac{T(d + \delta) - T(d - \delta)}{2\delta} \]`,
sym: [["d", "a geometric parameter, here the slab thickness"], [String.raw`\(\delta\)`, "a small change of it, here 0.004 λ0"]],
how: ["Compute the response at neighbouring parameter values.", "Take differences.", "Staircase: mostly zero with spikes. Averaged: a smooth curve close to the exact slope."],
say: "Subpixel averaging makes the simulated response a smooth function of the geometry, which shape optimization needs to get useful gradients.",
num: "Same runs as card 1, 26 thicknesses.",
r(fig, ctl) {
  const D = FD53_data(), ex = FD53_DS.map(d => FD.slabT(2.5, d, 1.0)), h = FD53_DS[1] - FD53_DS[0];
  const der = a => a.map((_, i) => i === 0 || i === a.length - 1 ? NaN : (a[i + 1] - a[i - 1]) / (2 * h));
  const st = der(D.st), av = der(D.av), exd = der(ex), all = [...st, ...av, ...exd].filter(isFinite), lo = Math.min(...all) - 0.5, hi = Math.max(...all) + 0.5;
  let s = C3.frame(70, 20, 560, 180, 0.3, 0.4, lo, hi, [0.3, 0.35, 0.4], [], "slab thickness (λ0)", "dT/dd") + plot(70, 20, 560, 180, FD53_DS, exd, 0.3, 0.4, lo, hi, "var(--t)", 1.4, "5 4") + plot(70, 20, 560, 180, FD53_DS, st, 0.3, 0.4, lo, hi, "var(--coral)", 2) + plot(70, 20, 560, 180, FD53_DS, av, 0.3, 0.4, lo, hi, "var(--purple)", 2.2);
  s += C3.legend(80, 262, [["exact slope", "var(--t)"], ["staircase", "var(--coral)"], ["averaged", "var(--purple)"]]);
  fig.innerHTML = svg(272, s); ctl.innerHTML = `<p class="note">Range of the vertical axis: ${FD.f(lo, 1)} to ${FD.f(hi, 1)}.</p>`;
}},
FD.ckpt({ step: 3, t: "Averaging in your simulations",
  intu: String.raw`Tidy3D 2.11 uses polarized averaging for dielectric interfaces by default, so every PolySlab edge in the grating, taper and MMI scripts is averaged without any setting. For the PBS pixel design the pixels coincide with the cells (Lesson 2.3), so averaging has little to do inside the design region during the optimization. It matters again after the DRC cleanup, when the design becomes a polygon traced from the pixels and is re-simulated (Part B, Chapter 11). Some of the thesis scripts switch subpixel on and off explicitly, which is a good way to see its effect.`,
  code: ["sim = td.Simulation(...)                    # subpixel=SubpixelSpec() by default:", "                                            # dielectric=PolarizedAveraging(), metal=Staircasing(), pec=PECConformal()", "sim_stair = sim.updated_copy(subpixel=False)  # staircasing, for comparison", "", "# Tidy3D's own local view of the averaged permittivity:", "sim.plot_eps(z=0)"],
  hi: [0, 1, 2],
  on: ["design", "pix", "ports"], cap: "pixels equal to cells: little to average inside the design region",
  eq: String.raw`\[ \text{default: } \varepsilon_\text{cell} = \big(\varepsilon_\parallel, \varepsilon_\parallel, \varepsilon_\perp\big) \text{ in the frame of the local interface} \]`,
  sym: [["PolarizedAveraging", "Tidy3D's anisotropic dielectric averaging"]],
  how: ["Leave the default on for production runs.", "Compare with subpixel=False to see how much staircasing matters.", "Remember it acts on structure interfaces, not on a pixel map that already matches the grid."],
  say: "Tidy3D averages dielectric interfaces anisotropically by default, which improves accuracy for polygon devices like gratings and tapers, while for a pixel design aligned with the grid there is little to average.",
  num: "Defaults read from tidy3d 2.11.2. subpixel = True and subpixel = False both appear in the thesis MMI script."
})
],
summary: String.raw`Staircasing assigns each cell the material at its centre, so geometry changes below one cell are invisible until they jump, convergence is erratic and first order, and shape gradients are useless. Subpixel averaging gives boundary cells an effective permittivity: arithmetic for fields along the interface, harmonic across it. It restores smooth, second-order behaviour and smooth gradients. Tidy3D does polarized averaging for dielectrics by default.`,
sheet: [
[String.raw`\[ \varepsilon_\parallel = f\varepsilon_1 + (1-f)\varepsilon_2 \]`, "Arithmetic mean, field along the interface"],
[String.raw`\[ \varepsilon_\perp^{-1} = f\varepsilon_1^{-1} + (1-f)\varepsilon_2^{-1} \]`, "Harmonic mean, field across the interface"]],
teach: [
  "Draw an interface crossing a cell. Shade the two materials.",
  "Say: staircase looks at the centre only, so small moves do nothing, then jump.",
  "Draw E along the interface: parallel plates, arithmetic mean. E across: series plates, harmonic mean.",
  "Sketch T against a geometric parameter: steps for staircase, smooth for averaged.",
  "Finish: averaging restores second-order convergence and smooth gradients, and Tidy3D does it by default."
],
qa: [
  ["Why can't you just average the permittivity of a boundary cell?", "Because the correct effective value depends on the field direction: the arithmetic mean for tangential fields and the harmonic mean for the normal field. A single scalar average is wrong for one of them, more so at high contrast."],
  ["Does subpixel averaging remove numerical dispersion?", "No. It fixes the representation of interfaces. Numerical dispersion is the bulk error of the scheme and only more cells per wavelength reduce it."],
  ["Does it matter for topology optimization on pixels?", "Much less, when the pixels coincide with the cells, because each pixel already sets the permittivity of its cell smoothly. It matters for polygons, including the final traced design."],
  ["What does Tidy3D do for metals?", "By default it staircases metals and uses a conformal method for PEC. Dielectrics get polarized averaging."]
],
mistakes: [
  "Comparing two runs where one has averaging and the other not, and blaming the geometry.",
  "Turning averaging off to speed up a run and then reporting second-order convergence.",
  "Expecting averaging to fix a grid that has too few cells per wavelength.",
  "Using a scalar average for a high-contrast interface in a home-made solver."
],
videos: [FD.vid("f10", "The whole lecture: subpixel averaging, why and how."), FD.vid("f9", "How permittivity is assigned to Yee grid cells.")],
sources: [FD.R.farj, FD.R.oskooi09, FD.R.meep, FD.R.td + ": SubpixelSpec (dielectric PolarizedAveraging, metal Staircasing, pec PECConformal), Simulation.subpixel"]
});
