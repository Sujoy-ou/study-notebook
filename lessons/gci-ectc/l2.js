(function () {
/* Glass core lecture 2: how a femtosecond laser writes a waveguide. Simple closed form models, computed live. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l2", title: "How a femtosecond laser writes a waveguide inside glass", short: "2. Femtosecond laser writing",
labels: { note: "Check yourself" },
big: String.raw`Glass is transparent to the writing laser, so how does the laser change it at all, and only at the focus 550 µm below the surface? The answer is nonlinear absorption. One photon of about 1.2 to 1.5 eV cannot lift an electron across a bandgap of several eV, but at 10^13 W/cm² several photons can be absorbed at once, and the rate rises as a high power of the intensity, so only the focal volume absorbs. Then come three questions that decide the waveguide's shape and quality: how big is the focus, how much heat piles up from one pulse to the next, and how much does refraction at the glass surface smear the focus as you write deeper. This lecture answers each with the paper's numbers: 300 fs, 200 kHz, 1.65 µJ, 1 mm/s, an NA 0.26 objective and a 4.73 mm beam.`,
bridge: String.raw`The focusing here uses the Gaussian beam rules of PIC Part 5 Lesson 1. The physics of femtosecond writing follows Gattass and Mazur (2008), Eaton et al. (2005) on heat accumulation and the paper's own Section I. The writing wavelength is not stated in the paper, so the cards let you switch between 800 nm (Ti:sapphire, which the paper names) and 1030 nm (Yb, typical of 300 fs at 200 kHz). The 20 mm focal length is my inference from a Mitutoyo NA 0.26 objective with a 30.5 mm working distance, the 10x near infrared model. Thermal constants are typical borosilicate values, not Eagle XG data sheet values.`,
cards: [

{s: "1. The focus", t: "How big is the writing focus?",
intu: String.raw`The objective is rated NA 0.26, but that is the cone it could make if its back aperture were filled. A 4.73 mm beam into a lens of about 20 mm focal length fills less than half of it, so the real cone is closer to NA 0.12. A slower cone means a bigger spot and a much longer focus, because the Rayleigh range grows as the square of the waist. Inside glass the focus is also stretched by the index. Drag the beam diameter and switch the wavelength. The readout gives the waist, the Rayleigh range in glass, and their ratio, which is the aspect ratio of the focal volume before any nonlinear effect.`,
eq: String.raw`\[ \mathrm{NA}_{\mathrm{eff}} \approx \frac{D/2}{f}, \qquad w_0 = \frac{\lambda f}{\pi (D/2)} = \frac{\lambda}{\pi\,\mathrm{NA}_{\mathrm{eff}}}, \qquad z_R^{\mathrm{glass}} = \frac{\pi n w_0^2}{\lambda}, \qquad \frac{z_R}{w_0} = \frac{n}{\mathrm{NA}_{\mathrm{eff}}} \]`,
sym: [[String.raw`\(D\)`, "1/e² diameter of the collimated writing beam, 4.73 mm in the paper"], [String.raw`\(f\)`, "objective focal length, about 20 mm"], [String.raw`\(w_0\)`, "focal waist radius"], [String.raw`\(z_R^{\mathrm{glass}}\)`, "Rayleigh range inside glass of index n"], [String.raw`\(\mathrm{NA}_{\mathrm{eff}}\)`, "the cone the beam actually fills"]],
how: [String.raw`A collimated Gaussian of radius \(W\) focuses to \(w_0 = \lambda f/(\pi W)\) (PIC Part 5 Lesson 1, card 3).`, String.raw`Inside a medium the wavelength is \(\lambda/n\) but the cone angle is also smaller by n, so the waist is unchanged to first order while \(z_R = \pi n w_0^2/\lambda\) grows by n.`, String.raw`Dividing gives \(z_R/w_0 = \pi n w_0/\lambda = n/\mathrm{NA}_{\mathrm{eff}}\). A slow cone gives a long, thin focus.`],
say: String.raw`An underfilled NA 0.26 objective behaves like NA 0.12, which gives a waist of about 2 to 3 micrometres and a focus about 13 times longer than it is wide inside the glass.`,
num: String.raw`\(D = 4.73\) mm, \(f = 20\) mm: \(\mathrm{NA}_{\mathrm{eff}} = 0.118\). At 800 nm \(w_0 = 2.15\) µm and \(z_R = 27\) µm in glass. At 1030 nm \(w_0 = 2.77\) µm and \(z_R = 35\) µm. Filling the pupil to NA 0.26 would give \(w_0 \approx 1\) µm at 800 nm.`,
note: String.raw`The paper says the elongation could reach about 1 to 4. The linear focus here is about 1 to 13. Write down two physical effects that could make the written core much rounder than the focus.`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Beam diameter D (mm)", 1, 10.4, 0.01, 4.73) + btns([["0.8", "800 nm"], ["1.03", "1030 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.8; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.8");
  const u = () => {
    const D = +$("D").value, f = 20e3, n = GW.N2; $("Dv").textContent = D.toFixed(2) + " mm";
    const W = D * 500, NA = Math.sin(Math.atan(W / f)), w0 = lam * f / (Math.PI * W), zR = Math.PI * n * w0 * w0 / lam;
    let s = `<rect x="40" y="40" width="200" height="150" fill="none" stroke="var(--b)"/>` + tx(140, 32, "objective pupil, 10.4 mm", "middle");
    const pr = 70, cx = 140, cy = 115; s += `<circle cx="${cx}" cy="${cy}" r="${pr}" fill="none" stroke="${PB}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${pr * D / 10.4}" fill="${PC}" fill-opacity="0.25" stroke="${PC}"/>` + tx(cx, cy + 4, `beam ${D.toFixed(2)} mm`, "middle");
    const x0 = 300, sc = 160 / 80, yc = 115; // 80 µm tall window
    const zs = range(-40, 40, 161), ws = zs.map(z => w0 * Math.sqrt(1 + (z / zR) ** 2));
    let d = "M" + zs.map((z, i) => `${(x0 + 160 + ws[i] * sc * 4).toFixed(1)} ${(yc + z * sc).toFixed(1)}`).join(" L") + " L" + zs.slice().reverse().map((z, i) => `${(x0 + 160 - ws[ws.length - 1 - i] * sc * 4).toFixed(1)} ${(yc + z * sc).toFixed(1)}`).join(" L") + "Z";
    s += `<rect x="${x0}" y="35" width="320" height="160" fill="${PB}" fill-opacity="0.06" stroke="var(--b)"/>` + tx(x0 + 160, 28, "focus in glass, beam travels down, 80 µm window", "middle");
    s += `<path d="${d}" fill="${PC}" fill-opacity="0.25" stroke="${PC}"/>` + `<line x1="${x0 + 60}" x2="${x0 + 60}" y1="${yc - zR * sc}" y2="${yc + zR * sc}" stroke="${PT}" stroke-width="3"/>` + tx(x0 + 54, yc + 4, "2 z_R", "end");
    s += tx(x0 + 160, 210, "width drawn 4 times larger than length", "middle");
    fig.innerHTML = svg(220, s);
    $("ro").innerHTML = GW.ro([["effective NA", f2(NA, 3)], ["waist w0", f2(w0, 2) + " µm"], ["z_R in glass", f2(zR, 1) + " µm"], ["length / width, 2z_R / 2w0", f2(zR / w0, 1)]]);
  };
  $("D").oninput = u; u();
}},

{s: "2. Nonlinear threshold", t: "Why only the focus changes, and why that does not make it round",
intu: String.raw`If the glass absorbed one photon at a time, every plane the beam crosses would absorb a little, and you could never write deep inside. With m photons absorbed at once, the rate goes as \(I^m\), so the energy deposited is confined to the brightest core of the focus. Treat it as a threshold: the glass changes wherever the peak intensity is above \(I_{\mathrm{th}}\). Drag the ratio of peak intensity to threshold. The modified zone shrinks across and along the beam, but the Gaussian falls off faster across than the Lorentzian does along the axis, so the zone is even more elongated than the linear focus. The threshold confines, it does not round.`,
eq: String.raw`\[ I(r, z) = \frac{I_0}{1 + z^2/z_R^2}\,\exp\!\left[\frac{-2r^2}{w_0^2 (1 + z^2/z_R^2)}\right], \qquad r_{\mathrm{mod}} = w_0\sqrt{\tfrac{1}{2}\ln\rho}, \qquad z_{\mathrm{mod}} = z_R\sqrt{\rho - 1}, \qquad \rho = \frac{I_0}{I_{\mathrm{th}}} \]`,
sym: [[String.raw`\(I_0\)`, "peak intensity at the centre of the focus"], [String.raw`\(I_{\mathrm{th}}\)`, "intensity at which the glass is permanently modified"], [String.raw`\(\rho\)`, "how far above threshold the pulse is"], [String.raw`\(r_{\mathrm{mod}}, z_{\mathrm{mod}}\)`, "half width and half length of the modified zone"]],
how: [String.raw`Set \(I(r, 0) = I_{\mathrm{th}}\) in the focal plane to get \(r_{\mathrm{mod}}\).`, String.raw`Set \(I(0, z) = I_{\mathrm{th}}\) on the axis to get \(z_{\mathrm{mod}}\).`, String.raw`The aspect ratio \(z_{\mathrm{mod}}/r_{\mathrm{mod}}\) tends to \(\sqrt{2}\,z_R/w_0\) just above threshold and grows from there.`, String.raw`A higher m makes the edge of the zone sharper, which matters for smoothness, not for the threshold shape.`],
say: String.raw`Multiphoton absorption confines the modification to the part of the focus above threshold, but a Gaussian focus has a longer bright region along the beam, so the cold modified zone is even more elongated than the focus.`,
num: String.raw`At 800 nm with \(w_0 = 2.15\) µm and \(z_R = 27\) µm, \(\rho = 2\): the modified zone is 2.5 µm wide and 54 µm long, an aspect ratio of 21. The paper measures a mode of only 9 by 13 µm, so something else has rounded the core.`,
note: String.raw`What is the smallest number of photons that must be absorbed together at 800 nm, and at 1030 nm, if the bandgap is 4 eV? Show your work.`,
r(fig, ctl) {
  ctl.innerHTML = sl("rho", "Peak over threshold ρ", 1.05, 8, 0.05, 2) + btns([["0.8", "800 nm"], ["1.03", "1030 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.8; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.8");
  const u = () => {
    const rho = +$("rho").value; $("rhov").textContent = rho.toFixed(2);
    const W = 2365, f = 20e3, w0 = lam * f / (Math.PI * W), zR = Math.PI * GW.N2 * w0 * w0 / lam, rm = w0 * Math.sqrt(0.5 * Math.log(rho)), zm = zR * Math.sqrt(rho - 1);
    const cx = 340, cy = 130, sx = 22, sz = 2.2; let s = "";
    const NX = 60, NZ = 50, R = 3 * w0, Z = 50;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const r = -R + 2 * R * (i + 0.5) / NX, z = -Z + 2 * Z * (j + 0.5) / NZ, q = 1 + (z / zR) ** 2, I = rho / q * Math.exp(-2 * r * r / (w0 * w0 * q)); s += `<rect x="${(cx + r * sx - R * sx / NX).toFixed(1)}" y="${(cy + z * sz - Z * sz / NZ).toFixed(1)}" width="${(2 * R * sx / NX + 0.4).toFixed(1)}" height="${(2 * Z * sz / NZ + 0.4).toFixed(1)}" fill="${I >= 1 ? PC : PB}" fill-opacity="${I >= 1 ? 0.75 : Math.min(0.6, I / rho * 0.6).toFixed(3)}"/>`; }
    s += tx(cx, 14, "intensity in the focal region, coral above threshold", "middle") + tx(cx + R * sx + 10, cy + 4, `±${f2(3 * w0, 1)} µm across`) + tx(cx, cy + Z * sz + 18, "±50 µm along the beam (vertical), widths stretched 10x", "middle");
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = GW.ro([["modified width 2r", f2(2 * rm, 2) + " µm"], ["modified length 2z", f2(2 * zm, 1) + " µm"], ["aspect ratio", f2(zm / rm, 1)], ["linear focus z_R / w0", f2(zR / w0, 1)]]);
  };
  $("rho").oninput = u; u();
}},

{s: "3. Intensity regime", t: "Fluence, intensity, Keldysh parameter and self-focusing",
intu: String.raw`Put the paper's pulse into numbers. 1.65 µJ in 300 fs on a spot a few micrometres wide gives a peak fluence of tens of J/cm² and an intensity near \(10^{14}\) W/cm². Two dimensionless numbers tell you what happens next. The Keldysh parameter says whether electrons cross the gap by absorbing photons (\(\gamma \gg 1\)) or by tunnelling through a bent band (\(\gamma \ll 1\)). Near 1, both act. The ratio of peak power to the critical power for self-focusing says whether the beam collapses on its own before the focus. Above 1, the beam self-focuses and filaments, which is one of the distortions the paper lists. Then comes the process window: just above threshold you get a smooth positive index change (Type I), higher you get nanogratings (Type II), and higher still cracks and voids (Type III), the dark lines the paper describes.`,
eq: String.raw`\[ F_0 = \frac{2E_p}{\pi w_0^2}, \quad I_0 \approx 0.94\,\frac{F_0}{\tau}, \quad \gamma = \frac{\omega\sqrt{m_e E_g}}{e\,\mathcal{E}_0}, \quad I_0 = \tfrac12 n c\varepsilon_0 \mathcal{E}_0^2, \quad P_{\mathrm{cr}} = \frac{3.77\,\lambda^2}{8\pi n_0 n_2} \]`,
sym: [[String.raw`\(E_p, \tau\)`, "pulse energy and FWHM duration"], [String.raw`\(F_0, I_0\)`, "peak fluence and peak intensity of a Gaussian beam and pulse"], [String.raw`\(\gamma\)`, "Keldysh parameter"], [String.raw`\(E_g\)`, "bandgap of the glass"], [String.raw`\(\mathcal{E}_0\)`, "peak optical field"], [String.raw`\(n_2\)`, "nonlinear index, about 3.5×10⁻²⁰ m²/W for silica-like glass"], [String.raw`\(P_{\mathrm{cr}}\)`, "critical power for self-focusing"]],
how: [String.raw`A Gaussian spot of energy \(E_p\) has peak fluence \(2E_p/(\pi w_0^2)\). A Gaussian pulse of FWHM \(\tau\) has peak power \(0.94E_p/\tau\).`, String.raw`Keldysh compared the tunnelling time through the barrier with the optical period. \(\gamma\) is their ratio.`, String.raw`Self-focusing: the Kerr effect \(n = n_0 + n_2 I\) makes a lens that beats diffraction when the power exceeds \(P_{\mathrm{cr}}\), whatever the beam size.`],
say: String.raw`At the paper's settings the peak intensity is near 10 to the 14 watts per square centimetre, the Keldysh parameter is near one so multiphoton and tunnelling ionization both act, and the peak power is above the self-focusing threshold.`,
num: String.raw`800 nm, \(w_0 = 2.15\) µm: \(F_0 = 23\) J/cm², \(I_0 = 7\times10^{13}\) W/cm², peak power 5.2 MW, \(P_{\mathrm{cr}} \approx 1.8\) MW. At 1030 nm: 14 J/cm², \(4\times10^{13}\) W/cm², \(P_{\mathrm{cr}} \approx 3.0\) MW. With \(E_g = 4.5\) eV, \(\gamma \approx 0.6\) at both.`,
note: String.raw`The peak power is above \(P_{\mathrm{cr}}\). Why can the writing still work instead of the beam collapsing into a filament? Think about how long the pulse is compared with the time it takes to reach the focus, and what the plasma does.`,
r(fig, ctl) {
  ctl.innerHTML = sl("E", "Pulse energy (µJ)", 0.1, 5, 0.05, 1.65) + sl("tau", "Pulse duration (fs)", 50, 1000, 10, 300) + sl("Eg", "Bandgap (eV)", 3, 9, 0.1, 4.5) + btns([["0.8", "800 nm"], ["1.03", "1030 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 0.8; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "0.8");
  const u = () => {
    const E = +$("E").value, tau = +$("tau").value, Eg = +$("Eg").value; $("Ev").textContent = E.toFixed(2) + " µJ"; $("tauv").textContent = tau + " fs"; $("Egv").textContent = Eg.toFixed(1) + " eV";
    const w0 = lam * 20e3 / (Math.PI * 2365) * 1e-4, F0 = 2 * E * 1e-6 / (Math.PI * w0 * w0), I0 = 0.94 * F0 / (tau * 1e-15), P = 0.94 * E * 1e-6 / (tau * 1e-15);
    const Ef = Math.sqrt(2 * I0 * 1e4 / (GW.N2 * 3e8 * 8.854e-12)), om = 2 * Math.PI * 3e8 / (lam * 1e-6), gam = om * Math.sqrt(9.109e-31 * Eg * 1.602e-19) / (1.602e-19 * Ef);
    const Pcr = 3.77 * (lam * 1e-6) ** 2 / (8 * Math.PI * GW.N2 * 3.5e-20), hv = 1.2398 / lam, m = Math.ceil(Eg / hv);
    const x0 = 70, y0 = 30, w = 540, h = 60, X = v => x0 + (Math.log10(v) + 1) / 3 * w;
    let s = tx(x0, 20, "Keldysh parameter γ (log)", null, "t") + `<rect x="${x0}" y="${y0}" width="${w / 3}" height="${h}" fill="${PP}" fill-opacity="0.15"/><rect x="${x0 + w / 3}" y="${y0}" width="${w / 3}" height="${h}" fill="${PA}" fill-opacity="0.15"/><rect x="${x0 + 2 * w / 3}" y="${y0}" width="${w / 3}" height="${h}" fill="${PB}" fill-opacity="0.15"/>`;
    s += tx(x0 + w / 6, y0 + 36, "tunnelling", "middle") + tx(x0 + w / 2, y0 + 36, "mixed", "middle") + tx(x0 + 5 * w / 6, y0 + 36, "multiphoton", "middle");
    s += `<line x1="${X(Math.min(Math.max(gam, 0.1), 100))}" x2="${X(Math.min(Math.max(gam, 0.1), 100))}" y1="${y0 - 4}" y2="${y0 + h + 4}" stroke="${PC}" stroke-width="3"/>` + tx(x0, y0 + h + 16, "0.1", "middle") + tx(x0 + w / 3, y0 + h + 16, "1", "middle") + tx(x0 + 2 * w / 3, y0 + h + 16, "10", "middle") + tx(x0 + w, y0 + h + 16, "100", "middle");
    const y1 = 150, Xp = v => x0 + Math.min(v, 5) / 5 * w;
    s += tx(x0, y1 - 10, "peak power over critical power for self-focusing", null, "t") + `<rect x="${x0}" y="${y1}" width="${w}" height="26" fill="none" stroke="var(--b)"/><rect x="${x0}" y="${y1}" width="${Xp(P / Pcr) - x0}" height="26" fill="${P > Pcr ? PC : PT}" fill-opacity="0.6"/>`;
    s += `<line x1="${Xp(1)}" x2="${Xp(1)}" y1="${y1 - 4}" y2="${y1 + 30}" stroke="var(--p)" stroke-dasharray="3 3"/>` + tx(Xp(1), y1 + 44, "P = P_cr", "middle") + tx(x0 + w, y1 + 44, "5", "middle");
    fig.innerHTML = svg(210, s);
    $("ro").innerHTML = GW.ro([["peak fluence", f2(F0, 1) + " J/cm²"], ["peak intensity", GW.sci(I0, 1) + " W/cm²"], ["Keldysh γ", f2(gam, 2)], ["photons to cross gap", m + " (" + f2(hv, 2) + " eV each)"], ["P / P_cr", f2(P / Pcr, 2)]]);
  };
  ["E", "tau", "Eg"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Heat accumulation", t: "Pulses per spot and heat that piles up",
intu: String.raw`At 1 mm/s and 200 kHz the focus moves only 5 nm between pulses, so each point of the line sees about a thousand pulses. Whether those pulses act one by one or add up depends on whether the heat from one pulse has left before the next arrives. The plot shows the temperature at the focus, in units of the jump from a single pulse, for a train of pulses. At low repetition rate it falls back to zero each time. At high rate it climbs to a steady baseline, the glass near the focus stays hot, melts and resolidifies over a region set by diffusion rather than by the optics, and that region is much rounder than the focus. Drag the rate and see where 200 kHz sits.`,
eq: String.raw`\[ N = \frac{2 w_0 f_{\mathrm{rep}}}{v}, \qquad \frac{T(t_k)}{\Delta T_1} = \sum_{j=0}^{k} \left(1 + \frac{8 D j}{w^2 f_{\mathrm{rep}}}\right)^{-3/2}, \qquad \tau_{\mathrm{th}} = \frac{w^2}{8D} \]`,
sym: [[String.raw`\(N\)`, "number of pulses that hit one point of the line"], [String.raw`\(f_{\mathrm{rep}}, v\)`, "repetition rate and scan speed"], [String.raw`\(\Delta T_1\)`, "temperature jump at the centre from one pulse"], [String.raw`\(D\)`, "thermal diffusivity, about 0.6 µm²/µs for borosilicate"], [String.raw`\(w\)`, "1/e² radius of the heated zone"], [String.raw`\(\tau_{\mathrm{th}}\)`, "time for the heat to spread over the zone"]],
how: [String.raw`A Gaussian heat spot \(e^{-2r^2/w^2}\) spreading in 3D keeps its shape, and its variance grows by \(2Dt\) per axis.`, String.raw`The centre temperature therefore falls as \((1 + 8Dt/w^2)^{-3/2}\).`, String.raw`Add one such decay for every earlier pulse. If the period \(1/f_{\mathrm{rep}}\) is long compared with \(\tau_{\mathrm{th}}\), the sum is about 1. If it is short, the sum grows large.`],
say: String.raw`Each point of the line sees about a thousand pulses, and at 200 kHz the period is a few thermal diffusion times, so the paper writes near the onset of heat accumulation.`,
num: String.raw`At 800 nm, \(w_0 = 2.15\) µm: \(N = 860\), \(\tau_{\mathrm{th}} = 0.93\) µs against a 5 µs period. The steady baseline is about 0.2 of a single jump at 200 kHz, and about 1.5 at 1 MHz. Eaton et al. saw the switch to thermal writing in borosilicate between a few hundred kHz and 1 MHz.`,
note: String.raw`If you doubled the scan speed but kept 200 kHz, what would change: the number of pulses per spot, the baseline temperature, or both? Explain.`,
r(fig, ctl) {
  ctl.innerHTML = sl("fr", "Repetition rate (kHz)", 10, 2000, 10, 200) + sl("w", "Heated radius w (µm)", 1, 5, 0.05, 2.15) + sl("v", "Scan speed (mm/s)", 0.1, 10, 0.1, 1) + `<div id="ro"></div>`;
  const D = 0.62;
  const u = () => {
    const fr = +$("fr").value, w = +$("w").value, v = +$("v").value; $("frv").textContent = fr + " kHz"; $("wv").textContent = w.toFixed(2) + " µm"; $("vv").textContent = v.toFixed(1) + " mm/s";
    const T = 1e3 / fr, tth = w * w / (8 * D), x0 = 70, y0 = 24, wd = 540, h = 180, tmax = 12 * T, n = Math.floor(tmax / T) + 1;
    const ts = range(0, tmax, 600), temp = ts.map(t => { let s = 0; for (let j = 0; j * T <= t; j++) s += Math.pow(1 + (t - j * T) / tth, -1.5); return s; });
    const ymax = Math.max(1.2, ...temp) * 1.05;
    let s = C3.frame(x0, y0, wd, h, 0, tmax, 0, ymax, range(0, tmax, 5), [0, ymax / 2, ymax], "time (µs), 12 pulse periods", "T / ΔT₁", v => v.toFixed(v < 10 ? 1 : 0), v => v.toFixed(1));
    s += plot(x0, y0, wd, h, ts, temp, 0, tmax, 0, ymax, PC, 2);
    let base = 0; for (let j = 1; j < 2000; j++) base += Math.pow(1 + j * T / tth, -1.5);
    s += `<line x1="${x0}" x2="${x0 + wd}" y1="${C3.Y(y0, h, 0, ymax)(base)}" y2="${C3.Y(y0, h, 0, ymax)(base)}" stroke="${PT}" stroke-dasharray="5 4"/>` + tx(x0 + wd - 4, C3.Y(y0, h, 0, ymax)(base) - 6, "steady baseline", "end");
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["pulses per spot N", f2(2 * w * 1e-3 * fr * 1e3 / v, 0)], ["pulse period", f2(T, 2) + " µs"], ["thermal time w²/8D", f2(tth, 2) + " µs"], ["baseline / single jump", f2(base, 2)]]);
  };
  ["fr", "w", "v"].forEach(i => $(i).oninput = u); u();
}},

{s: "5. Writing deeper", t: "Refraction at the surface: focal shift and spherical aberration",
intu: String.raw`The focus is formed in air and then crosses a flat air to glass surface. Refraction bends every ray toward the axis, so the focus lands deeper than the stage moved, by about the index. Worse, steep rays bend differently from shallow ones, so they no longer meet at one point. That spread grows linearly with depth. Drag the depth and the NA. Compare the axial spread with the depth of focus \(2z_R\). When the spread is a sizable part of \(2z_R\), the focus is visibly stretched and dimmer, so the same pulse energy writes a weaker, longer line. That is the depth dependence the paper reports in loss and elongation, and why the slit and adaptive optics fixes exist.`,
eq: String.raw`\[ \sin\theta_g = \frac{\sin\theta_a}{n}, \qquad z_{\mathrm{par}} = n\,d_s, \qquad z(\theta_a) = d_s\frac{\tan\theta_a}{\tan\theta_g}, \qquad \Delta z = z_{\mathrm{par}}\left(\frac{\cos\theta_g}{\cos\theta_a} - 1\right) \]`,
sym: [[String.raw`\(d_s\)`, "how far the stage moved the focus below the surface, measured in air"], [String.raw`\(z_{\mathrm{par}}\)`, "real depth of the paraxial focus inside the glass"], [String.raw`\(\theta_a, \theta_g\)`, "ray angle in air and in glass"], [String.raw`\(\Delta z\)`, "axial spread between the marginal and the paraxial focus"]],
how: [String.raw`A ray that would cross the axis at depth \(d_s\) in air meets the surface at height \(d_s\tan\theta_a\).`, String.raw`In glass it travels at \(\theta_g\), so it crosses the axis at \(d_s\tan\theta_a/\tan\theta_g\).`, String.raw`For small angles this is \(n d_s\). For the marginal ray it is deeper by the factor \(\cos\theta_g/\cos\theta_a\).`],
say: String.raw`A flat glass surface pushes the focus deeper by about the index and spreads it along the axis by an amount that grows with depth and roughly with NA squared.`,
num: String.raw`At 550 µm depth: NA 0.12 gives \(\Delta z \approx 2.2\) µm, under a tenth of \(2z_R = 54\) µm, so the underfilled objective barely suffers. A filled NA 0.26 objective gives about 11 µm against \(2z_R \approx 11\) µm at 800 nm, so aberration would dominate.`,
note: String.raw`The paper sees small loss changes with depth even though, by this card, aberration at NA 0.12 is small. Name one other depth dependent effect that would weaken the pulse at 550 µm.`,
r(fig, ctl) {
  ctl.innerHTML = sl("d", "Depth below surface (µm)", 0, 700, 10, 550) + sl("NA", "Filled NA", 0.05, 0.6, 0.01, 0.12) + `<div id="ro"></div>`;
  const lam = 0.8, n = GW.N2;
  const u = () => {
    const d = +$("d").value, NA = +$("NA").value; $("dv").textContent = d + " µm"; $("NAv").textContent = NA.toFixed(2);
    const ta = Math.asin(NA), tg = Math.asin(NA / n), dz = d * (Math.cos(tg) / Math.cos(ta) - 1), w0 = lam / (Math.PI * NA), zR = Math.PI * n * w0 * w0 / lam;
    const x0 = 60, sy = 40, sc = 220 / 700; let s = `<line x1="${x0}" x2="${x0 + 260}" y1="${sy}" y2="${sy}" stroke="${PB}" stroke-width="2"/>` + tx(x0 + 130, sy - 8, "air to glass surface", "middle");
    const cx = x0 + 130, ds = d / n;
    for (const fr of [0.2, 0.5, 0.8, 1]) { const a = Math.asin(NA * fr), g = Math.asin(NA * fr / n), hgt = ds * Math.tan(a), zf = ds * Math.tan(a) / Math.tan(g); for (const sg of [-1, 1]) { const xs = cx + sg * hgt * sc * 3; s += `<line x1="${xs + sg * 40 * Math.tan(a) * 3}" y1="${sy - 40}" x2="${xs}" y2="${sy}" stroke="${PC}" stroke-opacity="${0.4 + 0.6 * fr}"/><line x1="${xs}" y1="${sy}" x2="${cx}" y2="${sy + zf * sc}" stroke="${PC}" stroke-opacity="${0.4 + 0.6 * fr}"/>`; } }
    s += tx(cx + 6, sy + d * sc + 14, "focus", null) + tx(x0, 290, "widths stretched 3x", null);
    const px = 380, py = 40, pw = 260, ph = 200, ds2 = range(0, 700, 71);
    s += C3.frame(px, py, pw, ph, 0, 700, 0, 30, [0, 350, 700], [0, 15, 30], "depth (µm)", "µm", v => v.toFixed(0), v => v.toFixed(0));
    s += plot(px, py, pw, ph, ds2, ds2.map(z => z * (Math.cos(tg) / Math.cos(ta) - 1)), 0, 700, 0, 30, PC, 2.4) + `<line x1="${px}" x2="${px + pw}" y1="${C3.Y(py, ph, 0, 30)(Math.min(30, 2 * zR))}" y2="${C3.Y(py, ph, 0, 30)(Math.min(30, 2 * zR))}" stroke="${PT}" stroke-dasharray="5 4"/>`;
    s += C3.legend(px + 6, py + 16, [["Δz", PC], ["2 z_R", PT, "5 4"]]);
    fig.innerHTML = svg(300, s);
    $("ro").innerHTML = GW.ro([["stage move d_s", f2(ds, 0) + " µm"], ["axial spread Δz", f2(dz, 2) + " µm"], ["depth of focus 2z_R (800 nm)", f2(2 * zR, 1) + " µm"], ["Δz / 2z_R", f2(dz / (2 * zR), 2)]]);
  };
  ["d", "NA"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`The writing beam underfills the NA 0.26 objective, so the real cone is about NA 0.12, the waist is 2 to 3 µm and the focus inside the glass is about 13 times longer than wide. Glass absorbs only through multiphoton and tunnelling ionization at around \(10^{14}\) W/cm², so only the focus is modified, but a threshold alone makes the zone even more elongated. At 200 kHz and 1 mm/s each point sees about a thousand pulses, and the period is a few thermal times, so heat begins to pile up, which rounds and smooths the core. Writing deeper shifts the focus by about n and spreads it by an amount that is small at NA 0.12 and large at NA 0.26.`,
sheet: [
[String.raw`\[ w_0 = \frac{\lambda}{\pi\,\mathrm{NA}_{\mathrm{eff}}}, \quad \frac{z_R}{w_0} = \frac{n}{\mathrm{NA}_{\mathrm{eff}}} \]`, "Focus size and aspect ratio"],
[String.raw`\[ r_{\mathrm{mod}} = w_0\sqrt{\tfrac12\ln\rho}, \quad z_{\mathrm{mod}} = z_R\sqrt{\rho - 1} \]`, "Threshold modified zone"],
[String.raw`\[ F_0 = \frac{2E_p}{\pi w_0^2}, \quad I_0 \approx 0.94\frac{F_0}{\tau}, \quad \gamma = \frac{\omega\sqrt{m_e E_g}}{e\mathcal{E}_0} \]`, "Fluence, intensity and Keldysh parameter"],
[String.raw`\[ P_{\mathrm{cr}} = \frac{3.77\lambda^2}{8\pi n_0 n_2} \]`, "Critical power for self-focusing"],
[String.raw`\[ N = \frac{2w_0 f_{\mathrm{rep}}}{v}, \quad \frac{T}{\Delta T_1} = \sum_j \left(1 + \frac{8Dj}{w^2 f_{\mathrm{rep}}}\right)^{-3/2} \]`, "Pulses per spot and heat accumulation"],
[String.raw`\[ \Delta z = n d_s\left(\frac{\cos\theta_g}{\cos\theta_a} - 1\right) \]`, "Depth spread from a flat surface"]],
consts: String.raw`Paper values: 300 fs, 200 kHz, 1.65 µJ, 1 mm/s, NA 0.26 objective with 30.5 mm working distance, 4.73 mm beam, depths 250 to 550 µm. My assumptions: focal length 20 mm, n = 1.506, \(n_2 = 3.5\times10^{-20}\) m²/W, bandgap 4.5 eV, diffusivity 0.62 µm²/µs. The writing wavelength is not given in the paper.`,
teach: [
  "Draw the pupil and a smaller beam inside it, and write NA_eff = (D/2)/f ≈ 0.12.",
  "Draw a long thin focus and write z_R / w0 = n / NA. Say: about 13 to 1.",
  "Draw I against r and against z, mark a threshold, and say: confinement yes, rounding no.",
  "Write the Keldysh parameter and P/P_cr, and place the paper's numbers on each.",
  "Draw a sawtooth temperature trace that climbs to a baseline, and write N = 2w0 f/v.",
  "Draw rays bending at the surface and missing each other, and say: worse with depth and NA."
],
qa: [
  ["Why not just write with a continuous laser?", "A continuous laser would need to be absorbed linearly, so it would heat every plane it passes through. Femtosecond pulses reach the intensity for multiphoton absorption at moderate average power, so only the focus absorbs."],
  ["What is the difference between Type I and Type II?", "Type I is a smooth, isotropic index increase, good for low loss waveguides. Type II forms self organized nanogratings, which are birefringent and scatter more. Type III is voids and cracks."],
  ["How does a slit make the core round?", "A slit before the objective narrows the beam in one direction only, which lowers the NA in that direction and stretches the focus there. Chosen right, the focus becomes as long across as it is along the beam, so the cross section is round."],
  ["Why does the paper anneal the glass?", "Writing leaves a halo of stress and weaker index change around the core. Thermal annealing relaxes it, which makes the guided mode cleaner and improves coupling."]
],
mistakes: [
  "Using the rated NA of the objective when the beam does not fill its pupil.",
  "Assuming the nonlinear threshold makes the modified zone round. It confines it, but makes it more elongated.",
  "Forgetting that the focus inside glass sits about n times deeper than the stage moved.",
  "Comparing the pulse energy between papers without the spot size and duration, which set the fluence and intensity."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Sections I and II", "R. R. Gattass and E. Mazur, Femtosecond laser micromachining in transparent materials, Nat. Photonics 2, 219 (2008)", "S. M. Eaton et al., Heat accumulation effects in femtosecond laser-written waveguides with variable repetition rate, Opt. Express 13, 4708 (2005)", "L. V. Keldysh, Ionization in the field of a strong electromagnetic wave, Sov. Phys. JETP 20, 1307 (1965)", "M. Ams, G. D. Marshall, D. J. Spence and M. J. Withford, Slit beam shaping method for femtosecond laser direct-write fabrication of symmetric waveguides in bulk glasses, Opt. Express 13, 5676 (2005)", "PIC Part 5 Lesson 1 (a Gaussian beam through a lens)"]
});
})();
