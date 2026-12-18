(function () {
/* Glass core lecture 4: butt coupling. Separable Gaussian overlaps for size, offset, tilt and gap, plus Fresnel reflection. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;
const WX = 4.5, WY = 6.5, LAM = 0.637;
/* one axis of the Joyce and DeLoach overlap with an axial gap z (both waists on their facets) */
const gap1 = (w1, w2, z, lam) => 2 / Math.sqrt((w1 / w2 + w2 / w1) ** 2 + (lam * z / (Math.PI * w1 * w2)) ** 2);

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l4", title: "Butt coupling: mode mismatch, misalignment and where 2 dB per facet goes", short: "4. Butt coupling",
labels: { note: "Check yourself" },
big: String.raw`The paper couples red light from a single mode fiber straight onto the polished glass edge and reports about 2 dB per facet. In the 9.68 cm link that is 4 of the 8.84 dB, almost half of everything lost. Butt coupling is one overlap integral: how much of the incoming field looks like the waveguide mode. For Gaussian fields it splits into simple factors, one for size mismatch in each direction, one for lateral offset, one for tilt, one for an air gap, and Fresnel reflection on top. This lecture builds each factor, then puts them together so you can ask which ones could add up to 2 dB. It is also the bridge to Prof. Li's main topic, because a lens or metalens exists to make the first factor equal to one.`,
bridge: String.raw`The overlap integral is derived in FDTD Lesson 6.3 and PIC Part 1 Lesson 3, and the axial term is PIC Part 5 Lesson 1, card 5. Formulas for offset and tilt are from Joyce and DeLoach (1984). The waveguide mode is the paper's 9 by 13 µm (1/e² diameters). The fiber MFD of 4 to 5 µm is typical of 630 nm single mode fiber, my assumption, since the paper used a fiber, collimator and lens whose spot it does not report.`,
cards: [

{s: "1. Size mismatch", t: "The overlap integral and an elliptical target",
intu: String.raw`The power coupled into a mode is the squared overlap of the incoming field with that mode, each normalized. For two Gaussians the integral splits into an x factor and a y factor, and each depends only on the ratio of the two radii along that axis. A round fiber spot on an elliptical mode can match only one axis at a time, or compromise. Drag the spot size and see that the best round spot has a radius equal to the geometric mean of the two mode radii, and loses very little. A bare 630 nm fiber spot of 4.6 µm, about half the mode, loses almost 3 dB by itself.`,
eq: String.raw`\[ \eta = \frac{\left|\iint E_1^* E_2\,dA\right|^2}{\iint |E_1|^2 dA\,\iint |E_2|^2 dA} = \underbrace{\frac{2w_{1x}w_{2x}}{w_{1x}^2 + w_{2x}^2}}_{\eta_x}\;\underbrace{\frac{2w_{1y}w_{2y}}{w_{1y}^2 + w_{2y}^2}}_{\eta_y} \]`,
sym: [[String.raw`\(E_1, E_2\)`, "incoming field and waveguide mode on the facet"], [String.raw`\(w_{1x}, w_{1y}\)`, "1/e² radii of the incoming spot"], [String.raw`\(w_{2x}, w_{2y}\)`, "1/e² radii of the waveguide mode, 4.5 and 6.5 µm"], [String.raw`\(\eta\)`, "power coupling, before reflection"]],
how: [String.raw`Write each field as \(e^{-x^2/w_x^2 - y^2/w_y^2}\). The integrand separates into an x part and a y part.`, String.raw`Each 1D Gaussian integral gives \(\sqrt{\pi}\) times an effective width, and the ratio reduces to \(2w_1w_2/(w_1^2 + w_2^2)\).`, String.raw`For a round spot of radius \(w\), \(\eta_x\eta_y\) is largest at \(w = \sqrt{w_{2x}w_{2y}}\).`],
say: String.raw`The butt coupling of two Gaussians is a product of one size factor per axis, each equal to 2 w1 w2 over w1 squared plus w2 squared, so a round spot on an elliptical mode is best at the geometric mean radius.`,
num: String.raw`Mode 9 × 13 µm. Fiber spot 4.6 µm: \(\eta = 0.51\), 2.9 dB. Best round spot 10.8 µm (radius 5.4 µm): \(\eta = 0.967\), 0.15 dB. A spot matched in both axes gives 0 dB.`,
note: String.raw`The paper used a collimator and a focusing lens after the fiber. What magnification would you choose to turn a 4.6 µm fiber spot into the best round spot for this mode?`,
r(fig, ctl) {
  ctl.innerHTML = sl("m", "Spot MFD, round (µm)", 2, 20, 0.1, 4.6) + sl("mx", "Mode MFD x (µm)", 4, 16, 0.1, 9) + sl("my", "Mode MFD y (µm)", 4, 20, 0.1, 13) + `<div id="ro"></div>`;
  const u = () => {
    const w = +$("m").value / 2, wx = +$("mx").value / 2, wy = +$("my").value / 2; $("mv").textContent = (2 * w).toFixed(1) + " µm"; $("mxv").textContent = (2 * wx).toFixed(1) + " µm"; $("myv").textContent = (2 * wy).toFixed(1) + " µm";
    const ex = GW.size1(w, wx), ey = GW.size1(w, wy), sc = 9, cx = 170, cy = 130;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${wx * sc}" ry="${wy * sc}" fill="${PB}" fill-opacity="0.2" stroke="${PB}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${w * sc}" fill="${PC}" fill-opacity="0.2" stroke="${PC}" stroke-width="2"/>`;
    s += tx(cx, 250, "blue: waveguide mode, coral: incoming spot (1/e²)", "middle");
    const x0 = 380, y0 = 30, w2 = 250, h = 180, ws = range(1, 10, 120), et = ws.map(v => GW.size1(v, wx) * GW.size1(v, wy));
    s += C3.frame(x0, y0, w2, h, 1, 10, 0, 1, [1, 4, 7, 10], [0, 0.5, 1], "spot radius (µm)", "η", v => v.toFixed(0), v => v.toFixed(1));
    s += plot(x0, y0, w2, h, ws, et, 1, 10, 0, 1, PC, 2.4) + `<circle cx="${C3.X(x0, w2, 1, 10)(Math.min(10, w))}" cy="${C3.Y(y0, h, 0, 1)(ex * ey)}" r="5" fill="${PC}"/>`;
    const wb = Math.sqrt(wx * wy); s += `<line x1="${C3.X(x0, w2, 1, 10)(wb)}" x2="${C3.X(x0, w2, 1, 10)(wb)}" y1="${y0}" y2="${y0 + h}" stroke="${PT}" stroke-dasharray="4 3"/>`;
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = GW.ro([["η_x, η_y", f2(ex, 3) + ", " + f2(ey, 3)], ["coupling η", f2(100 * ex * ey, 1) + " % (" + f2(-GW.dB(ex * ey), 2) + " dB)"], ["best round MFD", f2(2 * wb, 2) + " µm (" + f2(-GW.dB(GW.size1(wb, wx) * GW.size1(wb, wy)), 2) + " dB)"]]);
  };
  ["m", "mx", "my"].forEach(i => $(i).oninput = u); u();
}},

{s: "2. Lateral offset", t: "Lateral offset: how many micrometres can you miss by?",
intu: String.raw`Slide the spot sideways by d and the overlap falls as a Gaussian in d. The width of that Gaussian is set by the sum of the squared radii, so big modes are forgiving. That is the one advantage of a weak, large mode: it is easy to hit. The paper aligned by hand under a camera, so an offset of a micrometre or two is realistic. Drag the offsets in x and y with the best round spot and read the loss. The green bands are the offsets that cost at most 1 dB on their own.`,
eq: String.raw`\[ \eta_{\mathrm{off}} = \exp\!\left(-\frac{2d_x^2}{w_{1x}^2 + w_{2x}^2}\right)\exp\!\left(-\frac{2d_y^2}{w_{1y}^2 + w_{2y}^2}\right), \qquad d_{1\,\mathrm{dB}} = \sqrt{\frac{\ln 10^{0.1}}{2}\,(w_1^2 + w_2^2)} \]`,
sym: [[String.raw`\(d_x, d_y\)`, "lateral offset of the spot centre from the mode centre"], [String.raw`\(d_{1\,\mathrm{dB}}\)`, "offset that costs 1 dB on its own"]],
how: [String.raw`Shift one Gaussian by \(d\) and complete the square in the overlap integral.`, String.raw`The cross term leaves a factor \(\exp[-d^2/(w_1^2 + w_2^2)]\) in the field overlap, squared for power.`, "The size factor of card 1 multiplies on top, so size and offset losses add in dB."],
say: String.raw`Lateral offset reduces coupling by a Gaussian factor whose width is set by w1 squared plus w2 squared, so the 1 dB tolerance for this large mode is more than 2 micrometres.`,
num: String.raw`Best round spot (radius 5.4 µm) on the 9 × 13 µm mode: \(d_{1\,\mathrm{dB}} = 2.4\) µm in x and 2.9 µm in y. A matched pair of 3 µm MFD spots allows only about 0.7 µm.`,
note: String.raw`If a slit made the written guide round with a 6 µm MFD, would the alignment tolerance get better or worse? By how much, roughly?`,
r(fig, ctl) {
  ctl.innerHTML = sl("dx", "Offset x (µm)", 0, 8, 0.05, 1) + sl("dy", "Offset y (µm)", 0, 8, 0.05, 1) + sl("m", "Spot MFD, round (µm)", 2, 20, 0.1, 10.8) + `<div id="ro"></div>`;
  const u = () => {
    const dx = +$("dx").value, dy = +$("dy").value, w = +$("m").value / 2; $("dxv").textContent = dx.toFixed(2) + " µm"; $("dyv").textContent = dy.toFixed(2) + " µm"; $("mv").textContent = (2 * w).toFixed(1) + " µm";
    const ox = GW.offset1(w, WX, dx), oy = GW.offset1(w, WY, dy), sz = GW.size1(w, WX) * GW.size1(w, WY), k = Math.log(Math.pow(10, 0.1));
    const x0 = 70, y0 = 24, wd = 540, h = 180, ds = range(0, 8, 160);
    let s = C3.frame(x0, y0, wd, h, 0, 8, 0, 1, [0, 2, 4, 6, 8], [0, 0.5, 1], "offset (µm)", "offset factor", v => v.toFixed(0), v => v.toFixed(1));
    const X = C3.X(x0, wd, 0, 8), d1x = Math.sqrt(k / 2 * (w * w + WX * WX)), d1y = Math.sqrt(k / 2 * (w * w + WY * WY));
    s += `<rect x="${x0}" y="${y0}" width="${X(d1x) - x0}" height="${h}" fill="${PT}" fill-opacity="0.12"/>`;
    s += plot(x0, y0, wd, h, ds, ds.map(d => GW.offset1(w, WX, d)), 0, 8, 0, 1, PB, 2.4) + plot(x0, y0, wd, h, ds, ds.map(d => GW.offset1(w, WY, d)), 0, 8, 0, 1, PP, 2.4);
    s += `<circle cx="${X(dx)}" cy="${C3.Y(y0, h, 0, 1)(ox)}" r="5" fill="${PB}"/><circle cx="${X(dy)}" cy="${C3.Y(y0, h, 0, 1)(oy)}" r="5" fill="${PP}"/>` + C3.legend(x0 + 300, y0 + 18, [["x", PB], ["y", PP]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["offset loss", f2(-GW.dB(ox * oy), 2) + " dB"], ["size loss", f2(-GW.dB(sz), 2) + " dB"], ["together", f2(-GW.dB(ox * oy * sz), 2) + " dB"], ["1 dB offset x, y", f2(d1x, 2) + ", " + f2(d1y, 2) + " µm"]]);
  };
  ["dx", "dy", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Tilt", t: "Tilt: the tolerance that shrinks as the mode grows",
intu: String.raw`Tilt the incoming beam by an angle and its phase front no longer lines up with the mode. The penalty is again a Gaussian, now in angle, and its width is the far field divergence of the two beams. Big modes diverge slowly, so they are fussy about angle. That is the price of the large mode from card 2. Drag the tilt in each direction. With a matched 10.8 µm spot the 1 dB tolerance is only about 1 degree, which a hand alignment can easily miss, and a polished facet that is a degree off normal tilts the mode itself by the same amount.`,
eq: String.raw`\[ \eta_{\mathrm{tilt}} = \exp\!\left[-\frac{2\pi^2 n^2\theta^2}{\lambda^2}\,\frac{w_1^2 w_2^2}{w_1^2 + w_2^2}\right] \text{ per axis} \]`,
sym: [[String.raw`\(\theta\)`, "angle between the beam axis and the waveguide axis, in the medium of index n"], [String.raw`\(n\)`, "index of the gap medium, 1 for air"], [String.raw`\(\lambda\)`, "vacuum wavelength"]],
how: [String.raw`A tilt multiplies the incoming field by the phase ramp \(e^{ikn\theta x}\).`, "The Gaussian integral of a Gaussian times a linear phase is another Gaussian, now in the tilt angle.", String.raw`Its width in angle is \(\lambda/(\pi n)\sqrt{1/w_1^2 + 1/w_2^2}\), which is the combined divergence of the two beams.`],
say: String.raw`Tilt costs coupling as a Gaussian in angle whose width is the far field divergence, so large weakly guided modes need about one degree of angular alignment.`,
num: String.raw`Matched round spot, radius 5.4 µm, on the 9 × 13 µm mode in air at 637 nm: 1 dB at 1.1° in x and 0.95° in y. A matched pair of 3 µm MFD spots at the same wavelength allows about 3.7°.`,
note: String.raw`Offset tolerance grows with mode size and tilt tolerance shrinks. Show that their product depends only on the wavelength, and say what that means for any alignment.`,
r(fig, ctl) {
  ctl.innerHTML = sl("tx", "Tilt in x (deg)", 0, 3, 0.02, 0.5) + sl("ty", "Tilt in y (deg)", 0, 3, 0.02, 0.5) + sl("m", "Spot MFD, round (µm)", 2, 20, 0.1, 10.8) + `<div id="ro"></div>`;
  const u = () => {
    const thx = +$("tx").value * Math.PI / 180, thy = +$("ty").value * Math.PI / 180, w = +$("m").value / 2; $("txv").textContent = (+$("tx").value).toFixed(2) + "°"; $("tyv").textContent = (+$("ty").value).toFixed(2) + "°"; $("mv").textContent = (2 * w).toFixed(1) + " µm";
    const ex = GW.tilt1(w, WX, thx, LAM), ey = GW.tilt1(w, WY, thy, LAM), k = Math.log(Math.pow(10, 0.1)), t1 = w2 => Math.sqrt(k / 2 * (w * w + w2 * w2)) / (Math.PI * w * w2 / LAM) * 180 / Math.PI;
    const x0 = 70, y0 = 24, wd = 540, h = 180, ts = range(0, 3, 150);
    let s = C3.frame(x0, y0, wd, h, 0, 3, 0, 1, [0, 1, 2, 3], [0, 0.5, 1], "tilt (degrees)", "tilt factor", v => v.toFixed(0), v => v.toFixed(1));
    s += plot(x0, y0, wd, h, ts, ts.map(t => GW.tilt1(w, WX, t * Math.PI / 180, LAM)), 0, 3, 0, 1, PB, 2.4) + plot(x0, y0, wd, h, ts, ts.map(t => GW.tilt1(w, WY, t * Math.PI / 180, LAM)), 0, 3, 0, 1, PP, 2.4);
    s += `<circle cx="${C3.X(x0, wd, 0, 3)(thx * 180 / Math.PI)}" cy="${C3.Y(y0, h, 0, 1)(ex)}" r="5" fill="${PB}"/><circle cx="${C3.X(x0, wd, 0, 3)(thy * 180 / Math.PI)}" cy="${C3.Y(y0, h, 0, 1)(ey)}" r="5" fill="${PP}"/>` + C3.legend(x0 + 300, y0 + 18, [["x", PB], ["y", PP]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["tilt loss", f2(-GW.dB(ex * ey), 2) + " dB"], ["1 dB tilt x, y", f2(t1(WX), 2) + "°, " + f2(t1(WY), 2) + "°"]]);
  };
  ["tx", "ty", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Gap and Fresnel", t: "An air gap: diffraction, reflection and fringes",
intu: String.raw`Between the fiber and the glass there is usually a small air gap. Two things happen in it. The beam diffracts, so it arrives a little larger and curved, which is the axial term from PIC Part 5. And each of the two surfaces reflects a few percent, the Fresnel loss. With a narrow linewidth laser the two reflections also interfere, so the transmission ripples as the gap changes by a quarter wavelength. Drag the gap and the gap index. Index matching gel removes both the reflections and the ripple, which is why it is common in labs.`,
eq: String.raw`\[ \eta_{\mathrm{gap}} = \prod_{x,y}\frac{2}{\sqrt{\left(\dfrac{w_1}{w_2} + \dfrac{w_2}{w_1}\right)^2 + \left(\dfrac{\lambda z}{\pi n_g w_1 w_2}\right)^2}}, \qquad R = \left(\frac{n_a - n_b}{n_a + n_b}\right)^2, \qquad T_{\mathrm{FP}} = \frac{(1 - R_1)(1 - R_2)}{1 + R_1R_2 - 2\sqrt{R_1R_2}\cos\delta} \]`,
sym: [[String.raw`\(z, n_g\)`, "gap length and gap index"], [String.raw`\(R_1, R_2\)`, "reflectances of the fiber to gap and gap to glass surfaces"], [String.raw`\(\delta = 4\pi n_g z/\lambda\)`, "round trip phase in the gap"], [String.raw`\(T_{\mathrm{FP}}\)`, "transmission of the two surface etalon"]],
how: ["The axial factor is the one dimensional form of the Joyce and DeLoach formula, applied to each axis.", "Normal incidence Fresnel reflection follows from matching E and H at the surface.", String.raw`Two partial mirrors form a weak Fabry Perot etalon. The transmission oscillates with period \(\lambda/(2n_g)\) in gap length.`],
say: String.raw`An air gap of a few micrometres costs little by diffraction, but two Fresnel reflections cost about 0.3 dB and make the transmission ripple with the gap unless index matching gel is used.`,
num: String.raw`Silica fiber (1.457) and glass (1.506) in air: \(R_1 = 3.5\%\), \(R_2 = 4.1\%\), 0.33 dB without interference. Coherent fringes swing the loss between about 0.0 and 0.65 dB. A 20 µm air gap adds only about 0.02 dB of diffraction loss for the matched spot.`,
note: String.raw`If the measured coupling drifts by half a decibel when the table warms up, which term on this card is the likely cause, and how would you test it?`,
r(fig, ctl) {
  ctl.innerHTML = sl("z", "Gap (µm)", 0, 60, 0.01, 10) + sl("ng", "Gap index", 1, 1.5, 0.01, 1) + sl("m", "Spot MFD, round (µm)", 2, 20, 0.1, 10.8) + `<div id="ro"></div>`;
  const nf = 1.457, nw = GW.N2;
  const u = () => {
    const z = +$("z").value, ng = +$("ng").value, w = +$("m").value / 2; $("zv").textContent = z.toFixed(2) + " µm"; $("ngv").textContent = ng.toFixed(2); $("mv").textContent = (2 * w).toFixed(1) + " µm";
    const R1 = GW.fresnel(nf, ng), R2 = GW.fresnel(ng, nw), TFP = zz => (1 - R1) * (1 - R2) / (1 + R1 * R2 - 2 * Math.sqrt(R1 * R2) * Math.cos(4 * Math.PI * ng * zz / LAM));
    const diff = zz => gap1(w, WX, zz, LAM / ng) * gap1(w, WY, zz, LAM / ng) / (GW.size1(w, WX) * GW.size1(w, WY));
    const x0 = 70, y0 = 24, wd = 540, h = 180, zs = range(Math.max(0, z - 2), z + 2, 400), ymax = 1;
    let s = C3.frame(x0, y0, wd, h, zs[0], zs[zs.length - 1], 0, ymax, range(zs[0], zs[zs.length - 1], 5), [0, 0.25, 0.5, 0.75, 1], "gap (µm), a 4 µm window", "loss (dB)", v => v.toFixed(1), v => v.toFixed(2));
    s += plot(x0, y0, wd, h, zs, zs.map(zz => -GW.dB(TFP(zz) * diff(zz))), zs[0], zs[zs.length - 1], 0, ymax, PC, 2.2) + plot(x0, y0, wd, h, zs, zs.map(zz => -GW.dB((1 - R1) * (1 - R2) * diff(zz))), zs[0], zs[zs.length - 1], 0, ymax, PB, 2, "5 4");
    s += `<line x1="${C3.X(x0, wd, zs[0], zs[zs.length - 1])(z)}" x2="${C3.X(x0, wd, zs[0], zs[zs.length - 1])(z)}" y1="${y0}" y2="${y0 + h}" stroke="${PA}" stroke-dasharray="3 3"/>` + C3.legend(x0 + 180, y0 + 18, [["coherent", PC], ["incoherent", PB, "5 4"]]);
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["R1, R2", f2(100 * R1, 2) + ", " + f2(100 * R2, 2) + " %"], ["diffraction loss", f2(-GW.dB(diff(z)), 3) + " dB"], ["Fresnel, incoherent", f2(-GW.dB((1 - R1) * (1 - R2)), 2) + " dB"], ["coherent at this gap", f2(-GW.dB(TFP(z)), 2) + " dB"]]);
  };
  ["z", "ng", "m"].forEach(i => $(i).oninput = u); u();
}},

{s: "5. The 2 dB budget", t: "Putting it together: what could add up to 2 dB?",
intu: String.raw`Losses in dB add, so the facet loss is a sum of the terms from cards 1 to 4, plus whatever the Gaussian model leaves out: a facet that is chipped or rounded at the edge, a mode that is not Gaussian, the annealing halo, light in the cladding. Set the sliders to what you think the experiment looked like and compare the bar with the 2 dB the paper reports. The point is not to find the true answer, which the paper does not give, but to see that a well matched, well aligned butt coupling should cost well under 1 dB, so most of the 2 dB is room for improvement. A mode converter or a lens that matches the spot attacks the first bar.`,
eq: String.raw`\[ C_{\mathrm{dB}} = C_{\mathrm{size}} + C_{\mathrm{offset}} + C_{\mathrm{tilt}} + C_{\mathrm{gap}} + C_{\mathrm{Fresnel}} + C_{\mathrm{other}} \]`,
sym: [[String.raw`\(C_{\mathrm{size}}\)`, "mode mismatch, card 1"], [String.raw`\(C_{\mathrm{offset}}, C_{\mathrm{tilt}}\)`, "misalignment, cards 2 and 3"], [String.raw`\(C_{\mathrm{gap}}, C_{\mathrm{Fresnel}}\)`, "gap diffraction and reflection, card 4"], [String.raw`\(C_{\mathrm{other}}\)`, "facet quality, non Gaussian mode, halo, set by hand"]],
how: ["Each factor multiplies the transmission, so each adds in dB.", "The Gaussian factors are exact only for Gaussian fields. A real written mode has a non Gaussian tail and an elliptical, possibly tilted profile.", "The difference between the sum and the measurement is the evidence for the other terms."],
say: String.raw`A matched and aligned Gaussian butt coupling into this mode should cost a few tenths of a decibel, so most of the measured 2 dB per facet comes from spot mismatch, alignment and facet quality, all of which can be improved.`,
num: String.raw`Bare 4.6 µm fiber spot, 1 µm offsets, 0.5° tilts, 10 µm air gap, no gel: about 3.9 dB. Matched 10.8 µm spot with the same alignment: about 1.3 dB. Matched and perfectly aligned with gel: about 0.15 dB. Ref. [15] of the paper reports about 0.2 dB per facet in other glasses.`,
note: String.raw`Which two experiments would you run first to find out where the 2 dB really goes? Say what each would measure.`,
r(fig, ctl) {
  ctl.innerHTML = sl("m", "Spot MFD, round (µm)", 2, 20, 0.1, 10.8) + sl("d", "Offset in x and y (µm)", 0, 4, 0.05, 1) + sl("t", "Tilt in x and y (deg)", 0, 2, 0.02, 0.5) + sl("z", "Air gap (µm)", 0, 50, 0.5, 10) + sl("o", "Other (dB)", 0, 2, 0.05, 0) + `<div id="ro"></div>`;
  const u = () => {
    const w = +$("m").value / 2, d = +$("d").value, th = +$("t").value * Math.PI / 180, z = +$("z").value, o = +$("o").value;
    $("mv").textContent = (2 * w).toFixed(1) + " µm"; $("dv").textContent = d.toFixed(2) + " µm"; $("tv").textContent = (+$("t").value).toFixed(2) + "°"; $("zv").textContent = z.toFixed(1) + " µm"; $("ov").textContent = o.toFixed(2) + " dB";
    const sz = GW.size1(w, WX) * GW.size1(w, WY), terms = [
      ["size", -GW.dB(sz), PC], ["offset", -GW.dB(GW.offset1(w, WX, d) * GW.offset1(w, WY, d)), PB], ["tilt", -GW.dB(GW.tilt1(w, WX, th, LAM) * GW.tilt1(w, WY, th, LAM)), PP],
      ["gap", -GW.dB(gap1(w, WX, z, LAM) * gap1(w, WY, z, LAM) / sz), PA], ["Fresnel", z > 0 ? -GW.dB((1 - GW.fresnel(1.457, 1)) * (1 - GW.fresnel(1, GW.N2))) : -GW.dB(1 - GW.fresnel(1.457, GW.N2)), PT], ["other", o, "#888780"]];
    const tot = terms.reduce((a, t) => a + t[1], 0), x0 = 70, y0 = 40, wd = 540, X = v => x0 + Math.min(v, 5) / 5 * wd;
    let s = tx(x0, 26, "loss per facet (dB), stacked", null, "t"), acc = 0;
    for (const [n, v, c] of terms) { if (v > 0.005) { s += `<rect x="${X(acc)}" y="${y0}" width="${Math.max(0, X(acc + v) - X(acc))}" height="50" fill="${c}" fill-opacity="0.7"/>`; if (X(acc + v) - X(acc) > 34) s += tx((X(acc) + X(acc + v)) / 2, y0 + 30, n, "middle"); } acc += v; }
    s += `<line x1="${X(2)}" x2="${X(2)}" y1="${y0 - 8}" y2="${y0 + 66}" stroke="var(--p)" stroke-width="2" stroke-dasharray="4 3"/>` + tx(X(2), y0 + 82, "paper: about 2 dB", "middle");
    for (const v of [0, 1, 2, 3, 4, 5]) s += tx(X(v), y0 + 104, v, "middle");
    fig.innerHTML = svg(160, s);
    $("ro").innerHTML = GW.ro(terms.map(([n, v]) => [n, f2(v, 2) + " dB"]).concat([["total", f2(tot, 2) + " dB"]]));
  };
  ["m", "d", "t", "z", "o"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`Butt coupling is the normalized overlap of the incoming field with the waveguide mode. For Gaussians it is a product of factors, so the losses add in dB: size mismatch per axis, \(2w_1w_2/(w_1^2 + w_2^2)\), lateral offset, tilt, gap diffraction and Fresnel reflection. A large weak mode is forgiving in offset (about 2.5 µm for 1 dB) and fussy in angle (about 1°). A round spot best matches an elliptical mode at the geometric mean radius. A matched, aligned coupling into the 9 by 13 µm mode should cost a few tenths of a dB, so most of the paper's 2 dB per facet is mismatch, alignment and facet quality, which is where lenses, metalenses and mode converters come in.`,
sheet: [
[String.raw`\[ \eta = \frac{|\int E_1^*E_2|^2}{\int|E_1|^2\int|E_2|^2} \]`, "Overlap integral"],
[String.raw`\[ \eta_x = \frac{2w_{1x}w_{2x}}{w_{1x}^2 + w_{2x}^2} \]`, "Size mismatch per axis"],
[String.raw`\[ \eta_{\mathrm{off}} = \exp\!\left(-\frac{2d^2}{w_1^2 + w_2^2}\right) \]`, "Lateral offset per axis"],
[String.raw`\[ \eta_{\mathrm{tilt}} = \exp\!\left(-\frac{2\pi^2n^2\theta^2}{\lambda^2}\frac{w_1^2w_2^2}{w_1^2 + w_2^2}\right) \]`, "Tilt per axis"],
[String.raw`\[ R = \left(\frac{n_a - n_b}{n_a + n_b}\right)^2 \]`, "Fresnel reflection at normal incidence"]],
consts: String.raw`Mode 9 × 13 µm (1/e² diameters) at 637 nm, from the paper. Fiber index 1.457, glass index 1.506, fiber MFD 4.6 µm (typical of 630 nm single mode fiber, assumed).`,
teach: [
  "Draw a round spot on an elliptical mode and write the size factor per axis.",
  "Say: the best round spot is the geometric mean, and a bare fiber spot loses about 3 dB.",
  "Draw the offset Gaussian and the tilt Gaussian side by side. Say: big modes forgive offset, punish tilt.",
  "Write R for each surface and draw a small ripple against gap length.",
  "Stack the bars and compare with 2 dB. Say: most of it can be engineered away."
],
qa: [
  ["Why not just use a bigger lens to make the spot match?", "You can, and the paper's collimator and focusing lens do something like that. The limits are aberrations, the elliptical target, and keeping the whole assembly aligned to about a micrometre and a degree."],
  ["Is the coupling the same at both facets?", "Not necessarily. At the output, the waveguide mode goes into a doublet and a camera, so the output facet loss depends on what collects the light. Cut-back gives only the average of the two."],
  ["How does a metalens help here?", "A metalens can impose any phase profile, including an elliptical or astigmatic one, in a flat layer on the fiber tip or the glass edge. In principle it can match both axes of the mode at once, which a round spot cannot."],
  ["What is an adiabatic mode converter?", "A waveguide whose cross section changes slowly along its length, so the mode reshapes without coupling to other modes. Ref. [15] writes them into glass with variable cross sections."]
],
mistakes: [
  "Multiplying the size factors of a round spot as if the mode were round.",
  "Using field radii in one formula and intensity radii in another. Every formula here uses 1/e² intensity radii.",
  "Forgetting that tilt in air and tilt in glass differ by the index.",
  "Treating the Fresnel ripple as noise when it is a real interference effect of a coherent source."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Sections II.B and III", "W. B. Joyce and B. C. DeLoach, Alignment of Gaussian beams, Appl. Opt. 23, 4187 (1984)", "D. Marcuse, Loss analysis of single-mode fiber splices, Bell Syst. Tech. J. 56, 703 (1977)", "B. Sun et al., On-chip beam rotators, adiabatic mode converters, and waveplates through low-loss waveguides with variable cross-sections, Light Sci. Appl. 11, 214 (2022)", "FDTD Lesson 6.3 (overlap integrals), PIC Part 1 Lesson 3 (couplers), PIC Part 5 Lesson 1 (mode matching)"]
});
})();
