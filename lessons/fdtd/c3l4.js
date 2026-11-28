/* Lesson 3.4: Symmetry planes, PEC (-1) and PMC (+1). */
const FD34_DEV = {
  strip: { n: "Straight strip", y: [true, "the strip and its mode are mirror symmetric about its centre line"], z: [true, "a membrane in air is symmetric about its mid-plane"] },
  pbs: { n: "PBS (free-form design)", y: [false, "the design region and the two offset ports are not symmetric about y = 0"], z: [true, "the pattern is etched through a membrane with air above and below, so the mid-plane is a mirror"] },
  gc: { n: "Grating over a mirror", y: [true, "the grating and a centred beam are symmetric across the grating width"], z: [false, "a bottom reflector and a substrate below but air above break the up-down mirror"] },
  mmi: { n: "Symmetric 1 × 2 MMI", y: [true, "input on the axis and outputs placed symmetrically"], z: [true, "membrane in air"] }
};

addLesson("fdtd", "a3", {
level: "Core", num: "Lesson 3.4",
id: "fdtd-3-4", title: "Symmetry planes: PEC (−1) and PMC (+1)", short: "3.4 Symmetry planes",
big: String.raw`If a structure and its source are mirror symmetric, the field is either even or odd about the mirror plane. Then half the domain is enough: on the plane the field automatically satisfies a PEC condition (tangential E zero, the odd case) or a PMC condition (tangential H zero, the even case). Tidy3D writes this as a symmetry value per axis: −1 for PEC (odd) and +1 for PMC (even). Each symmetry plane halves the cells. Picking the sign is not bookkeeping: it selects which family of modes can exist in the simulation, so the wrong sign silently simulates the other polarization. And a symmetry is only allowed if the geometry, every source and every monitor respect it.`,
bridge: String.raw`Tidy3D documentation, "Defining and using symmetries" and the Simulation.symmetry field: 0 no symmetry, 1 even (PMC), −1 odd (PEC). Lesson 1.4 introduced the field families, Lesson 6.1 the modes whose parity decides the sign.`,
cards: [
{s: "1. How fields flip", t: "E is a vector, H a pseudovector",
intu: String.raw`Look at a membrane cross-section with the mirror plane at its mid-height. Pick the mode. Under the mirror \(z \to -z\) the electric field components along the plane keep their sign and the normal one flips, while for the magnetic field it is the other way round, because H comes from a cross product. For the TE-like mode the in-plane E is the same above and below: the field is even, its tangential H must vanish on the plane, which is a PMC wall, value +1. For the TM-like mode the in-plane E reverses: odd, tangential E vanishes on the plane, a PEC wall, value −1.`,
eq: String.raw`\[ \text{even (PMC, +1): } \mathbf{E}_t(-z) = \mathbf{E}_t(z) \Rightarrow \hat{\mathbf{z}}\times\mathbf{H}\big|_{z=0} = 0 \qquad \text{odd (PEC, −1): } \mathbf{E}_t(-z) = -\mathbf{E}_t(z) \Rightarrow \hat{\mathbf{z}}\times\mathbf{E}\big|_{z=0} = 0 \]`,
sym: [[String.raw`\(\mathbf{E}_t\)`, "electric field components lying in the mirror plane"], ["PMC", "perfect magnetic conductor: tangential H is zero"], ["PEC", "perfect electric conductor: tangential E is zero"]],
how: ["Reflect the mode in the plane.", "Check whether the tangential E keeps its sign (even) or flips (odd).", "Even means PMC (+1), odd means PEC (−1)."],
say: "If the tangential electric field is even about the mirror plane, the plane is a PMC wall and Tidy3D's symmetry value is +1. If it is odd, it is a PEC wall and the value is −1.",
num: "One symmetry plane halves the computed cells, two planes quarter them.",
r(fig, ctl) {
  let m = "te"; ctl.innerHTML = btns([["te", "TE-like mode"], ["tm", "TM-like mode"]], "m");
  const u = () => {
    pick(ctl, "m", m);
    let s = `<rect x="200" y="90" width="280" height="70" fill="var(--blue-bg)" stroke="var(--blue)"/><line x1="140" x2="540" y1="125" y2="125" stroke="var(--coral)" stroke-width="2" stroke-dasharray="7 4"/>` + FD.txt(546, 129, "mirror z = 0");
    for (let i = 0; i < 5; i++) {
      const x = 240 + i * 50;
      if (m === "te") { s += arrow(x - 14, 105, x + 14, 105, "var(--blue)", 2.6) + arrow(x - 14, 145, x + 14, 145, "var(--blue)", 2.6); }
      else { s += arrow(x, 116, x, 96, "var(--blue)", 2.6) + arrow(x, 154, x, 134, "var(--blue)", 2.6) + arrow(x - 12, 108, x + 12, 108, "var(--purple)", 1.4) + arrow(x + 12, 142, x - 12, 142, "var(--purple)", 1.4); }
    }
    s += FD.txt(340, 50, m === "te" ? "E along y on both sides: tangential E is even" : "E mostly along z (same on both sides), its small in-plane part reverses: tangential E is odd", "ts", "middle");
    s += FD.txt(340, 200, m === "te" ? "the mid-plane acts as a PMC wall: symmetry value +1" : "the mid-plane acts as a PEC wall: symmetry value −1", "th", "middle");
    if (m === "tm") s += FD.txt(340, 222, "purple: the small in-plane E component, opposite above and below", "ts", "middle");
    fig.innerHTML = svg(236, s);
  };
  ctl.querySelectorAll("button").forEach(b => b.onclick = () => { m = b.dataset.m; u(); }); u();
}},
{s: "2. The sign table", t: "Which value for which plane and which mode",
intu: String.raw`For a strip along \(x\) in a membrane, two mirror planes are possible: the mid-plane of the membrane (normal \(z\)) and the vertical plane through the strip centre (normal \(y\)). Pick a plane and a mode. The rule is always the same: find the dominant electric field of the mode, decide whether it is tangential or normal to the plane, and remember that a normal component that is even means the tangential ones are odd. The two results used in practice are \(z\): TE-like +1, TM-like −1, and \(y\): TE\(_0\) −1, TM\(_0\) +1.`,
eq: String.raw`\[ \begin{array}{c|cc} & \text{TE-like } (E_y) & \text{TM-like } (E_z) \\ \hline z\text{-plane} & +1 & -1 \\ y\text{-plane} & -1 & +1 \end{array} \]`,
sym: [["z-plane", "mid-plane of the membrane"], ["y-plane", "vertical plane through the strip centre"], ["+1, −1", "Tidy3D symmetry values: PMC (even), PEC (odd)"]],
how: ["Dominant E of TE-like is Ey, of TM-like Ez, both even across both planes for the fundamental mode.", "z-plane: Ey is tangential, so tangential E even, +1. Ez is normal and even, so the tangential parts are odd, −1.", "y-plane: Ey is normal and even, tangential odd, −1. Ez is tangential and even, +1."],
say: "For a membrane strip, the mid-plane symmetry is +1 for TE-like and −1 for TM-like, and the lateral symmetry is −1 for TE0 and +1 for TM0.",
num: "The plane is always through the centre of the simulation box in Tidy3D, so the structure must be centred on it.",
r(fig, ctl) {
  let pl = "z", m = "te"; ctl.innerHTML = btns([["z", "Mid-plane (normal z)"], ["y", "Centre plane (normal y)"]], "p") + btns([["te", "TE-like / TE0"], ["tm", "TM-like / TM0"]], "m") + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "p", pl); pick(ctl, "m", m);
    let s = `<rect x="240" y="100" width="200" height="50" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
    s += pl === "z" ? `<line x1="180" x2="500" y1="125" y2="125" stroke="var(--coral)" stroke-width="2.4" stroke-dasharray="7 4"/>` : `<line x1="340" x2="340" y1="60" y2="190" stroke="var(--coral)" stroke-width="2.4" stroke-dasharray="7 4"/>`;
    for (let i = 0; i < 4; i++) { const x = 265 + i * 50; s += m === "te" ? arrow(x - 12, 125, x + 12, 125, "var(--blue)", 2.6) : arrow(x, 136, x, 114, "var(--blue)", 2.6); }
    s += FD.txt(340, 40, "cross-section of the strip: y across, z up. Dashed: the mirror plane", "ts", "middle");
    const tang = (pl === "z" && m === "te") || (pl === "y" && m === "tm"), val = tang ? "+1 (PMC)" : "−1 (PEC)";
    s += FD.txt(340, 222, `dominant E is ${tang ? "tangential" : "normal"} to the plane and even: symmetry ${val}`, "th", "middle");
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = FD.ro([["Tidy3D value", val], ["symmetry tuple", pl === "z" ? `(0, 0, ${tang ? "+1" : "−1"})` : `(0, ${tang ? "+1" : "−1"}, 0)`]]);
  };
  ctl.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { pl = b.dataset.p; u(); });
  ctl.querySelectorAll("button[data-m]").forEach(b => b.onclick = () => { m = b.dataset.m; u(); }); u();
}},
{s: "3. When it is allowed", t: "Geometry, sources and monitors must all be symmetric",
intu: String.raw`A symmetry plane is only valid if everything in the simulation is mirror symmetric across it: the structures, every source and every monitor. Pick a device and a plane. A free-form PBS is symmetric about its membrane mid-plane but not about any vertical plane, because the design and the ports are not. A grating over a bottom mirror is the opposite. If the symmetry is not real, the simulation still runs but it describes a different device, the one made of your half and its mirror image.`,
eq: String.raw`\[ \varepsilon(\mathbf{r}) = \varepsilon(\mathcal{M}\mathbf{r}), \quad \mathbf{J}(\mathbf{r}) = \pm\mathcal{M}\mathbf{J}(\mathcal{M}\mathbf{r}) \quad \Rightarrow \quad \text{symmetry allowed} \]`,
sym: [[String.raw`\(\mathcal{M}\)`, "the mirror reflection"], [String.raw`\(\mathbf{J}\)`, "the source currents, which must be even or odd as a whole"]],
how: ["Check the structures.", "Check every source: a mode source must launch a mode of the chosen parity.", "Check every monitor: it sees only half the domain and the result is mirrored."],
say: "A symmetry plane is valid only if the structures, sources and monitors are all mirror symmetric. Otherwise you are simulating a different device.",
num: "Tidy3D places the symmetry planes through the centre of the simulation box.",
r(fig, ctl) {
  let d = "pbs", pl = "z"; ctl.innerHTML = btns(Object.keys(FD34_DEV).map(k => [k, FD34_DEV[k].n]), "d") + btns([["z", "Mid-plane z"], ["y", "Centre plane y"]], "p") + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "d", d); pick(ctl, "p", pl); const D = FD34_DEV[d], [ok, why] = D[pl];
    let s = d === "pbs" ? LC.pbs(["design", "ports"], { note: "top view" }) : "";
    if (d !== "pbs") {
      s = `<rect x="40" y="110" width="600" height="30" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
      if (d === "gc") { for (let i = 0; i < 12; i++) s += `<rect x="${200 + i * 26}" y="110" width="12" height="30" fill="var(--panel)"/>`; for (let i = 0; i < 4; i++) s += `<rect x="40" y="${170 + i * 12}" width="600" height="6" fill="var(--purple)" opacity="0.5"/>`; s += FD.txt(340, 236, "side view: grating, air gap, bottom mirror", "ts", "middle"); }
      if (d === "mmi") s = `<rect x="40" y="117" width="160" height="16" fill="var(--blue-bg)" stroke="var(--blue)"/><rect x="200" y="80" width="260" height="90" fill="var(--blue-bg)" stroke="var(--blue)"/><rect x="460" y="90" width="180" height="16" fill="var(--blue-bg)" stroke="var(--blue)"/><rect x="460" y="144" width="180" height="16" fill="var(--blue-bg)" stroke="var(--blue)"/>` + FD.txt(340, 236, "top view", "ts", "middle");
      if (d === "strip") s += FD.txt(340, 236, "top view", "ts", "middle");
      s = svg(250, s);
    }
    fig.innerHTML = s;
    $("ro").innerHTML = FD.ro([["symmetry allowed?", ok ? "yes" : "no"], ["why", why]]);
  };
  ctl.querySelectorAll("button[data-d]").forEach(b => b.onclick = () => { d = b.dataset.d; u(); });
  ctl.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { pl = b.dataset.p; u(); }); u();
}},
{s: "4. Symmetry is physics", t: "What a symmetry plane forbids",
intu: String.raw`With the mid-plane set to +1 the simulation can only hold even fields, so a TE-like input can never turn into TM-like light inside it. That is not a limitation of the trick: a membrane that is truly up-down symmetric cannot couple the two families either, by the same symmetry. Toggle the sidewalls. A fabricated device with slanted sidewalls, a substrate, or a partial etch is no longer symmetric, and real polarization conversion appears. A simulation with the symmetry switched on cannot show it, so final checks of a fabricated geometry should drop the symmetry.`,
eq: String.raw`\[ \langle \text{odd} \,|\, \text{even} \rangle = \int_{-\infty}^{\infty}(\text{odd})(\text{even})\,dz = 0 \]`,
sym: [["even, odd", "parity of the field about the mid-plane"]],
how: ["An up-down symmetric structure maps even fields to even fields.", "The overlap of an odd mode with an even field is zero.", "Breaking the symmetry, for example with slanted sidewalls, allows coupling."],
say: "In an up-down symmetric membrane TE-like and TM-like modes cannot couple, so a symmetry plane loses nothing. Once fabrication breaks the symmetry, the symmetry must be switched off to see the conversion.",
num: "This is also why the PBS can treat its two inputs as two separate, independent runs.",
r(fig, ctl) {
  let w = "v"; ctl.innerHTML = btns([["v", "Vertical sidewalls"], ["s", "Slanted sidewalls"], ["sub", "On a substrate"]], "w") + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "w", w); let s = `<line x1="140" x2="540" y1="125" y2="125" stroke="var(--coral)" stroke-width="2" stroke-dasharray="7 4"/>`;
    if (w === "v") s += `<rect x="250" y="95" width="180" height="60" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
    if (w === "s") s += `<path d="M260 95 L420 95 L445 155 L235 155 Z" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
    if (w === "sub") s += `<rect x="250" y="95" width="180" height="60" fill="var(--blue-bg)" stroke="var(--blue)"/><rect x="100" y="155" width="480" height="50" fill="var(--purple)" opacity="0.35"/>` + FD.txt(340, 220, "substrate", "ts", "middle");
    s += FD.txt(340, 50, w === "v" ? "up-down mirror symmetric" : "the mirror image is a different shape", "th", "middle");
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = FD.ro([["TE-like to TM-like coupling", w === "v" ? "forbidden by symmetry" : "allowed"], ["mid-plane symmetry in the simulation", w === "v" ? "valid, halves the cost" : "must be off"]]);
  };
  ctl.querySelectorAll("button").forEach(b => b.onclick = () => { w = b.dataset.w; u(); }); u();
}},
FD.ckpt({ step: 4, t: "The symmetry line of the PBS script",
  intu: String.raw`The PBS script sets a mirror symmetry through the membrane mid-plane only: +1 for the TE run and −1 for the TM run. This is valid because the pattern is etched through a membrane with air on both sides, the mode sources launch the fundamental TE-like or TM-like mode, which are even or odd about that plane, and the monitors are centred on it. It halves the cells of each run. No lateral symmetry is used, because a free-form design is not mirror symmetric about any vertical plane. The grating coupler scripts do the opposite: no mid-plane symmetry (the bottom mirror breaks it) but a lateral one, −1 for TE and +1 for TM.`,
  code: ["pol = 'TE'   # or 'TM'", "sim = td.Simulation(..., symmetry=(0, 0, +1 if pol == 'TE' else -1))   # PBS: mid-plane of the membrane", "", "# grating coupler over a bottom mirror: lateral plane instead", "sim_gc = td.Simulation(..., symmetry=(0, -1, 0))   # TE: Ey normal to the y-plane, odd tangential E, PEC", "sim_gc = td.Simulation(..., symmetry=(0, +1, 0))   # TM: Ez tangential and even, PMC"],
  hi: [1, 4, 5],
  on: ["design", "ports", "src"], cap: "top view: no left-right mirror. The mirror used is the membrane mid-plane, normal to the page.",
  eq: String.raw`\[ \text{PBS: } (0, 0, +1)_\text{TE},\ (0, 0, -1)_\text{TM} \qquad \text{grating: } (0, -1, 0)_\text{TE},\ (0, +1, 0)_\text{TM} \]`,
  sym: [["(sx, sy, sz)", "Tidy3D symmetry tuple, one value per axis"]],
  how: ["Find the mirror planes the whole setup respects.", "Find the parity of the launched mode about each.", "Set +1 for even (PMC) and −1 for odd (PEC)."],
  say: "The PBS uses the membrane mid-plane as a symmetry plane, +1 for the TE run and −1 for the TM run, which halves the cost and is exact because the membrane is up-down symmetric.",
  num: "These are the values found in the thesis scripts. A lateral symmetry would be wrong for the PBS because the design is not left-right symmetric."
})
],
summary: String.raw`Mirror symmetry makes a field even or odd about the plane. Even tangential E means the plane is a PMC wall (Tidy3D value +1), odd means a PEC wall (−1). For a membrane strip the mid-plane gives +1 for TE-like and −1 for TM-like, a lateral plane −1 for TE\(_0\) and +1 for TM\(_0\). A symmetry is valid only if structures, sources and monitors all respect it. It halves the cells per plane and also forbids coupling between the two parities, which is physics for a symmetric device and an error for one that is not.`,
sheet: [
[String.raw`\[ +1 = \text{PMC (even)}, \qquad -1 = \text{PEC (odd)} \]`, "Tidy3D symmetry values"],
[String.raw`\[ z\text{-plane: TE-like } {+1},\ \text{TM-like } {-1}; \quad y\text{-plane: TE}_0\ {-1},\ \text{TM}_0\ {+1} \]`, "Membrane strip along x"],
[String.raw`\[ \int (\text{odd})(\text{even})\,dz = 0 \]`, "Why the two parities do not couple"]],
teach: [
  "Draw a membrane cross-section with a dashed mirror line through the middle.",
  "Draw TE-like arrows along the membrane above and below: same direction, even, PMC, +1.",
  "Draw TM-like arrows pointing up and down: the in-plane part reverses, odd, PEC, −1.",
  "Write the table for the z and y planes.",
  "Finish with the rule: only use it if structures, sources and monitors are all symmetric. For the PBS that is the mid-plane only."
],
qa: [
  ["Why is the PBS symmetry +1 for TE and −1 for TM?", "About the membrane mid-plane, the TE-like mode has its main electric field in the plane of the membrane, which is even, so the mid-plane is a PMC wall (+1). The TM-like mode has its main field normal to the membrane, so its in-plane components are odd and the mid-plane is a PEC wall (−1)."],
  ["Could the symmetry hide polarization conversion in the PBS?", "In the simulated device no, because an up-down symmetric membrane cannot couple even and odd fields anyway. In a fabricated device with slanted sidewalls it could, and that would need a run without the symmetry."],
  ["Why can the grating coupler not use the mid-plane symmetry?", "Because there is a bottom mirror and substrate below the membrane and air above it, so the structure is not up-down symmetric. It can use a lateral symmetry across the grating width instead."],
  ["What happens if the sign is wrong?", "The simulation keeps only fields of the other parity. A TE mode source with a −1 mid-plane would launch nothing useful, or the solver would find the TM-like mode instead. The run looks normal, so the check is to plot the mode."]
],
mistakes: [
  "Choosing the sign from the name TE or TM without looking at which component is tangential to the plane.",
  "Using a lateral symmetry on a free-form design.",
  "Using a mid-plane symmetry for a device on a substrate.",
  "Placing a source or monitor off-centre, so the mirrored half differs from the real one."
],
videos: [FD.vid("f3", "Lecture 3 uses symmetry to reduce the cost of a photonic crystal slab simulation."), FD.vid("f101page", "The course notebooks show symmetry settings in practice.")],
sources: [FD.R.td + ": Simulation.symmetry (0 none, 1 even PMC, −1 odd PEC), \"Defining and using symmetries\"", FD.R.taflove + ", Ch. 3 (perfect conductor boundary conditions)", "Thesis scripts: symmetry=(0, 0, +1 if TE else −1) for the PBS and (0, −1, 0) for TE and (0, +1, 0) for TM in the grating coupler scripts"]
});
