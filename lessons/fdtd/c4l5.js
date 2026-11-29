/* Lesson 4.5: Flux, mode decomposition and the FOM ingredients. */
/* Complex slab (index n + i kappa, thickness d) in air at normal incidence: R, T, A. */
function FD45_slab(n, k, d, lam) {
  const C = (a, b) => ({ r: a, i: b }), mul = (x, y) => C(x.r * y.r - x.i * y.i, x.r * y.i + x.i * y.r), add = (x, y) => C(x.r + y.r, x.i + y.i), sub = (x, y) => C(x.r - y.r, x.i - y.i);
  const div = (x, y) => { const q = y.r * y.r + y.i * y.i; return C((x.r * y.r + x.i * y.i) / q, (x.i * y.r - x.r * y.i) / q); }, ab2 = x => x.r * x.r + x.i * x.i;
  const N = C(n, k), one = C(1, 0), ph = mul(C(0, 2 * Math.PI * d / lam), N), ex = C(Math.exp(-ph.i) * Math.cos(ph.r), Math.exp(-ph.i) * Math.sin(ph.r)), ex2 = mul(ex, ex);
  const r1 = div(sub(one, N), add(one, N)), r2 = div(sub(N, one), add(N, one)), t1 = div(C(2, 0), add(one, N)), t2 = div(mul(C(2, 0), N), add(N, one));
  const den = sub(one, mul(mul(r2, r2), ex2)), r = add(r1, div(mul(mul(mul(t1, t2), r2), ex2), den)), t = div(mul(mul(t1, t2), ex), den);
  const R = ab2(r), T = ab2(t); return { R, T, A: Math.max(0, 1 - R - T) };
}

