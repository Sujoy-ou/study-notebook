/* Lesson 4.2: The mode source. */
addLesson("fdtd", "a4", {
level: "Core", num: "Lesson 4.2",
id: "fdtd-4-2", title: "The mode source", short: "4.2 The mode source",
big: String.raw`A mode source injects one guided mode of a waveguide and nothing else. It is a sheet of current across the waveguide whose shape in space is the mode profile from the mode solver (Lesson 6.1) and whose shape in time is the pulse (Lesson 4.1). A single sheet of electric current radiates both ways, so the mode source uses an electric and a magnetic current sheet together, arranged so that their waves cancel behind the source and add in front of it. Choosing the mode with <code>mode_index</code>, the direction with direction, and how the profile follows the frequency across the band with <code>num_freqs</code> is what makes the injected light clean.`,
bridge: String.raw`Tidy3D "Defining mode sources and monitors", ModeSource (<code>mode_spec</code>, <code>mode_index</code>, direction, <code>num_freqs</code>). The equivalence principle behind the two sheets is in Taflove and Hagness Ch. 5.`,
cards: [
{s: "1. Space times time", t: "The source is the mode shape times the pulse",
intu: String.raw`Left: the mode profile across the input waveguide. Bottom: the pulse in time. The map is their product, the current on the source plane against position and time. Every point of the plane follows the same pulse, weighted by the mode shape, so the light that leaves the plane already has the shape of the mode and travels without changing. Change the waveguide thickness and the injected shape follows. That is why the mode solver must run before the FDTD simulation can start.`,
eq: String.raw`\[ \mathbf{J}(y, z, t) = \mathbf{e}_m(y, z)\, s(t) \]`,
sym: [[String.raw`\(\mathbf{e}_m\)`, "profile of mode m on the source plane"], ["s(t)", "the Gaussian pulse"]],
how: ["Solve the mode on the source plane.", "Multiply its profile by the pulse.", "Inject that current on the plane every time step."],
say: "A mode source is a current sheet shaped like the mode in space and like the pulse in time, so it launches only that mode.",
num: "Profile: TE0 of a slab of the thickness you choose, index 3.49, at 795 nm.",
r(fig, ctl) {
  ctl.innerHTML = sl("t", "Waveguide thickness (nm)", 80, 500, 10, 160);
  const u = () => {
    const t = +$("t").value; $("tv").textContent = t; const zs = range(-500, 500, 60), ne = C2.slabN(3.49, 1, t, 795, 0, "TE"), p = C2.slabProfile(3.49, 1, t, 795, 0, "TE", ne, zs).main;
    const T = range(0, 1, 90), g = T.map(x => Math.exp(-Math.pow((x - 0.5) / 0.12, 2) / 2) * Math.sin(2 * Math.PI * 7 * x));
    let s = "";
    const cw = 420 / T.length, ch = 160 / zs.length;
    for (let i = 0; i < zs.length; i++) for (let j = 0; j < T.length; j++) { const c = C2.color(p[i] * g[j]); s += `<rect x="${(170 + j * cw).toFixed(1)}" y="${(20 + i * ch).toFixed(1)}" width="${(cw + 0.3).toFixed(1)}" height="${(ch + 0.3).toFixed(1)}" fill="rgb(${c.join(",")})"/>`; }
    s += plot(20, 20, 130, 160, p, zs.map(z => -z), -0.1, 1.1, -500, 500, "var(--purple)", 2.2).replace(/M/, "M");
    s += plot(170, 190, 420, 40, T, g, 0, 1, -1.1, 1.1, "var(--blue)", 1.6);
    s += FD.txt(85, 196, "mode shape", "ts", "middle") + FD.txt(380, 246, "pulse in time", "ts", "middle") + FD.txt(380, 14, "current on the source plane: position (down) against time (across)", "ts", "middle");
    fig.innerHTML = svg(256, s);
  };
  $("t").oninput = u; u();
}},
{s: "2. One direction", t: "Two current sheets launch the mode one way",
intu: String.raw`A real 1D FDTD run. With only an electric current sheet, the source radiates the same pulse to the left and to the right. Switch on the matched magnetic current: the two sheets radiate waves that have the same sign in front and opposite signs behind, so the backward wave cancels. This is the equivalence principle at work: a pair of electric and magnetic surface currents can create any field on one side of a surface and zero on the other. Tidy3D's mode source does this with the electric and magnetic fields of the mode.`,
eq: String.raw`\[ \mathbf{J}_s = \hat{\mathbf{n}}\times\mathbf{H}_m, \qquad \mathbf{M}_s = -\hat{\mathbf{n}}\times\mathbf{E}_m \]`,
sym: [[String.raw`\(\mathbf{J}_s, \mathbf{M}_s\)`, "electric and magnetic surface currents on the source plane"], [String.raw`\(\mathbf{E}_m, \mathbf{H}_m\)`, "fields of the mode to launch"], [String.raw`\(\hat{\mathbf{n}}\)`, "normal of the plane, pointing in the launch direction"]],
how: ["An electric sheet alone radiates symmetrically.", "A magnetic sheet radiates with the opposite sign on one side.", "Together, with the mode's E and H, they cancel behind the plane and add in front."],
say: "A mode source uses matched electric and magnetic current sheets, which by the equivalence principle radiate the mode in one direction and nothing in the other.",
num: "1D, 400 cells, Courant number 0.5. The one-way source is accurate to about the size of the grid dispersion.",
r(fig, ctl) {
  let one = false; ctl.innerHTML = btns([["0", "Electric sheet only"], ["1", "Electric and magnetic sheets"]], "o") + `<div class="readout" id="ro"></div>`;
  let sim; const g = n => Math.exp(-Math.pow((n - 70) / 16, 2) / 2);
  const reset = () => { pick(ctl, "o", one ? "1" : "0"); sim = new LC.FD1(400); };
  ctl.querySelectorAll("button[data-o]").forEach(b => b.onclick = () => { one = b.dataset.o === "1"; reset(); });
  reset(); const P = FD.player(ctl, reset);
  anim(() => {
    if (!fig.isConnected) { stopAnim(); return; }
    if (P.run && sim.t < 700) for (let i = 0; i < 3; i++) sim.step(200, g, one);
    let L = 0, R = 0; for (let i = 40; i < 200; i++) L = Math.max(L, Math.abs(sim.ez[i])); for (let i = 201; i < 360; i++) R = Math.max(R, Math.abs(sim.ez[i]));
    fig.innerHTML = svg(215, LC.draw1D(sim, { src: 200, pml: 40, amp: 1.2 }) + FD.txt(640, 205, `time step ${sim.t}`, "ts", "end"));
    $("ro").innerHTML = FD.ro([["backward pulse", FD.f(L, 3)], ["forward pulse", FD.f(R, 3)], ["backward / forward", R > 0.01 ? FD.f(L / R, 3) : "waiting"]]);
  });
}},
{s: "3. The wrong shape", t: "What a plane source does to a waveguide",
intu: String.raw`If the source is not the mode, only the part of it that overlaps the mode is guided (Lesson 6.3) and the rest radiates or excites other modes. The coral curve is a uniform sheet across a window of the width you choose, like a plane source cut to size, and the blue curve the mode. The overlap is what the waveguide keeps. A mode source gets 100 % by construction, which is why the PBS figure of merit can be normalized to the injected power directly.`,
eq: String.raw`\[ \eta = \frac{\left|\int \mathbf{e}_m^{*}\cdot\mathbf{e}_\text{src}\,dA\right|^2}{\int|\mathbf{e}_m|^2dA\int|\mathbf{e}_\text{src}|^2dA} \]`,
sym: [[String.raw`\(\mathbf{e}_\text{src}\)`, "the shape the source actually injects"]],
how: ["Write the injected shape as a sum of modes and radiation.", "The guided part of the mode of interest is the overlap.", "Everything else is lost or goes into other modes."],
say: "A source that is not shaped like the mode wastes the part of its power that does not overlap the mode. A mode source has no such loss.",
num: "TE0 of a 160 nm slab, index 3.49, 795 nm.",
r(fig, ctl) {
  ctl.innerHTML = sl("w", "Width of a flat source (nm)", 40, 1500, 10, 600) + `<div class="readout" id="ro"></div>`;
  const zs = range(-1000, 1000, 801), ne = C2.slabN(3.49, 1, 160, 795, 0, "TE"), p = C2.slabProfile(3.49, 1, 160, 795, 0, "TE", ne, zs).main;
  const u = () => {
    const w = +$("w").value; $("wv").textContent = w; const f = zs.map(z => Math.abs(z) <= w / 2 ? 1 : 0), eta = FD.overlap(p, f);
    let s = `<rect x="${C3.X(60, 560, -1000, 1000)(-80)}" y="30" width="${560 * 160 / 2000}" height="160" fill="var(--blue-bg)"/>` + C3.frame(60, 30, 560, 160, -1000, 1000, 0, 1.1, [-1000, -500, 0, 500, 1000], [], "z (nm)", "") + plot(60, 30, 560, 160, zs, p, -1000, 1000, 0, 1.1, "var(--blue)", 2.4) + plot(60, 30, 560, 160, zs, f, -1000, 1000, 0, 1.1, "var(--coral)", 2);
    s += C3.legend(80, 252, [["mode", "var(--blue)"], ["flat source", "var(--coral)"]]);
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = FD.ro([["power into the mode", FD.f(eta * 100, 1) + " %"], ["mode source", "100 % by construction"]]);
  };
  $("w").oninput = u; u();
}},
{s: "4. Across the band", t: "The mode changes with wavelength, num_freqs follows it",
intu: String.raw`The mode solver solves at a frequency, but the pulse covers a band, and the mode is slightly different at 735 and 835 nm. If the source used the profile from 795 nm only, its overlap with the true mode at the band edges would be a little below one, and that small mismatch would be counted as loss. The plot shows the overlap of the 795 nm profile with the true profile across the band, for the waveguide thickness you set. Tidy3D's <code>num_freqs</code> solves the mode at several frequencies and interpolates, so the injected mode stays matched across the band.`,
eq: String.raw`\[ \eta(\lambda) = \frac{\left|\int e_{795}\,e_\lambda\,dz\right|^2}{\int e_{795}^2dz\int e_\lambda^2dz} \]`,
sym: [["<code>num&#95;freqs</code>", "number of frequencies at which the mode is solved for the source, then interpolated"], [String.raw`\(e_\lambda\)`, "mode profile at wavelength λ"]],
how: ["Solve the mode at the centre only, and compare with the band edges.", "If the overlap drops noticeably, solve at several frequencies.", "Set <code>num_freqs</code> on the ModeSource."],
say: "A broadband mode source should follow the mode across the band, which Tidy3D does with <code>num_freqs</code>. Otherwise the mode mismatch at the band edges looks like device loss.",
num: "Slab model. For the 160 nm membrane the mismatch at the band edges is below one part in a thousand, for weakly guiding waveguides it is larger.",
r(fig, ctl) {
  ctl.innerHTML = sl("t", "Thickness (nm)", 60, 400, 5, 160) + sl("n", "Core index", 1.5, 3.6, 0.01, 3.49) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const t = +$("t").value, n = +$("n").value; $("tv").textContent = t; $("nv").textContent = n.toFixed(2);
    const zs = range(-2000, 2000, 1601), pr = l => { const ne = C2.slabN(n, 1, t, l, 0, "TE"); return ne ? C2.slabProfile(n, 1, t, l, 0, "TE", ne, zs).main : null; };
    const ref = pr(795), ls = range(735, 835, 21), eta = ls.map(l => { const p = pr(l); return p && ref ? FD.overlap(ref, p) : NaN; });
    const lo = Math.min(...eta.filter(isFinite)), yl = Math.min(0.999, lo - (1 - lo) * 0.3);
    let s = C3.frame(80, 20, 540, 180, 735, 835, yl, 1.0001, [735, 795, 835], [yl, 1], "wavelength (nm)", "overlap with the 795 nm mode", v => v, v => v.toFixed(4)) + plot(80, 20, 540, 180, ls, eta, 735, 835, yl, 1.0001, "var(--coral)", 2.5);
    fig.innerHTML = svg(236, s);
    $("ro").innerHTML = FD.ro([["overlap at 735 nm", FD.f(eta[0] * 100, 3) + " %"], ["overlap at 835 nm", FD.f(eta[20] * 100, 3) + " %"]]);
  };
  $("t").oninput = u; $("n").oninput = u; u();
}},
FD.ckpt({ step: 2, t: "The mode source line of the PBS script",
  intu: String.raw`The PBS script places one mode source across the input waveguide, upstream of the design region, on a plane 1.5 µm wide and 1.0 µm tall, several decay lengths beyond the strip in both directions. It launches the mode chosen by <code>mode_index</code> in the + direction, with the Gaussian pulse of Lesson 4.1. With the mid-plane symmetry set for the run (Lesson 3.4), <code>mode_index</code> 0 is the fundamental mode of that parity, TE-like for the TE run and TM-like for the TM run. The same <code>MODE_SPEC</code> is used by the port monitors.`,
  code: ["src = td.ModeSource(", "    center=(X_SOURCE, 0, 0), size=(0, 1.5, 1.0),        # plane across the input strip", "    source_time=td.GaussianPulse(freq0=F0, fwidth=FWIDTH),", "    mode_spec=MODE_SPEC, mode_index=mode_index,", "    direction='+')                                      # launch toward the design region", "# num_freqs (default 1) can be raised so the mode follows the band"],
  hi: [1, 3, 4],
  on: ["design", "ports", "src"], cap: "the mode source sits on the input strip and launches toward the design region",
  eq: String.raw`\[ \mathbf{J}_s = \hat{\mathbf{x}}\times\mathbf{H}_m\,s(t), \qquad \mathbf{M}_s = -\hat{\mathbf{x}}\times\mathbf{E}_m\,s(t) \]`,
  sym: [["<code>X&#95;SOURCE</code>", "position of the source plane on the input strip"], ["(0, 1.5, 1.0)", "plane size in µm: zero along x, 1.5 across, 1.0 vertical"]],
  how: ["Solve the input mode on the plane.", "Shape the current sheets with it and the pulse.", "Launch in +x only."],
  say: "The PBS run is driven by a one-way mode source on a 1.5 by 1.0 µm plane across the input strip, launching the mode chosen by <code>mode_index</code> with the band-covering Gaussian pulse.",
  num: "Source plane size from the PBS script. <code>num_freqs</code> was left at its default in the lines read here."
})
],
summary: String.raw`A mode source is a current sheet shaped like a solved mode in space and like the pulse in time. Matched electric and magnetic sheets, \(\mathbf{J}_s = \hat{\mathbf{n}}\times\mathbf{H}_m\) and \(\mathbf{M}_s = -\hat{\mathbf{n}}\times\mathbf{E}_m\), launch it in one direction only. A source of the wrong shape wastes the part that does not overlap the mode, a mode source wastes none. <code>num_freqs</code> keeps the injected mode matched across a broad band.`,
sheet: [
[String.raw`\[ \mathbf{J}(y,z,t) = \mathbf{e}_m(y,z)\,s(t) \]`, "Space times time"],
[String.raw`\[ \mathbf{J}_s = \hat{\mathbf{n}}\times\mathbf{H}_m, \quad \mathbf{M}_s = -\hat{\mathbf{n}}\times\mathbf{E}_m \]`, "One-way equivalent currents"],
[String.raw`\[ \eta = \frac{|\int \mathbf{e}_m^{*}\cdot\mathbf{e}_\text{src}|^2}{\int|\mathbf{e}_m|^2\int|\mathbf{e}_\text{src}|^2} \]`, "Fraction a source of the wrong shape puts into the mode"]],
teach: [
  "Draw the waveguide, a plane across it and the mode shape on the plane.",
  "Multiply by the pulse: the current is the mode in space times the pulse in time.",
  "Draw one electric sheet radiating both ways, then add a magnetic sheet and cancel the backward wave.",
  "Say why the shape matters: anything that is not the mode radiates or goes into other modes.",
  "End with the checks: right <code>mode_index</code>, plane big enough, <code>num_freqs</code> for a wide band."
],
qa: [
  ["How does Tidy3D make the mode source one-directional?", "It uses electric and magnetic surface currents built from the mode's H and E fields. By the equivalence principle these radiate the mode on one side of the plane and cancel on the other."],
  ["Why not use a plane wave or a Gaussian beam to excite the waveguide?", "Only its overlap with the mode would be guided. The rest would radiate inside the box and could reach the monitors, which would corrupt the figure of merit."],
  ["What does <code>num_freqs</code> do?", "It solves the mode at several frequencies across the pulse spectrum and interpolates, so the injected field is the true mode at every frequency. With one frequency the mode is exact only at the centre."],
  ["Why does the source sit some distance before the design region?", "So that any small non-modal part of the injected field, and the evanescent near field of the sheet, has decayed before the light reaches the device."]
],
mistakes: [
  "Launching in the wrong direction (direction '-' toward the PML).",
  "A source plane too small, which clips the mode and launches radiation.",
  "A <code>mode_index</code> that does not point at the intended mode after a ModeSpec or symmetry change.",
  "Placing the source inside or right next to the design region."
],
videos: [FD.vid("f4", "The whole lecture: mode injection in Tidy3D, one-way sources and the mode solver."), FD.vid("f101page", "The notebook of Lecture 4.")],
sources: [FD.R.td + ": ModeSource (mode_spec, mode_index, direction, num_freqs), \"Defining mode sources and monitors\"", FD.R.taflove + ", Ch. 5 (equivalent current sources)", FD.R.chrost + " (modelling of integrated waveguides)", "Method settings from the thesis PBS script (ModeSource plane and direction)"]
});
