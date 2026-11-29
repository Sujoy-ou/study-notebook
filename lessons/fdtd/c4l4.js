/* Lesson 4.4: The running DFT behind frequency-domain monitors. */
addLesson("fdtd", "a4", {
level: "Core", num: "Lesson 4.4",
id: "fdtd-4-4", title: "The running DFT behind frequency monitors", short: "4.4 The running DFT",
big: String.raw`FDTD computes fields in time, but results are wanted per wavelength. A frequency-domain monitor does not store the time history. At every time step it adds the current field, multiplied by \(e^{i\omega n\Delta t}\), into one running sum per frequency. When the run ends, each sum is the Fourier transform of the field at that frequency. Divided by the spectrum of the source, it is the steady-state response at that frequency. This only works if the fields have decayed before the run stops, and it costs memory proportional to the monitor size times the number of frequencies, but no extra simulation time worth mentioning.`,
bridge: String.raw`Taflove and Hagness Ch. 5, Oskooi et al. (MEEP, 2010) on flux and DFT monitors. The fields obtained this way solve the frequency-domain Maxwell equations, which is what the adjoint method of Part B relies on.`,
cards: [
{s: "1. The running sum", t: "Each monitor keeps one sum per frequency",
intu: String.raw`Left: the field recorded at one point while a pulse passes, a real 1D FDTD run. Right: the running sum for one frequency, drawn as an arrow in the complex plane. Every time step adds a small arrow of length \(E^n\Delta t\) turned by \(\omega n\Delta t\). Press Play to build it. Where the field oscillates in step with that frequency the arrows line up and the sum grows. Where it does not, they cancel. Choose a wavelength far from the pulse's carrier and the sum barely grows: the pulse has little power there.`,
eq: String.raw`\[ \tilde E(\omega) = \sum_{n} E^{n}\,e^{i\omega n\Delta t}\,\Delta t \]`,
sym: [[String.raw`\(E^n\)`, "field at the monitor at time step n"], [String.raw`\(\tilde E(\omega)\)`, "its Fourier transform at frequency ω"], [String.raw`\(e^{i\omega n\Delta t}\)`, String.raw`phase factor, sign set by the \(e^{-i\omega t}\) convention`]],
how: ["Pick the frequencies before the run.", "At every step, add E times the phase factor into each sum.", "After the run, the sums are the Fourier transforms."],
say: "A frequency monitor keeps a running Fourier sum at each requested frequency during the run, so it never stores the time history.",
num: "Here: 400 cells, 1400 steps, one probe.",
r(fig, ctl) {
  ctl.innerHTML = sl("wl", "Wavelength (cells)", 24, 64, 1, 40) + `<div class="row"><button id="pl">Play</button></div>`;
  const N = 400, sim = new LC.FD1(N), probe = 300, sig = [];
  for (let t = 0; t < 1400; t++) { sim.step(60, n => LC.gauss(n, 140, 28) * Math.sin(2 * Math.PI * 0.5 * n / 40)); sig.push(sim.ez[probe]); }
  let tt = 1400, mxs = 0;
  for (let l = 24; l <= 64; l++) { const w = 2 * Math.PI * 0.5 / l; let a = 0, b = 0; sig.forEach((v, t) => { a += v * Math.cos(w * t); b += v * Math.sin(w * t); }); mxs = Math.max(mxs, Math.hypot(a, b)); }
  const draw = () => {
    const lam = +$("wl").value, w = 2 * Math.PI * 0.5 / lam; $("wlv").textContent = lam;
    let re = 0, im = 0, path = "M 520 120"; const sc = 95 / mxs;
    for (let t = 0; t < tt; t++) { re += sig[t] * Math.cos(w * t); im += sig[t] * Math.sin(w * t); if (t % 4 === 0) path += ` L ${(520 + re * sc).toFixed(1)} ${(120 - im * sc).toFixed(1)}`; }
    let s = C3.frame(30, 30, 330, 170, 0, 1400, -1, 1, [0, 700, 1400], [], "time step", "") + plot(30, 30, 330, 170, [...Array(tt).keys()], sig.slice(0, tt), 0, 1400, -1, 1, "var(--blue)", 1.4);
    s += `<line x1="420" x2="620" y1="120" y2="120" stroke="var(--b)"/><line x1="520" x2="520" y1="20" y2="220" stroke="var(--b)"/>` + FD.txt(624, 124, "Re") + FD.txt(524, 18, "Im");
    s += `<path d="${path}" fill="none" stroke="var(--teal)" stroke-width="1" opacity="0.6"/>` + arrow(520, 120, 520 + re * sc, 120 - im * sc, "var(--coral)", 2.5);
    s += FD.txt(520, 244, `running sum at λ = ${lam} cells (the carrier is 40)`, "ts", "middle");
    fig.innerHTML = svg(252, s);
  };
  $("wl").oninput = draw;
  $("pl").onclick = () => { tt = 0; anim(() => { tt = Math.min(1400, tt + 12); draw(); if (tt >= 1400) stopAnim(); }); };
  draw();
}},
{s: "2. Every wavelength at once", t: "One pulse, a whole spectrum",
intu: String.raw`A real 1D FDTD run: a short pulse hits a slab of index 2, and a monitor behind it keeps running sums at 27 wavelengths. Divided by an empty reference run (the normalization that Tidy3D does with the source spectrum), the sums are the transmission at every wavelength from one run. The line is the exact textbook answer. Change the slab and run again. Because the materials are linear and do not change in time, each frequency evolves independently, so this is exactly the steady-state answer at each frequency, up to the grid error.`,
eq: String.raw`\[ T(\omega) = \frac{|\tilde E_\text{device}(\omega)|^2}{|\tilde E_\text{reference}(\omega)|^2} \]`,
sym: [[String.raw`\(\tilde E_\text{reference}\)`, "what the source alone delivers at each frequency"], [String.raw`\(T(\omega)\)`, "transmission at each frequency"]],
how: ["Run once with a pulse that covers the band.", "Read the running sums at the monitor.", "Divide by the source spectrum at each frequency."],
say: "Because the system is linear and time invariant, the Fourier transform of one pulsed run, divided by the source spectrum, is the steady-state response at every frequency in the band.",
num: "Here: 520 cells, 4200 steps, 27 wavelengths, Courant number 0.5. Small differences from the line are the grid error of Lesson 2.2.",
r(fig, ctl) {
  ctl.innerHTML = sl("sd", "Slab thickness (cells)", 10, 40, 1, 24) + `<div class="row"><button id="run">Run FDTD</button></div>`;
  const lams = range(30, 56, 27);
  const go = () => {
    const d = +$("sd").value; $("sdv").textContent = d;
    const r = LC.pulseT({ lams, n: 2, d }), fine = range(30, 56, 200), X = C3.X(70, 560, 30, 56), Y = C3.Y(20, 180, 0, 1.05);
    let s = C3.frame(70, 20, 560, 180, 30, 56, 0, 1.05, [30, 35, 40, 45, 50, 55], [0, 0.5, 1], "wavelength (cells)", "transmission T") + plot(70, 20, 560, 180, fine, fine.map(l => LC.slabT(2, d, l)), 30, 56, 0, 1.05, "var(--blue)", 2);
    r.T.forEach((v, k) => s += `<circle cx="${X(lams[k])}" cy="${Y(Math.min(v, 1.05))}" r="4" fill="var(--coral)"/>`);
    s += C3.legend(90, 266, [["exact slab formula", "var(--blue)"]]) + `<circle cx="300" cy="262" r="4" fill="var(--coral)"/>` + FD.txt(310, 266, "FDTD, 27 points from one pulse");
    fig.innerHTML = svg(276, s);
  };
  $("sd").oninput = () => { $("sdv").textContent = $("sd").value; }; $("run").onclick = go; go();
}},
{s: "3. Stopping too early", t: "A truncated sum rings",
intu: String.raw`A slab of high index rings: light bounces inside it and leaks out slowly. Cut the run short and the running sums miss the tail of the signal. The spectrum then shows wiggles and wrong peak heights, because truncating in time is the same as blurring in frequency. Move the slider from a long run to a short one. This is why Tidy3D runs until the field energy has decayed by the shutoff factor and warns when <code>run_time</code> ends a run first. Resonant devices with high Q need long runs.`,
eq: String.raw`\[ \tilde E_\text{trunc}(\omega) = \sum_{n \lt N_\text{stop}} E^n e^{i\omega n\Delta t}\Delta t = \tilde E(\omega) * \text{(sinc blur of width} \sim 1/T_\text{stop}) \]`,
sym: [[String.raw`\(N_\text{stop}\)`, "the time step where the run stops"], ["sinc blur", "truncation in time convolves the spectrum with a sinc"]],
how: ["Stopping early multiplies the signal by a window.", "A window in time is a convolution in frequency.", "Sharp spectral features are smeared and ripples appear."],
say: "Ending a run before the fields have decayed truncates the Fourier sums, which smears and ripples the spectrum, so the run must last until the shutoff is reached.",
num: "Slab of index 3.5, 20 cells thick, Courant number 0.5. The small shift that remains at full length is numerical dispersion (Lesson 2.2).",
r(fig, ctl) {
  ctl.innerHTML = sl("st", "Run length (steps)", 400, 6000, 100, 6000) + `<div class="readout" id="ro"></div>`;
  const N = 560, src = 50, probe = N - 60, a = 260, d = 20, n = 3.5, lams = range(30, 56, 120), ws = lams.map(l => 2 * Math.PI * 0.5 / l), steps = 6000;
  const rec = slab => { const eps = new Float64Array(N).fill(1); if (slab) for (let i = a; i < a + d; i++) eps[i] = n * n; const sim = new C2.FDTD1D(N, 0.5, eps, { pml: 40, smax: 0.6, wall: "pec" }), out = []; for (let t = 0; t < steps; t++) { sim.step([src, LC.gauss(t, 140, 20) * Math.sin(2 * Math.PI * 0.5 * t / 40)]); out.push(sim.ez[probe]); } return out; };
  const s1 = rec(true), s0 = rec(false);
  const spec = (sig, M) => ws.map(w => { let re = 0, im = 0; for (let t = 0; t < M; t++) { re += sig[t] * Math.cos(w * t); im += sig[t] * Math.sin(w * t); } return re * re + im * im; });
  const ref = spec(s0, steps);
  const u = () => {
    const M = +$("st").value; $("stv").textContent = M; const T = spec(s1, M).map((v, k) => v / ref[k]);
    let s = C3.frame(70, 20, 330, 170, 30, 56, 0, 1.2, [30, 40, 50], [0, 0.5, 1], "wavelength (cells)", "T") + plot(70, 20, 330, 170, lams, lams.map(l => LC.slabT(n, d, l)), 30, 56, 0, 1.2, "var(--blue)", 1.6, "5 4") + plot(70, 20, 330, 170, lams, T, 30, 56, 0, 1.2, "var(--coral)", 2);
    const ts = [...Array(steps).keys()], mx = Math.max(...s1.map(Math.abs));
    s += C3.frame(440, 20, 200, 170, 0, steps, -1, 1, [0, steps], [], "time step", "") + plot(440, 20, 200, 170, ts.filter(t => t % 5 === 0), ts.filter(t => t % 5 === 0).map(t => s1[t] / mx), 0, steps, -1, 1, "var(--blue)", 1) + `<rect x="${440 + M / steps * 200}" y="20" width="${200 - M / steps * 200}" height="170" fill="var(--gray-bg)" opacity="0.8"/>`;
    s += C3.legend(80, 262, [["FDTD, truncated sums", "var(--coral)"], ["exact", "var(--blue)"]]) + FD.txt(540, 250, "signal at the probe, grey: cut off", "ts", "middle");
    fig.innerHTML = svg(272, s);
    let left = 0; for (let t = M; t < steps; t++) left = Math.max(left, Math.abs(s1[t])); $("ro").innerHTML = FD.ro([["largest field after the cut", FD.f(left / mx * 100, 2) + " % of peak"]]);
  };
  $("st").oninput = u; u();
}},
{s: "4. The memory bill", t: "Monitor size times frequencies",
intu: String.raw`Each frequency monitor stores a complex number per field component, per cell of the monitor, per frequency. A mode monitor reduces that to a few amplitudes per frequency after the run, but a field monitor over a whole plane keeps everything. Set the size, the components and the number of frequencies. A field monitor over a PBS-sized plane at 101 frequencies would be close to a gigabyte, which is why the PBS script records all 101 wavelengths only at the port mode monitors and takes the full field picture at the single centre frequency.`,
eq: String.raw`\[ \text{bytes} \approx N_\text{cells in monitor} \times N_\text{components} \times N_\text{freq} \times 8 \]`,
sym: [["8 bytes", "one single-precision complex number"], [String.raw`\(N_\text{freq}\)`, "number of monitor frequencies"]],
how: ["Count the cells the monitor covers.", "Multiply by the components and frequencies.", "Eight bytes per complex number in single precision."],
say: "Frequency monitors cost memory in proportion to their cells, components and frequencies, so wide-band data go into mode monitors and full field maps are taken at a few frequencies.",
num: "Single precision complex: 8 bytes per value.",
r(fig, ctl) {
  ctl.innerHTML = sl("Lx", "Monitor length (µm)", 1, 8, 0.5, 6) + sl("Ly", "Monitor width (µm)", 1, 6, 0.1, 3.6) + sl("nf", "Frequencies", 1, 201, 1, 101) + sl("nc", "Field components", 1, 6, 1, 6) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const Lx = +$("Lx").value, Ly = +$("Ly").value, nf = +$("nf").value, nc = +$("nc").value; ["Lx", "Ly", "nf", "nc"].forEach(i => $(i + "v").textContent = $(i).value);
    const cells = (Lx / 0.01138) * (Ly / 0.01138), b = cells * nc * nf * 8;
    const w = Math.min(560, Math.log10(b) / 11 * 560);
    fig.innerHTML = svg(80, `<rect x="60" y="20" width="${w}" height="28" fill="${b > 1e9 ? "var(--coral)" : "var(--teal)"}"/>` + FD.txt(66 + w, 40, b > 1e9 ? FD.f(b / 1e9, 2) + " GB" : FD.f(b / 1e6, 1) + " MB") + FD.txt(60, 70, "log scale, 2D monitor at 11.38 nm cells"));
    $("ro").innerHTML = FD.ro([["cells in the monitor", FD.int(cells)], ["data", b > 1e9 ? FD.f(b / 1e9, 2) + " GB" : FD.f(b / 1e6, 1) + " MB"]]);
  };
  ["Lx", "Ly", "nf", "nc"].forEach(i => $(i).oninput = u); u();
}},
FD.ckpt({ step: 5, t: "From time to 101 wavelengths in the PBS run",
  intu: String.raw`In the PBS run the two port mode monitors keep running sums at all 101 frequencies of the band, and after the run they project those fields onto the port mode (Lesson 6.3). That is the frequency-domain step of the storyline. The script adds a field monitor over the whole plane only when a picture is needed, and then at the single centre frequency, because a full field map at 101 frequencies would cost close to a gigabyte per run. These Fourier-transformed fields are also what the adjoint method uses in Part B: they solve the frequency-domain Maxwell equations at each wavelength.`,
  code: ["monitors = [td.ModeMonitor(center=(X_MONITOR, Y_BAR, 0), size=(0, 1.5, 1.0),", "                           freqs=FREQS, mode_spec=MODE_SPEC, name='port_bar'),      # 101 frequencies", "            td.ModeMonitor(center=(X_MONITOR, Y_CROSS, 0), size=(0, 1.5, 1.0),", "                           freqs=FREQS, mode_spec=MODE_SPEC, name='port_cross')]", "if field_monitor:", "    monitors.append(td.FieldMonitor(center=(0, 0, 0), size=(td.inf, td.inf, 0),", "                                    freqs=[F0], name='field_xy'))                       # one frequency"],
  hi: [1, 6],
  on: ["design", "ports", "mon", "fmon"], cap: "port monitors at 101 frequencies, the field map at the centre frequency only",
  eq: String.raw`\[ \tilde{\mathbf{E}}(\omega_j) = \sum_n \mathbf{E}^n e^{i\omega_j n\Delta t}\Delta t, \quad j = 1, \dots, 101 \]`,
  sym: [["FREQS", "the 101 frequencies of the band"], ["F0", "the centre frequency, 795 nm"]],
  how: ["Give the port monitors the full frequency list.", "Give the field monitor only the centre frequency.", "Read both after the run, already normalized by the source spectrum."],
  say: "The PBS port monitors Fourier-transform the fields at all 101 band frequencies during the run, while the full field map is taken only at 795 nm to save memory.",
  num: "Monitor sizes and frequencies as in the PBS script."
})
],
summary: String.raw`A frequency monitor adds \(E^n e^{i\omega n\Delta t}\Delta t\) into one sum per frequency at every step, so after the run it holds the Fourier transform without storing the history. Divided by the source spectrum, one pulsed run gives the steady-state response at every frequency, because the system is linear and time invariant. The fields must decay before the run stops, or truncation smears the spectrum. Memory scales with monitor cells times components times frequencies.`,
sheet: [
[String.raw`\[ \tilde E(\omega) = \sum_n E^n e^{i\omega n\Delta t}\Delta t \]`, "Running DFT"],
[String.raw`\[ T(\omega) = |\tilde E_\text{dev}|^2/|\tilde E_\text{ref}|^2 \]`, "Normalized transmission"],
[String.raw`\[ \text{bytes} \approx N_\text{cells}N_\text{comp}N_\text{freq}\times 8 \]`, "Monitor memory"]],
teach: [
  "Draw a field against time at one point and a rotating arrow beside it.",
  "Write the running sum and say: one sum per frequency, updated every step.",
  "Say why it works: linear, time-invariant, each frequency independent.",
  "Show the truncated case: cut the signal, the spectrum ripples.",
  "Finish with the memory rule and why field maps are taken at few frequencies."
],
qa: [
  ["Why is one FDTD run enough for 101 wavelengths?", "Because the system is linear and time invariant, so each frequency in the pulse evolves independently. The Fourier transform at the monitors separates them, and dividing by the source spectrum gives the response at each."],
  ["Are the Fourier-transformed FDTD fields exact frequency-domain solutions?", "They solve the discretized frequency-domain equations up to the small numerical dispersion of the time stepping, which is why the adjoint method can use them."],
  ["What happens if you stop the run before the fields decay?", "The sums are truncated, which convolves the spectrum with a sinc: peaks get smeared, ripples appear and the energy balance no longer closes. Tidy3D warns when this happens."],
  ["Why not store the whole time history?", "It would need memory proportional to the number of time steps, tens of thousands, instead of the number of frequencies."]
],
mistakes: [
  "Requesting a field monitor over the whole domain at hundreds of frequencies.",
  "Trusting a spectrum from a run that ended at <code>run_time</code> with energy left in the box.",
  "Forgetting that Tidy3D monitor data are already normalized by the source spectrum.",
  "Putting monitor frequencies outside the pulse bandwidth, where the source puts in almost nothing."
],
videos: [FD.vid("f2", "The whole lecture: the transmission spectrum from one pulse and the normalization."), FD.vid("r5304", "The 1D FDTD lectures build the Fourier transform into the code.")],
sources: [FD.R.taflove + ", Ch. 5", FD.R.meep + ", sections on flux spectra and the DFT", FD.R.td + ": FieldMonitor, ModeMonitor, FluxMonitor (freqs), source normalization", "Method settings from the thesis PBS script (monitors and frequencies)"]
});
