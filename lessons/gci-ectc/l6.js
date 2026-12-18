(function () {
/* Glass core lecture 6: measuring the index change from the optical path difference, and checking it against the mode. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l6", title: "Measuring the index change: optical path difference and the wavefront sensor", short: "6. Measuring Δn",
labels: { note: "Check yourself" },
big: String.raw`Every number in Lectures 1 and 5 hangs on one measurement: an index change of about 0.15 percent. The paper gets it by looking down through the written line with a wavefront sensor. Light that crosses the line is delayed a little more than light that misses it, by the optical path difference, and dividing that by the thickness of the line gives \(\Delta n\). This lecture shows how small that delay is, how a shearing wavefront sensor turns slopes of the wavefront into a phase map, why the choice of thickness changes the answer by tens of percent for a graded, elliptical core, and how to cross check the result against the mode size and the far field you already measure.`,
bridge: String.raw`The paper measured the optical path difference with a PHASICS SID4 HR sensor, a quadriwave lateral shearing interferometer, and the waveguide size with a Nikon N200 microscope. The shearing principle follows Primot and Guérineau (2000). The mode size relations are from Lecture 1. Sensor specifications are not quoted here, check the maker's data sheet.`,
cards: [

{s: "1. Optical path", t: "How big is the signal?",
intu: String.raw`Light going straight down through the line spends a thickness t in glass whose index is higher by \(\Delta n\). It comes out late by an optical path \(\Delta n\,t\), a phase \(2\pi\Delta n\,t/\lambda\). With 0.15 percent and a line about 10 µm thick, that is about 23 nm, a few hundredths of a wave. It is a small, smooth bump on an otherwise flat wavefront, which is exactly what interferometric wavefront sensors are good at. Drag the contrast and thickness. The picture shows the delayed wavefront above the line.`,
eq: String.raw`\[ \mathrm{OPD}(x) = \int \Delta n(x, z)\,dz \;\approx\; \Delta n\,t, \qquad \Delta\varphi = \frac{2\pi}{\lambda}\,\mathrm{OPD}, \qquad \Delta n = \frac{\mathrm{OPD}_{\mathrm{peak}}}{t} \]`,
sym: [["OPD", "optical path difference between light through the line and beside it"], [String.raw`\(t\)`, "thickness of the line along the viewing direction"], [String.raw`\(\Delta\varphi\)`, "phase difference at the probe wavelength"], [String.raw`\(\Delta n\)`, "index change, equal to n2 times Δ"]],
how: [String.raw`The phase of a wave after a path through index \(n(z)\) is \(k_0\int n\,dz\).`, "Subtract the path through unmodified glass. Only the change remains.", "For a uniform core the integral is just the product. For a graded core it is the line integral, which card 3 deals with."],
say: String.raw`The written line delays a probe beam by an optical path equal to the index change times the thickness, about 20 nanometres here, which the wavefront sensor maps and the thickness converts to delta n.`,
num: String.raw`\(\Delta = 0.15\%\) of 1.506 gives \(\Delta n = 2.3\times10^{-3}\). With \(t = 10\) µm: OPD 23 nm, 0.035 waves at 637 nm, 0.22 rad. If the paper's 0.15 percent means \(\Delta n = 1.5\times10^{-3}\) instead, the OPD would be 15 nm.`,
note: String.raw`The microscope looks down from the top, so t is the vertical size of the line. In the paper's geometry, is that the long or the short axis of the ellipse? What does that do to the OPD signal?`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Contrast Δ (%)", 0.02, 1, 0.01, 0.15) + sl("t", "Thickness t (µm)", 2, 40, 0.5, 10) + `<div id="ro"></div>`;
  const lam = 0.637;
  const u = () => {
    const D = +$("D").value / 100, t = +$("t").value; $("Dv").textContent = (D * 100).toFixed(2) + " %"; $("tv").textContent = t.toFixed(1) + " µm";
    const dn = GW.N2 * D, opd = dn * t * 1000, w = 8, xs = range(-40, 40, 200), sc = 6;
    let s = `<rect x="60" y="150" width="560" height="90" fill="${PB}" fill-opacity="0.1" stroke="var(--b)"/>` + tx(340, 232, "glass, probe light travels up", "middle");
    s += `<ellipse cx="340" cy="195" rx="${w * sc / 2}" ry="${t * 1.1}" fill="${PC}" fill-opacity="0.35" stroke="${PC}"/>`;
    const amp = Math.min(60, opd * 1.2), prof = xs.map(x => Math.exp(-((x / (w / 1.2)) ** 2)));
    s += `<path d="M${xs.map((x, i) => `${(340 + x * sc).toFixed(1)} ${(100 - amp * prof[i]).toFixed(1)}`).join(" L")}" fill="none" stroke="${PC}" stroke-width="2.6"/>` + `<line x1="60" x2="620" y1="100" y2="100" stroke="var(--b)" stroke-dasharray="3 3"/>`;
    s += tx(340, 20, "wavefront after the glass, delay exaggerated", "middle") + arrow(560, 100, 560, 100 - amp - 0.01, PA, 2, null, true) + tx(566, 100 - amp / 2, f2(opd, 1) + " nm");
    fig.innerHTML = svg(250, s);
    $("ro").innerHTML = GW.ro([["Δn", GW.sci(dn, 2)], ["OPD", f2(opd, 1) + " nm"], ["in waves at 637 nm", f2(opd / 637, 3)], ["phase", f2(2 * Math.PI * opd / 637, 3) + " rad"]]);
  };
  ["D", "t"].forEach(i => $(i).oninput = u); u();
}},

{s: "2. Shearing", t: "How a shearing sensor measures a phase it cannot see",
intu: String.raw`A camera records intensity, not phase. A lateral shearing interferometer makes the wavefront interfere with copies of itself shifted sideways by a small shear s. Where the wavefront is flat the copies agree. Where it slopes they differ, and the fringes shift in proportion to the slope. So the raw signal is a difference, \(\varphi(x + s) - \varphi(x)\), close to \(s\,\partial\varphi/\partial x\), and the phase map is recovered by integrating. A quadriwave sensor uses a grating to make four copies sheared in x and y at once. Drag the shear and the noise. Integration smooths random slope noise, but any constant error in slope becomes a tilt in the map.`,
eq: String.raw`\[ \Delta_s\varphi(x) = \varphi(x + s) - \varphi(x) \approx s\,\frac{\partial\varphi}{\partial x}, \qquad \varphi(x) = \frac{1}{s}\int_0^x \Delta_s\varphi(x')\,dx' + \varphi(0) \]`,
sym: [[String.raw`\(s\)`, "lateral shear between the interfering copies"], [String.raw`\(\Delta_s\varphi\)`, "measured phase difference, proportional to the local slope"], [String.raw`\(\varphi(0)\)`, "unknown constant, set by the flat reference far from the line"]],
how: ["Two copies of the same wave, shifted by s, produce fringes whose local phase is the phase difference between the copies.", "For small s the difference is the derivative times s.", "Integrate the measured slopes along x (and y, for a 2D map) to recover the phase, up to a constant."],
say: String.raw`A shearing wavefront sensor measures phase differences between shifted copies of the beam, which are slopes of the wavefront, and integrates them into the phase map that gives the optical path difference.`,
num: String.raw`A 23 nm bump 8 µm wide has a largest slope of about 4 nm per µm. With a shear of 2 µm the measured difference is about 8 nm, a hundredth of a wave.`,
note: String.raw`The sensor sees the line through a microscope objective. If the objective's resolution were 5 µm, what would happen to the measured peak OPD of an 8 µm wide line, and to the inferred \(\Delta n\)?`,
r(fig, ctl) {
  ctl.innerHTML = sl("s", "Shear s (µm)", 0.5, 8, 0.1, 2) + sl("nz", "Slope noise (nm)", 0, 3, 0.05, 0.5) + btns([["1", "new noise"]], "seed") + `<div id="ro"></div>`;
  let seed = 3; ctl.querySelector("button[data-seed]").onclick = () => { seed++; u(); };
  const u = () => {
    const sh = +$("s").value, nz = +$("nz").value; $("sv").textContent = sh.toFixed(1) + " µm"; $("nzv").textContent = nz.toFixed(2) + " nm";
    const dx = 0.2, xs = range(-30, 30, 301), opd = x => 23 * Math.exp(-((x / 4.8) ** 2)), r = GW.rng(seed * 104729);
    const diff = xs.map(x => opd(x + sh / 2) - opd(x - sh / 2) + nz * GW.gauss(r));
    let acc = 0; const rec = diff.map(d => (acc += d * dx / sh));
    const n0 = 30, base = rec.slice(0, n0).reduce((a, b) => a + b, 0) / n0; const recc = rec.map(v => v - base);
    const x0 = 70, y0 = 24, w = 540, h = 190, ymin = -12, ymax = 28;
    let s = C3.frame(x0, y0, w, h, -30, 30, ymin, ymax, [-30, -15, 0, 15, 30], [-10, 0, 10, 20], "x (µm)", "nm", v => v.toFixed(0), v => v.toFixed(0));
    s += plot(x0, y0, w, h, xs, xs.map(opd), -30, 30, ymin, ymax, "var(--p)", 1.4, "3 3") + plot(x0, y0, w, h, xs, diff, -30, 30, ymin, ymax, PB, 1.6) + plot(x0, y0, w, h, xs, recc, -30, 30, ymin, ymax, PC, 2.6);
    s += C3.legend(x0 + 20, y0 + 18, [["true OPD", "var(--p)", "3 3"], ["measured difference", PB], ["integrated", PC]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["recovered peak", f2(Math.max(...recc), 1) + " nm"], ["true peak", "23.0 nm"], ["error at right edge", f2(recc[recc.length - 1], 1) + " nm"]]);
  };
  ["s", "nz"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Which thickness?", t: "A graded, elliptical line: which t do you divide by?",
intu: String.raw`The paper divides the OPD by the "mechanical thickness" of the line. For a uniform slab that is exact. A written line is graded, brightest in the middle and fading at the edges, and elliptical. The OPD at the centre is the integral of the profile through its thickness, so dividing by a thickness read from a microscope image gives an average, and which average depends on where you put the edge. Drag the shape. The readout compares the true peak \(\Delta n\) with what you would infer using the full width at half maximum, the 1/e² width, or the visible edge of the line.`,
eq: String.raw`\[ \Delta n(z) = \Delta n_0\,e^{-2z^2/h^2}, \qquad \mathrm{OPD}_0 = \int \Delta n\,dz = \Delta n_0\,h\sqrt{\pi/2}, \qquad \widehat{\Delta n} = \frac{\mathrm{OPD}_0}{t_{\mathrm{chosen}}} \]`,
sym: [[String.raw`\(\Delta n_0\)`, "true peak index change"], [String.raw`\(h\)`, "1/e² half thickness of the profile along the viewing direction"], [String.raw`\(t_{\mathrm{chosen}}\)`, "the thickness you divide by"], [String.raw`\(\widehat{\Delta n}\)`, "the inferred index change"]],
how: [String.raw`Integrate the Gaussian profile: \(\int e^{-2z^2/h^2}dz = h\sqrt{\pi/2}\).`, String.raw`With \(t = 2h\) (the 1/e² thickness), \(\widehat{\Delta n} = \Delta n_0\sqrt{\pi/8} = 0.63\,\Delta n_0\).`, String.raw`With \(t\) = FWHM \(= 1.18h\), \(\widehat{\Delta n} = 1.06\,\Delta n_0\). The visible edge is somewhere in between and depends on the microscope.`],
say: String.raw`For a graded line, dividing the optical path difference by a measured thickness gives an average index change, and depending on how the thickness is defined it can underestimate the peak by up to about 40 percent.`,
num: String.raw`Gaussian profile, measured OPD 23 nm. Peak \(\Delta n = 2.3\times10^{-3}\) if divided by the FWHM, but the 1/e² thickness would give only 63 percent of the peak, which would read as 0.10 percent instead of 0.15 percent.`,
note: String.raw`Which choice of thickness gives the number that matters for guiding, the peak or some average? Hint: think about what the V number really depends on for a graded core.`,
r(fig, ctl) {
  ctl.innerHTML = sl("h", "1/e² half thickness h (µm)", 2, 20, 0.1, 6) + sl("p", "Profile shape (2 Gaussian, high = flat top)", 2, 12, 1, 2) + `<div id="ro"></div>`;
  const u = () => {
    const h = +$("h").value, p = +$("p").value; $("hv").textContent = h.toFixed(1) + " µm"; $("pv").textContent = p;
    const prof = z => Math.exp(-2 * Math.pow(Math.abs(z) / h, p)), zs = range(-3 * h, 3 * h, 600), dz = zs[1] - zs[0];
    const opd = zs.reduce((a, z) => a + prof(z) * dz, 0);
    const half = GW.bisect(z => prof(z) - 0.5, 0, 3 * h), e2 = GW.bisect(z => prof(z) - Math.exp(-2), 0, 3 * h), vis = GW.bisect(z => prof(z) - 0.25, 0, 3 * h);
    const x0 = 70, y0 = 24, w = 540, hh = 170;
    let s = C3.frame(x0, y0, w, hh, -3 * h, 3 * h, 0, 1.1, range(-3 * h, 3 * h, 7), [0, 0.5, 1], "z through the line (µm)", "Δn / Δn₀", v => v.toFixed(0), v => v.toFixed(1));
    s += plot(x0, y0, w, hh, zs, zs.map(prof), -3 * h, 3 * h, 0, 1.1, PC, 2.6);
    const X = C3.X(x0, w, -3 * h, 3 * h), Y = C3.Y(y0, hh, 0, 1.1);
    for (const [zz, c, n] of [[half, PB, "FWHM"], [e2, PP, "1/e²"], [vis, PA, "quarter height"]]) s += `<line x1="${X(-zz)}" x2="${X(zz)}" y1="${Y(prof(zz))}" y2="${Y(prof(zz))}" stroke="${c}" stroke-width="2.4"/>` + tx(X(zz) + 6, Y(prof(zz)) + 4, n);
    fig.innerHTML = svg(y0 + hh + 44, s);
    $("ro").innerHTML = GW.ro([["using FWHM", f2(opd / (2 * half), 2) + " × Δn₀"], ["using quarter height", f2(opd / (2 * vis), 2) + " × Δn₀"], ["using 1/e²", f2(opd / (2 * e2), 2) + " × Δn₀"]]);
  };
  ["h", "p"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Cross-check", t: "Cross-checking Δn against the mode and the far field",
intu: String.raw`You already have two other measurements that depend on \(\Delta n\): the mode size from Lecture 1 and, from the same camera, the far field divergence of the output. They should tell a consistent story. A common shortcut takes the far field angle as the guide's NA and solves \(\mathrm{NA} = n_2\sqrt{2\Delta}\). For a weakly guided mode that is wrong, because the far field of a mode is set by the mode size, \(\theta = \lambda/(\pi w)\), not by the ray acceptance cone. Drag the measured MFD and see how far the shortcut lands from the 0.15 percent the wavefront sensor gives, and what core the 0.15 percent implies instead.`,
eq: String.raw`\[ \theta_{1/e^2} = \frac{\lambda}{\pi w}, \qquad \Delta_{\mathrm{shortcut}} = \frac{\sin^2\theta}{2n_2^2}, \qquad \text{versus}\quad \mathrm{MFD} = \frac{\lambda}{\pi\,\mathrm{NA}}\,V\frac{w}{a}(V) \]`,
sym: [[String.raw`\(\theta_{1/e^2}\)`, "far field half angle of a Gaussian mode of radius w, in air"], [String.raw`\(\Delta_{\mathrm{shortcut}}\)`, "the contrast you would infer by calling that angle the NA"], [String.raw`\(w\)`, "mode radius, MFD/2"]],
how: ["A Gaussian of radius w diffracts into a cone of half angle λ/(πw), whatever guided it.", String.raw`The ray NA of the guide, \(n_2\sqrt{2\Delta}\), is the largest angle the guide accepts, which is larger than the far field of its own mode when V is small.`, "So use the mode size with the V relation of Lecture 1, not the far field angle alone, when you want Δ from optics."],
say: String.raw`The far field of a weakly guided mode measures the mode size, not the guide's numerical aperture, so equating the two underestimates the index contrast several fold.`,
num: String.raw`MFD 9 µm at 637 nm: far field half angle 2.6°, shortcut \(\Delta \approx 0.05\%\), a third of the 0.15 percent from the wavefront sensor. Lecture 1 instead reads 0.15 percent with a 9 µm mode as \(V \approx 1.15\).`,
note: String.raw`Design one extra measurement that would pin down whether the true contrast is 0.15 percent with V near 1, or larger contrast with a smaller core. What would you vary?`,
r(fig, ctl) {
  ctl.innerHTML = sl("m", "Measured MFD (µm)", 3, 20, 0.1, 9) + sl("D", "Contrast from OPD (%)", 0.05, 1, 0.01, 0.15) + `<div id="ro"></div>`;
  const lam = 0.637;
  const u = () => {
    const m = +$("m").value, D = +$("D").value / 100; $("mv").textContent = m.toFixed(1) + " µm"; $("Dv").textContent = (D * 100).toFixed(2) + " %";
    const w = m / 2, th = lam / (Math.PI * w), Ds = Math.sin(th) ** 2 / (2 * GW.N2 * GW.N2), NA = GW.NA(D), F = V => V * lam / (Math.PI * NA) * GW.marcuse(V), mmin = F(1.87);
    const V = m <= mmin ? NaN : GW.bisect(v => F(v) - m, 0.7, 1.87), thNA = Math.asin(Math.min(1, NA));
    const cx = 120, cy = 220, L = 200;
    let s = `<path d="M${cx} ${cy} L${cx + L * Math.cos(Math.PI / 2 - thNA)} ${cy - L * Math.sin(Math.PI / 2 - thNA)} L${cx - L * Math.cos(Math.PI / 2 - thNA)} ${cy - L * Math.sin(Math.PI / 2 - thNA)} Z" fill="${PB}" fill-opacity="0.15" stroke="${PB}"/>`;
    s += `<path d="M${cx} ${cy} L${cx + L * Math.sin(th)} ${cy - L * Math.cos(th)} L${cx - L * Math.sin(th)} ${cy - L * Math.cos(th)} Z" fill="${PC}" fill-opacity="0.35" stroke="${PC}"/>`;
    s += tx(cx, cy + 18, "facet", "middle") + tx(cx + 110, 30, "blue: guide NA at this Δ", null) + tx(cx + 110, 48, "coral: far field of the mode", null) + tx(cx + 110, 66, "angles exaggerated 4x", null);
    fig.innerHTML = svg(240, s);
    $("ro").innerHTML = GW.ro([["far field half angle", f2(th * 180 / Math.PI, 2) + "°"], ["guide NA angle", f2(thNA * 180 / Math.PI, 2) + "°"], ["shortcut Δ", f2(100 * Ds, 3) + " %"], ["V implied by Δ and MFD", isFinite(V) ? f2(V, 2) : "MFD below the single mode minimum"]]);
  };
  ["m", "D"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`The paper's 0.15 percent comes from an optical path difference: light through the line is delayed by \(\int\Delta n\,dz\), about 20 nm here, a few hundredths of a wave. A shearing wavefront sensor measures slopes of that delay and integrates them into a phase map. Dividing by the line's thickness gives \(\Delta n\), but for a graded, elliptical line the answer depends on how thickness is defined, by up to about 40 percent, and on the sensor's resolution. The mode size and far field must agree with the result, and the far field angle of a weak mode is not the guide's NA.`,
sheet: [
[String.raw`\[ \mathrm{OPD} = \int\Delta n\,dz \approx \Delta n\,t, \quad \Delta\varphi = 2\pi\,\mathrm{OPD}/\lambda \]`, "Optical path difference"],
[String.raw`\[ \Delta_s\varphi \approx s\,\partial\varphi/\partial x \]`, "Shearing measures slope"],
[String.raw`\[ \int \Delta n_0 e^{-2z^2/h^2}dz = \Delta n_0 h\sqrt{\pi/2} \]`, "OPD of a Gaussian profile"],
[String.raw`\[ \theta = \lambda/(\pi w) \]`, "Far field of a Gaussian mode"]],
consts: String.raw`Probe wavelength 637 nm, cladding index 1.506. The 10 µm thickness and Gaussian profile are illustrations, the paper gives only the OPD map and the 0.15 percent result.`,
teach: [
  "Draw light crossing a line and write OPD = Δn t. Put in numbers: about 23 nm.",
  "Draw a wavefront and a sheared copy. Say: the sensor measures slope, then integrates.",
  "Draw a Gaussian profile and three widths. Say: the thickness you choose changes Δn.",
  "Draw the guide's NA cone and the narrower far field of its mode. Say: these are not the same."
],
qa: [
  ["Why not measure Δn with a refracted near field profiler?", "Refracted near field gives a direct 2D index map of a facet and is a standard for fibers. It needs a polished end face and index matching, and its resolution is near a micrometre, so it is also limited for small graded cores. The wavefront method is non contact and works through the top surface."],
  ["Could the sign of the index change be negative?", "Yes. Some glasses and some writing regimes give a negative change in the focus with a positive ring around it. The paper reports a positive change in the core, which is what a guide needs."],
  ["Why does the paper use the vertical thickness?", "Viewing from the top, the probe light travels vertically through the line, so the path length through the modified region is its vertical size. That is the long axis of the elliptical line."]
],
mistakes: [
  "Dividing the OPD by the line width seen from the top instead of its thickness along the viewing direction.",
  "Treating the inferred Δn of a graded line as its peak value.",
  "Using the far field angle of the mode as the guide's NA.",
  "Forgetting the microscope's resolution, which blurs a narrow line and lowers its peak OPD."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Sections II.B and III, Fig. 4", "J. Primot and N. Guérineau, Extended Hartmann test based on the pseudoguiding property of a Hartmann mask completed by a phase chessboard, Appl. Opt. 39, 5715 (2000)", "P. Bon, G. Maucort, B. Wattellier and S. Monneret, Quadriwave lateral shearing interferometry for quantitative phase microscopy of living cells, Opt. Express 17, 13080 (2009)", "Lecture 1 of this series (V number and mode field diameter)"]
});
})();
