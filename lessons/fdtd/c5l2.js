/* Lesson 5.2: GaAs and CeO2 near 795 nm. */
const FD52_SETS = () => ({ "GaAs (0 % Al)": FD.GAAS.papa, "Al 9.7 %": FD.ALGAAS["9.7"], "Al 21.9 %": FD.ALGAAS["21.9"], "Al 34.2 %": FD.ALGAAS["34.2"] });
const FD52_COL = ["var(--coral)", "var(--purple)", "var(--teal)", "var(--blue)"];

addLesson("fdtd", "a5", {
level: "Core", num: "Lesson 5.2",
id: "fdtd-5-2", title: "GaAs, AlGaAs and CeO2 near 795 nm", short: "5.2 GaAs and CeO2 at 795 nm",
big: String.raw`A photon of 795 nm carries 1.560 eV. GaAs has a bandgap of 1.424 eV at room temperature and about 1.519 eV near 0 K, so at 795 nm pure GaAs absorbs at any temperature: measured data give \(n \approx 3.66\) and \(\kappa \approx 0.078\) at room temperature, an absorption length below a micrometre. Adding aluminium widens the gap. AlGaAs with about 20 % aluminium is nearly transparent at 795 nm with \(n \approx 3.48\). For CeO2 the index depends on how the film is made, roughly 2.2 to 2.4 in the visible, and there is no single database value, so a measured film value is the honest input. This lesson puts the measured numbers next to the constant index used in the method examples.`,
bridge: String.raw`Vurgaftman, Meyer and Ram-Mohan (2001) for band gaps, Papatryfonos et al. (2021) and Aspnes et al. (1986) for measured n and κ, via the refractiveindex.info database. Lesson 5.1 explains how such data enter FDTD.`,
cards: [
{s: "1. Photon versus bandgap", t: "Is 795 nm above or below the gap?",
intu: String.raw`The coral line is the photon energy of the wavelength you choose, the blue band the bandgap of AlGaAs for the aluminium fraction and temperature you set. If the photon is above the gap, the material absorbs strongly, because the photon can lift an electron across the gap. Pure GaAs at 795 nm is above its gap at room temperature and still above it at 4 K. Raise the aluminium fraction and the gap moves above the photon: the alloy becomes transparent. This is also why GaAs quantum dots emitting near 780 to 800 nm are grown inside AlGaAs: the barrier must not absorb their light.`,
eq: String.raw`\[ E_\text{ph} = \frac{1239.84}{\lambda\ [\text{nm}]}\ \text{eV}, \qquad E_g^\text{GaAs}(T) = 1.519 - \frac{5.405\times10^{-4}\,T^2}{T + 204}\ \text{eV}, \qquad E_g(x) \approx E_g^\text{GaAs} + 1.247\,x \]`,
sym: [[String.raw`\(E_g(T)\)`, "Varshni form with the GaAs parameters of Vurgaftman et al. (T in kelvin)"], ["x", "aluminium fraction, the linear rule holds for the direct gap up to about x = 0.45"]],
how: ["Convert the wavelength to photon energy.", "Compute the gap at the temperature of interest.", "Photon above the gap: band-to-band absorption. Below: transparent apart from weak tails."],
say: "At 795 nm the photon energy is 1.560 eV, above the GaAs gap of 1.424 eV at room temperature and 1.519 eV at 4 K, so GaAs absorbs there. AlGaAs with more than about 12 % aluminium has its gap above the photon, and 20 % gives a comfortable margin.",
num: String.raw`Gap of \(\text{Al}_{0.2}\text{Ga}_{0.8}\text{As}\) at 300 K: about 1.67 eV (742 nm). The linear alloy rule is approximate.`,
r(fig, ctl) {
  ctl.innerHTML = sl("l", "Wavelength (nm)", 700, 1000, 1, 795) + sl("T", "Temperature (K)", 4, 300, 1, 300) + sl("x", "Aluminium fraction (%)", 0, 45, 0.5, 0) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const l = +$("l").value, T = +$("T").value, x = +$("x").value / 100; $("lv").textContent = l; $("Tv").textContent = T; $("xv").textContent = (x * 100).toFixed(1);
    const Eph = 1239.84 / l, Eg = 1.519 - 5.405e-4 * T * T / (T + 204) + 1.247 * x, Y = C3.Y(20, 200, 1.2, 2.0);
    let s = C3.frame(90, 20, 300, 200, 0, 1, 1.2, 2.0, [], [1.2, 1.4, 1.6, 1.8, 2.0], "", "energy (eV)");
    s += `<rect x="90" y="${Y(Eg)}" width="300" height="${200 + 20 - Y(Eg)}" fill="var(--blue-bg)"/><line x1="90" x2="390" y1="${Y(Eg)}" y2="${Y(Eg)}" stroke="var(--blue)" stroke-width="2.5"/>` + FD.txt(396, Y(Eg) + 4, "gap " + FD.f(Eg, 3) + " eV");
    s += `<line x1="90" x2="390" y1="${Y(Eph)}" y2="${Y(Eph)}" stroke="var(--coral)" stroke-width="2.5" stroke-dasharray="6 3"/>` + FD.txt(396, Y(Eph) + 4, "photon " + FD.f(Eph, 3) + " eV");
    s += FD.txt(240, 252, Eph > Eg ? "photon above the gap: absorbing" : "photon below the gap: transparent", "th", "middle");
    fig.innerHTML = svg(262, s);
    $("ro").innerHTML = FD.ro([["photon energy", FD.f(Eph, 3) + " eV"], ["band gap", FD.f(Eg, 3) + " eV (" + FD.f(1239.84 / Eg, 0) + " nm)"], ["verdict", Eph > Eg ? "absorbing" : "transparent"]]);
  };
  ["l", "T", "x"].forEach(i => $(i).oninput = u); u();
}},
{s: "2. Measured n and κ", t: "GaAs and three AlGaAs alloys, room temperature",
intu: String.raw`Every dot is a measured value from one ellipsometry study of MBE-grown layers. Toggle the materials. Pure GaAs (coral) has \(n \approx 3.66\) and a large \(\kappa\) at 795 nm. With 21.9 % aluminium (teal) the index at 795 nm is 3.48 and \(\kappa\) is about a hundred times smaller. The dashed line is the constant index 3.492 used in the method examples of this shelf: it sits right on the 21.9 % alloy at 795 nm, and far from pure GaAs. Note also how the index of each material falls across the PBS band, by several hundredths.`,
eq: String.raw`\[ \text{GaAs: } 3.656 + 0.078i, \qquad \text{Al}_{0.097}\text{: } 3.582 + 0.014i \]\[ \text{Al}_{0.219}\text{: } 3.482 + 0.0006i, \qquad \text{Al}_{0.342}\text{: } 3.425 \qquad (795\ \text{nm}) \]`,
sym: [[String.raw`\(n + i\kappa\)`, "complex refractive index, room temperature"], ["Al fraction", "AlxGa1−xAs with the measured x of each sample"]],
how: ["Take measured data, not a model extrapolated outside its range.", "Read n and κ at the operating wavelength and across the band.", "Compare with the value used in the simulation."],
say: "Measured at room temperature, GaAs at 795 nm has n of about 3.66 with κ near 0.08, while AlGaAs with about 22 % aluminium has n of about 3.48 with κ below 0.001. A constant index of 3.492 matches the alloy, not pure GaAs.",
num: "Data: Papatryfonos et al. 2021 (0, 9.7, 21.9, 34.2 % Al), from the refractiveindex.info database.",
r(fig, ctl) {
  const S = FD52_SETS(), keys = Object.keys(S), on = new Set(keys);
  ctl.innerHTML = `<div class="row">${keys.map((k, i) => `<button data-s="${i}" class="on">${k}</button>`).join("")}</div><div class="readout" id="ro"></div>`;
  const u = () => {
    const X = C3.X(70, 560, 680, 990), Y = C3.Y(20, 170, 3.3, 3.8), Yk = C3.Y(220, 60, 0, 0.16);
    let s = `<rect x="${X(735)}" y="20" width="${X(835) - X(735)}" height="260" fill="var(--teal-bg)"/>` + C3.frame(70, 20, 560, 170, 680, 990, 3.3, 3.8, [], [3.3, 3.4, 3.5, 3.6, 3.7, 3.8], "", "n") + C3.frame(70, 220, 560, 60, 680, 990, 0, 0.16, [700, 795, 900, 990], [0, 0.15], "wavelength (nm)", "κ");
    keys.forEach((k, i) => { if (!on.has(k)) return; const D = S[k]; s += plot(70, 20, 560, 170, D.map(r => r[0] * 1000), D.map(r => r[1]), 680, 990, 3.3, 3.8, FD52_COL[i], 1.6) + plot(70, 220, 560, 60, D.map(r => r[0] * 1000), D.map(r => r[2]), 680, 990, 0, 0.16, FD52_COL[i], 1.6); D.forEach(r => s += `<circle cx="${X(r[0] * 1000)}" cy="${Y(r[1])}" r="3" fill="${FD52_COL[i]}"/>`); });
    s += `<line x1="70" x2="630" y1="${Y(3.492)}" y2="${Y(3.492)}" stroke="var(--t)" stroke-dasharray="6 4"/>` + FD.txt(626, Y(3.492) - 5, "3.492", "ts", "end") + `<line x1="${X(795)}" x2="${X(795)}" y1="20" y2="280" stroke="var(--b)"/>`;
    fig.innerHTML = svg(300, s) + `<p class="note">Shaded: the PBS band. Colours: ${keys.map((k, i) => `<span style="color:${FD52_COL[i]}">${k}</span>`).join(", ")}.</p>`;
    $("ro").innerHTML = FD.ro(keys.filter(k => on.has(k)).map(k => [k + " at 795 nm", FD.f(FD.interpNK(S[k], 0.795, 1), 3) + " + " + FD.f(FD.interpNK(S[k], 0.795, 2), 4) + "i"]));
  };
  ctl.querySelectorAll("button[data-s]").forEach(b => b.onclick = () => { const k = keys[+b.dataset.s]; if (on.has(k)) on.delete(k); else on.add(k); b.classList.toggle("on", on.has(k)); u(); }); u();
}},
{s: "3. Loss over a device", t: "What κ does to a guided mode over a few micrometres",
intu: String.raw`A guided mode feels the absorption of the material in proportion to how much of its power is inside it, the confinement factor \(\Gamma\). Pick a material and a path length. For the TE mode of a 160 nm slab about 90 % of the power is in the membrane. In pure GaAs at 795 nm the power then falls below one percent within 5 µm, so a lossless simulation of such a device would be very far from reality. In the 21.9 % alloy the same path loses about 4 %, small but not zero. This is the single most important number to check before trusting a transmission computed with a lossless medium.`,
eq: String.raw`\[ \alpha = \frac{4\pi\kappa}{\lambda_0}, \qquad \frac{P(L)}{P(0)} \approx e^{-\Gamma\alpha L} \]`,
sym: [[String.raw`\(\Gamma\)`, "fraction of the mode power inside the absorbing material"], ["L", "path length of the light in the device"], [String.raw`\(\alpha\)`, "absorption coefficient of the bulk material"]],
how: ["Get κ at the operating wavelength.", "Compute α, then the modal loss Γα.", "Multiply by the path length and exponentiate."],
say: "The modal absorption is the confinement factor times the bulk absorption coefficient, so over L micrometres the transmitted power falls as e to the minus Γ α L.",
num: String.raw`GaAs at 795 nm: \(\alpha = 4\pi(0.078)/0.795\ \mu\text{m} = 1.23\ \mu\text{m}^{-1}\), so \(1/\alpha = 0.81\) µm.`,
r(fig, ctl) {
  const S = FD52_SETS(), keys = Object.keys(S); let m = 0;
  ctl.innerHTML = `<div class="row">${keys.map((k, i) => `<button data-m="${i}">${k}</button>`).join("")}</div>` + sl("L", "Path length (µm)", 0.5, 20, 0.5, 5) + `<div class="readout" id="ro"></div>`;
  const ne = C2.slabN(3.49, 1, 160, 795, 0, "TE"), G = C2.slabConfinement(3.49, 1, 160, 795, 0, ne);
  const u = () => {
    pick(ctl, "m", String(m)); const L = +$("L").value; $("Lv").textContent = L; const k = FD.interpNK(S[keys[m]], 0.795, 2), a = 4 * Math.PI * k / 0.795;
    const xs = range(0, 20, 200);
    let s = C3.frame(70, 20, 560, 170, 0, 20, 0, 1, [0, 5, 10, 15, 20], [0, 0.5, 1], "path length (µm)", "P(L)/P(0)") + plot(70, 20, 560, 170, xs, xs.map(x => Math.exp(-G * a * x)), 0, 20, 0, 1, FD52_COL[m], 2.5);
    const X = C3.X(70, 560, 0, 20); s += `<line x1="${X(L)}" x2="${X(L)}" y1="20" y2="190" stroke="var(--t)" stroke-dasharray="4 3"/>`;
    fig.innerHTML = svg(232, s);
    $("ro").innerHTML = FD.ro([["κ at 795 nm", FD.f(k, 4)], ["1/α", a > 1e-6 ? FD.f(1 / a, 2) + " µm" : "very long"], ["confinement Γ (TE0, 160 nm)", FD.f(G, 2)], ["power left after L", FD.f(Math.exp(-G * a * L) * 100, 2) + " %"]]);
  };
  $("L").oninput = u; ctl.querySelectorAll("button[data-m]").forEach(b => b.onclick = () => { m = +b.dataset.m; u(); }); u();
}},
{s: "4. CeO2 films", t: "An index that depends on how the film was made",
intu: String.raw`CeO2 is a wide-gap oxide (about 3 eV and above), transparent at 795 nm, but its index depends strongly on the deposition method, the substrate and the density of the film. The bars show reported values in the visible with their spread. There is no CeO2 entry in the refractiveindex.info database and no single trusted value at 795 nm. Normal dispersion means the index at 795 nm is somewhat below the visible values, so expect roughly 2.1 to 2.3, and treat that as an estimate. For a design that will be fabricated, measure the actual film, for example by ellipsometry on a PLD-grown test layer.`,
eq: String.raw`\[ n_{\text{CeO}_2}(795\ \text{nm}) \approx 2.1 \text{ to } 2.3 \ \ (\text{estimate, film dependent}) \]`,
sym: [["normal dispersion", "the index falls slowly with wavelength in the transparent region"], ["ellipsometry", "measurement of n and κ of a thin film from polarized reflection"]],
how: ["Collect reported values with their wavelength and deposition method.", "Expect a lower index at 795 nm than at 550 or 633 nm.", "Use a measured value of your own film for design."],
say: "The index of CeO2 thin films depends on deposition and is about 2.3 to 2.4 in the visible. At 795 nm a value near 2.1 to 2.3 is an estimate until the actual film is measured.",
num: "Reported: about 2.33 ± 0.08 at 632.8 nm (Chiu and Lai 2010). ALD films about 2.3 on Si and 2.4 on TiN at 550 nm (Vangelista et al.).",
r(fig, ctl) {
  const R = [["ALD on Si, 550 nm", 2.3, 0.05], ["ALD on TiN, 550 nm", 2.4, 0.05], ["film, 632.8 nm (Chiu and Lai)", 2.33, 0.08], ["estimate at 795 nm", 2.2, 0.1]];
  const X = C3.X(260, 380, 1.9, 2.6); let s = C3.frame(260, 20, 380, 160, 1.9, 2.6, 0, 1, [1.9, 2.1, 2.3, 2.5], [], "refractive index n", "");
  R.forEach(([l, n, e], i) => { const y = 40 + i * 38; s += FD.txt(250, y + 5, l, "ts", "end") + `<line x1="${X(n - e)}" x2="${X(n + e)}" y1="${y}" y2="${y}" stroke="${i === 3 ? "var(--coral)" : "var(--blue)"}" stroke-width="3"/><circle cx="${X(n)}" cy="${y}" r="6" fill="${i === 3 ? "var(--panel)" : "var(--blue)"}" stroke="${i === 3 ? "var(--coral)" : "var(--blue)"}" stroke-width="2"/>`; });
  fig.innerHTML = svg(222, s); ctl.innerHTML = `<p class="note">Open circle: an estimate, not a measurement.</p>`;
}},
FD.ckpt({ step: 4, t: "What the constant 3.492 stands for",
  intu: String.raw`The PBS and grating method settings use a lossless membrane of index 3.492, called GaAs. The measured data of this lesson say that at 795 nm and room temperature pure GaAs has \(n \approx 3.66\) and absorbs within about a micrometre, while \(\text{Al}_{0.22}\text{Ga}_{0.78}\text{As}\) has \(n \approx 3.48\) and is nearly transparent. So the constant matches an AlGaAs layer of about 20 % aluminium far better than GaAs. Before these simulations are used to predict real devices, confirm what the guiding layer is, and either name it correctly or add its measured loss.`,
  code: ["membrane = td.Medium(permittivity=3.492**2)      # method setting, lossless", "", "# a medium matched to measured data at 795 nm (Papatryfonos 2021, room temperature):", "algaas22 = td.Medium.from_nk(n=3.482, k=0.00063, freq=td.C_0 / 0.795)   # Al 21.9 %", "gaas     = td.Medium.from_nk(n=3.656, k=0.078,   freq=td.C_0 / 0.795)   # pure GaAs, absorbing"],
  hi: [0, 3, 4],
  on: ["design", "ports"], cap: "every membrane cell holds the constant permittivity 3.492²",
  eq: String.raw`\[ n_\text{method} = 3.492 \approx n_{\text{Al}_{0.22}\text{Ga}_{0.78}\text{As}}(795) = 3.482 \ne n_\text{GaAs}(795) = 3.656 \]`,
  sym: [["<code>from&#95;nk</code>", "Tidy3D medium with given n and κ at one frequency"]],
  how: ["Look up the measured index of each candidate material at 795 nm.", "Compare with the simulation value.", "Use the material that matches, with its loss."],
  say: "The constant index 3.492 used in the method settings matches AlGaAs with about 20 % aluminium at 795 nm, which is nearly transparent, rather than pure GaAs, which absorbs strongly there. The material should be stated and its loss included.",
  num: "This is a comparison with published data, not a new result. The device layer stack should be confirmed with the group."
})
],
summary: String.raw`At 795 nm (1.560 eV) pure GaAs is above its bandgap (1.424 eV at 300 K, 1.519 eV near 0 K) and absorbs: measured \(n \approx 3.656\), \(\kappa \approx 0.078\), \(1/\alpha \approx 0.8\) µm. AlGaAs with about 22 % aluminium is nearly transparent there with \(n \approx 3.48\), which is the value a constant index of 3.492 matches. Modal loss is \(\Gamma\alpha\), so a few micrometres of GaAs would absorb most of a guided mode. CeO2 film indices depend on deposition, about 2.3 to 2.4 in the visible and roughly 2.1 to 2.3 estimated at 795 nm, so a measured film value should be used.`,
sheet: [
[String.raw`\[ E_\text{ph} = 1239.84/\lambda\,[\text{nm}]\ \text{eV} \]`, "Photon energy"],
[String.raw`\[ E_g(T) = 1.519 - \frac{5.405\times10^{-4}T^2}{T + 204} \]`, "GaAs gap (Varshni, Vurgaftman parameters)"],
[String.raw`\[ \alpha = 4\pi\kappa/\lambda_0, \qquad P(L) = P(0)e^{-\Gamma\alpha L} \]`, "Absorption of a guided mode"]],
consts: String.raw`795 nm = 1.560 eV. GaAs: \(3.656 + 0.078i\). \(\text{Al}_{0.219}\text{Ga}_{0.781}\text{As}\): \(3.482 + 0.0006i\). Room temperature, Papatryfonos et al. 2021.`,
teach: [
  "Write 795 nm = 1.560 eV and the GaAs gap 1.424 eV. Above the gap: absorbing.",
  "Add aluminium: the gap moves up past the photon, the alloy is transparent.",
  "Write the measured n + iκ of GaAs and of 22 % AlGaAs at 795 nm side by side.",
  "Compute 1/α for GaAs: 0.8 µm. Say: a guided mode would die within a few micrometres.",
  "Conclude: the simulation index must name the right material and include its loss if it has any."
],
qa: [
  ["Is GaAs transparent at 795 nm at cryogenic temperature?", "No. The gap rises to about 1.519 eV near 4 K, which is 816 nm, still below the 1.560 eV photon energy of 795 nm. The absorption edge moves but 795 nm stays above it."],
  ["Why do GaAs quantum dots emitting near 795 nm work at all?", "Because the dots are small GaAs islands embedded in AlGaAs barriers, and confinement raises their emission energy above the GaAs gap. The surrounding AlGaAs has a wider gap and does not absorb that light."],
  ["Where does an index of 3.492 come from?", "It matches AlGaAs with about 20 % aluminium at 795 nm (3.482 for 21.9 % in Papatryfonos et al.), or pure GaAs near 960 nm below its gap. It does not match pure GaAs at 795 nm, which is about 3.66."],
  ["What index would you use for CeO2?", "A measured value of the actual film. Literature gives about 2.3 to 2.4 in the visible depending on deposition, so at 795 nm about 2.1 to 2.3 is only an estimate."]
],
mistakes: [
  "Calling a layer GaAs while using an index that belongs to AlGaAs, or the reverse.",
  "Extrapolating a below-gap Sellmeier fit (such as Skauli 2003, valid from 0.97 µm) to 795 nm.",
  "Ignoring κ for a material above its bandgap.",
  "Using a database value for a thin film whose index depends on how it was grown."
],
videos: [FD.vid("f5", "How measured dispersive data are turned into an FDTD material.")],
sources: [`I. Vurgaftman, J. R. Meyer and L. R. Ram-Mohan, "Band parameters for III-V compound semiconductors and their alloys," J. Appl. Phys. 89, 5815 (2001), <a href="https://doi.org/10.1063/1.1368156" target="_blank" rel="noopener">doi:10.1063/1.1368156</a>`, `K. Papatryfonos et al., AIP Advances 11, 025327 (2021), <a href="https://doi.org/10.1063/5.0039631" target="_blank" rel="noopener">doi:10.1063/5.0039631</a>`, `D. E. Aspnes, S. M. Kelso, R. A. Logan and R. Bhat, "Optical properties of AlxGa1−xAs," J. Appl. Phys. 60, 754 (1986), <a href="https://doi.org/10.1063/1.337426" target="_blank" rel="noopener">doi:10.1063/1.337426</a>`, `M. N. Polyanskiy, "Refractiveindex.info database of optical constants," Scientific Data 11, 94 (2024), <a href="https://refractiveindex.info" target="_blank" rel="noopener">refractiveindex.info</a> (data used here, CC0)`, `T. Skauli et al., J. Appl. Phys. 94, 6447 (2003): GaAs dispersion valid from 0.97 µm`, `C. Chiu and C. Lai, J. Phys. D 43, 075104 (2010), <a href="https://iopscience.iop.org/article/10.1088/0022-3727/43/7/075104" target="_blank" rel="noopener">doi:10.1088/0022-3727/43/7/075104</a>`, `G. Vangelista et al., ALD CeO2 films, <a href="https://arxiv.org/abs/1705.04071" target="_blank" rel="noopener">arXiv:1705.04071</a>`, "Alloy gap rule Eg(x) ≈ Eg(GaAs) + 1.247x for x below about 0.45 (standard approximation, see Vurgaftman et al. for the full bowing parameters)"]
});
