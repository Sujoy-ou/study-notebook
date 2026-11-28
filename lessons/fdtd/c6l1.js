/* Lesson 6.1: The eigenmode solver. */
const FD61_COL = ["var(--blue)", "var(--purple)", "var(--teal)", "var(--coral)"];

addLesson("fdtd", "a6", {
level: "Core", num: "Lesson 6.1",
id: "fdtd-6-1", title: "The eigenmode solver", short: "6.1 The mode solver",
big: String.raw`A mode is a field pattern that travels along a straight waveguide without changing its shape, only its phase, as \(e^{i\beta x}\). Putting that form into Maxwell's equations removes every derivative along the guide and leaves an eigenvalue problem on the cross-section: special patterns (the eigenvectors) with special propagation constants (the eigenvalues \(\beta^2\)). Discretize the cross-section on a grid and the operator becomes a matrix, whose largest eigenvalues are the guided modes. Tidy3D's mode solver does exactly this before an FDTD run, to know what to launch at a mode source and what to project onto at a mode monitor. Its answer depends on the grid, on the size of the mode plane and on which modes you ask for.`,
bridge: String.raw`Okamoto Ch. 2, Rumpf EMP 5337 Lecture 4f (finite-difference analysis of waveguides), Tidy3D ModeSolver and ModeSpec documentation. This lesson comes before Chapter 4 because the mode source and the mode monitor are built on it.`,
cards: [
{s: "1. An eigenvalue problem", t: "From Maxwell to modes",
intu: String.raw`Step through. For a slab that does not change along \(x\) or \(y\), with the electric field along \(y\) (TE), Maxwell's equations reduce to a 1D Helmholtz equation in \(z\). Writing the field as a profile times \(e^{i\beta x}\) turns \(\partial^2/\partial x^2\) into \(-\beta^2\). What is left is an operator acting on the profile that returns the same profile times \(\beta^2\): an eigenvalue problem. On a grid the second derivative is the familiar \([1, -2, 1]/h^2\) stencil, so the operator is a tridiagonal matrix. Guided modes have \(\beta\) between the cladding and core wavenumbers, so their effective index lies between the two indices.`,
eq: String.raw`\[ \frac{d^2 E_y}{dz^2} + k_0^2 n^2(z)\,E_y = \beta^2 E_y, \qquad n_\text{eff} = \frac{\beta}{k_0}, \qquad n_\text{clad} \lt n_\text{eff} \lt n_\text{core} \]`,
sym: [[String.raw`\(\beta\)`, "propagation constant of the mode"], [String.raw`\(k_0 = 2\pi/\lambda_0\)`, "vacuum wavenumber"], [String.raw`\(n_\text{eff}\)`, "effective index, the eigenvalue in index units"]],
how: [String.raw`Assume \(\mathbf{E} = \hat{\mathbf{y}}\,E_y(z)\,e^{i(\beta x - \omega t)}\) in a slab.`, String.raw`The wave equation \(\nabla^2 E_y + k_0^2 n^2 E_y = 0\) becomes \(E_y'' + (k_0^2n^2 - \beta^2)E_y = 0\).`, String.raw`Move \(\beta^2\) to the right: an eigenvalue problem for \(\beta^2\).`, "On a grid: a tridiagonal matrix. Its eigenvalues are the β² of the modes, its eigenvectors the mode profiles."],
say: String.raw`A mode is an eigenvector of the cross-section operator. Its eigenvalue \(\beta^2\) gives the effective index \(n_\text{eff} = \beta/k_0\), which lies between the cladding and core indices for a guided mode.`,
num: String.raw`At 795 nm, \(k_0 = 7.90\ \mu\text{m}^{-1}\). A mode with \(n_\text{eff} = 3.07\) has \(\beta = 24.3\ \mu\text{m}^{-1}\).`,
r(fig, ctl) {
  const T = [
    [String.raw`\nabla^2\mathbf{E} + k_0^2 n^2(\mathbf{r})\,\mathbf{E} = 0 \quad (\text{uniform pieces})`],
    [String.raw`\mathbf{E} = \hat{\mathbf{y}}\,E_y(z)\,e^{i\beta x} \quad\Rightarrow\quad \frac{\partial^2}{\partial x^2} \to -\beta^2`],
    [String.raw`\underbrace{\frac{d^2}{dz^2} + k_0^2 n^2(z)}_{\mathcal{L}}\; E_y = \beta^2 E_y`],
    [String.raw`\frac{E_{j+1} - 2E_j + E_{j-1}}{h^2} + k_0^2 n_j^2 E_j = \beta^2 E_j \quad\Rightarrow\quad A\,\mathbf{e} = \beta^2\,\mathbf{e}`]
  ];
  const cap = ["The wave equation in each uniform region (for TE the interface conditions are continuity of Ey and its derivative).", "A mode keeps its shape along x and only gains phase.", "An operator on the cross-section returns the same profile times β²: an eigenvalue problem.", "On a grid with step h: a tridiagonal matrix A. Tidy3D solves the 2D version for the transverse fields."];
  LC.steps(ctl, 4, k => { LC.mathFig(fig, T[k]); return cap[k]; });
}},
{s: "2. Solve it live", t: "A finite-difference mode solver in the page",
intu: String.raw`This builds the matrix of card 1 for a slab of the thickness and index you choose, at 795 nm, and finds its largest eigenvalues. Each curve is one guided TE mode, with the number of nodes equal to its order. The readout compares the grid answer with the exact slab equation. Make the slab thicker and more modes appear, each new one entering at cutoff with \(n_\text{eff}\) just above 1 and a long tail. Make the grid step larger and the grid answer drifts, the same convergence story as Chapter 2.`,
eq: String.raw`\[ \tan\!\Big(\frac{\kappa t}{2} - \frac{m\pi}{2}\Big) = \frac{\gamma}{\kappa}, \quad \kappa = k_0\sqrt{n^2 - n_\text{eff}^2},\ \ \gamma = k_0\sqrt{n_\text{eff}^2 - 1} \]`,
sym: [["m", "mode order, the number of field nodes"], [String.raw`\(\kappa, \gamma\)`, "transverse wavenumber inside, decay rate outside"]],
how: ["Sample n(z) on the grid, averaging cells cut by a face.", "Build the tridiagonal matrix and find its largest eigenvalues by bisection.", "Inverse iteration gives each profile. Compare with the exact transcendental equation."],
say: "A finite-difference mode solver turns the cross-section into a matrix. Its largest eigenvalues are the guided modes and they converge to the exact answer as the grid is refined.",
num: "Window ±1.2 µm with zero field at the walls.",
r(fig, ctl) {
  ctl.innerHTML = sl("t", "Thickness (nm)", 80, 900, 10, 160) + sl("n", "Core index", 1.5, 3.6, 0.01, 3.49) + sl("h", "Grid step (nm)", 2, 40, 1, 10) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const t = +$("t").value, n = +$("n").value, h = +$("h").value; $("tv").textContent = t; $("nv").textContent = n.toFixed(2); $("hv").textContent = h;
    const R = FD.slabFD(n, 1, t, 795, 1200, h, 4), X = C3.X(60, 560, -800, 800);
    let s = `<rect x="${X(-t / 2)}" y="30" width="${X(t / 2) - X(-t / 2)}" height="170" fill="var(--blue-bg)"/>` + C3.frame(60, 30, 560, 170, -800, 800, -1.1, 1.1, [-800, -400, 0, 400, 800], [], "z (nm)", "");
    R.vecs.forEach((v, k) => s += plot(60, 30, 560, 170, Array.from(R.z), Array.from(v), -800, 800, -1.1, 1.1, FD61_COL[k], 2));
    s += C3.legend(80, 262, R.neff.map((ne, k) => ["TE" + k + ": " + FD.f(ne, 4), FD61_COL[k]]));
    fig.innerHTML = svg(272, s);
    const ex = R.neff.map((_, k) => C2.slabN(n, 1, t, 795, k, "TE"));
    $("ro").innerHTML = FD.ro(R.neff.slice(0, 3).map((ne, k) => [`TE${k}: grid vs exact`, FD.f(ne, 4) + " vs " + (ex[k] ? FD.f(ex[k], 4) : "cut off")]).concat([["guided TE modes", R.neff.length + (R.neff.length === 4 ? " or more" : "")]]));
  };
  ["t", "n", "h"].forEach(i => $(i).oninput = u); u();
}},
{s: "3. The mode plane", t: "Big enough for the tail",
intu: String.raw`The mode solver works on a finite plane, and its edges act as walls (perfect electric conductors unless PML layers are added with <code>num_pml</code>). If the plane cuts into the evanescent tail, the mode is squeezed and its \(n_\text{eff}\) and shape change. Shrink the half-width and watch the profile get clipped and \(n_\text{eff}\) move. A mode near cutoff has a long tail and needs a much larger plane. A mode source or monitor that is too small injects or measures the wrong mode, and the error looks like a loss or a gain in the device.`,
eq: String.raw`\[ E_y(\pm W) = 0 \quad (\text{edge walls}), \qquad \text{need } W - t/2 \gg 1/\gamma \]`,
sym: [["W", "half-width of the mode plane"], [String.raw`\(1/\gamma\)`, "decay length of the tail"]],
how: ["Pick a plane size several decay lengths beyond the core.", String.raw`Check \(n_\text{eff}\) does not change when the plane grows.`, "For a strip, check both directions across the cross-section."],
say: "The mode plane must be large enough that the evanescent tails have decayed at its edges, otherwise the walls change the mode.",
num: String.raw`TE\(_0\) of the 160 nm slab: decay length 44 nm, so a few hundred nanometres of clearance are plenty. A 300 nm slab of index 1.8 has a decay length of about 100 nm, more than twice as long.`,
r(fig, ctl) {
  ctl.innerHTML = sl("W", "Plane half-width W (nm)", 90, 1200, 10, 300) + sl("t", "Thickness (nm)", 60, 400, 10, 160) + sl("n", "Core index", 1.5, 3.6, 0.01, 3.49) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const W = +$("W").value, t = +$("t").value, n = +$("n").value; $("Wv").textContent = W; $("tv").textContent = t; $("nv").textContent = n.toFixed(2);
    const Wx = Math.max(W, t / 2 + 10), R = FD.slabFD(n, 1, t, 795, Wx, 4, 1), ex = C2.slabN(n, 1, t, 795, 0, "TE"), X = C3.X(60, 560, -1200, 1200);
    let s = `<rect x="${X(-t / 2)}" y="30" width="${X(t / 2) - X(-t / 2)}" height="170" fill="var(--blue-bg)"/>` + `<rect x="60" y="30" width="${X(-Wx) - 60}" height="170" fill="var(--gray-bg)"/><rect x="${X(Wx)}" y="30" width="${620 - X(Wx)}" height="170" fill="var(--gray-bg)"/>`;
    s += C3.frame(60, 30, 560, 170, -1200, 1200, -0.05, 1.1, [-1200, -600, 0, 600, 1200], [], "z (nm), grey: outside the mode plane", "");
    const zs = range(-1200, 1200, 600), P = ex ? C2.slabProfile(n, 1, t, 795, 0, "TE", ex, zs).main : null;
    if (P) s += plot(60, 30, 560, 170, zs, P, -1200, 1200, -0.05, 1.1, "var(--t)", 1.4, "5 4");
    if (R.vecs[0]) s += plot(60, 30, 560, 170, Array.from(R.z), Array.from(R.vecs[0]), -1200, 1200, -0.05, 1.1, "var(--coral)", 2.2);
    s += C3.legend(80, 262, [["mode in the finite plane", "var(--coral)"], ["exact, infinite cladding", "var(--t)"]]);
    fig.innerHTML = svg(272, s);
    const ne = R.neff[0];
    $("ro").innerHTML = FD.ro([["n_eff in the plane", ne ? FD.f(ne, 4) : "no guided mode"], ["exact n_eff", ex ? FD.f(ex, 4) : "cut off"], ["error", ne && ex ? FD.sci(Math.abs(ne - ex), 1) : "n/a"], ["decay length", ex ? FD.f(795 / (2 * Math.PI * Math.sqrt(ex * ex - 1)), 0) + " nm" : "n/a"]]);
  };
  ["W", "t", "n"].forEach(i => $(i).oninput = u); u();
}},
{s: "4. Which modes come back", t: "num_modes, target_neff and filter_pol",
intu: String.raw`A thick membrane guides several TE and TM modes. The ModeSpec decides which ones the solver returns and in which order, and the <code>mode_index</code> of a source or monitor then picks one of them. The solver finds the <code>num_modes</code> modes closest to <code>target_neff</code> (the highest ones when no target is given) and sorts them by decreasing \(n_\text{eff}\). A polarization filter does not remove modes, it moves the ones of the chosen polarization to the front. Play with the settings and watch <code>mode_index</code> 0 change: this is the classic way to launch the wrong mode without noticing.`,
eq: String.raw`\[ \text{closest to target} \;\rightarrow\; \text{sort by } n_\text{eff} \;\rightarrow\; \text{chosen polarization first} \;\rightarrow\; \text{mode\_index} \]`,
sym: [["<code>num&#95;modes</code>", "how many modes are returned"], ["<code>target&#95;neff</code>", "the search starts near this effective index"], ["<code>filter&#95;pol</code>", String.raw`'te' or 'tm': modes with that polarization fraction \(\ge 0.5\) are moved first`], ["<code>mode&#95;index</code>", "which returned mode a source launches or a monitor reads"]],
how: ["The solver computes <code>num_modes</code> eigenpairs near <code>target_neff</code>.", String.raw`It sorts them by decreasing \(n_\text{eff}\).`, "<code>filter_pol</code> reorders them so the chosen polarization comes first. <code>mode_index</code> counts in that final list."],
say: "<code>mode_index</code> counts in the list the ModeSpec returns, after sorting and after the polarization filter, so the same index can mean a different mode when the ModeSpec changes.",
num: "Example: a 600 nm slab of index 3.49 at 795 nm, which guides several TE and TM modes.",
r(fig, ctl) {
  let pol = "none";
  ctl.innerHTML = sl("nm", "num_modes", 1, 6, 1, 3) + sl("tg", "target_neff (0 = not set)", 0, 3.5, 0.05, 0) + btns([["none", "filter_pol None"], ["te", "filter_pol 'te'"], ["tm", "filter_pol 'tm'"]], "p");
  const all = []; for (const p of ["TE", "TM"]) for (let m = 0; m < 6; m++) { const v = C2.slabN(3.49, 1, 600, 795, m, p); if (v) all.push({ p, m, ne: v }); }
  const u = () => {
    const nm = +$("nm").value, tg = +$("tg").value; $("nmv").textContent = nm; $("tgv").textContent = tg ? tg.toFixed(2) : "not set"; pick(ctl, "p", pol);
    let list = all.slice().sort((a, b) => tg ? Math.abs(a.ne - tg) - Math.abs(b.ne - tg) : b.ne - a.ne).slice(0, nm).sort((a, b) => b.ne - a.ne);
    if (pol !== "none") list = list.filter(x => x.p.toLowerCase() === pol).concat(list.filter(x => x.p.toLowerCase() !== pol));
    const X = C3.X(60, 560, 1, 3.5); let s = `<line x1="60" x2="620" y1="70" y2="70" stroke="var(--b)"/>` + FD.txt(60, 96, "n_eff = 1") + FD.txt(620, 96, "3.5", "ts", "end");
    all.forEach(x => { const on = list.includes(x); s += `<line x1="${X(x.ne)}" x2="${X(x.ne)}" y1="${x.p === "TE" ? 50 : 70}" y2="${x.p === "TE" ? 70 : 90}" stroke="${x.p === "TE" ? "var(--blue)" : "var(--coral)"}" stroke-width="${on ? 4 : 1.5}" opacity="${on ? 1 : 0.35}"/>`; });
    if (tg) s += `<line x1="${X(tg)}" x2="${X(tg)}" y1="36" y2="104" stroke="var(--teal)" stroke-dasharray="4 3"/>` + FD.txt(X(tg), 32, "target", "ts", "middle");
    s += FD.txt(60, 132, "returned list (mode_index: polarization and order, n_eff)", "th");
    list.forEach((x, i) => s += LC.box(60 + i * 95, 145, 88, 50, ["index " + i, x.p + x.m + ", " + FD.f(x.ne, 3)], x.p === "TE" ? "blue" : "coral"));
    s += C3.legend(60, 226, [["TE modes (top ticks)", "var(--blue)"], ["TM modes (bottom ticks)", "var(--coral)"]]);
    fig.innerHTML = svg(236, s);
  };
  $("nm").oninput = u; $("tg").oninput = u; ctl.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { pol = b.dataset.p; u(); }); u();
}},
FD.ckpt({ step: 2, t: "The mode solver behind the PBS source",
  intu: String.raw`Before each PBS run Tidy3D solves the modes of the input waveguide cross-section, a 200 nm by 160 nm strip in air. With the mirror symmetry of the membrane mid-plane switched on (Lesson 3.4), the solver only sees modes of one vertical parity, so for the TE run the fundamental TE-like mode is <code>mode_index</code> 0 and for the TM run the fundamental TM-like mode is. The same ModeSpec is used by the output mode monitors, so the source and the monitors agree on what "the mode" is. Always plot the solved mode before a long run.`,
  code: ["from tidy3d.plugins.mode import ModeSolver", "", "mode_spec = td.ModeSpec(num_modes=2, target_neff=3.49)", "plane = td.Box(center=(-2.0, 0, 0), size=(0, 1.6, 1.4))          # cross-section of the input strip", "ms = ModeSolver(simulation=sim, plane=plane, mode_spec=mode_spec, freqs=[td.C_0 / 0.795])", "modes = ms.solve()", "print(modes.n_eff)                  # one value per mode", "ms.plot_field('Ey', mode_index=0)   # always look before you run"],
  hi: [2, 5],
  on: ["design", "ports", "src"], cap: "the mode solver runs on the plane of the mode source, before the FDTD run",
  eq: String.raw`\[ A\,\mathbf{e}_t = \beta^2\,\mathbf{e}_t \ \text{ on the source plane} \quad\Rightarrow\quad \text{TE}_0 \text{ or TM}_0 \text{ of the 200 nm strip} \]`,
  sym: [[String.raw`\(\mathbf{e}_t\)`, "transverse electric field of the mode on the plane"]],
  how: ["Define the plane across the input waveguide.", "Choose <code>num_modes</code> and <code>target_neff</code>.", String.raw`Solve, look at \(n_\text{eff}\) and the profile, then use the same ModeSpec in the source and monitors.`],
  say: "The PBS source launches an eigenmode of the input strip computed by the mode solver on the source plane, and the port monitors project onto modes from the same solver.",
  num: "The plane shown is an example size, several decay lengths beyond the strip in y and z."
})
],
summary: String.raw`A mode is a field pattern \(\mathbf{e}(y,z)e^{i\beta x}\). Inserting it into Maxwell's equations gives an eigenvalue problem on the cross-section, which a finite-difference grid turns into a sparse matrix. Its largest eigenvalues are the guided modes, with \(n_\text{clad} \lt n_\text{eff} = \beta/k_0 \lt n_\text{core}\). The mode plane must contain the evanescent tails, and the ModeSpec (<code>num_modes</code>, <code>target_neff</code>, <code>filter_pol</code>) decides which modes come back and in which order, so <code>mode_index</code> must be checked every time.`,
sheet: [
[String.raw`\[ \frac{d^2E_y}{dz^2} + k_0^2n^2(z)E_y = \beta^2E_y \]`, "Slab TE mode equation"],
[String.raw`\[ n_\text{eff} = \beta/k_0 \]`, "Effective index"],
[String.raw`\[ \tan\!\Big(\frac{\kappa t}{2} - \frac{m\pi}{2}\Big) = \frac{\gamma}{\kappa} \]`, "Exact TE slab condition"]],
teach: [
  "Draw a waveguide and a field profile across it that slides along without changing shape.",
  "Write E = e(z) e^{iβx} and say: every x derivative becomes iβ.",
  "Write the eigenvalue problem and say what the eigenvalue and the eigenvector are.",
  "Draw the [1, −2, 1] stencil and say: the cross-section becomes a matrix, the solver finds its largest eigenvalues.",
  "Finish with the two practical checks: plane big enough for the tails, and the <code>mode_index</code> really is the mode you want."
],
qa: [
  ["What does Tidy3D's mode solver actually solve?", String.raw`A finite-difference eigenvalue problem on the 2D cross-section for the transverse fields at each requested frequency, giving \(n_\text{eff}\) and the mode profiles. The same grid as the FDTD simulation is used in the plane.`],
  [String.raw`Why is \(n_\text{eff}\) between the cladding and core indices?`, "Below the cladding index the field would oscillate in the cladding and radiate, so it is not guided. Above the core index it would have to decay inside the core too, which cannot satisfy the boundary conditions."],
  ["How do you know <code>mode_index</code> 0 is the TE-like mode?", "By plotting it and checking its polarization fraction. A polarization filter or a symmetry setting can change the order, so I always plot the mode before using it in a source or monitor."],
  ["What changes when the plane is too small?", String.raw`The edge walls squeeze the evanescent tails, which raises or lowers \(n_\text{eff}\) and changes the profile. The source then launches a field that is not quite a mode of the real waveguide, and part of it radiates.`]
],
mistakes: [
  "Assuming <code>mode_index</code> 0 is TE0 without plotting it.",
  "Making the mode plane only slightly larger than the waveguide.",
  "Using a different ModeSpec for the source and the monitor.",
  "Asking for one mode when the target is a higher-order or TM mode further down the list."
],
videos: [FD.vid("f4", "How Tidy3D launches a mode and why the mode solver comes first."), FD.vid("r5337", "Lecture 4f: finite-difference analysis of waveguides, the matrix behind the mode solver.")],
sources: [FD.R.okamoto, "R. C. Rumpf, EMP 5337 Lecture 4f, Finite Difference Analysis of Waveguides (empossible.net)", FD.R.td + ": ModeSolver plugin, ModeSpec (num_modes, target_neff, filter_pol, num_pml), ModeSource.mode_index", FD.R.chrost]
});
