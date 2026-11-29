/* Lesson 4.3: Gaussian beams and plane waves. */
addLesson("fdtd", "a4", {
level: "Core", num: "Lesson 4.3",
id: "fdtd-4-3", title: "Gaussian beams and plane waves", short: "4.3 Gaussian beams",
big: String.raw`Light from a single-mode fiber is close to a Gaussian beam: a bell-shaped profile of radius \(w_0\) at the waist that slowly spreads, with curved wavefronts, over a distance set by the Rayleigh range. The mode field diameter (MFD) of a fiber is \(2w_0\). That is why grating couplers are simulated with a GaussianBeam source of waist radius MFD/2, tilted by the fiber angle. A plane wave is the limit of an infinitely wide beam. It is the right source for periodic unit cells, and with a total-field scattered-field box it can light a finite object. Choosing which one to use is choosing which experiment you are modelling.`,
bridge: String.raw`Saleh and Teich, Fundamentals of Photonics, Ch. 3 (Gaussian beams), Tidy3D GaussianBeam and PlaneWave. The Tidy3D example Autograd6GratingCoupler uses the spot size, fiber tilt and source position as named parameters.`,
cards: [
{s: "1. The beam", t: "Waist, Rayleigh range and spreading",
intu: String.raw`The shaded band is the beam radius \(w(z)\) along the propagation direction and the curves are wavefronts. At the waist the beam is narrowest and the wavefronts are flat. Over one Rayleigh range \(z_R\) the radius grows by \(\sqrt2\), and far away the beam spreads at a constant angle \(\lambda/(\pi w_0)\). Make the waist smaller: the beam diverges faster. A fiber beam with a waist of a few micrometres barely spreads over the few micrometres between a fiber facet and a chip, which is why a grating coupler sees an almost flat, almost Gaussian spot.`,
eq: String.raw`\[ w(z) = w_0\sqrt{1 + \Big(\frac{z}{z_R}\Big)^2}, \qquad z_R = \frac{\pi w_0^2 n}{\lambda_0}, \qquad \theta_\text{div} = \frac{\lambda_0}{\pi n w_0} \]`,
sym: [[String.raw`\(w_0\)`, "waist radius, where the intensity has fallen to 1/e² of the peak"], [String.raw`\(z_R\)`, "Rayleigh range"], ["MFD", String.raw`mode field diameter, \(2w_0\)`], ["n", "index of the medium the beam travels in"]],
how: ["Solve the paraxial wave equation with a Gaussian start.", "The solution keeps its Gaussian shape with a growing radius and a curved phase front.", "Expand far from the waist for the divergence angle."],
say: "A Gaussian beam of waist w0 stays nearly collimated over the Rayleigh range π w0² n / λ0 and then diverges at λ0/(π n w0). A fiber is modelled as a beam with w0 equal to half its mode field diameter.",
num: String.raw`At 795 nm in air: \(w_0 = 2.5\) µm (MFD 5 µm) gives \(z_R = 24.7\) µm and a divergence of 5.8°.`,
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Waist radius w0 (µm)", 0.5, 6, 0.1, 2.5) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const w0 = +$("w").value; $("wv").textContent = w0.toFixed(1); const lam = 0.795, zR = Math.PI * w0 * w0 / lam, L = 60;
    const zs = range(-L / 2, L / 2, 200), w = zs.map(z => w0 * Math.sqrt(1 + (z / zR) ** 2)), X = C3.X(40, 600, -L / 2, L / 2), Y = v => 130 - v * 10;
    let d = "M" + zs.map((z, i) => `${X(z).toFixed(1)} ${Y(w[i]).toFixed(1)}`).join(" L") + " L" + zs.slice().reverse().map((z, i) => `${X(z).toFixed(1)} ${Y(-w[w.length - 1 - i]).toFixed(1)}`).join(" L") + "Z";
    let s = `<path d="${d}" fill="var(--coral)" fill-opacity="0.25" stroke="var(--coral)"/><line x1="40" x2="640" y1="130" y2="130" stroke="var(--b)" stroke-dasharray="3 3"/>`;
    for (const z of [-24, -12, 0, 12, 24]) { const R = Math.abs(z) < 1e-9 ? Infinity : z * (1 + (zR / z) ** 2), wz = w0 * Math.sqrt(1 + (z / zR) ** 2), ys = range(-wz * 1.3, wz * 1.3, 30); s += `<path d="M${ys.map(y => `${X(z + (isFinite(R) ? y * y / (2 * R) : 0)).toFixed(1)} ${Y(y).toFixed(1)}`).join(" L")}" fill="none" stroke="var(--blue)" stroke-width="1.4"/>`; }
    s += `<line x1="${X(-zR)}" x2="${X(-zR)}" y1="40" y2="220" stroke="var(--teal)" stroke-dasharray="4 3"/><line x1="${X(zR)}" x2="${X(zR)}" y1="40" y2="220" stroke="var(--teal)" stroke-dasharray="4 3"/>` + FD.txt(Math.min(630, X(zR) + 4), 50, "z_R");
    s += FD.txt(340, 244, "propagation distance z from −30 to +30 µm (radius scale exaggerated)", "ts", "middle");
    fig.innerHTML = svg(254, s);
    $("ro").innerHTML = FD.ro([["MFD", FD.f(2 * w0, 1) + " µm"], ["Rayleigh range", FD.f(zR, 1) + " µm"], ["divergence half-angle", FD.f(Math.atan(lam / (Math.PI * w0)) * 180 / Math.PI, 2) + "°"]]);
  };
  $("w").oninput = u; u();
}},
{s: "2. Tilt and focus", t: "A tilted fiber beam on a grating",
intu: String.raw`A grating coupler is lit from above by a fiber tilted a few degrees from the normal, which avoids reflecting straight back into the fiber and breaks the up-down symmetry of the diffraction so most light goes one way. The source in the simulation is a GaussianBeam on a plane above the grating, with the waist radius, the tilt angle and the waist position as parameters. Move them. The overlap of the beam with the light the grating sends upward is what finally sets the coupling efficiency, so the beam must be placed where the grating's emission is strongest.`,
eq: String.raw`\[ \text{GaussianBeam}(w_0 = \text{MFD}/2,\ \theta,\ \text{waist distance},\ \text{direction}) \]`,
sym: [[String.raw`\(\theta\)`, "tilt from the normal (<code>angle_theta</code>)"], ["<code>waist&#95;distance</code>", "distance from the source plane to the waist"], ["direction", "'-' to send the beam down toward the chip"]],
how: ["Put the source plane above the grating.", "Set the waist radius to half the fiber MFD.", "Tilt it by the fiber angle and position it over the strongest part of the grating's emission."],
say: "A fiber is modelled as a tilted Gaussian beam with waist radius equal to half the fiber mode field diameter, placed over the grating where its upward emission peaks.",
num: "A few degrees of tilt are typical. The thesis grating designs use a 5° fiber tilt.",
r(fig, ctl) {
  ctl.innerHTML = sl("th", "Tilt (degrees)", -15, 15, 0.5, 5) + sl("x", "Beam centre along the grating (µm)", -4, 4, 0.1, 0) + sl("w", "Waist radius (µm)", 1, 6, 0.1, 2.5);
  const u = () => {
    const th = +$("th").value, x = +$("x").value, w = +$("w").value; $("thv").textContent = th + "°"; $("xv").textContent = x.toFixed(1); $("wv").textContent = w.toFixed(1);
    const X = v => 340 + v * 35; let s = `<rect x="60" y="170" width="560" height="22" fill="var(--blue-bg)" stroke="var(--blue)"/>`;
    for (let i = 0; i < 18; i++) s += `<rect x="${X(-4.5) + i * 17.5}" y="170" width="8" height="10" fill="var(--panel)"/>`;
    const a = th * Math.PI / 180, L = 140, cx = X(x), ty = 30, by = 168, dx = (by - ty) * Math.tan(a);
    s += `<path d="M${cx - w * 35 + dx} ${ty} L${cx + w * 35 + dx} ${ty} L${cx + w * 35} ${by} L${cx - w * 35} ${by} Z" fill="var(--purple)" fill-opacity="0.18" stroke="var(--purple)"/>` + arrow(cx + dx, ty + 4, cx, by - 4, "var(--purple)", 2.2);
    s += FD.txt(340, 214, "grating (side view). Purple: the fiber beam from the source plane above", "ts", "middle") + FD.txt(cx + dx, 22, `${th}°`, "ts", "middle");
    void L;
    fig.innerHTML = svg(224, s);
  };
  ["th", "x", "w"].forEach(i => $(i).oninput = u); u();
}},
{s: "3. Plane waves", t: "Infinite beams, unit cells and TFSF boxes",
intu: String.raw`A plane wave has the same amplitude everywhere across its plane, so it only makes sense if the simulation is also infinite across that plane, which is what periodic or Bloch boundaries provide (Lesson 3.3). Pick a setup. A plane wave on a periodic unit cell is correct. A plane wave source cut off by a PML at its sides is not: its edges diffract and the light is no longer a plane wave. To light a finite object with a plane wave, the total-field scattered-field (TFSF) source injects the wave only inside a box, so outside it only the scattered light remains.`,
eq: String.raw`\[ \mathbf{E} = \mathbf{E}_0\,e^{i(\mathbf{k}\cdot\mathbf{r} - \omega t)}, \qquad |\mathbf{k}| = n k_0 \]`,
sym: [["plane wave", "uniform amplitude across planes normal to k"], ["TFSF", "total-field scattered-field: plane wave inside a box, scattered field outside"]],
how: ["Use a plane wave only with periodic or Bloch boundaries across it.", "For a finite object, use a TFSF source.", "For a fiber, use a Gaussian beam, not a plane wave."],
say: "A plane wave source needs periodic or Bloch boundaries across it. A finite object is lit with a TFSF source, and a fiber is modelled with a Gaussian beam.",
num: "A plane wave source that touches a PML at its sides is a classic setup error.",
r(fig, ctl) {
  let c = "per"; ctl.innerHTML = btns([["per", "Plane wave, periodic sides"], ["pml", "Plane wave cut by PML"], ["tfsf", "TFSF box"]], "c") + `<div class="readout" id="ro"></div>`;
  const u = () => {
    pick(ctl, "c", c); let s = `<rect x="60" y="20" width="560" height="200" fill="none" stroke="var(--b)"/>`;
    if (c === "per") { s += `<line x1="60" x2="60" y1="20" y2="220" stroke="var(--teal)" stroke-width="4"/><line x1="620" x2="620" y1="20" y2="220" stroke="var(--teal)" stroke-width="4"/>`; for (let i = 0; i < 6; i++) s += `<line x1="60" x2="620" y1="${50 + i * 25}" y2="${50 + i * 25}" stroke="var(--blue)" stroke-width="1.6"/>`; s += FD.txt(340, 240, "wavefronts stay flat: the sides repeat the cell", "ts", "middle"); }
    if (c === "pml") { s += `<rect x="60" y="20" width="40" height="200" fill="var(--gray-bg)"/><rect x="580" y="20" width="40" height="200" fill="var(--gray-bg)"/>`; for (let i = 0; i < 6; i++) { const y = 50 + i * 25, bend = i * 5; s += `<path d="M100 ${y + bend} Q150 ${y} 200 ${y} L480 ${y} Q530 ${y} 580 ${y + bend}" fill="none" stroke="var(--blue)" stroke-width="1.6"/>`; } s += FD.txt(340, 240, "the edges of the cut wave diffract: no longer a plane wave", "ts", "middle"); }
    if (c === "tfsf") { s += `<rect x="230" y="70" width="220" height="110" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="6 3"/><circle cx="340" cy="125" r="22" fill="var(--blue)"/>`; for (let i = 0; i < 4; i++) s += `<line x1="230" x2="450" y1="${82 + i * 26}" y2="${82 + i * 26}" stroke="var(--blue)" stroke-width="1.2" opacity="0.6"/>`; for (let r = 40; r < 160; r += 30) s += `<circle cx="340" cy="125" r="${r}" fill="none" stroke="var(--purple)" stroke-width="1" opacity="0.5"/>`; s += FD.txt(340, 240, "inside the dashed box: total field. Outside: only the scattered light", "ts", "middle"); }
    fig.innerHTML = svg(250, s);
    $("ro").innerHTML = FD.ro([["valid setup?", c === "pml" ? "no" : "yes"]]);
  };
  ctl.querySelectorAll("button").forEach(b => b.onclick = () => { c = b.dataset.c; u(); }); u();
}},
FD.ckpt({ step: 2, t: "Which source each of your devices uses",
  intu: String.raw`The PBS is driven by a mode source in its input waveguide, because the light arrives in a waveguide mode. The grating couplers are driven by a GaussianBeam above the grating with a waist radius of MFD/2 and a 5° tilt, because the light arrives from a fiber. Reciprocity lets either direction be simulated: fiber to chip with the beam as the source and a mode monitor in the waveguide, or chip to fiber with a mode source and the overlap of the emitted field with the beam. A plane wave appears only in unit-cell studies.`,
  code: ["# PBS: waveguide in, waveguide out", "src_pbs = td.ModeSource(..., mode_index=mode_index, direction='+')", "", "# grating coupler: fiber in, waveguide out", "src_gc = td.GaussianBeam(center=(x_fiber, 0, z_src), size=(td.inf, td.inf, 0),", "                         source_time=pulse, direction='-',", "                         angle_theta=np.deg2rad(5), waist_radius=mfd / 2)"],
  hi: [1, 6],
  on: ["design", "ports", "src"], cap: "the PBS: the light arrives in a waveguide mode, so the source is a mode source",
  eq: String.raw`\[ w_0 = \frac{\text{MFD}}{2}, \qquad \theta = 5° \]`,
  sym: [["MFD", "mode field diameter of the fiber"]],
  how: ["Ask how the light arrives in the real experiment.", "Waveguide: mode source. Fiber: Gaussian beam. Unit cell: plane wave.", "Match the monitor to the output in the same way."],
  say: "The PBS uses a mode source because its input is a waveguide. The grating couplers use a Gaussian beam of waist MFD/2 tilted by 5° to model the fiber.",
  num: "radius=mfd/2 appears in the thesis grating scripts. The code shown is a sketch of that setup."
})
],
summary: String.raw`A Gaussian beam keeps its waist \(w_0\) over the Rayleigh range \(z_R = \pi w_0^2 n/\lambda_0\) and then diverges at \(\lambda_0/(\pi n w_0)\). A fiber is modelled as a Gaussian beam with \(w_0 = \text{MFD}/2\), tilted by the fiber angle and placed where the grating emits most strongly. A plane wave needs periodic or Bloch boundaries across it, a finite object is lit with a TFSF source. Match the source to how the light really arrives: mode source for a waveguide, Gaussian beam for a fiber.`,
sheet: [
[String.raw`\[ w(z) = w_0\sqrt{1 + (z/z_R)^2}, \quad z_R = \frac{\pi w_0^2n}{\lambda_0} \]`, "Gaussian beam radius and Rayleigh range"],
[String.raw`\[ \theta_\text{div} = \frac{\lambda_0}{\pi n w_0} \]`, "Far-field divergence"],
[String.raw`\[ w_0 = \text{MFD}/2 \]`, "Fiber as a Gaussian beam"]],
teach: [
  "Draw a beam that narrows to a waist and widens again. Mark z_R.",
  "Write z_R = π w0² n/λ0 and show a 2.5 µm waist gives about 25 µm.",
  "Draw a tilted fiber over a grating and say: Gaussian beam, waist MFD/2, tilt θ.",
  "Draw a plane wave with periodic sides, then one cut by PML that bends at the edges.",
  "Finish: choose the source by how the light arrives."
],
qa: [
  ["Why model a fiber as a Gaussian beam?", "The fundamental mode of a step-index single-mode fiber is very close to a Gaussian with radius MFD/2, and over the short distance to the chip it hardly spreads."],
  ["Why tilt the fiber?", "A perfectly vertical grating diffracts equally up-forward and up-backward and reflects strongly back into the fiber through second-order diffraction. A few degrees of tilt avoid that and make the coupling directional."],
  ["Can you simulate the grating from chip to fiber instead?", "Yes. By reciprocity the coupling efficiency is the same in both directions, so a mode source in the waveguide and an overlap of the emitted field with the Gaussian beam give the same number."],
  ["When is a plane wave the right source?", "For a periodic unit cell with periodic or Bloch boundaries, or inside a TFSF box for a finite scatterer. Never with PML cutting its sides."]
],
mistakes: [
  "Setting the waist radius equal to the MFD instead of half of it.",
  "Tilting the beam the wrong way relative to the grating direction.",
  "A plane-wave source touching a PML at its sides.",
  "Placing the beam where the grating emits weakly and blaming the grating."
],
videos: [FD.vid("f101page", "The course notebooks include beam and plane-wave sources."), FD.vid("f2", "How a source is normalized to give a transmission.")],
sources: ["B. E. A. Saleh and M. C. Teich, Fundamentals of Photonics, 2nd ed. (Wiley, 2007), Ch. 3 (beam optics)", FD.R.td + ": GaussianBeam (waist_radius, waist_distance, angle_theta, direction), PlaneWave, TFSF", `Tidy3D example Autograd6GratingCoupler, <a href="https://www.flexcompute.com/tidy3d/examples/notebooks/Autograd6GratingCoupler/" target="_blank" rel="noopener">flexcompute.com</a>`]
});