addLesson("fdtd", "a4", {
level: "Core", num: "Lesson 4.5",
id: "fdtd-4-5", title: "Flux, mode decomposition and the FOM ingredients", short: "4.5 Flux and mode power",
big: String.raw`There are two ways to ask how much light got through. A flux monitor integrates the Poynting vector across a plane: it counts every bit of power crossing it, guided or radiated, in any mode. A mode monitor projects the field onto one mode (Lesson 6.3) and returns its forward and backward amplitudes: it counts only the power that is in that mode. For a device whose job is to put light into a particular waveguide mode, the mode monitor is the honest one. Forward amplitudes give transmission, backward amplitudes reflection, and the difference between what went in and what the monitors account for is loss: absorption, radiation or light in the wrong mode.`,
bridge: String.raw`Tidy3D FluxMonitor and ModeMonitor, Chrostowski and Hochberg Ch. 2. The PBS figure of merit (Part B) is built from mode-monitor transmissions at the two ports.`,
cards: [
{s: "1. Poynting flux", t: "Power through a plane",
intu: String.raw`The shading is the Poynting flux density of a guided mode across a monitor plane, strongest in the core and decaying into the cladding. A flux monitor integrates it over the plane. Shrink the plane: the tails are cut off and the monitor reports less power than the mode carries, which looks like loss. Tidy3D normalizes flux by the source power, so a monitor that catches everything a mode source launched reads 1. A plane several decay lengths beyond the core catches essentially all of it.`,
eq: String.raw`\[ P = \int_A \tfrac12\,\mathrm{Re}\big(\mathbf{E}\times\mathbf{H}^{*}\big)\cdot\hat{\mathbf{n}}\,dA \]`,
sym: [["P", "time-averaged power through the plane A"], [String.raw`\(\hat{\mathbf{n}}\)`, "plane normal, the sign gives the direction"]],
how: ["Fourier-transform E and H on the plane (Lesson 4.4).", "Compute the time-averaged Poynting vector at each point.", "Integrate its normal component and divide by the source power."],
say: "A flux monitor integrates the time-averaged Poynting vector over its plane, counting all power that crosses it in any mode or as radiation.",
num: "TE0 of a 160 nm slab, index 3.49, 795 nm. The flux density follows |Ey|² for this mode.",
r(fig, ctl) {
  ctl.innerHTML = sl("h", "Monitor half-height (nm)", 80, 800, 10, 400) + `<div class="readout" id="ro"></div>`;
  const zs = range(-1500, 1500, 1501), ne = C2.slabN(3.49, 1, 160, 795, 0, "TE"), p = C2.slabProfile(3.49, 1, 160, 795, 0, "TE", ne, zs).main.map(v => v * v);
  const tot = p.reduce((a, b) => a + b, 0);
  const u = () => {
    const h = +$("h").value; $("hv").textContent = h; let cap = 0; zs.forEach((z, i) => { if (Math.abs(z) <= h) cap += p[i]; });
    const X = C3.X(60, 560, -900, 900); let s = "";
    for (let i = 0; i < zs.length; i += 6) if (Math.abs(zs[i]) <= 900) { const c = C2.heat(p[i]); s += `<rect x="${X(zs[i]).toFixed(1)}" y="40" width="${(560 * 6 * 2 / 1500 + 0.5).toFixed(1)}" height="80" fill="rgb(${c.join(",")})"/>`; }
    s += `<rect x="${X(-80)}" y="34" width="${X(80) - X(-80)}" height="92" fill="none" stroke="var(--blue)" stroke-width="1.5"/>` + `<rect x="${X(-h)}" y="140" width="${X(h) - X(-h)}" height="14" fill="var(--teal)"/>` + FD.txt(340, 172, "the monitor plane (teal), centred on the waveguide", "ts", "middle");
    s += C3.frame(60, 190, 560, 0.01, -900, 900, 0, 1, [-900, -450, 0, 450, 900], [], "z (nm)", "");
    fig.innerHTML = svg(240, s);
    $("ro").innerHTML = FD.ro([["power caught", FD.f(cap / tot * 100, 4) + " %"], ["reported as missing", FD.sci(Math.max(1 - cap / tot, 1e-12), 1)]]);
  };
  $("h").oninput = u; u();
}},
{s: "2. Flux or mode power", t: "Total power against the power in the right mode",
intu: String.raw`At a port the light is a mixture: mostly the wanted mode, some of a higher-order mode, some radiation still passing the plane. Set the mixture. A flux monitor reports the sum, a mode monitor only the wanted mode. For a device judged by how much light reaches the next waveguide in its fundamental mode, the flux number is optimistic, sometimes by a lot. Radiation that happens to cross the monitor plane near the end of a short simulation is the classic trap.`,
eq: String.raw`\[ P_\text{flux} = \sum_m |a_m|^2 + P_\text{rad}, \qquad P_\text{mode } 0 = |a_0|^2 \le P_\text{flux} \]`,
sym: [[String.raw`\(a_m\)`, "forward amplitude of mode m at the plane"], [String.raw`\(P_\text{rad}\)`, "radiation crossing the plane"]],
how: ["Decompose the field at the plane into modes and radiation.", "The flux is the sum of everything.", "The mode monitor keeps only the mode you ask for."],
say: "A flux monitor counts all power crossing the plane. A mode monitor counts only the power in one mode, which is what a coupling efficiency or a splitter port means.",
num: "Fractions are of the injected power.",
r(fig, ctl) {
  ctl.innerHTML = sl("q0", "Wanted mode (%)", 0, 100, 1, 80) + sl("q1", "Higher-order mode (%)", 0, 40, 1, 6) + sl("q2", "Radiation crossing the plane (%)", 0, 40, 1, 4) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const a0 = +$("q0").value, a1 = +$("q1").value, rd = +$("q2").value; ["q0", "q1", "q2"].forEach(i => $(i + "v").textContent = $(i).value);
    const tot = Math.min(100, a0 + a1 + rd), Y = v => 200 - v * 1.6;
    let s = `<rect x="150" y="${Y(a0)}" width="80" height="${a0 * 1.6}" fill="var(--blue)"/><rect x="150" y="${Y(a0 + a1)}" width="80" height="${a1 * 1.6}" fill="var(--purple)"/><rect x="150" y="${Y(a0 + a1 + rd)}" width="80" height="${rd * 1.6}" fill="var(--b)"/>`;
    s += `<rect x="420" y="${Y(a0)}" width="80" height="${a0 * 1.6}" fill="var(--blue)"/>` + FD.txt(190, 222, "flux monitor", "ts", "middle") + FD.txt(460, 222, "mode monitor, mode 0", "ts", "middle") + FD.txt(190, Y(a0 + a1 + rd) - 6, FD.f(a0 + a1 + rd, 0) + " %", "ts", "middle") + FD.txt(460, Y(a0) - 6, a0 + " %", "ts", "middle");
    s += C3.legend(80, 246, [["wanted mode", "var(--blue)"], ["higher-order mode", "var(--purple)"], ["radiation", "var(--b)"]]);
    fig.innerHTML = svg(256, s);
    $("ro").innerHTML = FD.ro([["flux overstates the port by", FD.f(a1 + rd, 0) + " points"], ["total", tot >= 100 ? "capped: cannot exceed the input" : FD.f(tot, 0) + " % of the input"]]);
  };
  ["q0", "q1", "q2"].forEach(i => $(i).oninput = u); u();
}},
{s: "3. The energy balance", t: "Transmitted plus reflected plus lost equals one",
intu: String.raw`For any simulation the power that went in must come out somewhere: transmitted, reflected, absorbed or radiated. Here a slab with an absorbing index \(n + i\kappa\) shows the bookkeeping exactly. Set \(\kappa = 0\): reflection and transmission add up to one. Add absorption: the missing part is what the material eats. In a device simulation the same check is done with monitors: forward mode power at the outputs, backward mode power at the input, and flux boxes for the rest. If the sum is not close to one, something is wrong with the setup, usually a monitor that is too small or a run that stopped too early.`,
eq: String.raw`\[ T + R + A + P_\text{rad} = 1, \qquad T = |a_+^\text{out}|^2, \quad R = |a_-^\text{in}|^2 \]`,
sym: [[String.raw`\(a_\pm\)`, "forward and backward mode amplitudes (direction '+' and '−')"], ["A", "absorbed fraction"], [String.raw`\(\kappa\)`, "extinction coefficient, the imaginary part of the index"]],
how: ["Read forward amplitudes at the outputs for T.", "Read backward amplitudes at the input for R.", "Whatever is missing is absorption, radiation or other modes. Check it is what you expect."],
say: "An energy balance, transmission plus reflection plus loss equal to one, is the first sanity check of every FDTD result.",
num: String.raw`Slab at 795 nm in air. A GaAs-like slab has \(n \approx 3.66\), \(\kappa \approx 0.078\) at 795 nm at room temperature (Lesson 5.2).`,
r(fig, ctl) {
  ctl.innerHTML = sl("n", "n", 1.5, 4, 0.01, 3.49) + sl("k", "κ", 0, 0.15, 0.001, 0) + sl("d", "Thickness (nm)", 20, 1000, 5, 160) + `<div class="readout" id="ro"></div>`;
  const u = () => {
    const n = +$("n").value, k = +$("k").value, d = +$("d").value; $("nv").textContent = n.toFixed(2); $("kv").textContent = k.toFixed(3); $("dv").textContent = d;
    const r = FD45_slab(n, k, d, 795), W = 520;
    let s = `<rect x="80" y="40" width="${r.T * W}" height="36" fill="var(--teal)"/><rect x="${80 + r.T * W}" y="40" width="${r.R * W}" height="36" fill="var(--blue)"/><rect x="${80 + (r.T + r.R) * W}" y="40" width="${r.A * W}" height="36" fill="var(--coral)"/><rect x="80" y="40" width="${W}" height="36" fill="none" stroke="var(--t)"/>`;
    s += FD.txt(80, 100, "0") + FD.txt(600, 100, "1 (all the input)", "ts", "end") + C3.legend(80, 130, [["transmitted", "var(--teal)"], ["reflected", "var(--blue)"], ["absorbed", "var(--coral)"]]);
    fig.innerHTML = svg(145, s);
    $("ro").innerHTML = FD.ro([["T", FD.f(r.T * 100, 1) + " %"], ["R", FD.f(r.R * 100, 1) + " %"], ["A", FD.f(r.A * 100, 1) + " %"], ["T + R + A", FD.f((r.T + r.R + r.A) * 100, 1) + " %"]]);
  };
  ["n", "k", "d"].forEach(i => $(i).oninput = u); u();
}},
FD.ckpt({ step: 6, t: "The ingredients of the PBS figure of merit",
  intu: String.raw`The PBS figure of merit is built from mode-monitor numbers only. For the TE input run, the forward TE amplitude at the TE port gives the wanted power, and the TM run gives the TM power at the TM port. Each is a power fraction of the injected mode at each of the 101 wavelengths, weighted by a Gaussian window of 8 nm width around 795 nm and summed, and the two are added, so a perfect device scores 2. Power that leaks into the wrong port, the wrong mode or radiation simply does not appear, which is exactly what the optimizer should be pushed away from.`,
  code: ["def port_power(sim_data, port):", "    a = sim_data[port].amps.sel(direction='+', mode_index=0)   # complex, one per frequency", "    return np.abs(a)**2                                          # power fraction in the port mode", "", "W   = np.exp(-(LAMS - 0.795)**2 / (2 * SIGMA_LAM**2)); W /= W.sum()   # SIGMA_LAM = 0.008 um", "fom = np.sum(W * port_power(data_TE, TE_PORT)) + np.sum(W * port_power(data_TM, TM_PORT))   # at most 2"],
  hi: [1, 2, 5],
  on: ["design", "ports", "mon", "fwd", "fwdTM"], cap: "each input run is scored only by the power in the right mode at its own port",
  eq: String.raw`\[ F = \sum_j w_j\,T^\text{TE}_{\text{TE port}}(\lambda_j) + \sum_j w_j\,T^\text{TM}_{\text{TM port}}(\lambda_j), \quad w_j \propto e^{-(\lambda_j - 795)^2/(2\cdot 8^2)} \]`,
  sym: [[String.raw`\(T^\text{TE}_{\text{TE port}}\)`, "power fraction of the TE input that leaves the TE port in its fundamental mode"], [String.raw`\(w_j\)`, "Gaussian weights over the 101 wavelengths, summing to one"]],
  how: ["Read the forward mode amplitudes at each port.", "Square them for power fractions.", "Weight across the band and add the two polarizations."],
  say: "The PBS figure of merit adds the band-weighted power in the correct port mode for the TE run and for the TM run, so it reaches 2 for a perfect splitter and ignores power in wrong ports, modes or radiation.",
  num: "Weights after thesis Eq. (3.13) with σ = 8 nm, FOM after Eq. (3.14). The function and variable names in the sketch are illustrative."
})
],
summary: String.raw`A flux monitor integrates \(\tfrac12\mathrm{Re}(\mathbf{E}\times\mathbf{H}^*)\) over its plane and counts everything that crosses it. A mode monitor returns forward and backward amplitudes of one mode, whose squares are the power in that mode as a fraction of the injected power. For mode-to-mode devices the mode numbers are the honest ones. Every result should pass the energy balance \(T + R + A + P_\text{rad} = 1\). The PBS figure of merit is the band-weighted sum of the correct port-mode powers for the two input runs.`,
sheet: [
[String.raw`\[ P = \int_A \tfrac12\mathrm{Re}(\mathbf{E}\times\mathbf{H}^{*})\cdot\hat{\mathbf{n}}\,dA \]`, "Flux through a plane"],
[String.raw`\[ P_\text{flux} = \sum_m|a_m|^2 + P_\text{rad} \]`, "Flux contains all modes and radiation"],
[String.raw`\[ T + R + A + P_\text{rad} = 1 \]`, "Energy balance"]],
teach: [
  "Draw a plane across a waveguide and the Poynting arrows through it. Say: flux counts all of it.",
  "Draw the same plane with only the mode shape highlighted. Say: the mode monitor counts only this.",
  "Write P_flux = Σ|a_m|² + P_rad.",
  "Draw a slab with T, R and A arrows and write T + R + A = 1.",
  "Finish: the PBS FOM uses mode powers at the right ports, weighted across the band, for both inputs."
],
qa: [
  ["Why use mode monitors and not flux for the PBS?", "Because the device must deliver light into the fundamental mode of each port waveguide. Flux would also count higher-order modes and radiation passing the plane, which overstates the useful output."],
  ["How do you get the reflection?", "From the backward amplitude of a mode monitor placed on the input waveguide between the source and the device, or from a flux monitor behind the source."],
  ["Your T + R does not add to one. Why?", "Either there is real loss (absorption, radiation out of the plane, other modes), or the monitors are too small, or the run stopped before the fields decayed. I check by enlarging monitors and comparing with a flux box around the device."],
  ["Are the mode amplitudes normalized?", "Yes, Tidy3D normalizes them by the source power, so their squared magnitudes are directly power fractions of the injected mode."]
],
mistakes: [
  "Quoting flux as coupling efficiency.",
  "Using direction '+' at a monitor where the wanted wave travels in −x.",
  "Monitors that clip the mode tails, reported as device loss.",
  "Skipping the energy balance check."
],
videos: [FD.vid("f2", "Flux monitors and normalized transmission."), FD.vid("f4", "Mode monitors and mode decomposition in Tidy3D.")],
sources: [FD.R.td + ": FluxMonitor, ModeMonitor, ModeData.amps (direction, mode_index), source normalization", FD.R.chrost, "Thesis method: Ch. 3 Eqs. (3.12) to (3.14), the mode overlap, weights and PBS figure of merit"]
});
