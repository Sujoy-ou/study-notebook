(function () {
/* Coupling optics Lesson 2: coherent and incoherent light. Interference, spectra, van Cittert Zernike and the speckle average are computed live. */
const { PC, PB, PT, PP, PA } = OPT.col, tx = OPT.tx, f2 = OPT.f;

const TD = `import numpy as np
import tidy3d as td
from tidy3d import web

lam0 = 0.85                                   # um
freq0 = td.C_0 / lam0
pulse = td.GaussianPulse(freq0=freq0, fwidth=freq0 / 10)

core = td.Structure(                          # SiN-like strip in oxide
    geometry=td.Box(center=(0, 0, 0), size=(td.inf, 0.8, 0.3)),
    medium=td.Medium(permittivity=2.0**2))
mode_mon = td.ModeMonitor(center=(2.5, 0, 0), size=(0, 3, 2.5),
    freqs=[freq0], mode_spec=td.ModeSpec(num_modes=1), name="mode")
box = td.FluxMonitor(center=(0, 0, 0), size=(1.2, 1.2, 1.2),
    freqs=[freq0], name="box")            # closed box: total emitted power

base = td.Simulation(
    size=(6, 4, 3.5), medium=td.Medium(permittivity=1.45**2),
    structures=[core], monitors=[mode_mon, box],
    grid_spec=td.GridSpec.auto(min_steps_per_wvl=20, wavelength=lam0),
    boundary_spec=td.BoundarySpec.all_sides(boundary=td.PML()),
    run_time=1e-12)

rng = np.random.default_rng(0)
sims = {}
for i in range(10):                           # 10 random positions in the core
    c = (rng.uniform(-0.3, 0.3), rng.uniform(-0.3, 0.3), rng.uniform(-0.1, 0.1))
    for pol in ("Ex", "Ey", "Ez"):            # 3 orientations each
        dip = td.PointDipole(center=c, source_time=pulse, polarization=pol)
        sims[f"d{i}_{pol}"] = base.updated_copy(sources=[dip])

data = web.Batch(simulations=sims).run(path_dir="dipoles")

# incoherent emitters: add the POWERS of separate runs, never the fields
P_wg = sum(float(np.abs(data[k]["mode"].amps.sel(direction="+", mode_index=0))**2) for k in sims)
P_all = sum(float(data[k]["box"].flux) for k in sims)
print("fraction into the forward guided mode:", P_wg / P_all)`;

addLesson("pic", "optics", {
level: "Core",
id: "pic-optics-l2", title: "Coherent and incoherent light: when to add fields and when to add powers", short: "2. Coherent vs incoherent",
labels: { note: "In Tidy3D" },
big: String.raw`Two beams that meet either interfere or they do not. If their phases are locked, you add the fields and then square, and you get bright and dark fringes. If their phases wander randomly against each other, the cross term averages to zero and you simply add the powers. A laser is close to the first case, an LED is the second. How long a wave keeps its phase is the coherence time, and it is set by the width of the spectrum. How far across a beam the phase stays related is the spatial coherence, and it is set by the size of the source. For coupling, this decides the math: a laser in one spatial mode can be focused into a single-mode waveguide almost completely, while an LED spreads its power over many mutually incoherent modes and a single-mode waveguide can take only one of them. FDTD only knows coherent fields, so incoherent emission has to be built by adding powers from many separate runs.`,
bridge: String.raw`Coherence theory follows Saleh and Teich Ch. 12 and Goodman, Statistical Optics. The mode counting idea is made quantitative in the next lesson, through étendue. The overlap integral is the one of FDTD Lesson 6.3. LED and laser linewidths are typical values, not one product's data sheet. The Tidy3D script is a sketch written against the documented API and has not been run here.`,
cards: [

{s: "1. Fields or powers", t: "Add the fields, then average: the cross term decides",
intu: String.raw`Two waves of the same frequency meet. The left picture adds their phasors, the arrows, and the length squared is the intensity. With no phase jitter the result is steady, and it can be anywhere from dark to four times one beam, depending on the phase difference. Raise the jitter. The phase difference now jumps around, the instantaneous intensity flickers, and its running average (green) slides toward the plain sum of the two powers (dashed). Full jitter is what two independent light sources, or two different emitters in an LED, look like to any detector that is slower than their phase changes.`,
eq: String.raw`\[ I = |E_1 + E_2|^2 = I_1 + I_2 + 2\sqrt{I_1 I_2}\,\cos\Delta\varphi, \qquad \langle I\rangle = I_1 + I_2 + 2\sqrt{I_1 I_2}\,\langle\cos\Delta\varphi\rangle \]\[ \text{Gaussian jitter of width } \sigma:\quad \langle\cos\Delta\varphi\rangle = e^{-\sigma^2/2}\cos\varphi_0 \]`,
sym: [[String.raw`\(E_1, E_2\)`, "complex amplitudes of the two waves at the detector"], [String.raw`\(I_1, I_2\)`, "their separate intensities"], [String.raw`\(\Delta\varphi\)`, "phase difference, mean value \\(\\varphi_0\\)"], [String.raw`\(\sigma\)`, "standard deviation of the phase jitter, in radians"], [String.raw`\(\langle\ \rangle\)`, "average over the detector response time"]],
how: ["Intensity is the square of the total field, so it contains a cross term between the two waves.", "The cross term carries the cosine of the phase difference.", "A detector averages over its response time. If the phase difference is random over that time, the average cosine is zero.", "What is left is the sum of the intensities. Coherent: add fields, then square. Incoherent: square, then add."],
say: String.raw`Interference lives in the cross term 2 root I1 I2 cos delta phi, and when the relative phase is random the cross term averages to zero so powers simply add.`,
num: String.raw`Two equal beams, \(I_1 = I_2 = 1\): in phase 4, out of phase 0, incoherent 2. Jitter of \(\sigma = 1\) rad already cuts the fringe contrast to 61 percent, \(\sigma = 2\) rad to 14 percent.`,
r(fig, ctl) {
  ctl.innerHTML = sl("r", "I2 / I1", 0, 1, 0.01, 1) + sl("p", "Mean phase φ0 (degrees)", 0, 180, 1, 0) + sl("s", "Phase jitter σ (rad)", 0, 3, 0.05, 1) + `<div id="ro"></div>`;
  const rnd = OPT.rng(7); let hist = [], sum = 0, n = 0;
  const reset = () => { hist = []; sum = 0; n = 0; };
  ["r", "p", "s"].forEach(i => $(i).addEventListener("input", reset));
  PIC.player(ctl, () => {
    const r = +$("r").value, p0 = +$("p").value * Math.PI / 180, sg = +$("s").value; $("rv").textContent = r.toFixed(2); $("pv").textContent = $("p").value + "°"; $("sv").textContent = sg.toFixed(2);
    const dp = p0 + sg * OPT.gauss(rnd), a2 = Math.sqrt(r), I = 1 + r + 2 * a2 * Math.cos(dp);
    hist.push(I); if (hist.length > 150) hist.shift(); sum += I; n++;
    const avg = sum / n, th = 1 + r + 2 * a2 * Math.exp(-sg * sg / 2) * Math.cos(p0);
    // phasors
    const cx = 60, cy = 130, S = 45; let s = tx(100, 20, "phasors", "middle", "th");
    const x1 = cx + S, y1 = cy, x2 = x1 + S * a2 * Math.cos(dp), y2 = y1 - S * a2 * Math.sin(dp);
    s += arrow(cx, cy, x1, y1, PB, 3) + arrow(x1, y1, x2, y2, PA, 3) + arrow(cx, cy, x2, y2, PC, 2, "4 3");
    s += tx(cx + S / 2, cy + 18, "E1", "middle") + tx(x2 + 6, y2, "E2") + tx(cx, 240, "red dashed: the sum", "start");
    // trace
    const x0 = 290, w = 350, y0 = 30, h = 190, Y = C3.Y(y0, h, 0, 4);
    s += C3.frame(x0, y0, w, h, 0, 150, 0, 4, [], [0, 1, 2, 3, 4], "", "intensity", null, v => v.toFixed(0));
    s += plot(x0, y0, w, h, hist.map((v, i) => i), hist, 0, 150, 0, 4, PC, 1.4);
    s += `<line x1="${x0}" x2="${x0 + w}" y1="${Y(1 + r)}" y2="${Y(1 + r)}" stroke="var(--p)" stroke-dasharray="5 4"/><line x1="${x0}" x2="${x0 + w}" y1="${Y(avg)}" y2="${Y(avg)}" stroke="${PT}" stroke-width="2.5"/>`;
    s += C3.legend(x0 + 10, y0 + h + 22, [["instant", PC], ["running average", PT], ["I1 + I2", "var(--p)", "5 4"]]);
    fig.innerHTML = svg(y0 + h + 32, s);
    $("ro").innerHTML = OPT.ro([["running average", f2(avg, 2)], ["expected ⟨I⟩", f2(th, 2)], ["I1 + I2", f2(1 + r, 2)], ["fringe contrast", f2(Math.exp(-sg * sg / 2) * 2 * a2 / (1 + r), 2)]]);
  });
}},

{s: "2. Coherence time", t: "Coherence time and length: the spectrum sets them",
intu: String.raw`Real light is not one endless sine wave. Its phase stays steady only for a while and then drifts or jumps. That while is the coherence time, and the distance light travels in it is the coherence length. A narrow spectrum means a long steady wave. Pick a source. The strip shows a wave whose phase jumps at random every coherence time on average, drawn to scale in optical cycles. The log ruler below compares the coherence length with lengths that matter on a chip. An LED is coherent over about 20 µm, so a reflection from a facet a millimetre away cannot interfere with the light that made it.`,
eq: String.raw`\[ \tau_c \approx \frac{1}{\Delta\nu}, \qquad L_c = c\,\tau_c \approx \frac{\lambda^2}{\Delta\lambda}, \qquad \Delta\nu = \frac{c\,\Delta\lambda}{\lambda^2} \]<div class="eqnote">order of magnitude. The prefactor depends on the line shape and the width definition, for example 0.44 for a Gaussian FWHM and 0.32 for a Lorentzian</div>`,
sym: [[String.raw`\(\tau_c\)`, "coherence time"], [String.raw`\(L_c\)`, "coherence length in vacuum, divide by the group index inside a material"], [String.raw`\(\Delta\nu, \Delta\lambda\)`, "spectral width in frequency and in wavelength"], [String.raw`\(\lambda\)`, "centre wavelength"]],
how: ["A wave train of duration τ has a spectrum of width about 1/τ, the Fourier uncertainty relation.", "Reverse it: a spectrum of width Δν can only support steady phase for about 1/Δν.", "Multiply by c to turn the time into a length, and convert Δν to Δλ by differentiating ν = c/λ."],
say: String.raw`The coherence length is about lambda squared over the spectral width, so a 40 nm wide LED is coherent over tens of micrometres and a 1 MHz laser over hundreds of metres.`,
num: String.raw`LED at 850 nm, \(\Delta\lambda = 40\) nm: \(L_c \approx 18\) µm. Fabry Perot laser at 1310 nm, \(\Delta\lambda = 1\) nm: 1.7 mm. DFB laser, \(\Delta\nu = 1\) MHz: about 300 m. Sunlight, 400 to 700 nm: about 1 µm.`,
r(fig, ctl) {
  const SRC = { led: [0.85, 0.04, "LED 850 nm, 40 nm wide"], sun: [0.55, 0.3, "sunlight, 300 nm wide"], fp: [1.31, 0.001, "Fabry Perot laser, 1 nm"], dfb: [1.55, 1.55 * 1.55 * 1e6 / 3e14, "DFB laser, 1 MHz"] };
  ctl.innerHTML = btns([["sun", "Sunlight"], ["led", "LED"], ["fp", "FP laser"], ["dfb", "DFB laser"]], "k") + `<div id="ro"></div>`;
  let cur = "led"; ctl.querySelectorAll("button[data-k]").forEach(b => b.onclick = () => { cur = b.dataset.k; pick(ctl, "k", cur); u(); }); pick(ctl, "k", cur);
  const u = () => {
    const [lam, dl, name] = SRC[cur], Lc = lam * lam / dl, dnu = 3e14 * dl / (lam * lam);
    const cyc = Lc / lam, rnd = OPT.rng(3), N = 60, x0 = 40, w = 600;
    let s = tx(340, 18, `${name}: about ${cyc < 1e4 ? f2(cyc, 0) : "10⁴ or more"} cycles between phase jumps`, "middle", "th");
    // wave strip: 60 cycles drawn, phase jumps at exponential intervals with mean cyc
    let next = -Math.log(Math.max(rnd(), 1e-9)) * cyc, ph = 0, d = "";
    for (let i = 0; i <= 1200; i++) { const c = i / 20; if (c > next) { ph = 2 * Math.PI * rnd(); next += -Math.log(Math.max(rnd(), 1e-9)) * cyc; s += `<line x1="${x0 + c / N * w}" x2="${x0 + c / N * w}" y1="40" y2="100" stroke="${PP}" stroke-dasharray="2 3"/>`; } d += (i ? "L" : "M") + (x0 + c / N * w).toFixed(1) + " " + (70 - 22 * Math.cos(2 * Math.PI * c + ph)).toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="${PC}" stroke-width="1.2"/>` + tx(x0, 116, "60 optical cycles. Purple lines: random phase jumps");
    // log ruler from 0.1 um to 1 km
    const lx = C3.X(x0, w, -1, 9), yR = 190; s += `<line x1="${x0}" x2="${x0 + w}" y1="${yR}" y2="${yR}" stroke="var(--p)"/>`;
    [["0.1 µm", -1], ["1 µm", 0], ["10 µm", 1], ["100 µm", 2], ["1 mm", 3], ["1 cm", 4], ["10 cm", 5], ["1 m", 6], ["10 m", 7], ["100 m", 8], ["1 km", 9]].forEach(([t, e]) => { s += `<line x1="${lx(e)}" x2="${lx(e)}" y1="${yR}" y2="${yR + 5}" stroke="var(--p)"/>` + tx(lx(e), yR + 18, t, "middle"); });
    [["waveguide width", -0.3], ["LED chip", 1.3], ["photonic die", 4], ["rack", 6.3], ["data centre link", 8.3]].forEach(([t, e], i) => { s += `<line x1="${lx(e)}" x2="${lx(e)}" y1="${yR - 4}" y2="${yR - 22 - 12 * (i % 2)}" stroke="${PB}"/>` + tx(lx(e), yR - 26 - 12 * (i % 2), t, "middle"); });
    const le = Math.log10(Lc); s += `<rect x="${x0}" y="${yR + 26}" width="${Math.max(2, lx(Math.min(9, le)) - x0)}" height="12" fill="${PC}" fill-opacity="0.7"/>` + tx(Math.min(560, lx(Math.min(9, le)) + 6), yR + 37, "L_c");
    fig.innerHTML = svg(yR + 48, s);
    const fmtL = v => v < 1000 ? f2(v, 1) + " µm" : v < 1e6 ? f2(v / 1000, 2) + " mm" : f2(v / 1e6, 1) + " m";
    $("ro").innerHTML = OPT.ro([["Δν", dnu > 1e12 ? f2(dnu / 1e12, 1) + " THz" : dnu > 1e9 ? f2(dnu / 1e9, 1) + " GHz" : f2(dnu / 1e6, 1) + " MHz"], ["τ_c", 1 / dnu > 1e-9 ? f2(1e9 / dnu, 0) + " ns" : 1 / dnu > 1e-12 ? f2(1e12 / dnu, 1) + " ps" : f2(1e15 / dnu, 1) + " fs"], ["L_c ≈ λ²/Δλ", fmtL(Lc)]]);
  };
  u();
}},

{s: "3. Visibility", t: "Fringe visibility and the Wiener Khinchin theorem",
intu: String.raw`Split a beam in two, delay one copy by a path difference \(\Delta\), and recombine, as in a Michelson interferometer. Every wavelength in the spectrum makes its own fringe pattern. They line up at zero delay and drift apart as the delay grows, so the fringes wash out. The envelope of the fringes is the Fourier transform of the spectrum. Drag the spectral width and the delay. The red curve is computed by summing 300 separate wavelengths. The dashed envelope is the closed form for a Gaussian spectrum.`,
eq: String.raw`\[ I(\Delta) = 2\int S(\nu)\left[1 + \cos\frac{2\pi\nu\Delta}{c}\right] d\nu, \qquad \mathcal{V}(\Delta) = |g(\Delta/c)|, \qquad g(\tau) = \frac{\int S(\nu)\, e^{i 2\pi\nu\tau} d\nu}{\int S(\nu)\, d\nu} \]\[ \text{Gaussian: } \mathcal{V}(\Delta) = \exp\!\left[-\frac{(\pi\,\Delta\,\Delta\lambda/\lambda^2)^2}{4\ln 2}\right] \]`,
sym: [[String.raw`\(S(\nu)\)`, "power spectral density of the source"], [String.raw`\(\Delta\)`, "path difference between the two arms"], [String.raw`\(\mathcal{V}\)`, "fringe visibility, (Imax − Imin)/(Imax + Imin)"], [String.raw`\(g(\tau)\)`, "complex degree of temporal coherence"], [String.raw`\(\Delta\lambda\)`, "FWHM of the spectrum"]],
how: ["Each frequency in the source is coherent only with itself, so different frequencies add in power.", "Each one gives the two-beam pattern of card 1 with phase 2πνΔ/c.", "Summing over the spectrum turns the cosine into the Fourier transform of S. That is the Wiener Khinchin theorem.", String.raw`For a Gaussian spectrum the visibility falls to one half at \(\Delta = (2\ln 2/\pi)\,\lambda^2/\Delta\lambda \approx 0.44\,\lambda^2/\Delta\lambda\).`],
say: String.raw`The fringe visibility against delay is the magnitude of the Fourier transform of the normalized spectrum, so a wider spectrum washes out the fringes at a shorter delay.`,
num: String.raw`850 nm LED, \(\Delta\lambda = 40\) nm: visibility one half at 8 µm and below 5 percent at 18 µm. This is how optical coherence tomography gets its micrometre depth resolution from a broadband source.`,
r(fig, ctl) {
  ctl.innerHTML = sl("dl", "Spectral FWHM Δλ (nm)", 5, 100, 1, 40) + sl("D", "Path difference Δ (µm)", 0, 60, 0.1, 8) + `<div id="ro"></div>`;
  const lam = 0.85;
  const u = () => {
    const dl = +$("dl").value / 1000, D0 = +$("D").value; $("dlv").textContent = (dl * 1000).toFixed(0) + " nm"; $("Dv").textContent = D0.toFixed(1) + " µm";
    const s0 = 1 / lam, dsg = dl / (lam * lam), sig = dsg / (2 * Math.sqrt(2 * Math.log(2))), M = 300;
    const ks = range(s0 - 4 * sig, s0 + 4 * sig, M), wts = ks.map(k => Math.exp(-((k - s0) ** 2) / (2 * sig * sig))), W = wts.reduce((a, b) => a + b, 0);
    const Ival = D => ks.reduce((a, k, i) => a + wts[i] * (1 + Math.cos(2 * Math.PI * k * D)), 0) / W;
    const L = 60, xs = range(0, L, 1500), x0 = 70, y0 = 30, w = 540, h = 160;
    let s = C3.frame(x0, y0, w, h, 0, L, 0, 2, [0, 15, 30, 45, 60], [0, 1, 2], "path difference Δ (µm)", "I / I_single", v => v.toFixed(0), v => v.toFixed(0));
    s += plot(x0, y0, w, h, xs, xs.map(Ival), 0, L, 0, 2, PC, 0.9);
    const env = D => Math.exp(-Math.pow(Math.PI * D * dl / (lam * lam), 2) / (4 * Math.log(2)));
    s += plot(x0, y0, w, h, xs, xs.map(D => 1 + env(D)), 0, L, 0, 2, "var(--p)", 1.5, "5 4") + plot(x0, y0, w, h, xs, xs.map(D => 1 - env(D)), 0, L, 0, 2, "var(--p)", 1.5, "5 4");
    const X = C3.X(x0, w, 0, L); s += `<line x1="${X(D0)}" x2="${X(D0)}" y1="${y0}" y2="${y0 + h}" stroke="${PT}" stroke-width="2"/>`;
    fig.innerHTML = svg(y0 + h + 42, s);
    $("ro").innerHTML = OPT.ro([["visibility at Δ", f2(env(D0), 3)], ["half visibility at", f2(2 * Math.log(2) / Math.PI * lam * lam / dl, 1) + " µm"], ["λ²/Δλ", f2(lam * lam / dl, 1) + " µm"]]);
  };
  $("dl").oninput = u; $("D").oninput = u; u();
}},

{s: "4. Spatial coherence", t: "Spatial coherence: the size of the source sets it",
intu: String.raw`Now ask whether two points side by side across a beam have related phases. Put two pinholes a distance \(d\) apart and look for Young's fringes. A point source gives perfect fringes at any separation. An extended source is a crowd of independent emitters, each making its own fringe pattern shifted a little, and they wash out once the pinholes are far enough apart. The van Cittert Zernike theorem says the answer is the Fourier transform of the source's brightness, seen from where you stand. Drag the angular size of the source and the pinhole separation. When the curve goes negative the fringes come back with bright and dark swapped.`,
eq: String.raw`\[ \mu(d) = \frac{2 J_1(u)}{u}, \qquad u = \frac{2\pi\,\alpha\, d}{\lambda}, \qquad d_c = 0.61\,\frac{\lambda}{\alpha}, \qquad A_c \approx \frac{\lambda^2}{\Omega_s} \]`,
sym: [[String.raw`\(\mu(d)\)`, "complex degree of spatial coherence between two points a distance d apart"], [String.raw`\(\alpha\)`, "angular radius of a uniform disk source seen from the pinholes"], [String.raw`\(J_1\)`, "Bessel function of the first kind, order 1"], [String.raw`\(d_c\)`, "separation at which μ first reaches zero, the coherence width"], [String.raw`\(A_c, \Omega_s\)`, "coherence area and the solid angle of the source"]],
how: ["Each source point gives fringes, shifted in proportion to its angle.", "The points are mutually incoherent, so their fringe patterns add in power.", "Summing shifted cosines over the source turns into a Fourier transform of the source's brightness, here a disk, which gives the Airy form 2J1(u)/u.", "The coherence area is the wavelength squared divided by the source's solid angle. Remember this, it is étendue in disguise."],
say: String.raw`By van Cittert Zernike, light from an incoherent source of angular size alpha is spatially coherent over about 0.61 lambda over alpha, so a small or distant source looks coherent.`,
num: String.raw`The Sun (\(\alpha = 4.65\) mrad) at 550 nm: \(d_c = 72\) µm. A 20 µm wide LED viewed from 1 mm (\(\alpha = 10\) mrad) at 850 nm: 52 µm. Right at the LED surface the light is coherent over only about half a wavelength.`,
r(fig, ctl) {
  ctl.innerHTML = sl("a", "Source angular radius α (mrad)", 0.5, 10, 0.05, 4.65) + sl("d", "Pinhole separation d (µm)", 0, 200, 1, 40) + `<div id="ro"></div>`;
  const lam = 0.55;
  const u = () => {
    const a = +$("a").value / 1000, d = +$("d").value; $("av").textContent = (a * 1000).toFixed(2) + " mrad"; $("dv").textContent = d + " µm";
    const mu = dd => OPT.airy(2 * Math.PI * a * dd / lam), xs = range(0, 200, 401), x0 = 70, y0 = 30, w = 540, h = 130;
    let s = C3.frame(x0, y0, w, h, 0, 200, -0.2, 1, [0, 50, 100, 150, 200], [0, 0.5, 1], "pinhole separation d (µm)", "μ(d)", v => v.toFixed(0), v => v.toFixed(1));
    const Y = C3.Y(y0, h, -0.2, 1), X = C3.X(x0, w, 0, 200);
    s += `<line x1="${x0}" x2="${x0 + w}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--b)"/>` + plot(x0, y0, w, h, xs, xs.map(mu), 0, 200, -0.2, 1, PC, 2.5);
    const m = mu(d); s += `<circle cx="${X(d)}" cy="${Y(m)}" r="6" fill="${PT}"/>`;
    // fringe stripe
    const fy = y0 + h + 50; for (let i = 0; i < 270; i++) { const x = i / 270, I = (1 + m * Math.cos(2 * Math.PI * x * 8)) / 2; s += `<rect x="${(x0 + i * 2).toFixed(0)}" y="${fy}" width="2.2" height="30" fill="${PC}" fill-opacity="${(0.05 + 0.9 * I).toFixed(3)}"/>`; }
    s += tx(x0, fy + 46, "Young's fringes behind the two pinholes");
    fig.innerHTML = svg(fy + 54, s);
    $("ro").innerHTML = OPT.ro([["μ(d)", f2(m, 3)], ["fringe visibility", f2(Math.abs(m), 3)], ["coherence width d_c", f2(0.61 * lam / a, 1) + " µm"]]);
  };
  $("a").oninput = u; $("d").oninput = u; u();
}},

{s: "5. One mode out of many", t: "Why a single-mode waveguide takes so little LED light",
intu: String.raw`Any field on the facet can be written as a sum of modes, and a single-mode waveguide keeps only the part that looks like its own mode. A laser beam can be shaped into exactly that mode, so with a good lens almost all of it goes in. An LED's light is a crowd of mutually incoherent modes, each carrying a share of the power. The waveguide picks out one of them and the others are lost, however clever the lens. Drag the number of modes the source fills. The highlighted square is the one the waveguide accepts. Counting those modes is what étendue does in the next lesson.`,
eq: String.raw`\[ \eta = \frac{\sum_m p_m\, |\langle \psi | \phi_m\rangle|^2}{\sum_m p_m}, \qquad \sum_m |\langle\psi|\phi_m\rangle|^2 \le 1 \quad\Longrightarrow\quad \eta \le \frac{1}{M}\ \text{ for } M \text{ equally bright modes} \]`,
sym: [[String.raw`\(\phi_m\)`, "mutually incoherent modes of the source, normalized and orthogonal"], [String.raw`\(p_m\)`, "power in mode m"], [String.raw`\(\psi\)`, "normalized mode of the waveguide"], [String.raw`\(\langle\psi|\phi_m\rangle\)`, "overlap integral of the two fields, as in FDTD Lesson 6.3"], [String.raw`\(M\)`, "number of source modes that carry equal power"]],
how: ["Each source mode is coherent with itself, so its coupling is the usual squared overlap.", "Different modes are incoherent, so their coupled powers add.", String.raw`Because the \(\phi_m\) form an orthonormal set, the squared overlaps of \(\psi\) with them add up to at most 1.`, String.raw`If all \(M\) modes carry the same power, the best case puts all of \(\psi\) on one of them and \(\eta = 1/M\). No passive lens can change this, because a lossless lens only rotates the set of modes.`],
say: String.raw`An incoherent source spreads its power over M mutually incoherent modes and a single-mode waveguide can collect at most one of them, so the efficiency is at most 1 over M.`,
num: "Laser in a single transverse mode: M about 1, efficiency limited only by aberrations and Fresnel loss. An LED with M = 100: at most 1 percent, 20 dB. M = 1000: 30 dB.",
r(fig, ctl) {
  ctl.innerHTML = sl("M", "Source modes M (log scale)", 0, 3, 0.01, 2) + `<div id="ro"></div>`;
  const u = () => {
    const M = Math.max(1, Math.round(Math.pow(10, +$("M").value))); $("Mv").textContent = M;
    const show = Math.min(M, 400), cols = Math.ceil(Math.sqrt(show * 2.4)), cs = Math.min(28, 560 / cols), rows = Math.ceil(show / cols);
    let s = tx(340, 18, M > 400 ? `first 400 of ${M} modes shown` : `${M} equally bright incoherent modes`, "middle", "th");
    for (let i = 0; i < show; i++) { const x = 60 + (i % cols) * cs, y = 30 + Math.floor(i / cols) * cs; s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cs - 2).toFixed(1)}" height="${(cs - 2).toFixed(1)}" fill="${i === 0 ? PT : PA}" fill-opacity="${i === 0 ? 1 : 0.35}"/>`; }
    const y1 = 40 + rows * cs; s += C3.legend(60, y1 + 14, [["accepted by the single-mode waveguide", PT], ["lost", PA]]);
    fig.innerHTML = svg(y1 + 24, s);
    $("ro").innerHTML = OPT.ro([["best efficiency 1/M", f2(100 / M, M > 100 ? 2 : 1) + " %"], ["loss", f2(10 * Math.log10(M), 1) + " dB"]]);
  };
  $("M").oninput = u; u();
}},

{s: "6. Incoherent in FDTD", t: "Building incoherent emission from coherent FDTD runs",
intu: String.raw`FDTD solves Maxwell's equations for one coherent field. Put many dipoles in one run and they all start in phase, so they interfere like an antenna array, which no LED does. The correct recipe is to run each emitter by itself and add the powers. The picture shows why. Twenty point emitters sit at random positions. One run with random phases gives a far field full of speckle (orange). Averaging over many runs with fresh random phases (red) converges to the plain sum of powers (dashed), but slowly, with the speckle falling only as one over the square root of the number of runs. Running each emitter separately gets the exact answer in N runs, and for a dipole you also need its three orientations.`,
eq: String.raw`\[ \Big\langle \Big|\sum_j a_j e^{i\varphi_j}\Big|^2 \Big\rangle_{\varphi} = \sum_j |a_j|^2, \qquad C_K = \frac{\mathrm{std}(I)}{\mathrm{mean}(I)} \approx \frac{1}{\sqrt{K}} \]`,
sym: [[String.raw`\(a_j\)`, "field of emitter j at the observation point, from its own run"], [String.raw`\(\varphi_j\)`, "random phase of emitter j"], [String.raw`\(K\)`, "number of random phase runs averaged"], [String.raw`\(C_K\)`, "speckle contrast after K runs"]],
how: ["Expand the square. The diagonal terms are the separate powers. The off-diagonal terms carry cos(φj − φk).", "Averaged over independent random phases, every off-diagonal term vanishes.", "So the exact incoherent answer is the sum of single-emitter powers. Run each emitter (and each of the three dipole orientations) once and add the flux or mode power.", "Random phase averaging reaches the same answer only statistically, with error falling as one over the square root of K."],
say: String.raw`FDTD is coherent, so incoherent emission is modelled by running each dipole and orientation separately and adding the powers, never the fields.`,
num: "20 emitters, 1 random phase run: speckle contrast near 1. 100 runs: about 0.1. Separate runs: exact after 20 runs, or 60 with three orientations. A Tidy3D Batch runs them in parallel.",
note: `The script below puts 10 random dipole positions with 3 orientations each in a strip waveguide, runs them as one Batch, and adds powers. ${PIC.code(TD)}`,
r(fig, ctl) {
  ctl.innerHTML = sl("N", "Emitters N", 2, 50, 1, 20) + sl("K", "Random phase runs K", 1, 200, 1, 10) + btns([["new", "New random draw"]], "b") + `<div id="ro"></div>`;
  let seed = 11; ctl.querySelector("button[data-b]").onclick = () => { seed++; u(); };
  const lam = 0.85, k = 2 * Math.PI / lam;
  const u = () => {
    const N = +$("N").value, K = +$("K").value; $("Nv").textContent = N; $("Kv").textContent = K;
    const rnd = OPT.rng(seed), xs = Array.from({ length: N }, () => (rnd() - 0.5) * 5), th = range(-90, 90, 241), sn = th.map(t => Math.sin(t * Math.PI / 180));
    const one = new Float64Array(th.length), avg = new Float64Array(th.length);
    for (let r = 0; r < K; r++) { const ph = xs.map(() => 2 * Math.PI * rnd()); for (let i = 0; i < th.length; i++) { let re = 0, im = 0; for (let j = 0; j < N; j++) { const a = k * xs[j] * sn[i] + ph[j]; re += Math.cos(a); im += Math.sin(a); } const I = (re * re + im * im) / N; avg[i] += I / K; if (r === 0) one[i] = I; } }
    const x0 = 70, y0 = 30, w = 540, h = 170, ymax = 4;
    let s = C3.frame(x0, y0, w, h, -90, 90, 0, ymax, [-90, -45, 0, 45, 90], [0, 1, 2, 3, 4], "far field angle (degrees)", "I / incoherent sum", v => v.toFixed(0), v => v.toFixed(0));
    s += plot(x0, y0, w, h, th, Array.from(one), -90, 90, 0, ymax, PA, 1.2) + plot(x0, y0, w, h, th, Array.from(avg), -90, 90, 0, ymax, PC, 2.4);
    const Y = C3.Y(y0, h, 0, ymax); s += `<line x1="${x0}" x2="${x0 + w}" y1="${Y(1)}" y2="${Y(1)}" stroke="var(--p)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
    s += C3.legend(x0 + 10, y0 + 16, [["one run", PA], [`average of ${K}`, PC], ["sum of powers", "var(--p)", "5 4"]]);
    fig.innerHTML = svg(y0 + h + 42, s);
    const mean = avg.reduce((a, b) => a + b, 0) / avg.length, sd = Math.sqrt(avg.reduce((a, b) => a + (b - mean) ** 2, 0) / avg.length);
    $("ro").innerHTML = OPT.ro([["speckle contrast", f2(sd / mean, 2)], ["1/√K", f2(1 / Math.sqrt(K), 2)], ["exact with separate runs", `${N} runs (${3 * N} with orientations)`]]);
  };
  $("N").oninput = u; $("K").oninput = u; u();
}}
],
summary: String.raw`Coherent waves add as fields, incoherent ones as powers, and the difference is the cross term \(2\sqrt{I_1I_2}\cos\Delta\varphi\), which averages away when the relative phase is random. The coherence time is about one over the spectral width, so the coherence length is \(\lambda^2/\Delta\lambda\): tens of micrometres for an LED, hundreds of metres for a narrow laser. Fringe visibility against delay is the Fourier transform of the spectrum. Spatial coherence comes from the source size, with a coherence width of \(0.61\lambda/\alpha\). An LED fills many mutually incoherent modes and a single-mode waveguide accepts at most one of them, so the efficiency is at most \(1/M\). In FDTD, incoherent emission is the sum of powers from separate dipole runs.`,
sheet: [
[String.raw`\[ \langle I\rangle = I_1 + I_2 + 2\sqrt{I_1I_2}\,\langle\cos\Delta\varphi\rangle \]`, "Two-beam interference"],
[String.raw`\[ \tau_c \approx 1/\Delta\nu, \quad L_c \approx \lambda^2/\Delta\lambda \]`, "Coherence time and length"],
[String.raw`\[ \mathcal{V}(\Delta) = |g(\Delta/c)|, \quad g(\tau) = \frac{\int S(\nu)e^{i2\pi\nu\tau}d\nu}{\int S(\nu)d\nu} \]`, "Wiener Khinchin: visibility from the spectrum"],
[String.raw`\[ \mu(d) = \frac{2J_1(u)}{u}, \ u = \frac{2\pi\alpha d}{\lambda}, \quad d_c = 0.61\lambda/\alpha \]`, "Van Cittert Zernike for a disk source"],
[String.raw`\[ \eta \le 1/M \]`, "Single-mode coupling of M equally bright incoherent modes"],
[String.raw`\[ P_{\mathrm{incoh}} = \sum_j P_j \ \text{(separate runs)} \]`, "Incoherent emission in FDTD"]],
consts: String.raw`\(c = 3\times10^{8}\) m/s. LED 850 nm with 40 nm FWHM, Fabry Perot laser 1 nm, DFB laser 1 MHz. Sun angular radius 4.65 mrad.`,
teach: [
  "Write I = I1 + I2 + 2√(I1I2) cos Δφ and circle the cross term.",
  "Say: random phase, cross term averages to zero, powers add.",
  "Write L_c ≈ λ²/Δλ and do the LED number, 18 µm.",
  "Draw two pinholes under a wide source and say: bigger source, smaller coherence width, 0.61 λ/α.",
  "Draw a grid of M boxes, shade one, and write η ≤ 1/M for a single-mode waveguide.",
  "Finish: in FDTD, run each dipole alone and add powers."
],
qa: [
  ["Is any light fully coherent or fully incoherent?", "No. Real light is partially coherent. The useful question is whether the coherence time and area are long and large compared with the delays and apertures in your setup."],
  ["Why can a lens not beat the 1/M limit?", "A lossless lens maps orthonormal modes to orthonormal modes. It can rotate which mode lands on the waveguide, but the total overlap of the waveguide mode with all source modes stays at most one, so it still collects at most one mode's worth of power."],
  ["Does the 1/M limit mean LEDs are useless for links?", "No. It says to make M small, by making the emitter small and its emission directional, or to use a multimode waveguide that accepts many modes. Both are active research directions."],
  ["Why three orientations per dipole in FDTD?", "A spontaneous emitter in a bulk semiconductor has no preferred dipole direction. Three orthogonal dipoles, run separately and added in power, are equivalent to an isotropic average."]
],
mistakes: [
  "Putting many dipoles in one FDTD run and calling it an LED.",
  "Adding fields from separate incoherent runs instead of powers.",
  "Using the coherence length in vacuum inside a high index material without dividing by the group index.",
  "Treating an LED as a single Gaussian beam when computing its coupling into a waveguide."
],
sources: ["B. E. A. Saleh and M. C. Teich, Fundamentals of Photonics, 2nd ed. (Wiley, 2007), Ch. 12 (statistical optics)", "J. W. Goodman, Statistical Optics, 2nd ed. (Wiley, 2015), Ch. 5 (coherence of optical waves) and the van Cittert Zernike theorem", "M. Born and E. Wolf, Principles of Optics, 7th ed. (Cambridge, 1999), Ch. 10", "Tidy3D documentation: PointDipole, ModeMonitor, FluxMonitor, web.Batch", "FDTD shelf Lesson 6.3 (overlap integrals)"]
});
})();
