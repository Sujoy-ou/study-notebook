/* Lesson 4.1: The Gaussian pulse. */
const FD41 = { f0: FD.c / 0.795e-6, fmax: FD.c / 0.735e-6, fmin: FD.c / 0.835e-6 };
FD41.fw = FD41.fmax - FD41.fmin;

addLesson("fdtd", "a4", {
level: "Core", num: "Lesson 4.1",
id: "fdtd-4-1", title: "The Gaussian pulse", short: "4.1 The Gaussian pulse",
big: String.raw`FDTD needs a source that turns on and off in time. A Gaussian pulse, a carrier at the centre frequency under a Gaussian envelope, is the natural choice: its spectrum is also a Gaussian, centred on the carrier, and the shorter the pulse in time the wider its spectrum. One run with a pulse that covers the whole band gives the response at every frequency inside it, because the materials are linear. Tidy3D describes the pulse by its centre frequency freq0 and its spectral width fwidth. The run must last long enough for the pulse to pass and for any light stored in the device to leak out. The <code>run_time</code> sets the upper limit and the shutoff criterion stops the run early once the fields have decayed.`,
bridge: String.raw`Taflove and Hagness Ch. 5 (incident wave source conditions), Tidy3D GaussianPulse: twidth = 1/(2π fwidth), offset 5 by default, DC component removed by default (tidy3d 2.11.2).`,
cards: [
{s: "1. Time and spectrum", t: "A short pulse has a wide spectrum",
intu: String.raw`Left: the source amplitude against time, a carrier at the centre frequency inside a Gaussian envelope. Right: its spectrum against wavelength, with the band from 735 to 835 nm shaded. Narrow the spectral width and the pulse gets longer, until the spectrum no longer reaches the band edges, where the source then puts in almost no power and the normalized results become noisy. Widen it and the pulse becomes a few optical cycles long. The setting used for the PBS makes the spectral width equal to the whole band in frequency, so the spectrum is still at about 82 % of its peak amplitude at 735 nm and 93 % at 835 nm.`,
eq: String.raw`\[ s(t) = e^{-(t - t_0)^2/(2\tau^2)}\,\sin(2\pi f_0 t), \qquad \tau = \frac{1}{2\pi f_w}, \qquad |S(f)| \propto e^{-(f - f_0)^2/(2f_w^2)} \]`,
sym: [[String.raw`\(f_0\)`, "freq0, centre frequency"], [String.raw`\(f_w\)`, "fwidth, the standard deviation of the spectrum in frequency"], [String.raw`\(\tau\)`, "twidth, the standard deviation of the envelope in time"], [String.raw`\(t_0\)`, "delay of the peak, offset × τ, with offset 5 by default"]],
how: ["The Fourier transform of a Gaussian is a Gaussian.", "Multiplying by a carrier shifts the spectrum to the carrier frequency.", String.raw`The widths are reciprocal: \(\tau f_w = 1/(2\pi)\).`],
say: "A Gaussian pulse of spectral width fwidth has a time width of one over 2π fwidth. The PBS pulse covers 735 to 835 nm with fwidth equal to the full band in frequency.",
num: String.raw`\(f_0 = c/795\) nm \(= 377.1\) THz, band 359.0 to 407.9 THz, \(f_w = 48.85\) THz, \(\tau = 3.26\) fs, delay \(t_0 = 16.3\) fs. One optical period is 2.65 fs.`,
r(fig, ctl) {
  ctl.innerHTML = sl("fw", "fwidth / band width", 0.1, 3, 0.05, 1) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const k = +$("fw").value; $("fwv").textContent = k.toFixed(2); const fw = FD41.fw * k, tau = 1 / (2 * Math.PI * fw), t0 = 5 * tau;
    const ts = range(0, 12 * tau, 800), y = ts.map(t => Math.exp(-Math.pow(t - t0, 2) / (2 * tau * tau)) * Math.sin(2 * Math.PI * FD41.f0 * t));
    let s = C3.frame(50, 20, 270, 170, 0, 12 * tau * 1e15, -1.1, 1.1, [0, Math.round(12 * tau * 1e15)], [], "time (fs)", "") + plot(50, 20, 270, 170, ts.map(t => t * 1e15), y, 0, 12 * tau * 1e15, -1.1, 1.1, "var(--blue)", 1.4);
    const ls = range(650, 950, 300), S = ls.map(l => Math.exp(-Math.pow(FD.c / (l * 1e-9) - FD41.f0, 2) / (2 * fw * fw)));
    const X = C3.X(370, 270, 650, 950);
    s += `<rect x="${X(735)}" y="20" width="${X(835) - X(735)}" height="170" fill="var(--teal-bg)"/>` + C3.frame(370, 20, 270, 170, 650, 950, 0, 1.05, [650, 735, 835, 950], [0, 1], "wavelength (nm)", "") + plot(370, 20, 270, 170, ls, S, 650, 950, 0, 1.05, "var(--coral)", 2.4);
    fig.innerHTML = svg(236, s);
    const edge = Math.exp(-Math.pow(FD41.fmax - FD41.f0, 2) / (2 * fw * fw));
    $("ro").innerHTML = FD.ro([["fwidth", FD.f(fw / 1e12, 2) + " THz"], ["twidth τ", FD.f(tau * 1e15, 2) + " fs"], ["spectrum at 735 nm", FD.f(edge * 100, 0) + " % of peak"], ["optical cycles under ±τ", FD.f(2 * tau * FD41.f0, 1)]]);
  };
  $("fw").oninput = u; u();
}},
{s: "2. 101 wavelengths", t: "Evenly spaced in wavelength, not in frequency",
intu: String.raw`The PBS results are recorded at 101 wavelengths from 735 to 835 nm, evenly spaced in wavelength. Monitors in Tidy3D take frequencies, so the code converts them with \(f = c/\lambda\). Because of the inverse, the frequencies are not evenly spaced: they crowd together at the long-wavelength end. Move the number of points. Nothing about the physics changes with this choice, it only decides where the running Fourier sums (Lesson 4.4) are taken. More points cost monitor memory, not simulation time.`,
eq: String.raw`\[ f_j = \frac{c}{\lambda_j}, \qquad \lambda_j = 735 + j\,\frac{100}{N - 1}\ \text{nm}, \quad j = 0, \dots, N - 1 \]`,
sym: [["N", "number of monitor wavelengths, 101 for the PBS"], [String.raw`\(f_j\)`, "monitor frequencies passed to Tidy3D"]],
how: ["Choose the wavelengths you want to report.", "Convert each to a frequency.", "Pass the list to every mode monitor."],
say: "The monitors store the field at a list of frequencies. For the PBS these are 101 wavelengths spaced evenly from 735 to 835 nm, converted with f = c/λ.",
num: "Spacing: 1 nm in wavelength, from 0.43 to 0.55 THz in frequency.",
r(fig, ctl) {
  ctl.innerHTML = sl("N", "Number of wavelengths", 5, 101, 1, 21);
  const u = () => {
    const N = +$("N").value; $("Nv").textContent = N; const ls = range(735, 835, N), fs = ls.map(l => FD.c / (l * 1e-9) / 1e12);
    const Xl = C3.X(60, 560, 735, 835), Xf = C3.X(60, 560, 359, 408); let s = `<line x1="60" x2="620" y1="60" y2="60" stroke="var(--b)"/><line x1="60" x2="620" y1="160" y2="160" stroke="var(--b)"/>`;
    ls.forEach((l, i) => { s += `<line x1="${Xl(l)}" x2="${Xl(l)}" y1="52" y2="68" stroke="var(--blue)" stroke-width="2"/><line x1="${Xf(fs[i])}" x2="${Xf(fs[i])}" y1="152" y2="168" stroke="var(--coral)" stroke-width="2"/>`; if (N <= 21) s += `<line x1="${Xl(l)}" y1="68" x2="${Xf(fs[i])}" y2="152" stroke="var(--b)" stroke-width="0.6"/>`; });
    s += FD.txt(60, 40, "735 nm") + FD.txt(620, 40, "835 nm", "ts", "end") + FD.txt(340, 40, "wavelength, evenly spaced", "ts", "middle") + FD.txt(60, 192, "359 THz") + FD.txt(620, 192, "408 THz", "ts", "end") + FD.txt(340, 192, "frequency, f = c/λ (the long-wavelength end is on the left here)", "ts", "middle");
    fig.innerHTML = svg(205, s);
  };
  $("N").oninput = u; u();
}},
{s: "3. When to stop", t: "run_time is the limit, shutoff ends it early",
intu: String.raw`The curve is the total field energy in a real 2D FDTD run of a toy splitter, on a log scale. It rises while the pulse comes in, then falls as the light leaves through the PML. Tidy3D stops when the energy has dropped below the shutoff fraction of its peak, or at <code>run_time</code>, whichever comes first. Move the shutoff. Stopping too early cuts the Fourier sums short and spoils the spectrum. A device with a sharp resonance rings for a long time and needs a long <code>run_time</code>, otherwise the run ends at <code>run_time</code> with energy still in the box and Tidy3D warns about it.`,
eq: String.raw`\[ \text{stop when } \frac{U(t)}{U_\text{max}} \lt \text{shutoff} \ \text{ or } \ t = t_\text{run}, \qquad U = \tfrac12\int\left(\varepsilon|\mathbf{E}|^2 + \mu|\mathbf{H}|^2\right)dV \]`,
sym: [[String.raw`\(U(t)\)`, "field energy in the box (Tidy3D tracks the integrated E-field intensity)"], ["shutoff", "default 1e-5"], [String.raw`\(t_\text{run}\)`, "<code>run_time</code>, the upper limit"]],
how: ["Track the field energy during the run.", "Find its peak.", "Stop when it is below shutoff times the peak, or at <code>run_time</code>."],
say: "The run stops when the field energy has decayed below the shutoff fraction of its peak, 1e-5 by default, so the Fourier sums are complete. <code>run_time</code> is only an upper limit.",
num: "A resonator with quality factor Q stores light for about Q/(2π f0). At 377 THz and Q = 1000 that is 0.42 ps per 1/e of energy.",
r(fig, ctl) {
  ctl.innerHTML = sl("so", "Shutoff (log₁₀)", -7, -2, 0.5, -5) + `<div class="readout" id="ro"></div>`;
  const P = FD.toyPulse(), E = []; for (let t = 0; t < 2400; t++) { P.step(); if (t % 6 === 0) E.push(P.energy()); }
  const mx = Math.max(...E), lg = E.map(v => Math.log10(Math.max(v / mx, 1e-9)));
  const u = () => {
    const so = +$("so").value; $("sov").textContent = "10^" + so; const ts = E.map((_, i) => i * 6);
    let ip = lg.indexOf(0), stop = ts.length - 1; for (let i = ip; i < lg.length; i++) if (lg[i] < so) { stop = i; break; }
    let s = C3.frame(70, 20, 560, 170, 0, 2400, -9, 0, [0, 600, 1200, 1800, 2400], [-8, -6, -4, -2, 0], "time step", "log₁₀ U / U_max") + plot(70, 20, 560, 170, ts, lg, 0, 2400, -9, 0, "var(--blue)", 2);
    const X = C3.X(70, 560, 0, 2400), Y = C3.Y(20, 170, -9, 0);
    s += `<line x1="70" x2="630" y1="${Y(so)}" y2="${Y(so)}" stroke="var(--coral)" stroke-dasharray="4 3"/><line x1="${X(ts[stop])}" x2="${X(ts[stop])}" y1="20" y2="190" stroke="var(--purple)" stroke-width="2"/>` + FD.txt(X(ts[stop]) + 4, 36, "stop");
    fig.innerHTML = svg(232, s);
    $("ro").innerHTML = FD.ro([["stops at step", ts[stop]]]);
  };
  $("so").oninput = u; u();
}},
{s: "4. The DC problem", t: "Why Tidy3D removes the zero-frequency part",
intu: String.raw`A short Gaussian times a sine is not exactly zero-mean: it has a small spectral component at zero frequency. A DC component would leave a static field behind in the box after the pulse, which never decays and confuses the shutoff and the Fourier sums. Make the pulse very short and compare the two spectra near zero frequency. Tidy3D's GaussianPulse removes this component by default, by multiplying the pulse by a factor that makes its integral zero. For an optical band the effect is tiny, but for very broadband pulses it matters.`,
eq: String.raw`\[ \int_{-\infty}^{\infty} s(t)\,dt = S(0) \ne 0 \quad\Rightarrow\quad s(t) \to s(t)\Big(i\omega_0 + \frac{t - t_0}{\tau^2}\Big)\Big/\omega_\text{peak} \]`,
sym: [["S(0)", "the spectrum at zero frequency, the DC part"], [String.raw`\(\omega_\text{peak}\)`, "normalization to the peak frequency"]],
how: ["Compute the time integral of the pulse.", "If it is not zero there is a DC component.", "Multiply by the time derivative factor of the envelope, which removes it exactly."],
say: "A Gaussian pulse has a small zero-frequency component, which would leave a static field in the box. Tidy3D removes it by default with <code>remove_dc_component</code>.",
num: "For the PBS pulse the DC part is far below the band edges, so this is a safety feature rather than a correction.",
r(fig, ctl) {
  ctl.innerHTML = sl("c", "Cycles under the envelope (2 f0 τ)", 0.4, 4, 0.05, 1) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const c = +$("c").value; $("cv").textContent = c.toFixed(2); const f0 = 1, tau = c / (2 * f0), t0 = 5 * tau;
    const ts = range(0, 10 * tau, 2000), dt = ts[1] - ts[0], w0 = 2 * Math.PI * f0;
    const a = ts.map(t => Math.exp(-Math.pow(t - t0, 2) / (2 * tau * tau)) * Math.cos(w0 * t));
    const b = ts.map(t => Math.exp(-Math.pow(t - t0, 2) / (2 * tau * tau)) * ((t - t0) / (tau * tau) * Math.cos(w0 * t) + w0 * Math.sin(w0 * t)));   // minus the time derivative of the plain pulse: zero integral
    const fs = range(0, 3, 150), spec = sig => fs.map(f => { let re = 0, im = 0; sig.forEach((v, i) => { re += v * Math.cos(2 * Math.PI * f * ts[i]) * dt; im += v * Math.sin(2 * Math.PI * f * ts[i]) * dt; }); return Math.hypot(re, im); });
    const A = spec(a), B = spec(b), ma = Math.max(...A), mb = Math.max(...B);
    let s = C3.frame(70, 20, 560, 180, 0, 3, 0, 1.05, [0, 1, 2, 3], [0, 1], "frequency / f0", "|spectrum|") + plot(70, 20, 560, 180, fs, A.map(v => v / ma), 0, 3, 0, 1.05, "var(--coral)", 2.2) + plot(70, 20, 560, 180, fs, B.map(v => v / mb), 0, 3, 0, 1.05, "var(--teal)", 2.2, "5 4");
    s += C3.legend(90, 266, [["plain Gaussian pulse", "var(--coral)"], ["DC removed", "var(--teal)"]]);
    fig.innerHTML = svg(276, s);
    $("ro").innerHTML = FD.ro([["DC, plain", FD.f(A[0] / ma * 100, 2) + " % of peak"], ["DC, removed", FD.f(B[0] / mb * 100, 2) + " % of peak"]]);
  };
  $("c").oninput = u; u();
}},
FD.ckpt({ step: 1, t: "The pulse of the PBS script",
  intu: String.raw`The PBS script builds the band and the pulse in four lines. It lists 101 wavelengths from 735 to 835 nm, converts them to frequencies, centres the pulse at 795 nm and sets fwidth to the full band in frequency, so the source spectrum stays above about 82 % of its peak amplitude across the band. The same frequency list goes to every port monitor. The Simulation then gets <code>run_time</code> = 5 ps as an upper limit, and the default shutoff of 1e-5 ends each run once the light has left the device.`,
  code: ["LAM_MIN, LAM_MAX = 0.735, 0.835", "N_FREQ  = 101", "LAMS    = np.linspace(LAM_MIN, LAM_MAX, N_FREQ)   # wavelengths (um)", "FREQS   = (td.C_0 / LAMS).tolist()                # frequencies (Hz)", "FWIDTH  = float(max(FREQS) - min(FREQS))          # pulse must cover the whole band", "F0      = td.C_0 / 0.795", "source_time = td.GaussianPulse(freq0=F0, fwidth=FWIDTH)", "sim = td.Simulation(..., run_time=5e-12)          # upper limit, shutoff=1e-5 by default"],
  hi: [4, 6, 7],
  on: ["design", "ports", "src"], cap: "the source launches this pulse in the input waveguide",
  eq: String.raw`\[ f_w = \frac{c}{735\ \text{nm}} - \frac{c}{835\ \text{nm}} = 48.85\ \text{THz}, \quad \tau = 3.26\ \text{fs}, \quad e^{-(30.8/48.85)^2/2} \approx 0.82 \]`,
  sym: [["<code>FWIDTH</code>", "fwidth, the spectral standard deviation"], ["<code>run&#95;time</code>", "5 ps, an upper limit"]],
  how: ["List the wavelengths of the band.", "Convert to frequencies and take the span as fwidth.", "Centre the pulse at 795 nm and give the Simulation a generous <code>run_time</code>."],
  say: "The PBS pulse is centred at 795 nm with fwidth equal to the band span of 48.85 THz, a time width of 3.3 fs, and each run stops by shutoff well before the 5 ps <code>run_time</code>.",
  num: "These are the method settings of the PBS script, read from its code."
})
],
summary: String.raw`A Gaussian pulse with centre freq0 and spectral width fwidth has a time width \(\tau = 1/(2\pi f_w)\), so one short pulse covers a whole band. For the PBS, \(f_0 = 377.1\) THz (795 nm) and \(f_w = 48.85\) THz, the full 735 to 835 nm band, giving \(\tau = 3.3\) fs. Monitors record 101 wavelengths converted to frequencies. <code>run_time</code> is an upper limit and the run stops when the field energy falls below the shutoff fraction (1e-5). Tidy3D removes the pulse's DC component by default.`,
sheet: [
[String.raw`\[ s(t) = e^{-(t-t_0)^2/(2\tau^2)}\sin(2\pi f_0t), \quad \tau = \frac{1}{2\pi f_w} \]`, "Gaussian pulse"],
[String.raw`\[ |S(f)| \propto e^{-(f - f_0)^2/(2f_w^2)} \]`, "Its spectrum"],
[String.raw`\[ U(t)/U_\text{max} \lt 10^{-5} \]`, "Default shutoff"]],
consts: String.raw`\(c = 2.998\times10^8\) m/s. 735, 795, 835 nm \(\to\) 407.9, 377.1, 359.0 THz.`,
teach: [
  "Draw a pulse in time and its spectrum next to it. Say: short in time, wide in frequency.",
  "Write τ = 1/(2π fwidth) and fill in 48.85 THz: 3.3 fs.",
  "Shade the band on the spectrum and show the edges are still high.",
  "Draw the energy decay on a log scale and mark the shutoff line.",
  "Say: one run gives every wavelength, as long as the source covers it and the run lasts until the fields decay."
],
qa: [
  ["Why a Gaussian pulse and not a single frequency?", "A single frequency needs a long ramp-up to reach steady state and gives one wavelength per run. A pulse gives the whole band in one run, which is what a band-averaged figure of merit needs."],
  ["How did you choose fwidth?", "Equal to the frequency span of the band, so the source spectrum stays near its peak at the band edges, at least 82 % in amplitude, and the normalized results are not noisy there."],
  ["What does <code>run_time</code> do if the shutoff ends the run earlier?", "Nothing more. <code>run_time</code> is only the upper limit. If the run reaches it before the shutoff, energy is still in the box and Tidy3D warns that the results may be inaccurate."],
  ["Why are results normalized by the source spectrum?", "Because the pulse puts different power at each frequency. Tidy3D normalizes monitor data by the source spectrum, so a transmission of one means all the injected power at that frequency arrived."]
],
mistakes: [
  "A pulse narrower in spectrum than the band, so the edge wavelengths get almost no power.",
  "A <code>run_time</code> so short the run ends before the shutoff.",
  "Spacing frequencies evenly and labelling the axis in wavelength as if it were even.",
  "Confusing fwidth (standard deviation) with a full width at half maximum."
],
videos: [FD.vid("f2", "One pulse, a whole transmission spectrum, and how it is normalized."), FD.vid("f101page", "Notebook of Lecture 2 with the source settings.")],
sources: [FD.R.taflove + ", Ch. 5 (incident wave source conditions)", FD.R.td + ": GaussianPulse (freq0, fwidth, offset, remove_dc_component), Simulation.run_time and shutoff", "Method settings from the thesis PBS script (band, 101 wavelengths, fwidth, run_time)"]
});
