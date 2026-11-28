/* Lesson 3.1: Why open boundaries are hard, and PEC and PMC walls. */
addLesson("fdtd", "a3", {
level: "Core", num: "Lesson 3.1",
id: "fdtd-3-1", title: "Why open boundaries are hard, and PEC and PMC walls", short: "3.1 Walls and open space",
big: String.raw`A computer grid has to stop somewhere, but a photonic device usually sits in open space: light that leaves should never come back. The edge of the grid is therefore the hardest part of FDTD. The simplest edges are perfect mirrors. A perfect electric conductor (PEC) forces the tangential electric field to zero and reflects with a sign flip, a perfect magnetic conductor (PMC) forces the tangential magnetic field to zero and reflects without one. They are exact for metal walls and for symmetry planes, but useless for open space. Early absorbing boundary conditions guess what an outgoing wave looks like at the edge. They work for one angle and fail for others, which is why the perfectly matched layer of the next lesson replaced them.`,
bridge: String.raw`Taflove and Hagness Ch. 6 (analytical absorbing boundary conditions), Schneider Ch. 6. Lesson 3.2 is the PML, Lesson 3.4 uses PEC and PMC as symmetry planes.`,
cards: [
{s: "1. The end of the grid", t: "What a pulse does at four kinds of edge",
intu: String.raw`A pulse travels right toward the end of the grid, past a probe. Pick the edge. A PEC wall sends it back upside down, a PMC wall sends it back the right way up: both are perfect mirrors. A first-order Mur boundary guesses that the field leaving is a wave moving at \(c\), and in 1D with the Courant number at 1 that guess is exact. Lower the Courant number and a small reflection appears. The PML (grey) absorbs the pulse over many cells and lets almost nothing back.`,
eq: String.raw`\[ \text{PEC: } \hat{\mathbf{n}}\times\mathbf{E} = 0 \qquad \text{PMC: } \hat{\mathbf{n}}\times\mathbf{H} = 0 \qquad \text{Mur: } \Big(\frac{\partial}{\partial x} + \frac{1}{c}\frac{\partial}{\partial t}\Big)E = 0 \]`,
sym: [[String.raw`\(\hat{\mathbf{n}}\)`, "unit normal of the wall"], ["Mur", "first-order one-way wave equation applied at the last node"]],
how: ["PEC: set the tangential E on the wall to zero every step.", "PMC: set the tangential H on the wall to zero, which mirrors H with a sign flip and E without.", "Mur: update the edge node from its neighbour, assuming the field there only moves outward."],
say: "PEC and PMC walls are perfect mirrors, with and without a sign flip of E. An absorbing boundary condition guesses the outgoing wave, a PML absorbs it.",
num: "1D, 400 cells. The probe readout compares the returning pulse with the one that went in.",
r(fig, ctl) {
  let bc = "pec";
  ctl.innerHTML = btns([["pec", "PEC wall"], ["pmc", "PMC wall"], ["mur", "Mur absorbing"], ["pml", "PML"]], "b") + sl("S", "Courant number S", 0.3, 1, 0.01, 1) + `<div class="readout" id="ro"></div>`;
  let sim, inc = 0, back = 0, sgn = 0;
  const g = x => Math.exp(-Math.pow((x - 110) / 9, 2));
  const reset = () => {
    const S = +$("S").value; $("Sv").textContent = S.toFixed(2); pick(ctl, "b", bc);
    sim = new FD.Yee1(400, S, null, { bc, pml: 40 }); inc = 0; back = 0; sgn = 0;
    for (let i = 0; i < 400; i++) { sim.ez[i] = g(i); sim.hy[i] = -g(i + 0.5 + 0.5 * S); }
  };
  ctl.querySelectorAll("button[data-b]").forEach(b => b.onclick = () => { bc = b.dataset.b; reset(); });
  $("S").oninput = reset; reset();
  const P = FD.player(ctl, reset);
  anim(() => {
    if (!fig.isConnected) { stopAnim(); return; }
    if (P.run && sim.t * sim.S < 900) for (let i = 0; i < 3; i++) {
      sim.step(null);
      const v = sim.ez[200], tt = sim.t * sim.S;
      if (tt < 200) inc = Math.max(inc, Math.abs(v));
      else if (tt > 300 && Math.abs(v) > back) { back = Math.abs(v); sgn = Math.sign(v); }
    }
    const tt = sim.t * sim.S, done = tt > 700;
    fig.innerHTML = svg(215, FD.draw1(sim, { amp: 1.1, pml: bc === "pml" ? 40 : 0 }) + `<line x1="${50 + 200 / 399 * 590}" x2="${50 + 200 / 399 * 590}" y1="30" y2="180" stroke="var(--teal)" stroke-dasharray="3 3"/>` + FD.txt(50 + 200 / 399 * 590, 200, "probe", "ts", "middle") + FD.txt(640, 205, `time step ${sim.t}`, "ts", "end"));
    const R = inc > 0 ? back / inc : 0;
    $("ro").innerHTML = FD.ro([["returned / incident amplitude", done ? FD.f(R, 4) : "waiting"], ["in dB", done ? (R > 1e-6 ? FD.f(20 * Math.log10(R), 1) + " dB" : "below −120 dB") : "waiting"], ["returning pulse", done ? (R > 0.05 ? (sgn > 0 ? "upright" : "upside down") : "too small to see") : "waiting"]]);
  });
}},
{s: "2. Mirrors and images", t: "A wall is the same as a mirror image",
intu: String.raw`Step through. A source next to a PEC wall produces exactly the field of the source plus an opposite image behind the wall: on the wall the two tangential electric fields cancel. Next to a PMC wall the image has the same sign for the electric field, so the tangential magnetic fields cancel instead. This is why PEC and PMC are perfect for symmetry planes: if the real problem is mirror symmetric, its field already satisfies one of these conditions on the mirror plane, and you can simulate half the domain.`,
eq: String.raw`\[ \text{PEC: } E_t(x) = E(x) - E(-x) \Rightarrow E_t(0) = 0, \qquad \text{PMC: } E_t(x) = E(x) + E(-x) \Rightarrow \partial_x E_t(0) = 0 \]`,
sym: [[String.raw`\(E_t\)`, "tangential electric field"], ["image", "a mirror copy of the source behind the wall"]],
how: ["Reflect the source in the wall.", "Choose the image sign so the wall condition holds.", "The field on the real side is the source plus its image."],
say: "A PEC wall is equivalent to an image source of opposite sign, a PMC wall to an image of the same sign. That is what makes them exact symmetry planes.",
num: "Half the domain means half the cells and half the cost, per symmetry plane.",
r(fig, ctl) {
  const cap = ["A current source (purple) near a wall at x = 0 (vertical line).", "PEC wall: add an image of opposite sign behind it. Tangential E cancels on the wall.", "PMC wall: an image of the same sign. Tangential H cancels on the wall, tangential E is maximal there.", "Symmetry plane: a symmetric problem already looks like source plus image, so one half is enough."];
  LC.steps(ctl, 4, k => {
    const xs = range(-1, 1, 400), g = (x, c) => Math.exp(-Math.pow((x - c) / 0.12, 2)) * Math.cos(12 * (x - c));
    let s = `<line x1="340" x2="340" y1="20" y2="210" stroke="var(--t)" stroke-width="${k === 0 ? 3 : 1.5}"/>` + FD.txt(346, 32, k === 1 ? "PEC" : k === 2 ? "PMC" : "wall / mirror");
    const sgn = k === 1 ? -1 : 1, y = xs.map(x => g(x, 0.45) + (k >= 1 ? sgn * g(x, -0.45) : 0));
    s += plot(40, 30, 600, 170, xs, y.map((v, i) => k === 0 && xs[i] < 0 ? NaN : v), -1, 1, -2.1, 2.1, "var(--blue)", 2);
    s += `<circle cx="${40 + 1.45 / 2 * 600}" cy="205" r="7" fill="var(--purple)"/>`;
    if (k >= 1) s += `<circle cx="${40 + 0.55 / 2 * 600}" cy="205" r="7" fill="${sgn < 0 ? "none" : "var(--purple)"}" stroke="var(--purple)" stroke-width="2" stroke-dasharray="3 2"/>` + FD.txt(40 + 0.55 / 2 * 600, 230, sgn < 0 ? "image, opposite sign" : "image, same sign", "ts", "middle");
    if (k === 3) s += `<rect x="40" y="20" width="300" height="190" fill="var(--gray-bg)" opacity="0.6"/>` + FD.txt(190, 120, "not simulated", "ts", "middle");
    fig.innerHTML = svg(240, s);
    return cap[k];
  });
}},
{s: "3. Guessing the outgoing wave", t: "Absorbing boundary conditions only work at one angle",
intu: String.raw`The first-order Mur boundary assumes the wave hits the edge head-on. A wave arriving at an angle \(\theta\) from the normal does not satisfy that assumption, and part of it reflects. The plot shows the theoretical reflection of a first-order absorbing boundary against angle: zero at normal incidence, about 3 % in amplitude at 20°, and total at grazing incidence. Higher-order versions improve the angles in between but never reach grazing incidence, and they become unstable or awkward at corners and in front of materials. A device that scatters light in every direction needs something better.`,
eq: String.raw`\[ |r(\theta)| = \frac{1 - \cos\theta}{1 + \cos\theta} \quad\text{(first order)}, \qquad |r(\theta)| = \left(\frac{1 - \cos\theta}{1 + \cos\theta}\right)^{2} \quad\text{(second order)} \]`,
sym: [[String.raw`\(\theta\)`, "angle of incidence from the normal of the boundary"], ["r", "amplitude reflection coefficient of the boundary"]],
how: [String.raw`A plane wave at angle \(\theta\) has \(\partial_x E = i k\cos\theta\, E\).`, String.raw`The first-order condition assumes \(\partial_x E = i k E\), so it is wrong by a factor \(\cos\theta\).`, "The mismatch is a reflection with the coefficient above. Higher orders fit cosθ better near zero, never at 90°."],
say: "Analytical absorbing boundaries are exact only for one direction. They reflect more and more toward grazing incidence, which is why FDTD codes use a PML.",
num: String.raw`First order: 20° gives 3.1 %, 45° gives 17 %, 70° gives 49 % in amplitude.`,
r(fig, ctl) {
  ctl.innerHTML = sl("th", "Angle of incidence (degrees)", 0, 89, 1, 30) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const th = +$("th").value; $("thv").textContent = th + "°";
    const a = range(0, 89.5, 200), r1 = a.map(t => (1 - Math.cos(t * Math.PI / 180)) / (1 + Math.cos(t * Math.PI / 180)));
    let s = C3.frame(70, 20, 560, 180, 0, 90, 0, 1, [0, 30, 60, 90], [0, 0.5, 1], "angle (degrees)", "|r|") + plot(70, 20, 560, 180, a, r1, 0, 90, 0, 1, "var(--coral)", 2.5) + plot(70, 20, 560, 180, a, r1.map(v => v * v), 0, 90, 0, 1, "var(--purple)", 2, "5 4");
    const X = C3.X(70, 560, 0, 90); s += `<line x1="${X(th)}" x2="${X(th)}" y1="20" y2="200" stroke="var(--teal)"/>`;
    s += C3.legend(90, 266, [["first order", "var(--coral)"], ["second order", "var(--purple)"]]);
    fig.innerHTML = svg(276, s);
    const c = Math.cos(th * Math.PI / 180), r = (1 - c) / (1 + c);
    $("ro").innerHTML = FD.ro([["first order |r|", FD.f(r * 100, 1) + " %"], ["second order |r|", FD.f(r * r * 100, 2) + " %"], ["power reflected (first order)", FD.f(r * r * 100, 2) + " %"]]);
  };
  $("th").oninput = u; u();
}},
FD.ckpt({ step: 3, t: "The boundaries of the PBS box",
  intu: String.raw`In Tidy3D every face of the simulation box gets a boundary: PML, a stable PML or an adiabatic absorber, PEC, PMC, periodic or Bloch. The PBS uses PML on all six faces, because light leaves through the ports and scatters in every direction. The waveguides run straight into the PML, so the guided mode is absorbed as if the waveguide continued forever. PEC and PMC appear in the PBS only indirectly, as the symmetry plane through the middle of the membrane (Lesson 3.4), where they are exact.`,
  code: ["boundary_spec = td.BoundarySpec.all_sides(boundary=td.PML())     # 12 layers by default", "", "# the other options, per axis and side:", "td.Boundary.pec(), td.Boundary.pmc()                 # mirrors", "td.Boundary.periodic(), td.Boundary.bloch(bloch_vec)  # repeating structures, Lesson 3.3", "td.Boundary(plus=td.StablePML(), minus=td.Absorber())  # more robust absorbers, 40 layers each"],
  hi: [0],
  on: ["design", "ports", "pml"], cap: "PML on all faces. The waveguides run straight into it.",
  eq: String.raw`\[ \text{6 faces} \times \{\text{PML}, \text{PEC}, \text{PMC}, \text{periodic}, \text{Bloch}, \dots\} \]`,
  sym: [["BoundarySpec", "one Boundary per axis, each with a plus and a minus side"]],
  how: ["Choose PML where light must leave.", "Choose PEC or PMC only for real metal or a true symmetry plane.", "Let waveguides cross the PML at a right angle."],
  say: "The PBS box has a PML on every face, so light that leaves never returns, and the waveguides pass straight into it.",
  num: "tidy3d 2.11.2 defaults: PML 12 layers, StablePML and Absorber 40 layers."
})
],
summary: String.raw`The edge of the grid must make a finite box behave like open space. PEC (tangential E zero) and PMC (tangential H zero) walls are perfect mirrors, equivalent to image sources of opposite and same sign, so they are exact symmetry planes but not absorbers. Analytical absorbing boundaries like Mur's guess the outgoing wave and are exact only at one angle, reflecting more and more toward grazing incidence. FDTD codes therefore use the perfectly matched layer.`,
sheet: [
[String.raw`\[ \hat{\mathbf{n}}\times\mathbf{E} = 0 \ \ (\text{PEC}), \qquad \hat{\mathbf{n}}\times\mathbf{H} = 0 \ \ (\text{PMC}) \]`, "Mirror walls"],
[String.raw`\[ \Big(\partial_x + \tfrac{1}{c}\partial_t\Big)E = 0 \]`, "First-order absorbing (Mur) condition"],
[String.raw`\[ |r(\theta)| = \frac{1 - \cos\theta}{1 + \cos\theta} \]`, "Its reflection against angle"]],
teach: [
  "Draw a box with a source inside. Ask: what happens at the edge?",
  "PEC: draw the pulse coming back upside down. PMC: coming back upright.",
  "Draw the image source behind each wall and say why they are perfect symmetry planes.",
  "Sketch a wave arriving at an angle at a Mur boundary and the curve of reflection against angle.",
  "Conclude: we need an absorber that works at every angle and frequency, the PML."
],
qa: [
  ["Why not just make the box very large?", "Every cell costs memory and time, and the work grows as the fourth power of the resolution in 3D. A large box only delays the reflection, it does not remove it, and a long run time to let resonances decay would bring the reflections back."],
  ["When is a PEC boundary physically correct?", "At a real metal wall at low frequency, or at a symmetry plane where the tangential electric field is odd. For metals at optical frequencies a PEC is only an approximation."],
  ["Why does a hard source reflect but a PEC wall is useful?", "Both force a field value. A hard source does it where you do not want a mirror. A PEC wall does it where you do, at a metal or a symmetry plane."]
],
mistakes: [
  "Using PEC or PMC walls to save cells when the problem is not symmetric.",
  "Placing a symmetry plane with the wrong sign, which silently selects the other family of modes.",
  "Trusting an absorbing boundary for light that arrives at grazing angles.",
  "Forgetting that every face needs a boundary, including the top and bottom of a membrane device."
],
videos: [FD.vid("r5304", "Lecture 3c covers boundaries and introduces the PML."), FD.vid("f6", "The first part motivates absorbing boundaries.")],
sources: [FD.R.taflove + ", Ch. 6 (analytical absorbing boundary conditions)", FD.R.schneider + ", Ch. 6 (differential-equation based absorbing boundary conditions)", FD.R.td + ": BoundarySpec, Boundary, PECBoundary, PMCBoundary"]
});
