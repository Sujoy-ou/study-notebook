(function () {
/* Coupling optics Lesson 1: a Gaussian beam through a lens. Every curve is computed live from the q parameter and ABCD matrices. */
const { PC, PB, PT, PP, PA } = OPT.col, tx = OPT.tx, f2 = OPT.f;

addLesson("pic", "optics", {
level: "Core",
id: "pic-optics-l1", title: "A Gaussian beam through a lens", short: "1. Beam through a lens",
big: String.raw`A lens does not bring a Gaussian beam to a point. It turns one Gaussian beam into another Gaussian beam with a new waist at a new place. The smaller the waist you want, the faster the beam must converge, and the rule tying the two is diffraction: waist times angle is fixed by the wavelength. That one idea decides how big a spot a lens can make on a waveguide facet, how far the waveguide can sit from the focus before the coupling drops, and why a lens placed close to a beam waist does not obey the school formula 1/s + 1/s' = 1/f. All of it falls out of one complex number, the q parameter, and one 2 by 2 matrix per optical element. The last card turns the lens into a flat phase profile, which is what a metalens is.`,
bridge: String.raw`This lesson starts where FDTD Lesson 4.3 (Gaussian beams and plane waves) stops, and it uses the overlap integral of PIC Part 1 Lesson 3 and FDTD Lesson 6.3. The q parameter and ABCD law follow Kogelnik and Li (1966) and Saleh and Teich Ch. 3. The lens formula for Gaussian beams is from Self (1983). The axial misalignment formula is from Joyce and DeLoach (1984). Wavelengths and lens sizes are teaching values for a lensed fiber to chip link.`,
cards: [

{s: "1. The q parameter", t: "One complex number holds the whole beam",
intu: String.raw`A Gaussian beam at any plane is described by two numbers: its radius \(w\) and the curvature radius \(R\) of its wavefronts. The q parameter packs both into one complex number. At the waist the wavefronts are flat and \(q\) is purely imaginary. Moving a distance \(z\) simply adds \(z\) to \(q\). Drag the position along the beam and watch the radius grow, the wavefront curvature appear, and the Gouy phase slide from 0 toward 90 degrees. The sharpest curvature, the smallest \(R\), sits exactly one Rayleigh range from the waist.`,
eq: String.raw`\[ \frac{1}{q(z)} = \frac{1}{R(z)} - i\,\frac{\lambda}{\pi n\, w(z)^2}, \qquad q(z) = z + i z_R, \qquad z_R = \frac{\pi n w_0^2}{\lambda} \]\[ w(z) = w_0\sqrt{1 + (z/z_R)^2}, \quad R(z) = z\left[1 + (z_R/z)^2\right], \quad \zeta(z) = \arctan(z/z_R) \]`,
sym: [[String.raw`\(q\)`, "complex beam parameter, units of length"], [String.raw`\(w(z)\)`, "beam radius where the intensity is 1/e² of the peak"], [String.raw`\(w_0\)`, "waist radius, the smallest w"], [String.raw`\(R(z)\)`, "radius of curvature of the wavefront, infinite at the waist"], [String.raw`\(z_R\)`, "Rayleigh range, distance over which the area doubles"], [String.raw`\(\zeta\)`, "Gouy phase, the extra phase lag a focused beam picks up relative to a plane wave"], [String.raw`\(\lambda, n\)`, "vacuum wavelength and index of the medium"]],
how: ["Write the paraxial wave equation for a slowly varying envelope.", String.raw`Try a Gaussian \(\exp(-ik r^2/2q)\). It solves the equation if \(dq/dz = 1\), so \(q = z + q_0\).`, String.raw`Choose \(q_0 = i z_R\) so the beam is flat at \(z = 0\). Splitting \(1/q\) into real and imaginary parts gives \(R\) and \(w\).`],
say: String.raw`The q parameter combines beam radius and wavefront curvature into one complex number, and free propagation just adds the distance to it.`,
num: String.raw`SMF 28 at 1.55 µm: MFD 10.4 µm, so \(w_0 = 5.2\) µm, \(z_R = 55\) µm in air and the divergence half angle is 5.4°. A silicon wire mode at the facet, \(w_0 \approx 0.4\) µm, has \(z_R \approx 0.3\) µm and spreads at about 50°.`,
r(fig, ctl) {
  ctl.innerHTML = sl("w0", "Waist radius w0 (µm)", 1, 8, 0.1, 5.2) + sl("z", "Position z (µm)", -200, 200, 1, 55) + `<div id="ro"></div>`;
  const lam = 1.55;
  const u = () => {
    const w0 = +$("w0").value, z = +$("z").value; $("w0v").textContent = w0.toFixed(1) + " µm"; $("zv").textContent = z + " µm";
    const zR = Math.PI * w0 * w0 / lam, q = OPT.prop(OPT.q0(w0, lam), z), w = OPT.wOf(q, lam), R = OPT.ROf(q);
    const X = C3.X(40, 600, -200, 200), Y = v => 130 - v * 4.5, zs = range(-200, 200, 201), ws = zs.map(t => w0 * Math.sqrt(1 + (t / zR) ** 2));
    let d = "M" + zs.map((t, i) => `${X(t).toFixed(1)} ${Y(Math.min(ws[i], 24)).toFixed(1)}`).join(" L") + " L" + zs.slice().reverse().map((t, i) => `${X(t).toFixed(1)} ${Y(-Math.min(ws[ws.length - 1 - i], 24)).toFixed(1)}`).join(" L") + "Z";
    let s = `<path d="${d}" fill="${PC}" fill-opacity="0.18" stroke="${PC}"/><line x1="40" x2="640" y1="130" y2="130" stroke="var(--b)" stroke-dasharray="3 3"/>`;
    for (const zz of [-zR, zR]) if (Math.abs(zz) < 200) s += `<line x1="${X(zz)}" x2="${X(zz)}" y1="22" y2="238" stroke="${PT}" stroke-dasharray="4 3"/>`;
    if (zR < 200) s += tx(X(zR) + 4, 30, "z_R", null, "ts");
    const ys = range(-Math.min(w * 1.3, 26), Math.min(w * 1.3, 26), 40);
    s += `<path d="M${ys.map(y => `${X(z + (isFinite(R) ? Math.max(-60, Math.min(60, y * y / (2 * R))) : 0)).toFixed(1)} ${Y(y).toFixed(1)}`).join(" L")}" fill="none" stroke="${PB}" stroke-width="2.5"/>`;
    s += tx(340, 254, "z from −200 to +200 µm, radius scale exaggerated, blue: the wavefront at z", "middle");
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = OPT.ro([["q", `${z.toFixed(0)} + i ${zR.toFixed(0)} µm`], ["w(z)", f2(w, 2) + " µm"], ["R(z)", isFinite(R) ? f2(R, 0) + " µm" : "flat"], ["Gouy phase", f2(Math.atan(z / zR) * 180 / Math.PI, 1) + "°"]]);
  };
  $("w0").oninput = u; $("z").oninput = u; u();
}},

{s: "2. ABCD law", t: "A thin lens in the ABCD law",
intu: String.raw`Every paraxial element has a 2 by 2 ray matrix, and the same four numbers move \(q\) through it. Free space adds a distance. A thin lens subtracts \(1/f\) from \(1/q\), which bends the wavefront without changing the radius at the lens. Drag the distance from the input waist to the lens and the focal length. The coral envelope is computed by propagating \(q\) step by step. Watch where the new waist lands and compare it with the ray optics image distance, drawn as a dashed line. They agree only when the lens is far from the waist.`,
eq: String.raw`\[ q_2 = \frac{A q_1 + B}{C q_1 + D}, \qquad \text{free space } d:\ \begin{pmatrix}1 & d\\ 0 & 1\end{pmatrix}, \qquad \text{thin lens } f:\ \begin{pmatrix}1 & 0\\ -1/f & 1\end{pmatrix} \]`,
sym: [[String.raw`\(A, B, C, D\)`, "ray transfer matrix of the element, the same one used for geometric rays"], [String.raw`\(q_1, q_2\)`, "q parameter just before and just after the element"], [String.raw`\(f\)`, "focal length, positive for a converging lens"], [String.raw`\(d\)`, "propagation distance"]],
how: [String.raw`For free space, \(A = D = 1\), \(B = d\), \(C = 0\), so \(q_2 = q_1 + d\).`, String.raw`For a thin lens, \(B = 0\) and \(C = -1/f\), so \(1/q_2 = 1/q_1 - 1/f\). The imaginary part of \(1/q\), which fixes \(w\), is unchanged.`, "A system of several elements multiplies the matrices right to left, then applies the law once.", String.raw`The new waist is where \(\mathrm{Re}\,q = 0\) after the lens, and its radius follows from \(\mathrm{Im}\,q = z_R'\).`],
say: String.raw`The same ABCD matrix that traces rays transforms the q parameter by a Möbius map, so a thin lens keeps the beam radius and changes only the wavefront curvature.`,
num: String.raw`SMF beam (\(w_0 = 5.2\) µm at 1.55 µm) 600 µm before a lens of \(f = 300\) µm: ray optics puts the image at 600 µm, Gaussian optics at 590 µm, waist 5.1 µm. Move the waist to 350 µm from the lens: ray optics says 2100 µm, the Gaussian waist is at only 1120 µm.`,
r(fig, ctl) {
  ctl.innerHTML = sl("w0", "Input waist w0 (µm)", 1, 8, 0.1, 5.2) + sl("s", "Waist to lens s (µm)", 0, 1500, 5, 600) + sl("f", "Focal length f (µm)", 100, 800, 5, 300) + `<div id="ro"></div>`;
  const lam = 1.55;
  const u = () => {
    const w0 = +$("w0").value, s = +$("s").value, f = +$("f").value; $("w0v").textContent = w0.toFixed(1) + " µm"; $("sv").textContent = s + " µm"; $("fv").textContent = f + " µm";
    const q1 = OPT.prop(OPT.q0(w0, lam), s), q2 = OPT.lens(q1, f), zw = -q2[0], w0n = Math.sqrt(lam * q2[1] / Math.PI);
    const zGeo = s > f ? 1 / (1 / f - 1 / s) : Infinity;
    const L = s + Math.max(400, Math.min(3000, zw > 0 ? zw * 1.6 : 800)), X = C3.X(40, 600, 0, L);
    const zs = range(0, L, 300), ws = zs.map(z => z <= s ? OPT.wOf(OPT.prop(OPT.q0(w0, lam), z), lam) : OPT.wOf(OPT.prop(q2, z - s), lam));
    const wmax = Math.max(...ws, 1), Y = v => 120 - v / wmax * 90;
    let d = "M" + zs.map((z, i) => `${X(z).toFixed(1)} ${Y(ws[i]).toFixed(1)}`).join(" L") + " L" + zs.slice().reverse().map((z, i) => `${X(z).toFixed(1)} ${Y(-ws[ws.length - 1 - i]).toFixed(1)}`).join(" L") + "Z";
    let sv = `<path d="${d}" fill="${PC}" fill-opacity="0.2" stroke="${PC}"/><line x1="40" x2="640" y1="120" y2="120" stroke="var(--b)" stroke-dasharray="3 3"/>`;
    sv += `<ellipse cx="${X(s)}" cy="120" rx="5" ry="100" fill="${PB}" fill-opacity="0.35" stroke="${PB}"/>` + tx(X(s), 236, "lens", "middle");
    sv += tx(X(0) + 2, 16, "input waist") + `<line x1="${X(0)}" x2="${X(0)}" y1="20" y2="220" stroke="${PA}"/>`;
    if (zw > 0 && s + zw < L) sv += `<line x1="${X(s + zw)}" x2="${X(s + zw)}" y1="20" y2="220" stroke="${PT}" stroke-width="2"/>` + tx(X(s + zw), 16, "Gaussian waist", "middle");
    if (isFinite(zGeo) && s + zGeo < L) sv += `<line x1="${X(s + zGeo)}" x2="${X(s + zGeo)}" y1="20" y2="220" stroke="${PP}" stroke-dasharray="5 4" stroke-width="2"/>` + tx(X(s + zGeo), 232, "ray optics image", "middle");
    sv += tx(340, 252, `axial scale 0 to ${L.toFixed(0)} µm, radius scaled to the largest value ${wmax.toFixed(0)} µm`, "middle");
    fig.innerHTML = svg(260, sv);
    $("ro").innerHTML = OPT.ro([["output waist w0'", f2(w0n, 2) + " µm"], ["Gaussian waist after lens", zw > 0 ? f2(zw, 0) + " µm" : "virtual"], ["ray optics image s'", isFinite(zGeo) ? f2(zGeo, 0) + " µm" : "none (s ≤ f)"], ["input z_R", f2(Math.PI * w0 * w0 / lam, 0) + " µm"]]);
  };
  ["w0", "s", "f"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Focusing", t: "Focusing a collimated beam: the smallest spot",
intu: String.raw`Send a wide, flat beam into a lens. It converges, but it cannot reach a point. It stops at a waist whose size is set by how steeply it converges. A wider input beam or a shorter focal length gives a steeper cone and a smaller spot, but also a shorter depth of focus, because the Rayleigh range goes as the square of the waist. Drag the input radius and focal length and watch the spot and the depth of focus trade against each other. This is the same diffraction limit you meet in microscopes, written for a Gaussian.`,
eq: String.raw`\[ w_0' \approx \frac{\lambda f}{\pi W} = \frac{\lambda}{\pi\,\mathrm{NA}}, \qquad \mathrm{NA} \approx \frac{W}{f}, \qquad \text{depth of focus } = 2 z_R' = \frac{2\pi w_0'^2}{\lambda} \]`,
sym: [[String.raw`\(W\)`, "1/e² radius of the collimated beam at the lens"], [String.raw`\(f\)`, "focal length"], [String.raw`\(w_0'\)`, "focused waist radius"], ["NA", "numerical aperture of the converging Gaussian cone, its far field half angle"], [String.raw`\(z_R'\)`, "Rayleigh range of the focused beam"]],
how: [String.raw`A collimated beam has \(z_R \gg f\), so at the lens \(q_1 \approx i z_R\) with \(z_R = \pi W^2/\lambda\).`, String.raw`Apply the lens and propagate. The waist lands at \(f\) and its radius follows from \(\mathrm{Im}\,q\), giving \(w_0' = \lambda f/(\pi W)\) when \(z_R \gg f\).`, String.raw`The far field angle of the focused beam is \(\lambda/(\pi w_0') = W/f\), which is the geometric cone. Waist times angle equals \(\lambda/\pi\), the beam's fixed product.`],
say: String.raw`A lens focuses a collimated Gaussian of radius W to a waist of lambda f over pi W, so the spot shrinks only by making the cone steeper.`,
num: String.raw`At 1.31 µm with \(W = 0.5\) mm and \(f = 4\) mm: \(w_0' = 3.3\) µm, MFD 6.7 µm, depth of focus 53 µm. To reach a 1 µm MFD for a silicon wire, NA must be about 0.8, which a single ball lens cannot do with good aberrations. That is one reason spot size converters exist on chip.`,
r(fig, ctl) {
  ctl.innerHTML = sl("W", "Input radius W (mm)", 0.1, 2, 0.05, 0.5) + sl("f", "Focal length f (mm)", 1, 20, 0.5, 4) + btns([["0.85", "850 nm"], ["1.31", "1310 nm"], ["1.55", "1550 nm"]], "lam") + `<div id="ro"></div>`;
  let lam = 1.31; ctl.querySelectorAll("button[data-lam]").forEach(b => b.onclick = () => { lam = +b.dataset.lam; pick(ctl, "lam", b.dataset.lam); u(); }); pick(ctl, "lam", "1.31");
  const u = () => {
    const W = +$("W").value * 1000, f = +$("f").value * 1000; $("Wv").textContent = (W / 1000).toFixed(2) + " mm"; $("fv").textContent = (f / 1000).toFixed(1) + " mm";
    const q2 = OPT.lens(OPT.q0(W, lam), f), zw = -q2[0], w0 = Math.sqrt(lam * q2[1] / Math.PI), zR = Math.PI * w0 * w0 / lam, NA = Math.sin(Math.atan(W / f));
    // left: schematic, right: zoom on the focus
    let s = tx(160, 18, "schematic, not to scale", "middle", "ts");
    s += `<path d="M20 ${110 - 60} L120 ${110 - 60} L290 106 L290 114 L120 ${110 + 60} L20 ${110 + 60} Z" fill="${PC}" fill-opacity="0.2" stroke="${PC}"/>`;
    s += `<ellipse cx="120" cy="110" rx="6" ry="80" fill="${PB}" fill-opacity="0.35" stroke="${PB}"/>` + tx(120, 206, "lens f", "middle") + tx(60, 40, "2W", "middle") + `<rect x="296" y="60" width="16" height="100" fill="none" stroke="var(--p)" stroke-dasharray="3 3"/>` + tx(304, 176, "zoom", "middle");
    const x0 = 360, wd = 290, Lz = 3 * zR, X = C3.X(x0, wd, -Lz, Lz), wmax = w0 * Math.sqrt(10), Y = v => 110 - v / wmax * 80;
    const zs = range(-Lz, Lz, 121), ws = zs.map(z => w0 * Math.sqrt(1 + (z / zR) ** 2));
    const d = "M" + zs.map((z, i) => `${X(z).toFixed(1)} ${Y(ws[i]).toFixed(1)}`).join(" L") + " L" + zs.slice().reverse().map((z, i) => `${X(z).toFixed(1)} ${Y(-ws[ws.length - 1 - i]).toFixed(1)}`).join(" L") + "Z";
    s += `<path d="${d}" fill="${PC}" fill-opacity="0.25" stroke="${PC}"/>` + `<line x1="${X(-zR)}" x2="${X(zR)}" y1="200" y2="200" stroke="${PT}" stroke-width="3"/>` + tx(X(0), 218, `depth of focus ${f2(2 * zR, 0)} µm`, "middle", "t");
    s += tx(X(0), 18, `focus, ±3 z_R`, "middle", "ts") + `<line x1="${X(0)}" x2="${X(0)}" y1="${Y(w0)}" y2="${Y(-w0)}" stroke="${PB}" stroke-width="2"/>`;
    fig.innerHTML = svg(230, s);
    $("ro").innerHTML = OPT.ro([["focused waist w0'", f2(w0, 2) + " µm"], ["MFD", f2(2 * w0, 2) + " µm"], ["NA ≈ W/f", f2(NA, 3)], ["waist distance after lens", f2(zw / 1000, 3) + " mm"]]);
  };
  $("W").oninput = u; $("f").oninput = u; u();
}},

{s: "4. Self's formula", t: "Imaging a waist: where ray optics fails",
intu: String.raw`Ray optics says an object at distance \(s\) images to \(s'\) with \(1/s + 1/s' = 1/f\), and the image runs off to infinity as \(s\) approaches \(f\). A Gaussian waist does not. Its image distance rises to a maximum and comes back, because a beam that starts from a small waist is already diverging when it reaches the lens. The size of the effect is set by the ratio \(z_R/f\). Drag it. At \(z_R/f = 0\) you recover ray optics. At \(z_R/f = 0.5\) the output waist can never be more than \(2f\) behind the lens, wherever the input sits.`,
eq: String.raw`\[ \frac{1}{s + z_R^2/(s - f)} + \frac{1}{s'} = \frac{1}{f}, \qquad m = \frac{w_0'}{w_0} = \frac{1}{\sqrt{(1 - s/f)^2 + (z_R/f)^2}} \]`,
sym: [[String.raw`\(s\)`, "distance from the input waist to the lens"], [String.raw`\(s'\)`, "distance from the lens to the output waist"], [String.raw`\(z_R\)`, "Rayleigh range of the input beam"], [String.raw`\(m\)`, "waist magnification"]],
how: [String.raw`Propagate \(q = s + i z_R\) to the lens, apply \(1/q' = 1/q - 1/f\).`, String.raw`Find the distance after the lens where \(\mathrm{Re}\,q' = 0\). Rearranged, it is the ray formula with \(s\) replaced by \(s + z_R^2/(s - f)\).`, String.raw`The largest \(s'\) is reached at \(s = f + z_R\), and equals \(f + f^2/(2 z_R)\).`, String.raw`The magnification is largest, \(f/z_R\), when the waist sits at the front focal plane, and then the output waist sits exactly at the back focal plane.`],
say: String.raw`For a Gaussian beam the image distance peaks at f plus f squared over twice the Rayleigh range instead of diverging, and a waist in the front focal plane is always imaged to the back focal plane.`,
num: String.raw`SMF beam (\(z_R = 55\) µm) and a ball lens of \(f = 300\) µm: \(z_R/f = 0.18\), farthest waist 1.1 mm behind the lens, largest magnification 5.5.`,
r(fig, ctl) {
  ctl.innerHTML = sl("r", "z_R / f", 0, 1, 0.01, 0.18) + sl("s", "s / f", 0, 4, 0.01, 1.5) + `<div id="ro"></div>`;
  const u = () => {
    const r = +$("r").value, sf = +$("s").value; $("rv").textContent = r.toFixed(2); $("sv").textContent = sf.toFixed(2);
    const x0 = 70, y0 = 30, w = 540, h = 190, xs = range(0, 4, 401);
    let s = C3.frame(x0, y0, w, h, 0, 4, -2, 6, [0, 1, 2, 3, 4], [-2, 0, 2, 4, 6], "input waist distance s / f", "output waist s' / f", v => v.toFixed(0), v => v.toFixed(0));
    const geo = xs.map(x => Math.abs(x - 1) < 1e-6 ? NaN : 1 / (1 - 1 / x)), gau = xs.map(x => OPT.self(1, r, x, 1).s2);
    s += plot(x0, y0, w, h, xs.filter(x => x < 0.995), geo.filter((v, i) => xs[i] < 0.995), 0, 4, -2, 6, PP, 2, "5 4") + plot(x0, y0, w, h, xs.filter(x => x > 1.005), geo.filter((v, i) => xs[i] > 1.005), 0, 4, -2, 6, PP, 2, "5 4");
    s += plot(x0, y0, w, h, xs, gau, 0, 4, -2, 6, PC, 2.8);
    const S = OPT.self(1, r, sf, 1), X = C3.X(x0, w, 0, 4), Y = C3.Y(y0, h, -2, 6);
    s += `<circle cx="${X(sf)}" cy="${Y(Math.max(-2, Math.min(6, S.s2)))}" r="6" fill="${PC}"/>` + C3.legend(x0 + 250, y0 + 18, [["Gaussian (Self)", PC], ["ray optics", PP, "5 4"]]);
    fig.innerHTML = svg(y0 + h + 42, s);
    $("ro").innerHTML = OPT.ro([["s' / f", f2(S.s2, 2)], ["magnification m", f2(S.m, 2)], ["largest s' / f", r > 0 ? f2(1 + 1 / (2 * r), 2) : "∞"]]);
  };
  $("r").oninput = u; $("s").oninput = u; u();
}},

{s: "5. Mode matching", t: "Matching a focused beam to a waveguide mode",
intu: String.raw`Coupling into a waveguide needs the focused waist to match the mode size and to sit on the facet. Two things go wrong. A size mismatch caps the efficiency even at perfect focus. A focus error adds a curvature mismatch that grows with distance. Drag the input radius and focal length to change the focused spot, set the waveguide mode size, and read the coupling as the facet moves through the focus. The green band is the axial range within 1 dB of the best value, the alignment tolerance along the beam.`,
eq: String.raw`\[ \eta(z) = \frac{4}{\left(\dfrac{w_1}{w_2} + \dfrac{w_2}{w_1}\right)^2 + \left(\dfrac{\lambda z}{\pi n w_1 w_2}\right)^2} \]<div class="eqnote">two Gaussians, waists w1 and w2 a distance z apart along the axis, no tilt or lateral offset</div>`,
sym: [[String.raw`\(w_1\)`, "waist radius of the focused beam"], [String.raw`\(w_2\)`, "Gaussian radius that best fits the waveguide mode, MFD/2"], [String.raw`\(z\)`, "distance from the focus to the facet"], [String.raw`\(\eta\)`, "power coupling efficiency, before Fresnel reflection"]],
how: ["Write both fields as Gaussians with their own q parameters on the facet plane.", "Insert them in the overlap integral of PIC Part 1 Lesson 3. The integral of two complex Gaussians is closed form.", String.raw`The first term is the size mismatch. The second grows as \(z^2\) and is the wavefront curvature mismatch.`, String.raw`For equal waists the 1 dB range is about \(\pm z_R\) of the spot. Smaller spots are less tolerant.`],
say: String.raw`Coupling of two Gaussians depends on the ratio of their waists and on the axial focus error scaled by pi w1 w2 over lambda, so a small spot buys efficiency at the cost of alignment tolerance.`,
num: String.raw`At 1.31 µm, a 3 µm MFD edge coupler fed by a perfectly matched 3 µm spot: 100 percent at focus, 1 dB lost at ±5.5 µm. A 10 µm MFD fiber mode onto the same coupler: 30 percent, 5.2 dB at best.`,
r(fig, ctl) {
  ctl.innerHTML = sl("W", "Input radius W (mm)", 0.1, 1.5, 0.01, 0.3) + sl("f", "Focal length f (mm)", 0.5, 6, 0.05, 1.1) + sl("m", "Waveguide MFD (µm)", 1, 12, 0.1, 3) + `<div id="ro"></div>`;
  const lam = 1.31;
  const u = () => {
    const W = +$("W").value * 1000, f = +$("f").value * 1000, mfd = +$("m").value; $("Wv").textContent = (W / 1000).toFixed(2) + " mm"; $("fv").textContent = (f / 1000).toFixed(2) + " mm"; $("mv").textContent = mfd.toFixed(1) + " µm";
    const q2 = OPT.lens(OPT.q0(W, lam), f), w1 = Math.sqrt(lam * q2[1] / Math.PI), w2 = mfd / 2, zR = Math.PI * w1 * w1 / lam;
    const L = Math.max(5, 4 * Math.min(zR, Math.PI * w2 * w2 / lam)), zs = range(-L, L, 301), et = zs.map(z => OPT.eta(w1, w2, z, lam));
    const pk = OPT.eta(w1, w2, 0, lam), lim = pk * Math.pow(10, -0.1), zr = Math.PI * w1 * w2 / lam * Math.sqrt(Math.max(0, 4 / lim - (w1 / w2 + w2 / w1) ** 2)) / 1;
    const x0 = 70, y0 = 30, w = 540, h = 180, X = C3.X(x0, w, -L, L);
    let s = C3.frame(x0, y0, w, h, -L, L, 0, 1, [-L, -L / 2, 0, L / 2, L], [0, 0.25, 0.5, 0.75, 1], "facet position relative to the focus (µm)", "coupling η", v => v.toFixed(1), v => v.toFixed(2));
    s += `<rect x="${X(-zr)}" y="${y0}" width="${Math.max(0, X(zr) - X(-zr))}" height="${h}" fill="${PT}" fill-opacity="0.15"/>` + plot(x0, y0, w, h, zs, et, -L, L, 0, 1, PC, 2.8);
    fig.innerHTML = svg(y0 + h + 42, s);
    $("ro").innerHTML = OPT.ro([["focused MFD", f2(2 * w1, 2) + " µm"], ["best η", f2(100 * pk, 1) + " % (" + f2(-OPT.dB(pk), 2) + " dB)"], ["1 dB axial range", "±" + f2(zr, 1) + " µm"]]);
  };
  ["W", "f", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "6. Lens as a phase", t: "A lens is a phase profile: the road to a metalens",
intu: String.raw`What a thin lens really does is add a phase that depends on the radius, so that every ray arrives at the focus in step. A glass lens does it with thickness. A flat lens can do it with a pattern of nanopillars, each adding a chosen phase from 0 to \(2\pi\). Because phase repeats every \(2\pi\), the profile can be wrapped into zones, like a Fresnel lens. Drag the focal length and the aperture. Near the edge the zones get narrow, and the local zone width is \(\lambda/\sin\theta\). A high NA lens needs zones barely a wavelength wide, which is why metalens pillars are packed at subwavelength spacing. This is the bridge to the metalens week.`,
eq: String.raw`\[ \varphi(r) = -\frac{2\pi}{\lambda}\left(\sqrt{r^2 + f^2} - f\right) \;\bmod\; 2\pi \;\approx\; -\frac{\pi r^2}{\lambda f}, \qquad \Lambda_{\mathrm{local}}(r) = \frac{\lambda}{\sin\theta(r)}, \quad \sin\theta = \frac{r}{\sqrt{r^2 + f^2}} \]`,
sym: [[String.raw`\(\varphi(r)\)`, "phase the lens must add at radius r"], [String.raw`\(r\)`, "radial position on the lens"], [String.raw`\(f\)`, "focal length"], [String.raw`\(\Lambda_{\mathrm{local}}\)`, "width of one 2π zone at radius r"], [String.raw`\(\theta(r)\)`, "angle of the ray from r to the focus"]],
how: [String.raw`The path from radius \(r\) to the focus is \(\sqrt{r^2 + f^2}\), longer than the axial path \(f\).`, "The lens adds the opposite phase so all paths arrive in phase. That is the hyperbolic profile.", String.raw`Expanding for \(r \ll f\) gives the parabolic phase \(-\pi r^2/(\lambda f)\), which is exactly the thin lens ABCD element.`, String.raw`The gradient \(d\varphi/dr = -k\sin\theta\) is a local grating, and a \(2\pi\) step every \(\lambda/\sin\theta\) is the zone width.`],
say: String.raw`A lens adds the hyperbolic phase that puts every path in step at the focus, and wrapped modulo 2 pi it becomes the zone pattern a metalens writes with nanopillars.`,
num: String.raw`At 850 nm, aperture radius 20 µm, \(f = 20\) µm: NA 0.71, 9.7 zones, edge zone width 1.2 µm. With 350 nm pillar spacing that is only 3.4 pillars per zone, so the phase is coarsely sampled at the edge.`,
r(fig, ctl) {
  ctl.innerHTML = sl("f", "Focal length f (µm)", 5, 100, 1, 20) + sl("R", "Aperture radius (µm)", 5, 50, 1, 20) + `<div id="ro"></div>`;
  const lam = 0.85;
  const u = () => {
    const f = +$("f").value, R = +$("R").value; $("fv").textContent = f + " µm"; $("Rv").textContent = R + " µm";
    const k = 2 * Math.PI / lam, rs = range(0, R, 800), hyp = rs.map(r => -k * (Math.sqrt(r * r + f * f) - f)), par = rs.map(r => -Math.PI * r * r / (lam * f));
    const wrap = v => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const x0 = 70, y0 = 30, w = 540, h = 150;
    let s = C3.frame(x0, y0, w, h, 0, R, 0, 2 * Math.PI, [0, R / 4, R / 2, 3 * R / 4, R], [0, Math.PI, 2 * Math.PI], "radius r (µm)", "phase mod 2π", v => v.toFixed(0), v => ["0", "π", "2π"][Math.round(v / Math.PI)]);
    let d = "", prev = null; const X = C3.X(x0, w, 0, R), Y = C3.Y(y0, h, 0, 2 * Math.PI);
    rs.forEach((r, i) => { const v = wrap(hyp[i]); d += (prev !== null && Math.abs(v - prev) > Math.PI ? "M" : (d ? "L" : "M")) + X(r).toFixed(1) + " " + Y(v).toFixed(1); prev = v; });
    s += `<path d="${d}" fill="none" stroke="${PC}" stroke-width="2.2"/>`;
    const err = Math.abs(hyp[hyp.length - 1] - par[par.length - 1]) / (2 * Math.PI);
    // pillar strip
    const sy = y0 + h + 44; for (let i = 0; i < 120; i++) { const r = R * (i + 0.5) / 120, v = wrap(-k * (Math.sqrt(r * r + f * f) - f)) / (2 * Math.PI); s += `<rect x="${(x0 + i * w / 120).toFixed(1)}" y="${(sy + 22 - 4 - 18 * v).toFixed(1)}" width="${(w / 120 * 0.7).toFixed(2)}" height="${(4 + 18 * v).toFixed(1)}" fill="${PB}"/>`; }
    s += tx(x0, sy + 38, "pillar width standing in for the local phase (taller is more phase)");
    fig.innerHTML = svg(sy + 46, s);
    const sinE = R / Math.sqrt(R * R + f * f);
    $("ro").innerHTML = OPT.ro([["NA", f2(sinE, 2)], ["number of 2π zones", f2((Math.sqrt(R * R + f * f) - f) / lam, 1)], ["edge zone width", f2(lam / sinE, 2) + " µm"], ["parabolic error at edge", f2(err, 2) + " waves"]]);
  };
  $("f").oninput = u; $("R").oninput = u; u();
}}
],
summary: String.raw`A Gaussian beam is carried by one complex number, \(q = z + i z_R\), and every paraxial element moves it by the same ABCD matrix that traces rays. A thin lens keeps the radius and changes the curvature, so it turns one Gaussian into another. A collimated beam of radius \(W\) focuses to \(w_0' = \lambda f/(\pi W)\), and the depth of focus shrinks as the square of the spot. Near a waist ray optics fails: the image distance peaks at \(f + f^2/(2z_R)\). Coupling a focused beam into a waveguide is the overlap of two Gaussians, limited by the size ratio and, along the axis, by the curvature mismatch. A lens is a hyperbolic phase profile, and wrapped modulo \(2\pi\) it is a metalens.`,
sheet: [
[String.raw`\[ q = z + i z_R, \quad \frac{1}{q} = \frac{1}{R} - i\frac{\lambda}{\pi n w^2} \]`, "q parameter"],
[String.raw`\[ q_2 = \frac{A q_1 + B}{C q_1 + D}, \quad \text{lens: } \frac{1}{q_2} = \frac{1}{q_1} - \frac{1}{f} \]`, "ABCD law and the thin lens"],
[String.raw`\[ w_0' \approx \frac{\lambda f}{\pi W}, \quad 2z_R' = \frac{2\pi w_0'^2}{\lambda} \]`, "Focused spot and depth of focus"],
[String.raw`\[ \frac{1}{s + z_R^2/(s - f)} + \frac{1}{s'} = \frac{1}{f}, \quad m = \left[(1 - s/f)^2 + (z_R/f)^2\right]^{-1/2} \]`, "Self's lens formula for Gaussian beams"],
[String.raw`\[ \eta = \frac{4}{(w_1/w_2 + w_2/w_1)^2 + (\lambda z/\pi n w_1 w_2)^2} \]`, "Axial mode matching (Joyce and DeLoach)"],
[String.raw`\[ \varphi(r) = -\frac{2\pi}{\lambda}\left(\sqrt{r^2 + f^2} - f\right) \]`, "Hyperbolic lens phase"]],
consts: String.raw`Lengths in µm unless marked. Wavelengths 850, 1310 and 1550 nm, beams in air (n = 1). SMF 28 MFD 10.4 µm at 1550 nm. The metalens pillar spacing is a typical teaching value.`,
teach: [
  "Draw a beam with a waist, mark w0 and z_R, and write q = z + i z_R.",
  "Write the lens rule 1/q2 = 1/q1 − 1/f and say: the lens changes curvature, not radius.",
  "Draw a wide beam converging to a waist and write w0' = λf/(πW). Point out that a smaller spot means a shorter depth of focus.",
  "Sketch s' against s for rays and for a Gaussian, and mark the peak at f + f²/(2z_R).",
  "Write the coupling of two Gaussians with a focus error and say which term is size and which is curvature.",
  "Draw a wrapped phase sawtooth and say: that is a metalens."
],
qa: [
  ["Why does the image distance not go to infinity when the waist is at s = f?", String.raw`Because the input is not a point source. A waist of finite size diverges at a finite angle, and the lens can only collimate that angle so far. The output waist at the back focal plane has radius \(\lambda f/(\pi w_0)\), finite, not a collimated beam to infinity.`],
  ["Can a lens make the spot smaller than the wavelength?", String.raw`Not in a paraxial Gaussian sense. The smallest waist is about \(\lambda/(\pi\,\mathrm{NA})\), and NA is at most the index of the medium. A tightly focused spot also stops being Gaussian and needs vector diffraction theory.`],
  ["Why not just focus a fiber beam straight onto a silicon wire?", "The silicon mode is about 0.4 µm in radius. A matched focus would need NA near 1 and alignment within tens of nanometres along the axis. That is why chips use inverted tapers or overlays to grow the mode to a few micrometres first."],
  ["Is a metalens better than a glass lens?", "It is flat, thin and made in the same lithography as the chip, which helps integration. It is usually more chromatic and less efficient at high NA, because the phase is sampled by a finite number of pillars per zone."]
],
mistakes: [
  "Using the ray optics image formula for a beam whose waist sits near the front focal plane.",
  "Mixing the 1/e² intensity radius with the 1/e field radius or the FWHM when quoting a waist.",
  "Forgetting that the Rayleigh range and the depth of focus shrink with the square of the spot size.",
  "Using the parabolic lens phase at high NA, where the hyperbolic profile is needed."
],
sources: ["H. Kogelnik and T. Li, Laser beams and resonators, Appl. Opt. 5, 1550 (1966)", "S. A. Self, Focusing of spherical Gaussian beams, Appl. Opt. 22, 658 (1983)", "W. B. Joyce and B. C. DeLoach, Alignment of Gaussian beams, Appl. Opt. 23, 4187 (1984)", "B. E. A. Saleh and M. C. Teich, Fundamentals of Photonics, 2nd ed. (Wiley, 2007), Ch. 3 (beam optics)", "M. Khorasaninejad and F. Capasso, Metalenses: versatile multifunctional photonic components, Science 358, eaam8100 (2017)", "FDTD shelf Lesson 4.3 (Gaussian beams) and Lesson 6.3 (overlap integrals), PIC Part 1 Lesson 3 (couplers)"]
});
})();
