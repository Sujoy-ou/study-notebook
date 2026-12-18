(function () {
/* Glass core lecture 7: link budget, energy per bit and the bandwidth density metric of Table I. */
const { PC, PB, PT, PP, PA } = GW.col, tx = GW.tx, f2 = GW.f;
/* Table I of the paper: wavelength (nm), length (cm), lateral and vertical pitch (µm), planes, links/mm², total loss (dB), Tx (dBm), pJ/bit, metric */
const T1 = [[637, 5, 80, 80, 6, 156, 1.3, -15.7, 0.01, 116.1], [637, 20, 80, 80, 6, 156, 4.30, -12.7, 0.03, 58.19], [637, 20, 30, 30, 21, 1111, 4.30, -12.7, 0.03, 413.8], [637, 9.68, 50, 100, 4, 200, 8.84, -8.16, 0.08, 26.19], [1310, 5, 120, 120, 4, 69, 1.3, -15.7, 0.01, 51.6], [1310, 20, 120, 120, 4, 69, 4.30, -12.7, 0.03, 25.86], [1310, 20, 50, 50, 12, 400, 4.30, -12.7, 0.03, 148.97]];
const ePJ = (txdBm, eta, Gbps) => Math.pow(10, txdBm / 10) * 1e-3 / eta / (Gbps * 1e9) * 1e12;

addLesson("gci", "ectc", {
level: "Core",
id: "gci-ectc-l7", title: "Link budget, energy per bit and the bandwidth density metric", short: "7. Link budget and Table I",
labels: { note: "Check yourself" },
big: String.raw`The paper's headline numbers, 26.2 and 413 Tbps/mm²/pJ/bit, are not measured. They come from a short chain of arithmetic that turns optical loss into laser power, laser power into energy per bit, and waveguide pitch into links per square millimetre. Each step is simple, and each hides an assumption: a receiver that needs −20 dBm at 10 Gbps, a 3 dB margin, a laser that turns 20 percent of its electrical power into light, and no modulator, driver, serializer or amplifier at all. This lecture rebuilds Table I line by line so you can reproduce every entry, see which knob moves the metric most, and judge what the numbers do and do not claim.`,
bridge: String.raw`Link budgets for silicon photonic links are in PIC Part 1 Lessons 1 and 7. The receiver sensitivity of −20 dBm at 10 Gbps is the paper's Ref. [14] (Chen et al. 2015). Every input here is from the paper's Section III and Table I. The table's caption says the projected rows use the link loss reported in Ref. [15].`,
cards: [

{s: "1. Power budget", t: "From receiver sensitivity back to laser power",
intu: String.raw`Work backwards from the receiver. It needs a certain optical power to read bits at an acceptable error rate, its sensitivity. Add a safety margin. Add every loss between the laser and the receiver. What you get is the optical power the laser must launch. In dB it is just a sum, which is why engineers love dB. Drag the inputs. With the paper's numbers the 9.68 cm link needs −8.16 dBm, about 0.15 mW of light, per channel.`,
eq: String.raw`\[ P_{\mathrm{tx}}\,[\mathrm{dBm}] = S\,[\mathrm{dBm}] + M\,[\mathrm{dB}] + L_{\mathrm{link}}\,[\mathrm{dB}], \qquad L_{\mathrm{link}} = 2C + \alpha\ell \]`,
sym: [[String.raw`\(S\)`, "receiver sensitivity, −20 dBm at 10 Gbps in the paper"], [String.raw`\(M\)`, "system margin, 3 dB in the paper"], [String.raw`\(L_{\mathrm{link}}\)`, "total link loss from laser to receiver"], [String.raw`\(C, \alpha, \ell\)`, "loss per facet, loss per cm, length"], [String.raw`\(P_{\mathrm{tx}}\)`, "optical power the laser must launch"]],
how: ["Power at the receiver must be at least S + M.", "Each loss subtracts in dB on the way there, so add them back to find the launch power.", "Convert dBm to mW with P = 10^(dBm/10) mW."],
say: String.raw`The required launch power in dBm is the receiver sensitivity plus the margin plus the total link loss, which for the measured 9.68 cm link is minus 8.16 dBm.`,
num: String.raw`\(-20 + 3 + (2\times2 + 0.5\times9.68) = -20 + 3 + 8.84 = -8.16\) dBm \(= 0.153\) mW.`,
note: String.raw`Ref. [14] reports its sensitivity for one bit error rate. If your system needs a tenfold lower error rate, which term changes, and in which direction?`,
r(fig, ctl) {
  ctl.innerHTML = sl("S", "Sensitivity S (dBm)", -30, -5, 0.1, -20) + sl("M", "Margin M (dB)", 0, 6, 0.1, 3) + sl("C", "Loss per facet (dB)", 0, 3, 0.01, 2) + sl("a", "Loss (dB/cm)", 0, 1, 0.01, 0.5) + sl("l", "Length (cm)", 1, 30, 0.01, 9.68) + `<div id="ro"></div>`;
  const u = () => {
    const S = +$("S").value, M = +$("M").value, C = +$("C").value, a = +$("a").value, l = +$("l").value;
    $("Sv").textContent = S.toFixed(1) + " dBm"; $("Mv").textContent = M.toFixed(1) + " dB"; $("Cv").textContent = C.toFixed(2) + " dB"; $("av").textContent = a.toFixed(2) + " dB/cm"; $("lv").textContent = l.toFixed(2) + " cm";
    const L = 2 * C + a * l, P = S + M + L, x0 = 70, y0 = 30, w = 540, X = v => x0 + (v + 30) / 35 * w;
    let s = tx(x0, 20, "power (dBm), built up from the receiver", null, "t");
    const segs = [["S", -30, S, PB], ["margin", S, S + M, PT], ["facets", S + M, S + M + 2 * C, PA], ["propagation", S + M + 2 * C, P, PC]];
    segs.forEach(([n, a0, b0, c], i) => { s += `<rect x="${X(a0)}" y="${y0 + i * 30}" width="${Math.max(0, X(b0) - X(a0))}" height="24" fill="${c}" fill-opacity="0.6"/>` + tx(X(b0) + 6, y0 + i * 30 + 17, n); });
    s += `<line x1="${X(P)}" x2="${X(P)}" y1="${y0 - 6}" y2="${y0 + 126}" stroke="var(--p)" stroke-width="2" stroke-dasharray="4 3"/>` + tx(X(P), y0 + 142, "P_tx = " + f2(P, 2) + " dBm", "middle");
    for (const v of [-30, -20, -10, 0, 5]) s += tx(X(v), y0 + 162, v, "middle");
    fig.innerHTML = svg(205, s);
    $("ro").innerHTML = GW.ro([["link loss", f2(L, 2) + " dB"], ["launch power", f2(P, 2) + " dBm"], ["launch power", f2(Math.pow(10, P / 10) * 1000, 1) + " µW"]]);
  };
  ["S", "M", "C", "a", "l"].forEach(i => $(i).oninput = u); u();
}},

{s: "2. Energy per bit", t: "From laser power to energy per bit",
intu: String.raw`Energy per bit is power divided by bit rate. The laser draws electrical power, and only a fraction of it, the wall plug efficiency, comes out as light. So the electrical energy per bit is the optical launch power over the efficiency over the data rate. Drag the efficiency and the rate. The paper's 0.08 pJ/bit counts only this laser energy. A real transceiver also spends energy in the modulator and its driver, the serializer and deserializer, the clock recovery and the receiver amplifier, which the paper explicitly leaves out.`,
eq: String.raw`\[ E_b = \frac{P_{\mathrm{tx}}}{\eta_{\mathrm{wp}}\,B}, \qquad P_{\mathrm{tx}}\,[\mathrm{W}] = 10^{P_{\mathrm{dBm}}/10}\times10^{-3} \]`,
sym: [[String.raw`\(E_b\)`, "electrical energy per bit spent by the laser"], [String.raw`\(\eta_{\mathrm{wp}}\)`, "wall plug efficiency, 20 percent in the paper"], [String.raw`\(B\)`, "data rate per link, 10 Gbps in the paper"]],
how: ["Electrical power in is optical power out divided by the efficiency.", "Divide by bits per second to get joules per bit.", "1 mW at 10 Gbps is 0.1 pJ/bit of optical energy."],
say: String.raw`The laser's energy per bit is the launch power divided by the wall plug efficiency and the bit rate, 0.153 milliwatts over 0.2 over 10 gigabits per second, about 0.08 picojoules per bit.`,
num: String.raw`\(-8.16\) dBm \(= 0.153\) mW, divided by 0.2 gives 0.764 mW electrical, divided by 10 Gbps gives 0.076 pJ/bit. At −12.7 dBm the same gives 0.027 pJ/bit, the table's 0.03.`,
note: String.raw`If the same link ran at 50 Gbps, would the energy per bit go down by five? What else in the budget would have to change at the higher rate?`,
r(fig, ctl) {
  ctl.innerHTML = sl("P", "Launch power (dBm)", -20, 5, 0.01, -8.16) + sl("e", "Wall plug efficiency (%)", 5, 60, 1, 20) + sl("B", "Data rate (Gbps)", 1, 100, 1, 10) + `<div id="ro"></div>`;
  const u = () => {
    const P = +$("P").value, e = +$("e").value / 100, B = +$("B").value; $("Pv").textContent = P.toFixed(2) + " dBm"; $("ev").textContent = (e * 100).toFixed(0) + " %"; $("Bv").textContent = B + " Gbps";
    const Eb = ePJ(P, e, B), x0 = 70, y0 = 24, w = 540, h = 170, Ps = range(-20, 5, 120);
    let s = C3.frame(x0, y0, w, h, -20, 5, -3, 1, [-20, -15, -10, -5, 0, 5], [-3, -2, -1, 0, 1], "launch power (dBm)", "pJ/bit (log)", v => v.toFixed(0), v => "10^" + v);
    s += plot(x0, y0, w, h, Ps, Ps.map(p => Math.log10(ePJ(p, e, B))), -20, 5, -3, 1, PC, 2.6) + `<circle cx="${C3.X(x0, w, -20, 5)(P)}" cy="${C3.Y(y0, h, -3, 1)(Math.log10(Eb))}" r="6" fill="${PA}"/>`;
    fig.innerHTML = svg(y0 + h + 44, s);
    $("ro").innerHTML = GW.ro([["optical power", f2(Math.pow(10, P / 10), 3) + " mW"], ["electrical power", f2(Math.pow(10, P / 10) / e, 3) + " mW"], ["energy per bit", f2(Eb, 4) + " pJ/bit"]]);
  };
  ["P", "e", "B"].forEach(i => $(i).oninput = u); u();
}},

{s: "3. Link density", t: "Links per square millimetre and bandwidth density",
intu: String.raw`Look at the edge of the glass. Each waveguide occupies a cell of lateral pitch by vertical pitch, so a square millimetre of edge holds \(1/(p_x p_y)\) links if the pattern fills it. The paper uses exactly this. Multiply by the data rate per link to get the bandwidth density. But the glass is only 700 µm thick, so the number of planes is limited, and a square millimetre of edge is more than the glass offers vertically. Drag the pitches. The readout gives the paper's cell count and the count you get from the planes actually written in 700 µm.`,
eq: String.raw`\[ N_{\mathrm{cell}} = \frac{1}{p_x\,p_y}, \qquad N_{\mathrm{planes}} \le \left\lfloor\frac{t_g}{p_y}\right\rfloor, \qquad N_{\mathrm{edge}} = \frac{N_{\mathrm{planes}}}{p_x\,t_g}, \qquad \mathrm{BWD} = N\,B \]`,
sym: [[String.raw`\(p_x, p_y\)`, "lateral and vertical pitch"], [String.raw`\(t_g\)`, "glass thickness, 700 µm"], [String.raw`\(N_{\mathrm{cell}}\)`, "links per mm² from the unit cell, the paper's Links/mm²"], [String.raw`\(N_{\mathrm{edge}}\)`, "links per mm² of the real glass edge"], ["BWD", "bandwidth density, Tbps per mm²"]],
how: ["A periodic array has one link per unit cell, whose area is the product of the two pitches.", "A finite thickness holds only a whole number of planes, so the edge density is lower unless the planes fill the thickness exactly.", "Bandwidth density is links per area times bits per second per link."],
say: String.raw`The paper counts links per square millimetre as one over the product of the pitches, which at 50 by 100 micrometres is 200, or 2 terabits per second per square millimetre at 10 gigabits per second each.`,
num: String.raw`50 × 100 µm: 200 per mm², 2.0 Tbps/mm². Seven planes would fit in 700 µm, but the paper wrote 4, which is 114 per mm² of edge. 30 × 30 µm: 1111 per mm². The table uses 21 planes, which is 1000 per mm² of edge.`,
note: String.raw`For the 9.68 cm row the table lists 4 planes and 200 links per mm². Which of the two counts on this card is that, and does the number of planes enter the metric at all?`,
r(fig, ctl) {
  ctl.innerHTML = sl("px", "Lateral pitch (µm)", 10, 150, 1, 50) + sl("py", "Vertical pitch (µm)", 10, 150, 1, 100) + sl("np", "Planes written", 1, 70, 1, 4) + sl("B", "Rate per link (Gbps)", 1, 100, 1, 10) + `<div id="ro"></div>`;
  const tg = 700;
  const u = () => {
    const px = +$("px").value, py = +$("py").value, B = +$("B").value, nFit = Math.floor(tg / py), nP = Math.min(+$("np").value, nFit); $("pxv").textContent = px + " µm"; $("pyv").textContent = py + " µm"; $("Bv").textContent = B + " Gbps"; $("npv").textContent = nP + (+$("np").value > nFit ? " (only " + nFit + " fit)" : "");
    const Nc = 1e6 / (px * py), Ne = nP * 1e6 / (px * tg), sc = 0.3, x0 = 40, y0 = 30, W = 1000 * sc;
    let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${tg * sc}" fill="${PB}" fill-opacity="0.1" stroke="${PB}"/>` + tx(x0 + W / 2, y0 - 8, "1 mm of glass edge, 700 µm thick", "middle");
    for (let j = 0; j < nP; j++) for (let i = 0; i * px < 1000; i++) s += `<ellipse cx="${(x0 + (i + 0.5) * px * sc).toFixed(1)}" cy="${(y0 + (j + 0.5) * py * sc).toFixed(1)}" rx="${Math.max(1, 4.5 * sc)}" ry="${Math.max(1.4, 6.5 * sc)}" fill="${PC}"/>`;
    s += `<rect x="${x0 + W + 30}" y="${y0}" width="${W * 0.35}" height="${W}" fill="none" stroke="var(--b)" stroke-dasharray="3 3"/>` + tx(x0 + W + 30 + W * 0.175, y0 + W + 16, "a full mm² would be this tall", "middle");
    fig.innerHTML = svg(y0 + W + 30, s);
    $("ro").innerHTML = GW.ro([["planes that fit in 700 µm", nFit], ["links per mm², cell count", f2(Nc, 0)], ["links per mm² of edge", f2(Ne, 0)], ["bandwidth density, cell", f2(Nc * B / 1000, 2) + " Tbps/mm²"]]);
  };
  ["px", "py", "B"].forEach(i => $(i).oninput = u); u();
}},

{s: "4. Table I", t: "Rebuilding Table I row by row",
intu: String.raw`The table's last column divides bandwidth density by energy per bit, giving Tbps/mm²/pJ/bit. Pick a row and the card recomputes every column from three inputs: pitch, total link loss, and the fixed receiver, margin, efficiency and rate. The measured row uses 2 dB per facet and 0.5 dB/cm. For the projected rows, set the loss per facet and per cm yourself. The paper's text says 0.2 dB per facet and 0.15 dB/cm from Ref. [15]. Try those, compare the total link loss with the table's 1.3 and 4.30 dB, and see whether a different pair reproduces both rows.`,
eq: String.raw`\[ \mathcal{M} = \frac{\mathrm{BWD}}{E_b} = \frac{B/(p_xp_y)}{P_{\mathrm{tx}}/(\eta B)} = \frac{\eta B^2}{p_xp_y\,P_{\mathrm{tx}}}, \qquad P_{\mathrm{tx}} = 10^{(S + M + 2C + \alpha\ell)/10}\ \mathrm{mW} \]`,
sym: [[String.raw`\(\mathcal{M}\)`, "the paper's figure of merit, Tbps/mm²/pJ/bit"], [String.raw`\(B\)`, "10 Gbps"], [String.raw`\(\eta\)`, "0.2"], [String.raw`\(S + M\)`, "−17 dBm"]],
how: ["Compute the link loss from C, α and the length.", "Launch power from card 1, energy per bit from card 2, links per mm² from card 3.", String.raw`Divide. Notice that \(\mathcal{M}\) grows as \(B^2\), as \(1/p^2\), and as \(10^{-L/10}\).`],
say: String.raw`The figure of merit is bandwidth density divided by energy per bit, which is efficiency times rate squared over pitch area times launch power, so it rewards small pitch, low loss and high rate together.`,
num: String.raw`Measured row: 200 links/mm², 8.84 dB, −8.16 dBm, 0.0764 pJ/bit, 2 Tbps/mm², \(\mathcal{M} = 26.2\). The 30 × 30 µm, 20 cm row: 1111 links/mm², 4.30 dB, 0.0268 pJ/bit, \(\mathcal{M} = 414\).`,
note: String.raw`Find the loss per facet and loss per cm that reproduce both 1.3 dB at 5 cm and 4.30 dB at 20 cm. Compare them with the values the text quotes from Ref. [15]. What do you conclude?`,
r(fig, ctl) {
  ctl.innerHTML = btns(T1.map((r, i) => [i, `${r[0]} nm, ${r[1]} cm, ${r[2]}×${r[3]}`]), "row") + sl("C", "Projected loss per facet (dB)", 0, 1, 0.01, 0.2) + sl("a", "Projected loss (dB/cm)", 0, 0.5, 0.01, 0.15) + `<div id="ro"></div>`;
  let row = 3; ctl.querySelectorAll("button[data-row]").forEach(b => b.onclick = () => { row = +b.dataset.row; pick(ctl, "row", row); u(); }); pick(ctl, "row", 3);
  const u = () => {
    const C = +$("C").value, a = +$("a").value; $("Cv").textContent = C.toFixed(2) + " dB"; $("av").textContent = a.toFixed(2) + " dB/cm";
    const r = T1[row], meas = row === 3, L = meas ? 2 * 2 + 0.5 * r[1] : 2 * C + a * r[1], P = -17 + L, E = ePJ(P, 0.2, 10), N = 1e6 / (r[2] * r[3]), M = N * 10 / 1000 / E;
    const cols = [["links/mm²", f2(N, 0), r[5]], ["link loss (dB)", f2(L, 2), r[6]], ["Tx (dBm)", f2(P, 2), r[7]], ["pJ/bit", f2(E, 4), r[8]], ["metric", f2(M, 1), r[9]]];
    let s = tx(60, 24, "recomputed", null, "t") + tx(260, 24, "Table I", null, "t") + tx(420, 24, meas ? "measured row: 2 dB/facet, 0.5 dB/cm" : "projected row: your C and α", null, "ts");
    cols.forEach(([n, v, t], i) => { const y = 54 + i * 30, ok = Math.abs(+v - t) <= Math.max(0.02 * Math.abs(t), 0.006); s += tx(60, y, n) + tx(200, y, v, "end", "t") + tx(320, y, t, "end", "t") + `<circle cx="345" cy="${y - 5}" r="6" fill="${ok ? PT : PC}"/>`; });
    s += tx(60, 210, "green: within 2 percent of the table, coral: different", null, "ts");
    fig.innerHTML = svg(222, s);
    $("ro").innerHTML = GW.ro([["row", `${r[0]} nm, ${r[1]} cm, ${r[2]} × ${r[3]} µm, ${r[4]} planes`], ["bandwidth density", f2(N * 10 / 1000, 2) + " Tbps/mm²"]]);
  };
  ["C", "a"].forEach(i => $(i).oninput = u); u();
}},

{s: "5. What moves it", t: "Which knob moves the metric most?",
intu: String.raw`Because \(\mathcal{M} = \eta B^2/(p_xp_yP_{\mathrm{tx}})\), every input enters as a power law, so it is easiest to see on a log scale. Halving the pitch in both directions multiplies the metric by four. Cutting the link loss by 3 dB doubles it. Doubling the rate quadruples it, if the receiver sensitivity stays the same, which it will not. Each bar shows the factor gained by one realistic improvement from the measured row. Drag the improvements. The lesson is that the 413 projection comes mostly from pitch, and the pitch comes from Lecture 5, which comes from the index contrast and the mode.`,
eq: String.raw`\[ \ln\mathcal{M} = \ln\eta + 2\ln B - \ln p_x - \ln p_y - \frac{\ln 10}{10}\,(S + M + L_{\mathrm{link}}) + \mathrm{const} \]`,
sym: [[String.raw`\(\ln\mathcal{M}\)`, "log of the metric, a sum of independent terms"], [String.raw`\(L_{\mathrm{link}}\)`, "total link loss in dB"]],
how: ["Take the log of the closed form from card 4.", "Each input contributes its own term, so the factor from each improvement multiplies.", "Rate enters squared only if S stays fixed. In practice sensitivity worsens by a few dB per doubling of rate."],
say: String.raw`The metric is a product of power laws, so pitch reduction, loss reduction and laser efficiency multiply, and the large projected values come mostly from smaller pitch.`,
num: String.raw`From the measured row: pitch 50 × 100 to 30 × 30 µm gives ×5.6. Loss 8.84 to 4.30 dB gives ×2.8. Together ×15.8, which is 26.2 to 414. Efficiency 20 to 40 percent would add ×2.`,
note: String.raw`The metric has units of Tbps/mm² divided by pJ/bit. Give one case where a link with a higher metric would be the worse choice for a real system.`,
r(fig, ctl) {
  ctl.innerHTML = sl("p", "New pitch, square (µm)", 10, 100, 1, 30) + sl("L", "New link loss (dB)", 0.5, 8.84, 0.01, 4.3) + sl("e", "New efficiency (%)", 20, 60, 1, 20) + `<div id="ro"></div>`;
  const u = () => {
    const p = +$("p").value, L = +$("L").value, e = +$("e").value / 100; $("pv").textContent = p + " µm"; $("Lv").textContent = L.toFixed(2) + " dB"; $("ev").textContent = (e * 100).toFixed(0) + " %";
    const fp = (50 * 100) / (p * p), fL = Math.pow(10, (8.84 - L) / 10), fe = e / 0.2, tot = fp * fL * fe, base = 26.19;
    const x0 = 160, y0 = 30, w = 460, X = v => x0 + Math.log10(Math.max(v, 1)) / 3 * w, items = [["pitch", fp, PC], ["loss", fL, PB], ["efficiency", fe, PP], ["all together", tot, PT]];
    let s = tx(x0, 20, "gain factor over the measured row (log scale)", null, "t");
    items.forEach(([n, v, c], i) => { const y = y0 + 10 + i * 36; s += tx(x0 - 10, y + 17, n, "end") + `<rect x="${x0}" y="${y}" width="${X(v) - x0}" height="24" fill="${c}" fill-opacity="0.6"/>` + tx(X(v) + 6, y + 17, "×" + f2(v, 2)); });
    for (const v of [1, 10, 100, 1000]) s += `<line x1="${X(v)}" x2="${X(v)}" y1="${y0}" y2="${y0 + 160}" stroke="var(--b)" stroke-dasharray="2 3"/>` + tx(X(v), y0 + 176, v, "middle");
    fig.innerHTML = svg(220, s);
    $("ro").innerHTML = GW.ro([["metric", f2(base * tot, 1) + " Tbps/mm²/pJ/bit"], ["energy per bit", f2(ePJ(-17 + L, e, 10), 4) + " pJ/bit"]]);
  };
  ["p", "L", "e"].forEach(i => $(i).oninput = u); u();
}}
],
summary: String.raw`Table I is a short chain of arithmetic. Launch power is sensitivity plus margin plus link loss, −8.16 dBm for the measured 9.68 cm link. Energy per bit is launch power over wall plug efficiency over rate, 0.076 pJ/bit, and it counts only the laser. Links per mm² is one over the pitch area, 200 at 50 × 100 µm. The metric divides bandwidth density by energy per bit, \(\eta B^2/(p_xp_yP_{\mathrm{tx}})\), so pitch, loss and efficiency multiply. The jump from 26 to 413 is mostly smaller pitch and lower loss, both projections. You can now recompute every row and check which loss values the projected rows really used.`,
sheet: [
[String.raw`\[ P_{\mathrm{tx}} = S + M + 2C + \alpha\ell \ [\mathrm{dBm}] \]`, "Power budget"],
[String.raw`\[ E_b = P_{\mathrm{tx}}/(\eta B) \]`, "Laser energy per bit"],
[String.raw`\[ N = 1/(p_xp_y), \quad \mathrm{BWD} = NB \]`, "Link and bandwidth density"],
[String.raw`\[ \mathcal{M} = \frac{\eta B^2}{p_xp_yP_{\mathrm{tx}}} \]`, "The paper's figure of merit"]],
consts: String.raw`From the paper: S = −20 dBm at 10 Gbps, M = 3 dB, η = 20 percent, 2 dB per facet and 0.5 dB/cm measured, glass 700 µm thick. Table I values are copied from the paper for comparison.`,
teach: [
  "Write P_tx = S + M + L and put in −20 + 3 + 8.84 = −8.16 dBm.",
  "Write E_b = P/(ηB) and get 0.076 pJ/bit. Say: laser only.",
  "Draw a grid of links on the glass edge and write N = 1/(px py).",
  "Write M = ηB²/(px py Ptx) and say which knob moves it most.",
  "Say what is left out: modulator, driver, SerDes, clock recovery, receiver amplifier."
],
qa: [
  ["Is 0.08 pJ/bit a fair comparison with other interconnects?", "Only with other laser only numbers. Published transceiver energies usually include the modulator, driver and receiver electronics, which can dominate. The paper says clearly that it leaves them out."],
  ["Why −20 dBm sensitivity?", "It is the measured sensitivity of a 10 Gbps germanium avalanche photodiode receiver on silicon, the paper's Ref. [14]. A different receiver or rate would change it."],
  ["Why does the paper count links per mm² rather than per mm of edge?", "Because the glass routes in three dimensions, the natural measure is links per unit cross section. For a thin glass sheet, the number of whole planes that fit is the real limit, which card 3 shows."],
  ["Is the metric standard?", "Bandwidth density and energy per bit are both standard. Their ratio is less common, and it should be read together with its two parts, since a large ratio can hide a high energy per bit."]
],
mistakes: [
  "Calling the laser only energy per bit the link energy.",
  "Using the unit cell density for a sheet that holds only a few planes.",
  "Assuming the rate can rise without the receiver sensitivity getting worse.",
  "Mixing optical and electrical power when converting to energy per bit."
],
sources: ["M. R. H. Mojumder, Z. Guo, N. Li and M. Swaminathan, Photonic interconnects in glass core for AI data center applications, Proc. IEEE 76th ECTC, 856 (2026), Section III and Table I", "H. T. Chen et al., High sensitivity 10Gb/s Si photonic receiver based on a low-voltage waveguide-coupled Ge avalanche photodetector, Opt. Express 23, 815 (2015)", "B. Sun et al., On-chip beam rotators, adiabatic mode converters, and waveplates through low-loss waveguides with variable cross-sections, Light Sci. Appl. 11, 214 (2022)", "D. A. B. Miller, Attojoule optoelectronics for low-energy information processing and communications, J. Lightwave Technol. 35, 346 (2017)", "PIC Part 1 Lessons 1 and 7 (links and receivers)"]
});
})();
