(function () {
/* Coupling optics Lesson 3: radiometry and étendue, and the limit they set on LED to waveguide coupling. All numbers are computed live. */
const { PC, PB, PT, PP, PA } = OPT.col, tx = OPT.tx, f2 = OPT.f;
const sci = v => { if (!Number.isFinite(v)) return "none"; const e = Math.floor(Math.log10(Math.abs(v))); return e >= -2 && e <= 3 ? f2(v, e >= 2 ? 0 : 2) : (v / Math.pow(10, e)).toFixed(2) + "×10" + String(e).split("").map(c => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c] || "⁻").join(""); };

addLesson("pic", "optics", {
level: "Core",
id: "pic-optics-l3", title: "Radiometry and étendue: how much LED light a waveguide can take", short: "3. Radiometry and étendue",
big: String.raw`Radiometry is bookkeeping for light power: how much there is, how much falls on an area, how much goes into a direction, and how bright a surface looks. The quantity that matters most is radiance, the power per area per solid angle. A lens can make a spot smaller only by making the light arrive from a wider range of angles, so the product of area and solid angle, the étendue, can never shrink in a passive optical system. A waveguide also has an étendue, its core area times its acceptance solid angle, and it works out to about one wavelength squared per mode. Put the two together and you get the hard limit on coupling an LED into a waveguide: the ratio of the waveguide's étendue to the LED's. No lens, mirror or metalens can beat it. That is why work on LED to waveguide coupling is really work on making the emitter small and directional, and on choosing the waveguide.`,
bridge: String.raw`Radiometric definitions follow Boyd, Radiometry and the Detection of Optical Radiation, and Saleh and Teich Ch. 2. Étendue and its conservation follow Chaves, Introduction to Nonimaging Optics. The link between étendue and mode count is the one used for fibers by Snyder and Love. It closes the 1/M argument of the previous lesson. The LED and waveguide numbers are teaching values. They are not taken from Prof. Li's group, whose device parameters are not confirmed here.`,
cards: [

{s: "1. Four quantities", t: "Flux, irradiance, intensity and radiance",
intu: String.raw`Take an LED that emits 1 mW from a small disk. The flux is the total power. The intensity is how much of it goes into each steradian in a given direction. The irradiance is how much lands on each square metre of a surface some distance away, and it falls with the square of the distance. The radiance is the brightness of the emitting surface itself: power per area of the source per steradian. Drag the power, the LED size and the distance. Notice that the radiance does not depend on the distance at all. It is the property of the source that a lens can never increase.`,
eq: String.raw`\[ \Phi\ [\mathrm{W}], \qquad E = \frac{d\Phi}{dA}\ [\mathrm{W/m^2}], \qquad I = \frac{d\Phi}{d\Omega}\ [\mathrm{W/sr}], \qquad L = \frac{d^2\Phi}{dA\,\cos\theta\, d\Omega}\ [\mathrm{W/(m^2\,sr)}] \]\[ \text{Lambertian disk: } \Phi = \pi L A, \quad I(\theta) = L A\cos\theta, \quad E(r) = \frac{L A}{r^2}\ \text{on axis} \]`,
sym: [[String.raw`\(\Phi\)`, "radiant flux, total power"], [String.raw`\(E\)`, "irradiance, power per receiving area"], [String.raw`\(I\)`, "radiant intensity, power per solid angle"], [String.raw`\(L\)`, "radiance, power per projected source area per solid angle"], [String.raw`\(A\)`, "emitting area"], [String.raw`\(\theta\)`, "angle from the surface normal"], [String.raw`\(r\)`, "distance from the source, large compared with its size"]],
how: [String.raw`Radiance is the most detailed of the four. The others are integrals of it over area, angle or both.`, String.raw`A Lambertian surface has the same radiance in every direction. Its intensity then falls as \(\cos\theta\) because the projected area shrinks.`, String.raw`Integrate \(L\cos\theta\) over the hemisphere: \(\int_0^{2\pi}\!\int_0^{\pi/2} \cos\theta\sin\theta\, d\theta\, d\phi = \pi\), so \(\Phi = \pi L A\).`, String.raw`Far away the source looks like a point, so \(E = I/r^2\) on axis.`],
say: String.raw`Radiance is power per projected area per steradian, it is the same at any distance, and for a Lambertian emitter the total power is pi times radiance times area.`,
num: String.raw`1 mW from a 20 µm diameter Lambertian LED: \(L = 1.0\times10^{6}\) W/(m² sr), \(I = 0.32\) mW/sr, irradiance 32 mW/cm² at 1 mm. A 1 mW single-mode laser has \(L \approx \Phi/\lambda^2 \approx 1.4\times10^{9}\) W/(m² sr) at 850 nm, about a thousand times brighter.`,
r(fig, ctl) {
  ctl.innerHTML = sl("P", "LED power Φ (mW)", 0.01, 10, 0.01, 1) + sl("D", "LED diameter (µm)", 1, 100, 1, 20) + sl("r", "Distance r (mm)", 0.1, 10, 0.1, 1) + `<div id="ro"></div>`;
  const u = () => {
    const P = +$("P").value * 1e-3, D = +$("D").value * 1e-6, r = +$("r").value * 1e-3; $("Pv").textContent = (P * 1e3).toFixed(2) + " mW"; $("Dv").textContent = (D * 1e6).toFixed(0) + " µm"; $("rv").textContent = (r * 1e3).toFixed(1) + " mm";
    const A = Math.PI * D * D / 4, L = P / (Math.PI * A), I0 = P / Math.PI, E = I0 / (r * r);
    // polar lobe of a Lambertian source and a detector at distance r
    const cx = 120, cy = 210, R = 150; let s = `<line x1="${cx - 100}" x2="${cx + 100}" y1="${cy}" y2="${cy}" stroke="var(--p)"/>` + `<rect x="${cx - 14}" y="${cy - 4}" width="28" height="8" fill="${PC}"/>`;
    let d = ""; for (let i = 0; i <= 90; i++) { const t = (i / 90 - 0.5) * Math.PI, rr = R * Math.cos(t); d += (i ? "L" : "M") + (cx + rr * Math.sin(t)).toFixed(1) + " " + (cy - rr * Math.cos(t)).toFixed(1); }
    s += `<path d="${d}" fill="${PC}" fill-opacity="0.15" stroke="${PC}"/>` + tx(cx, cy + 22, "Lambertian lobe, I(θ) = I₀ cos θ", "middle");
    const dx = 300 + Math.min(300, 30 * Math.log10(r * 1e4) * 10 / 3);
    s += `<line x1="${cx + 14}" x2="${dx}" y1="${cy - 70}" y2="${cy - 70}" stroke="var(--b)" stroke-dasharray="4 3"/>` + `<rect x="${dx}" y="${cy - 110}" width="10" height="80" fill="${PB}"/>` + tx(dx + 5, cy - 118, "detector", "middle") + tx((cx + dx) / 2, cy - 78, `r = ${(r * 1e3).toFixed(1)} mm`, "middle");
    s += tx(400, 40, "radiance stays the same at any r", "middle", "t") + tx(400, 60, "irradiance falls as 1/r²", "middle", "t");
    fig.innerHTML = svg(240, s);
    $("ro").innerHTML = OPT.ro([["radiance L", sci(L) + " W/(m² sr)"], ["on-axis intensity I₀", f2(I0 * 1e3, 3) + " mW/sr"], ["irradiance at r", sci(E / 10) + " mW/cm²"], ["source area", f2(A * 1e12, 0) + " µm²"]]);
  };
  ["P", "D", "r"].forEach(i => $(i).oninput = u); u();
}},

{s: "2. Cones", t: "How much of a Lambertian emitter a cone can catch",
intu: String.raw`A lens or a waveguide facet accepts light only inside a cone of half angle \(\theta\). For a Lambertian emitter the fraction it catches is \(\sin^2\theta\), which is just the NA squared. An NA of 0.5 catches only a quarter of the light. Many LEDs are more directional than Lambertian because of their structure, which is modelled by a \(\cos^m\theta\) lobe. Drag the cone and the exponent. Light born inside a high index semiconductor has a worse problem first: only the light inside the small escape cone of total internal reflection gets out at all, which is the light extraction problem.`,
eq: String.raw`\[ \frac{\Phi(\theta)}{\Phi_{\mathrm{total}}} = 1 - \cos^{m+1}\theta \ \xrightarrow{m = 1}\ \sin^2\theta = \mathrm{NA}^2, \qquad \theta_c = \arcsin\frac{1}{n_s}, \qquad \eta_{\mathrm{esc}} \approx \frac{1 - \cos\theta_c}{2} \]`,
sym: [[String.raw`\(\theta\)`, "half angle of the accepting cone"], [String.raw`\(m\)`, "directivity exponent, 1 for Lambertian, larger is more forward"], ["NA", "numerical aperture of the cone in air, sin θ"], [String.raw`\(n_s\)`, "index of the semiconductor"], [String.raw`\(\theta_c\)`, "critical angle for total internal reflection"], [String.raw`\(\eta_{\mathrm{esc}}\)`, "fraction of isotropic internal emission that leaves through one flat face, before Fresnel loss"]],
how: [String.raw`Write \(I(\theta) = I_0\cos^m\theta\) and integrate \(I\,2\pi\sin\theta\, d\theta\) from 0 to \(\theta\).`, String.raw`The integral is \(\propto 1 - \cos^{m+1}\theta\). Divide by the value at \(\pi/2\), which is 1.`, String.raw`For \(m = 1\) this is \(\sin^2\theta\).`, String.raw`Inside the semiconductor the emission is isotropic over \(4\pi\), and only the cap of half angle \(\theta_c\) escapes one face, a solid angle fraction \((1 - \cos\theta_c)/2\).`],
say: String.raw`A cone of numerical aperture NA collects NA squared of a Lambertian emitter, and inside a GaAs LED only about 2 percent of the light even reaches the escape cone of one face.`,
num: String.raw`NA 0.2: 4 percent. NA 0.5: 25 percent. A GaAs LED (\(n_s = 3.5\)): critical angle 16.6°, escape fraction 2.1 percent per face before Fresnel loss. That is why LEDs use textured surfaces, domes or photonic structures.`,
r(fig, ctl) {
  ctl.innerHTML = sl("NA", "Cone NA = sin θ", 0.05, 1, 0.01, 0.5) + sl("m", "Directivity exponent m", 1, 20, 1, 1) + `<div id="ro"></div>`;
  const u = () => {
    const NA = +$("NA").value, m = +$("m").value; $("NAv").textContent = NA.toFixed(2); $("mv").textContent = m;
    const th = Math.asin(NA), frac = 1 - Math.pow(Math.cos(th), m + 1);
    const cx = 200, cy = 220, R = 180; let s = `<line x1="${cx - R}" x2="${cx + R}" y1="${cy}" y2="${cy}" stroke="var(--p)"/>`;
    s += `<path d="M${cx} ${cy} L${cx - R * Math.sin(th)} ${cy - R * Math.cos(th)} A${R} ${R} 0 0 1 ${cx + R * Math.sin(th)} ${cy - R * Math.cos(th)} Z" fill="${PT}" fill-opacity="0.18" stroke="${PT}"/>`;
    let d = ""; for (let i = 0; i <= 120; i++) { const t = (i / 120 - 0.5) * Math.PI, rr = R * 0.95 * Math.pow(Math.cos(t), m); d += (i ? "L" : "M") + (cx + rr * Math.sin(t)).toFixed(1) + " " + (cy - rr * Math.cos(t)).toFixed(1); }
    s += `<path d="${d}" fill="${PC}" fill-opacity="0.2" stroke="${PC}" stroke-width="2"/>` + `<rect x="${cx - 12}" y="${cy - 3}" width="24" height="6" fill="${PC}"/>`;
    // bar
    const bx = 470, by = 40, bh = 180; s += `<rect x="${bx}" y="${by}" width="40" height="${bh}" fill="var(--sunk)" stroke="var(--b)"/><rect x="${bx}" y="${by + bh * (1 - frac)}" width="40" height="${bh * frac}" fill="${PT}"/>` + tx(bx + 50, by + bh / 2, `${f2(100 * frac, 1)} % caught`, null, "t") + tx(bx + 20, by + bh + 18, "fraction", "middle");
    s += tx(cx, 20, `green: accepted cone, θ = ${f2(th * 180 / Math.PI, 1)}°. Red: emission lobe cos^${m} θ`, "middle", "ts");
    fig.innerHTML = svg(250, s);
    $("ro").innerHTML = OPT.ro([["fraction in cone", f2(100 * frac, 1) + " %"], ["Lambertian would give", f2(100 * NA * NA, 1) + " %"], ["GaAs escape cone", "16.6°, 2.1 %"]]);
  };
  $("NA").oninput = u; $("m").oninput = u; u();
}},

{s: "3. Étendue", t: "Étendue: area times solid angle can never shrink",
intu: String.raw`Image the LED with a lens. Make the image smaller by a factor \(m\) and the light arrives at the image from a cone whose NA is larger by the same factor. Area goes down, angle goes up, and their product, the étendue, stays fixed. Drag the magnification. When the image side NA would have to exceed 1 in air, or the index of the medium in general, there is no way to make the spot smaller without throwing light away. This is the second law of thermodynamics for light: a passive system cannot make a source look brighter than it is.`,
eq: String.raw`\[ G = n^2 \int\!\!\int \cos\theta\, dA\, d\Omega = \pi\, n^2 A \sin^2\theta = \pi A\, \mathrm{NA}^2, \qquad G_{\mathrm{out}} \ge G_{\mathrm{in}}, \qquad \frac{L}{n^2} \ \text{conserved} \]`,
sym: [[String.raw`\(G\)`, "étendue, units of area times steradian (µm² sr)"], [String.raw`\(n\)`, "refractive index of the medium the light is in"], [String.raw`\(A\)`, "area of the beam or source"], [String.raw`\(\theta\)`, "half angle of the cone in that medium"], ["NA", String.raw`numerical aperture \(n\sin\theta\)`], [String.raw`\(L/n^2\)`, "basic radiance, the brightness that no passive system can raise"]],
how: [String.raw`For a uniform cone, \(\int\cos\theta\, d\Omega = \pi\sin^2\theta\), so \(G = \pi n^2 A\sin^2\theta\).`, "Liouville's theorem: the volume that rays occupy in position and direction space is preserved by any lossless optical system.", String.raw`With aberrations or scattering the rays spread out, so \(G\) can grow but never shrink.`, String.raw`Since \(\Phi = (L/n^2)\,G\) for a uniform source, conserving power and étendue means conserving \(L/n^2\).`],
say: String.raw`Étendue, pi times area times NA squared, is conserved by a perfect optical system and grows in a real one, so no lens can concentrate light into a smaller area and smaller angle at the same time.`,
num: String.raw`A 20 µm LED collected at NA 0.5: \(G = \pi\times314\times0.25 = 247\) µm² sr. Demagnify 4 times to a 5 µm spot and the image side NA is 2.0, impossible in air and even in silicon nitride (\(n = 2.0\)) it needs the full half space.`,
r(fig, ctl) {
  ctl.innerHTML = sl("D", "Source diameter (µm)", 1, 50, 1, 20) + sl("NA", "Collected NA", 0.05, 1, 0.01, 0.5) + sl("m", "Magnification (image / source)", 0.1, 3, 0.01, 1) + `<div id="ro"></div>`;
  const u = () => {
    const D = +$("D").value, NA = +$("NA").value, m = +$("m").value; $("Dv").textContent = D + " µm"; $("NAv").textContent = NA.toFixed(2); $("mv").textContent = m.toFixed(2);
    const D2 = m * D, NA2 = NA / m, ok = NA2 <= 1, G = Math.PI * (Math.PI * D * D / 4) * NA * NA;
    const cy = 130, lx = 340, S = 3, h1 = Math.min(90, D * S / 2), h2 = Math.min(90, D2 * S / 2);
    const t1 = Math.asin(Math.min(1, NA)), t2 = Math.asin(Math.min(1, NA2));
    const zL = Math.min(260, 100 / Math.tan(t1)), zR = Math.min(260, 100 / Math.tan(t2));
    let s = `<line x1="20" x2="660" y1="${cy}" y2="${cy}" stroke="var(--b)" stroke-dasharray="3 3"/>`;
    s += `<line x1="${lx - zL}" x2="${lx - zL}" y1="${cy - h1}" y2="${cy + h1}" stroke="${PC}" stroke-width="5"/>` + tx(lx - zL, cy + h1 + 18, "source", "middle");
    s += `<path d="M${lx - zL} ${cy} L${lx} ${cy - 100} L${lx} ${cy + 100} Z" fill="${PC}" fill-opacity="0.12" stroke="${PC}"/>`;
    s += `<ellipse cx="${lx}" cy="${cy}" rx="6" ry="104" fill="${PB}" fill-opacity="0.35" stroke="${PB}"/>`;
    s += `<path d="M${lx + zR} ${cy} L${lx} ${cy - 100} L${lx} ${cy + 100} Z" fill="${ok ? PT : PC}" fill-opacity="0.12" stroke="${ok ? PT : PC}"/>`;
    s += `<line x1="${lx + zR}" x2="${lx + zR}" y1="${cy - h2}" y2="${cy + h2}" stroke="${ok ? PT : PC}" stroke-width="5"/>` + tx(lx + zR, cy + h2 + 18, "image", "middle");
    s += tx(340, 18, ok ? "same étendue on both sides" : "image side NA above 1: impossible in air, light must be lost", "middle", "th");
    fig.innerHTML = svg(250, s);
    $("ro").innerHTML = OPT.ro([["étendue G", f2(G, 1) + " µm² sr"], ["image diameter", f2(D2, 1) + " µm"], ["image side NA", f2(NA2, 2) + (ok ? "" : " (too high)")], ["A·NA² both sides", f2(D * D * NA * NA, 1) + " = " + f2(D2 * D2 * NA2 * NA2, 1)]]);
  };
  ["D", "NA", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Modes are étendue", t: "A waveguide's étendue counts its modes",
intu: String.raw`Draw the light a waveguide accepts as a box in a space of position across the core and direction (sin θ). The core width sets one side, the NA sets the other. Diffraction says a beam narrower than \(\Delta x\) spreads over at least \(\lambda/\Delta x\) in sin θ, so each mode fills a cell of size about \(\lambda\) in this space. Count the cells and you have counted the modes. In two transverse dimensions each mode takes about \(\lambda^2\) of étendue, per polarization. Drag the core size and NA. A single-mode waveguide has an étendue of about \(\lambda^2\), tiny compared with any LED.`,
eq: String.raw`\[ G_{\mathrm{wg}} = \pi A_{\mathrm{core}}\, \mathrm{NA}^2, \quad \mathrm{NA} = \sqrt{n_{\mathrm{core}}^2 - n_{\mathrm{clad}}^2}, \qquad M \approx \frac{2\,G}{\lambda^2} \ \ (\text{both polarizations}) \]<div class="eqnote">check: a step index fiber of core radius a has G = π²a²NA², so 2G/λ² = V²/2, the usual large V mode count</div>`,
sym: [[String.raw`\(A_{\mathrm{core}}\)`, "core cross section area"], ["NA", "acceptance numerical aperture from the core and cladding indices"], [String.raw`\(M\)`, "approximate number of guided modes, counting both polarizations"], [String.raw`\(V\)`, "normalized frequency of a fiber, \\((2\\pi a/\\lambda)\\,\\mathrm{NA}\\)"]],
how: ["Position and direction are a Fourier pair, so a mode occupies about one cell of λ in each transverse dimension of phase space.", String.raw`Two transverse dimensions give \(\lambda^2\) per mode per polarization, and two polarizations double it.`, String.raw`For a step index fiber, \(G = \pi\cdot\pi a^2\cdot\mathrm{NA}^2\) and \(2G/\lambda^2 = V^2/2\), which matches the standard count.`, "The formula is good for many modes. Near one mode it only says the étendue is of order λ²."],
say: String.raw`Each guided mode takes about lambda squared of étendue per polarization, so the mode count of a waveguide is about twice its étendue over lambda squared.`,
num: String.raw`At 850 nm: a 20 by 20 µm polymer or glass core with NA 0.2 has \(G = 50\) µm² sr and about 140 modes. A 50 µm multimode fiber with NA 0.2: 247 µm² sr, about 680 modes. A single-mode silicon nitride strip: about 0.7 µm² sr.`,
r(fig, ctl) {
  ctl.innerHTML = sl("a", "Core width (µm, square core)", 0.5, 60, 0.5, 20) + sl("NA", "Waveguide NA", 0.05, 1, 0.01, 0.2) + `<div id="ro"></div>`;
  const lam = 0.85;
  const u = () => {
    const a = +$("a").value, NA = +$("NA").value; $("av").textContent = a.toFixed(1) + " µm"; $("NAv").textContent = NA.toFixed(2);
    const G = Math.PI * a * a * NA * NA, M = Math.max(1, 2 * G / (lam * lam)), n1 = 2 * a * NA / lam;
    const x0 = 80, y0 = 30, w = 480, h = 190;
    const bw = Math.min(w, a * w / 60), bh = Math.min(h, NA * h), bx = x0 + (w - bw) / 2, by = y0 + (h - bh) / 2;
    let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="var(--b)"/>` + tx(x0 + w / 2, y0 + h + 18, "position across the core x (−30 to 30 µm)", "middle") + `<text class="ts" x="${x0 - 14}" y="${y0 + h / 2}" text-anchor="middle" transform="rotate(-90 ${x0 - 14} ${y0 + h / 2})">direction sin θ (−1 to 1)</text>`;
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${PT}" fill-opacity="0.18" stroke="${PT}" stroke-width="2"/>`;
    // split the box into about n1 cells, each of area lambda in (x, sin theta)
    const nc = Math.max(1, Math.round(n1)), nx = Math.max(1, Math.round(Math.sqrt(nc * bw / Math.max(bh, 1)))), ny = Math.max(1, Math.round(nc / nx));
    if (nx * ny < 400) { for (let i = 1; i < nx; i++) s += `<line x1="${bx + i * bw / nx}" x2="${bx + i * bw / nx}" y1="${by}" y2="${by + bh}" stroke="${PT}" stroke-opacity="0.5"/>`; for (let j = 1; j < ny; j++) s += `<line x1="${bx}" x2="${bx + bw}" y1="${by + j * bh / ny}" y2="${by + j * bh / ny}" stroke="${PT}" stroke-opacity="0.5"/>`; }
    s += tx(x0 + w / 2, 20, `one dimension: about ${f2(Math.max(1, n1), 1)} cells of size λ across the box`, "middle", "ts");
    fig.innerHTML = svg(y0 + h + 28, s);
    $("ro").innerHTML = OPT.ro([["étendue G", f2(G, 2) + " µm² sr"], ["G / λ²", f2(G / (lam * lam), 1)], ["modes M ≈ 2G/λ²", M < 2.5 ? "about 1 to 2, single mode" : f2(M, 0)]]);
  };
  $("a").oninput = u; $("NA").oninput = u; u();
}},

{s: "5. The coupling limit", t: "The étendue limit on LED to waveguide coupling",
intu: String.raw`Now put the source and the waveguide together. The LED fills an étendue set by its area and its emission cone. The waveguide accepts an étendue set by its core and NA. If the LED's is larger, the best any passive optics can do is the ratio of the two, the same \(1/M\) counting as in the previous lesson, now with numbers. Drag the LED size and pick a waveguide. For a single-mode waveguide the limit falls with the square of the LED diameter, which is why micro and nano LEDs, and emitters built right into the waveguide, are the only route to good single-mode coupling. A metalens or any other lens can reach this limit, but cannot pass it.`,
eq: String.raw`\[ \eta_{\max} = \min\!\left(1,\ \frac{G_{\mathrm{wg}}}{G_{\mathrm{LED}}}\right) = \min\!\left(1,\ \frac{M_{\mathrm{wg}}}{M_{\mathrm{LED}}}\right), \qquad G_{\mathrm{LED}} = \pi A_{\mathrm{LED}}\, \mathrm{NA}_{\mathrm{LED}}^2, \qquad M = \frac{2G}{\lambda^2} \]`,
sym: [[String.raw`\(\eta_{\max}\)`, "best possible coupling with ideal lossless optics, for a source of uniform radiance"], [String.raw`\(G_{\mathrm{LED}}\)`, "étendue of the emission that leaves the LED"], [String.raw`\(\mathrm{NA}_{\mathrm{LED}}\)`, "NA of the emission cone, 1 for a Lambertian emitter into air"], [String.raw`\(M_{\mathrm{wg}}\)`, "modes the waveguide accepts, 1 for a single-mode guide in one polarization"]],
how: ["The LED radiance is uniform over its area and cone, so its power is spread evenly over its étendue, or equally over its M modes.", "A passive system cannot squeeze that power into a smaller étendue.", "So at most the fraction of the LED's étendue that fits inside the waveguide's can be coupled.", String.raw`For a single-mode guide, \(\eta_{\max} \approx \lambda^2/(2 G_{\mathrm{LED}})\), falling as the inverse square of the LED diameter.`],
say: String.raw`The best possible LED to waveguide coupling is the ratio of the waveguide's étendue to the LED's, which for a single-mode waveguide is about lambda squared over twice the LED étendue.`,
num: String.raw`At 850 nm into air (\(\mathrm{NA}_{\mathrm{LED}} = 1\)): a 10 µm LED has \(G = 247\) µm² sr and about 680 modes, so a single-mode guide takes at most 0.15 percent (28 dB loss). A 1 µm LED: at most 15 percent (8 dB). The same 10 µm LED into a 20 µm core with NA 0.2: at most 20 percent (7 dB).`,
r(fig, ctl) {
  const WG = { sm: ["single-mode, one polarization", () => 1], mm20: ["20 µm core, NA 0.2", lam => 2 * Math.PI * 400 * 0.04 / (lam * lam)], mm50: ["50 µm fiber, NA 0.2", lam => 2 * Math.PI * Math.PI * 625 * 0.04 / (lam * lam)] };
  ctl.innerHTML = sl("D", "LED diameter (µm, log)", -0.7, 2, 0.01, 1) + sl("NA", "LED emission NA", 0.1, 1, 0.01, 1) + btns([["sm", "Single-mode"], ["mm20", "20 µm multimode"], ["mm50", "50 µm fiber"]], "w") + `<div id="ro"></div>`;
  let cur = "sm"; ctl.querySelectorAll("button[data-w]").forEach(b => b.onclick = () => { cur = b.dataset.w; pick(ctl, "w", cur); u(); }); pick(ctl, "w", cur);
  const lam = 0.85;
  const u = () => {
    const D = Math.pow(10, +$("D").value), NA = +$("NA").value; $("Dv").textContent = f2(D, D < 10 ? 2 : 1) + " µm"; $("NAv").textContent = NA.toFixed(2);
    const Mwg = WG[cur][1](lam), Mled = Dd => 2 * Math.PI * (Math.PI * Dd * Dd / 4) * NA * NA / (lam * lam), eta = Dd => Math.min(1, Mwg / Mled(Dd));
    const x0 = 80, y0 = 30, w = 520, h = 180, ds = range(-0.7, 2, 200);
    let s = C3.frame(x0, y0, w, h, -0.7, 2, -50, 0, [-0.5, 0, 0.5, 1, 1.5, 2], [-50, -40, -30, -20, -10, 0], "LED diameter (µm)", "best coupling (dB)", v => f2(Math.pow(10, v), v < 0 ? 1 : 0), v => v.toFixed(0));
    for (const k of Object.keys(WG)) { const Mk = WG[k][1](lam); s += plot(x0, y0, w, h, ds, ds.map(v => OPT.dB(Math.min(1, Mk / Mled(Math.pow(10, v))))), -0.7, 2, -50, 0, k === cur ? PC : "var(--b)", k === cur ? 3 : 1.5); }
    const X = C3.X(x0, w, -0.7, 2), Y = C3.Y(y0, h, -50, 0), e = eta(D); s += `<circle cx="${X(Math.log10(D))}" cy="${Y(Math.max(-50, OPT.dB(e)))}" r="6" fill="${PT}"/>`;
    s += tx(x0 + w - 6, y0 + 16, `red: ${WG[cur][0]}. Gray: the other two`, "end", "ts");
    fig.innerHTML = svg(y0 + h + 42, s);
    $("ro").innerHTML = OPT.ro([["LED étendue", f2(Mled(D) * lam * lam / 2, 2) + " µm² sr"], ["LED modes", f2(Mled(D), Mled(D) < 10 ? 1 : 0)], ["waveguide modes", f2(Mwg, 0)], ["best coupling", f2(100 * e, e < 0.01 ? 3 : 1) + " % (" + f2(-OPT.dB(e), 1) + " dB)"]]);
  };
  $("D").oninput = u; $("NA").oninput = u; u();
}}
],
summary: String.raw`Radiance, power per projected area per steradian, is the brightness of a source and is the same at any distance. A Lambertian emitter puts \(\Phi = \pi L A\) into the hemisphere and a cone of numerical aperture NA catches \(\mathrm{NA}^2\) of it. Étendue, \(G = \pi A\,\mathrm{NA}^2\), is conserved by perfect optics and grows in real optics, so a lens trades area for angle and never beats the product. A waveguide's étendue counts its modes, about \(\lambda^2\) per mode per polarization. The best possible LED to waveguide coupling is therefore \(G_{\mathrm{wg}}/G_{\mathrm{LED}}\): about 0.15 percent for a 10 µm LED into a single-mode guide at 850 nm, and 15 percent for a 1 µm LED. Shrinking and directing the emitter, or choosing a multimode waveguide, are the ways forward. A metalens can reach the limit but cannot exceed it.`,
sheet: [
[String.raw`\[ L = \frac{d^2\Phi}{dA\cos\theta\,d\Omega}, \quad \Phi_{\mathrm{Lamb}} = \pi L A \]`, "Radiance and a Lambertian emitter"],
[String.raw`\[ \Phi(\theta)/\Phi = 1 - \cos^{m+1}\theta \ \to\ \mathrm{NA}^2 \]`, "Fraction in a cone"],
[String.raw`\[ \theta_c = \arcsin(1/n_s), \quad \eta_{\mathrm{esc}} \approx (1 - \cos\theta_c)/2 \]`, "Escape cone of an LED"],
[String.raw`\[ G = \pi n^2 A\sin^2\theta = \pi A\,\mathrm{NA}^2, \quad G_{\mathrm{out}} \ge G_{\mathrm{in}} \]`, "Étendue and its conservation"],
[String.raw`\[ M \approx 2G/\lambda^2 \]`, "Mode count from étendue, both polarizations"],
[String.raw`\[ \eta_{\max} = \min(1, G_{\mathrm{wg}}/G_{\mathrm{LED}}) \]`, "Étendue limit on LED coupling"]],
consts: String.raw`\(\lambda = 850\) nm, LEDs Lambertian into air unless noted, GaAs \(n_s = 3.5\). Waveguide examples: 20 by 20 µm core with NA 0.2, 50 µm fiber with NA 0.2, and a single-mode guide counted as one mode in one polarization.`,
teach: [
  "List Φ, E, I and L with units, and circle L as the one a lens cannot change.",
  "Draw a Lambertian lobe and a cone and write: fraction caught = NA².",
  "Draw a lens imaging a source smaller, with the cone getting wider, and write G = π A NA² on both sides.",
  "Draw the position and angle box of a waveguide, chop it into cells of λ, and say: one mode per λ² per polarization.",
  "Write η_max = G_wg / G_LED and do the 10 µm LED into a single-mode guide: 0.15 percent.",
  "Finish: shrink the emitter or widen the waveguide. No lens beats étendue."
],
qa: [
  ["Can a metalens beat the étendue limit?", "No. A metalens is a passive, linear optical element, so it obeys the same conservation of étendue as a glass lens. It can reach the limit in a compact package and reshape the beam to match the waveguide, which is valuable, but the ceiling is the étendue ratio."],
  ["What about a non-uniform or directional LED?", String.raw`The limit uses the étendue the light actually occupies. A directional emitter, with \(m > 1\), or a resonant cavity LED puts its power into a smaller étendue, so more of it fits. A better bound is the largest fraction of power held in any \(M_{\mathrm{wg}}\) of its modes.`],
  ["Why does the single-mode count use one polarization?", "Many silicon and nitride single-mode strips are designed and used for TE only. An LED emits both polarizations equally, so half its modes are in the wrong polarization from the start. If the guide carries TE and TM, the limit doubles."],
  ["Is étendue the same as the M² of a laser?", "They are related. In one transverse dimension the beam's size times divergence is M² λ/π, so a beam's étendue scales as (M²)² λ². A perfect Gaussian beam has the smallest étendue that light allows, about λ²."]
],
mistakes: [
  "Thinking a stronger lens can focus more LED light into a single-mode waveguide.",
  "Forgetting the factor of n² when the light is inside a medium, or using the internal emission cone instead of the escaped one.",
  "Counting a single-mode waveguide as taking both polarizations when it guides only TE.",
  "Mixing irradiance and radiance and expecting brightness to fall with distance."
],
sources: ["R. W. Boyd, Radiometry and the Detection of Optical Radiation (Wiley, 1983)", "J. Chaves, Introduction to Nonimaging Optics, 2nd ed. (CRC Press, 2015), Ch. on étendue", "A. W. Snyder and J. D. Love, Optical Waveguide Theory (Chapman and Hall, 1983), mode counting in multimode guides", "B. E. A. Saleh and M. C. Teich, Fundamentals of Photonics, 2nd ed. (Wiley, 2007), Ch. 2 and Ch. 9", "E. F. Schubert, Light-Emitting Diodes, 2nd ed. (Cambridge, 2006), Ch. 5 (light extraction and the escape cone)", "Previous lesson: coherent and incoherent light, card 5"]
});
})();
