/* Study Notebook engine.
   Subjects and groups are declared in LIBRARY below.
   Each lesson lives in its own file under lessons/ and calls addLesson(). */

const LIBRARY = [
  {
    id: "thesis", title: "M.Sc. Thesis",
    desc: "Inverse design of nanophotonic devices for quantum photonic integration. Defense 18 November 2026.",
    groups: [
      { id: "ch1", title: "Chapter 1: Introduction",
        desc: "Quantum dot physics behind Sec. 1.1 to 1.3 and Fig. 1.1, from bands to spin pumping.",
        lessons: [], planned: [] },
      { id: "ch2", title: "Chapter 2: Background",
        desc: "Follows the final Chapter 2 section by section: the suspended membrane, mirror symmetry and the TE-like and TM-like modes, the mode solver, grating couplers, the DBR and the air gap, MMI self-imaging and polarization splitting, and FDTD. Theory only, computed live in the page.",
        lessons: [], planned: [] },
      { id: "ch2x", title: "Chapter 2: Beyond the thesis",
        desc: "Background that is not in the final Chapter 2 but may come up at the defense: the analytic slab equation and the effective index method, FDTD stability, numerical dispersion and convergence, and a few symmetry and mirror extras.",
        lessons: [], planned: [] },
      { id: "ch3", title: "Chapter 3: Inverse design methods",
        desc: "Follows the final Chapter 3 section by section: the design problem, the adjoint method, parameterizations, filter and projection, objectives, morphology and the penalties, design rule check and repair, simulation settings, Adam, reported quantities and a full inverse design run. Theory only.",
        lessons: [], planned: [] },
      { id: "ch3x", title: "Chapter 3: Beyond the thesis",
        desc: "Methods that are not used in the final Chapter 3 but are close relatives of it.",
        lessons: [], planned: [] },
      { id: "def", title: "Committee questions: Chapters 2 and 3",
        desc: "Questions the committee may ask about the theory and methods of Chapters 2 and 3, each with a short answer, a step-by-step board explanation with a visual, and the follow-up that may come next.",
        lessons: [], planned: [] }
    ]
  },
  {
    id: "fdtd", title: "FDTD and Tidy3D, from Maxwell to my devices",
    desc: "Everything behind an FDTD inverse design, taught so it can be explained to anyone and defended in front of a committee. Part A is the theory of FDTD: Maxwell to the Yee grid, stability and resolution, boundaries, modes, sources and monitors, and materials. Part B (next) is Tidy3D and Python line by line, the adjoint method, autograd and fabrication-aware design. One example runs through every lesson: the polarization beam splitter, and each lesson ends with a PBS checkpoint card that says where the idea sits in that run. Every lesson ends with Teach it in 5 minutes, Questions people will ask you, Common mistakes and matched videos. Study order: Prologue, Chapters 1, 2, Lessons 3.1 and 3.2, Chapter 6, Lesson 3.4, Lessons 4.1 to 4.3, Lesson 3.3, Lessons 4.4 and 4.5, Chapter 5. The Next button at the end of each lesson follows this order.",
    groups: [
      { id: "pro", title: "Prologue: the PBS in one picture",
        desc: "The whole procedure on one page, before any equation: what the device must do and the nine steps from the pulse to Adam. Each step links to the lesson that teaches it.",
        lessons: [], planned: [] },
      { id: "a1", title: "Chapter 1: From Maxwell to the Yee grid",
        desc: "Maxwell's curl equations as a time-stepping problem, finite differences and their error, the 1D Yee leapfrog derived line by line, and the 2D and 3D Yee cell.",
        lessons: [], planned: [] },
      { id: "a2", title: "Chapter 2: Stability, numerical dispersion, resolution and convergence",
        desc: "The Courant condition, why waves on a grid travel at the wrong speed, how many cells per wavelength are enough, and how to show a result is converged.",
        lessons: [], planned: [] },
      { id: "a3", title: "Chapter 3: Boundaries",
        desc: "Why the edge of the box is a problem, PEC and PMC walls, the perfectly matched layer, periodic and Bloch boundaries, and symmetry planes. Study 3.1 and 3.2 after Chapter 2, 3.4 after Chapter 6, and 3.3 after Lesson 4.3.",
        lessons: [], planned: [] },
      { id: "a4", title: "Chapter 4: Sources and monitors",
        desc: "The Gaussian pulse, the mode source, Gaussian beams and plane waves, the running Fourier transform behind every frequency monitor, and flux and mode decomposition. Study after Chapter 6.",
        lessons: [], planned: [] },
      { id: "a5", title: "Chapter 5: Materials",
        desc: "Dispersive models in FDTD, GaAs and CeO2 near 795 nm from measured data, and subpixel averaging.",
        lessons: [], planned: [] },
      { id: "a6", title: "Chapter 6: Modes",
        desc: "The eigenmode solver, n_eff, group index and birefringence, and overlap integrals. Study before Chapter 4.",
        lessons: [], planned: [] },
      { id: "lec", title: "Part B, early version: inverse design of the PBS",
        desc: "The design-region, figure of merit, adjoint and Adam lessons of the first lecture series. They stay here until Part B (Chapters 9 and 10) replaces them. The setup and forward-run lessons of that series are now inside Part A.",
        lessons: [], planned: ["Part B: Ch 7 Anatomy of a Tidy3D simulation", "Part B: Ch 8 Running jobs, cost and data", "Part B: Ch 9 Inverse design theory", "Part B: Ch 10 Tidy3D autograd", "Part B: Ch 11 Fabrication-aware design"] },
      { id: "qs", title: "Your questions",
        desc: "Questions asked while learning, each with a plain answer, a visual and a short version for a committee. New questions are added as they come.",
        lessons: [], planned: [] }
    ]
  },
  {
    id: "pic", title: "Photonic Integrated Circuits",
    desc: "Integrated photonics for optical interconnects, from a single waveguide to a co-packaged link. Multilayer fabrication and heterogeneous integration, the published papers of Prof. Ning Li, and Tidy3D commands for PIC simulation. Theory and public papers only, computed live in the page.",
    groups: [
      { id: "basics", title: "Part 1: PIC basics, an optical link part by part",
        desc: "What a photonic chip is and why AI computers need it. Platforms, couplers, directional couplers, rings, modulators, photodetectors and lasers on silicon, with link budgets you can play with.",
        lessons: [], planned: [] },
      { id: "fab", title: "Part 2: Multilayer fabrication and heterogeneous integration",
        desc: "How a silicon photonics wafer is made step by step, how a second and third waveguide layer go on top, how light moves between layers, and how III-V material is brought onto silicon.",
        lessons: [], planned: [] },
      { id: "li", title: "Part 3: Prof. Ning Li's published work",
        desc: "The III-V on silicon plasmonic nanolaser, sub-photon-voltage LEDs, epitaxial lift-off and controlled spalling, and phase change memory, from the papers only.",
        lessons: [], planned: [] },
      { id: "tidy3d", title: "Part 4: Tidy3D for PICs, the commands",
        desc: "Building a PIC simulation in Tidy3D 2.12: Simulation, media and geometry, modes, monitors and results, S-parameters and sweeps, and a worked interlayer coupler and ring.",
        lessons: [], planned: [] },
      { id: "optics", title: "Part 5: Coupling optics, from beams to LEDs",
        desc: "The free space optics behind putting light into a waveguide, aimed at LED to waveguide coupling with lenses and metalenses: a Gaussian beam through a lens and mode matching, coherent and incoherent light, and radiometry and étendue, which set the hard limit on how much LED light a waveguide can take. Builds on FDTD Lessons 4.3 and 6.3 and PIC Part 1 Lesson 3.",
        lessons: [], planned: [] }
    ]
  },
  {
    id: "gci", title: "Photonic Interconnects and Prof. Li's Research",
    desc: "The theory behind the Penn State group's work on optical links, read paper by paper. Each lecture explains the physics first in plain words, then the equations, with every figure computed live in the page, and ends each card with a Check yourself question instead of an answer.",
    groups: [
      { id: "ectc", title: "Lecture series: photonic interconnects in glass core (ECTC 2026)",
        desc: "Seven lectures that rebuild the theory under Mojumder, Guo, Li and Swaminathan, Photonic interconnects in glass core for AI data center applications (ECTC 2026): weakly guiding waveguides and the V number, femtosecond laser writing, propagation loss and the cut-back method, butt coupling, coupled mode theory and the crosstalk pitch, measuring the index change, and the link budget behind the Tbps/mm²/pJ/bit numbers. Builds on PIC Parts 1 and 5 and FDTD Chapter 6. Theory and the paper's published numbers only.",
        lessons: [], planned: [] }
    ]
  },
  {
    id: "ml", title: "Machine Learning",
    desc: "Machine learning from the first line of Python to transformers, following AME 5970 and the best open courses (Stanford CS229 and CS231n, Andrew Ng's specializations, Dive into Deep Learning, the Raschka textbook). Every lesson has visuals you control, a card on doing the work with the Claude agent in VS Code, and a 12-question test. Each part ends with a part test.",
    groups: [
      { id: "start", title: "Part 1: Start here",
        desc: "How to work on an ML project with VS Code, the Claude agent and GitHub, and what machine learning actually is.",
        lessons: [], planned: [] },
      { id: "py", title: "Part 2: Python for ML, basics to pro",
        desc: "Python from values and names to classes, generators and decorators, then NumPy, pandas and Matplotlib. Each code card runs line by line with a memory diagram of names and objects.",
        lessons: [], planned: [] },
      { id: "math", title: "Part 3: Math for ML",
        desc: "The linear algebra, calculus and probability that the rest of the shelf uses, each with live pictures.",
        lessons: [], planned: [] },
      { id: "linear", title: "Part 4: Linear models and how they learn",
        desc: "Linear regression, gradient descent, scaling, losses from probability, overfitting and regularization.",
        lessons: [], planned: [] },
      { id: "torch", title: "Part 5: PyTorch, basics to pro",
        desc: "Tensors, autograd, nn.Module, the training loop, data pipelines, pro habits and PyTorch Lightning.",
        lessons: [], planned: [] },
      { id: "class", title: "Part 6: Classification",
        desc: "Logistic regression, softmax and cross-entropy, and how to judge a classifier.",
        lessons: [], planned: [] },
      { id: "deep", title: "Part 7: Deep neural networks",
        desc: "MLPs, backpropagation by hand, activations, optimizers, CNNs and residual networks.",
        lessons: [], planned: [] },
      { id: "seq", title: "Part 8: Sequences, attention and transformers",
        desc: "RNNs, LSTMs, attention and the transformer.",
        lessons: [], planned: [] },
      { id: "proj", title: "Part 9: The project",
        desc: "Running experiments honestly, reading results, and finishing the code and the presentation.",
        lessons: [], planned: [] },
      { id: "exam", title: "Part 10: Exam practice",
        desc: "Midterm and final style problems with worked board solutions, and a full mock final.",
        lessons: [], planned: [] }
    ]
  },
  {
    id: "qlm", title: "Quantum Light and Matter",
    desc: "The quantum theory behind light meeting matter, aimed at quantum photonics research. An 8-week plan with Gerry and Knight, Introductory Quantum Optics, as the main book and Griffiths, Introduction to Quantum Mechanics, only for the foundations it assumes. Visuals first, then the chapter in the book. Week 1: Start here and Griffiths 1 to 3. Week 2: G&K 2. Week 3: G&K 3. Weeks 4 and 5: G&K 4 (with a primer on spin, Rabi oscillations and emission) and G&K 5. Week 6: G&K 6 and Appendix A. Week 7: G&K 7. Week 8: G&K 8 and 9.",
    groups: [
      { id: "gr", title: "Part A: Foundations from Griffiths",
        desc: "D. J. Griffiths, Introduction to Quantum Mechanics (Prentice Hall, 1995). Only what Gerry and Knight assumes: the Start here lesson and Chapters 1 to 3 (week 1). Spin (Section 4.4) and light absorption and emission (Chapter 9) come as a short primer inside the G&K Chapter 4 lesson.",
        lessons: [], planned: ["Optional later: Ch 4.1 to 4.3 hydrogen, Ch 5 identical particles, Ch 6 perturbation theory"] },
      { id: "gk", title: "Part B: Gerry and Knight, Introductory Quantum Optics (main book)",
        desc: "C. C. Gerry and P. L. Knight, Introductory Quantum Optics (Cambridge, 2005). Weeks 2 to 8 of the plan. Each card explains the idea in plain words, gives an everyday picture, and tells you what to try in the visual.",
        lessons: [], planned: ["Ch 3. Coherent states (week 3)", "Ch 4. Atom meets field, with a primer on spin, Rabi oscillations and emission (weeks 4 and 5)", "Ch 5. Coherence functions, g(2) and antibunching (week 5)", "Ch 6 and App. A. Beam splitters, HOM interference and the density matrix (week 6)", "Ch 7. Squeezed and other nonclassical light (week 7)", "Ch 8 and 9. Decoherence, entanglement and Bell tests (week 8)"] }
    ]
  },
  {
    id: "jc", title: "Journal Club",
    desc: "Papers read for journal club. Each paper gets its own lecture series, from the basic ideas to a full understanding of every figure, with visuals you control.",
    groups: [
      { id: "weber", title: "Quantum computing with defects (Weber et al., PNAS 2010)",
        desc: "Weber, Koehl, Varley, Janotti, Buckley, Van de Walle and Awschalom, PNAS 107, 8513 (2010). Why the NV center in diamond works as a room temperature qubit, the nine criteria for finding others, how density functional theory screens candidates, and the defects it points to in SiC and other hosts.",
        lessons: [], planned: [] }
    ]
  }
];

function addLesson(subjectId, groupId, lesson) {
  const s = LIBRARY.find(x => x.id === subjectId);
  const g = s && s.groups.find(x => x.id === groupId);
  if (g) g.lessons.push(lesson);
}

/* ---------- shared physics constants and helpers ---------- */
const a0 = 0.0381;          // hbar^2 / 2 m0 in eV nm^2
const Eg = 1.519;           // GaAs gap at 4 K, eV
const MUB = 57.88;          // Bohr magneton, ueV / T
const HBAR_UEV_NS = 0.6582; // hbar in ueV ns

function fw(V0, a, L) {
  let hi = Math.min(V0, a * Math.pow(Math.PI / L, 2)) - 1e-9, lo = 1e-9;
  const f = E => Math.sqrt(E / a) * Math.tan(Math.sqrt(E / a) * L / 2) - Math.sqrt((V0 - E) / a);
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}

const $ = id => document.getElementById(id);
const DEF = '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
const svg = (h, b) => `<svg width="680" viewBox="0 0 680 ${h}" role="img">${DEF}${b}</svg>`;
const sl = (id, lab, mn, mx, st, v) => `<div class="row"><label for="${id}">${lab}</label><input type="range" id="${id}" min="${mn}" max="${mx}" step="${st}" value="${v}"><span class="v" id="${id}v"></span></div>`;
const btns = (items, attr) => `<div class="row">${items.map(([v, t]) => `<button data-${attr}="${v}">${t}</button>`).join("")}</div>`;
function pick(ctl, attr, cur) { ctl.querySelectorAll(`button[data-${attr}]`).forEach(b => b.classList.toggle("on", b.dataset[attr] === String(cur))); }
const EL = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#378ADD" stroke="#0C447C"/>`;
const HO = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#D85A30" stroke-width="2"/>`;
const axes = (x, y) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y-40}" stroke="var(--t)" stroke-width="1" marker-end="url(#ar)"/><line x1="${x}" y1="${y}" x2="${x+40}" y2="${y}" stroke="var(--t)" stroke-width="1" marker-end="url(#ar)"/><line x1="${x}" y1="${y}" x2="${x+24}" y2="${y-18}" stroke="var(--t)" stroke-width="1" marker-end="url(#ar)"/><text class="ts" x="${x-4}" y="${y-46}" text-anchor="middle">z</text><text class="ts" x="${x+46}" y="${y+4}">x</text><text class="ts" x="${x+28}" y="${y-22}">y</text>`;
const lobe = (cx, cy, dx, dy, rx, ry, rot, col) => `<ellipse cx="${cx+dx}" cy="${cy+dy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx+dx} ${cy+dy})" fill="${col}" fill-opacity="0.35" stroke="${col}" stroke-width="1.2"/><ellipse cx="${cx-dx}" cy="${cy-dy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx-dx} ${cy-dy})" fill="${col}" fill-opacity="0.35" stroke="${col}" stroke-width="1.2"/>`;
const ring = (cx, cy, rx, ry, dir, col) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${col}" stroke-width="4"/><path d="M${cx-rx*0.5} ${cy-ry*0.87-2} Q${cx} ${cy-ry-6} ${cx+rx*0.5} ${cy-ry*0.87-2}" fill="none" stroke="${col}" stroke-width="1.5" ${dir>0?'marker-end':'marker-start'}="url(#ar)"/>`;
const lvl = (x1, x2, y, lab, side) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="var(--p)" stroke-width="2"/><text class="t" x="${side==="r"?x2+8:(x1+x2)/2}" y="${side==="r"?y+5:y-10}" text-anchor="${side==="r"?"start":"middle"}">${lab}</text>`;
const arrow = (x1, y1, x2, y2, col, w, dash, both) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w||2}" ${dash?`stroke-dasharray="${dash}"`:""} marker-end="url(#ar)" ${both?'marker-start="url(#ar)"':""}/>`;
function plot(x0, y0, w, h, xs, ys, xmin, xmax, ymin, ymax, col, width, dash) {
  let d = "";
  for (let i = 0; i < xs.length; i++) {
    const y = ys[i]; if (!isFinite(y)) continue;
    const X = x0 + (xs[i] - xmin) / (xmax - xmin) * w;
    const Y = y0 + h - (Math.min(Math.max(y, ymin), ymax) - ymin) / (ymax - ymin) * h;
    d += (d ? "L" : "M") + X.toFixed(1) + " " + Y.toFixed(1);
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${width||2}" ${dash?`stroke-dasharray="${dash}"`:""}/>`;
}
const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

/* Typeset LaTeX in the given elements with MathJax, once it has loaded. */
function typesetMath(...els) {
  const M = window.MathJax;
  if (!M || !M.typesetPromise) return;
  els = els.filter(Boolean);
  // MathJax calls must not overlap, so chain them on one promise.
  MJQ = MJQ.then(() => { if (M.typesetClear) M.typesetClear(els); return M.typesetPromise(els); }).then(() => fitMath(els)).catch(e => console.warn("MathJax", e));
}
let MJQ = Promise.resolve();
/* Equation-in-words visual: the equation large, colour-coded with labelled braces, then an optional SVG figure. */
function eqWords(fig, tex, figure, note) {
  fig.innerHTML = `<div class="eqbig">\\[${tex}\\]</div>${figure || ""}${note ? `<p class="note">${note}</p>` : ""}`;
  typesetMath(fig);
}
/* Shrink display equations that are wider than their box (down to 70 %), so nothing is cut off. */
function fitMath(els) {
  els.forEach(el => el.querySelectorAll('mjx-container[display="true"]').forEach(c => {
    c.style.fontSize = "";
    const box = c.clientWidth - 2, w = c.firstElementChild ? c.firstElementChild.getBoundingClientRect().width : 0;
    if (box > 0 && w > box) c.style.fontSize = Math.max(62, Math.floor(100 * box / w)) + "%";
  }));
}
window.addEventListener("resize", () => { const v = document.getElementById("view"); if (v && window.MathJax && MathJax.typesetPromise) fitMath([v]); });

let ANIM = null;
function stopAnim() { if (ANIM) cancelAnimationFrame(ANIM); ANIM = null; }
function anim(fn) { stopAnim(); const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; const t0 = performance.now(); fn(0); if (reduce) return; const loop = t => { fn((t - t0) / 1000); ANIM = requestAnimationFrame(loop); }; ANIM = requestAnimationFrame(loop); }

/* ---------- progress (stored only in this browser) ---------- */
const PKEY = "study-notebook-read";
function getRead() { try { return JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch (e) { return {}; } }
function setRead(id, v) { try { const r = getRead(); if (v) r[id] = 1; else delete r[id]; localStorage.setItem(PKEY, JSON.stringify(r)); } catch (e) {} }

/* ---------- views ---------- */
function findLesson(id) { for (const s of LIBRARY) for (const g of s.groups) for (const l of g.lessons) if (l.id === id) return { s, g, l }; return null; }

const OKEY = "study-notebook-open";
function getOpen() { try { return JSON.parse(localStorage.getItem(OKEY) || "{}"); } catch (e) { return {}; } }
function setOpen(k, v) { try { const o = getOpen(); if (v) o[k] = 1; else delete o[k]; localStorage.setItem(OKEY, JSON.stringify(o)); } catch (e) {} }
function wireOpen(root) {
  root.querySelectorAll("details[data-k]").forEach(d => d.addEventListener("toggle", () => setOpen(d.dataset.k, d.open)));
}

function tree(cur) {
  const rd = getRead(), op = getOpen(), f = cur ? findLesson(cur) : null;
  let h = `<li><a href="#" class="${cur ? "" : "cur"}">Library home</a></li>`;
  for (const s of LIBRARY) {
    const n = s.groups.reduce((a, g) => a + g.lessons.length, 0);
    const sOpen = (f && f.s === s) || op["n:" + s.id];
    h += `<li><details class="tshelf" data-k="n:${s.id}" ${sOpen ? "open" : ""}><summary><span>${s.title}</span><span class="cnt">${n}</span></summary><ul>`;
    for (const g of s.groups) {
      const gOpen = (f && f.g === g) || op["n:" + s.id + "/" + g.id];
      h += `<li><details class="tgrp" data-k="n:${s.id}/${g.id}" ${gOpen ? "open" : ""}><summary><span>${g.title}</span><span class="cnt">${g.lessons.length}</span></summary><ul>`;
      for (const l of g.lessons) h += `<li><a href="#${l.id}" class="${cur === l.id ? "cur" : ""}"><span>${l.short}</span>${rd[l.id] ? '<span class="chk">read</span>' : ""}</a></li>`;
      for (const p of g.planned || []) h += `<li><span class="soon">${p}</span></li>`;
      h += `</ul></details></li>`;
    }
    h += `</ul></details></li>`;
  }
  $("tree").innerHTML = h;
  wireOpen($("tree"));
}

function home() {
  document.body.classList.remove("wide");
  const rd = getRead();
  let h = `<p class="crumb">Library</p><h1>Study Notebook</h1><p class="lead">Each subject has its own shelf. Click a shelf to see its parts, and a part to see its lessons. Open a lesson to read the big picture, work through the cards with the picture beside the explanation, and finish with the 30-second summary and the equation sheet.</p>`;
  const op = getOpen();
  for (const s of LIBRARY) {
    const n = s.groups.reduce((a, g) => a + g.lessons.length, 0), nr = s.groups.reduce((a, g) => a + g.lessons.filter(l => rd[l.id]).length, 0);
    h += `<details class="shelf" data-k="h:${s.id}" ${op["h:" + s.id] ? "open" : ""}><summary><span class="st">${s.title}</span><span class="sm">${s.groups.length} parts · ${n} lessons · ${nr} read</span></summary><p class="lead">${s.desc}</p>`;
    for (const g of s.groups) {
      const tot = g.lessons.length + (g.planned || []).length, done = g.lessons.filter(l => rd[l.id]).length;
      h += `<details class="part" data-k="h:${s.id}/${g.id}" ${op["h:" + s.id + "/" + g.id] ? "open" : ""}><summary><span class="pt">${g.title}</span><span class="sm">${done}/${tot} read</span><span class="pbar"><i style="width:${tot ? done / tot * 100 : 0}%"></i></span></summary><p class="src">${g.desc}</p><div class="libgrid">`;
      for (const l of g.lessons) h += `<a class="libcard" href="#${l.id}"><span class="k">${l.level || ""}</span><p class="n">${l.title}</p><p class="d">${rd[l.id] ? "Read" : "Not marked read"} · ${l.cards.length} cards</p></a>`;
      h += `</div></details>`;
    }
    h += `</details>`;
  }
  h += `<h2>Adding a new subject</h2><p class="addnote">Ask Claude to add a lesson or a new subject to the Study Notebook. It goes onto its own shelf here, under its own name, and this address keeps working.</p>`;
  $("view").innerHTML = h;
  wireOpen($("view"));
}

let cardIdx = 0;
function lesson(id) {
  const f = findLesson(id); if (!f) { home(); return; }
  document.body.classList.add("wide");
  const { s, g, l } = f, rd = getRead();
  const all = g.lessons, ix = all.indexOf(l), prev = l.prevId ? (findLesson(l.prevId) || {}).l : all[ix - 1], next = l.nextId ? (findLesson(l.nextId) || {}).l : all[ix + 1], base = all[0] && all[0].zero ? 0 : 1;
  $("view").innerHTML = `<p class="crumb"><a href="#">Library</a> / ${s.title} / ${g.title}</p>
  <h1>${l.num != null ? l.num : "Lesson " + (ix + base)}: ${l.title}</h1>
  <p class="sec">Big picture</p><p class="big">${l.big}</p>
  ${l.bridge ? `<p class="src" style="max-width:80ch">${l.bridge}</p>` : ""}
  <div class="meta"><label><input type="checkbox" id="rd" ${rd[l.id] ? "checked" : ""}> I've read this lesson</label><span>${l.cards.length} cards, then summary and equation sheet</span></div>
  <h2>Cards</h2><div class="tabs" id="tabs"></div>
  <div class="card">
    <div class="vis"><h3 id="ct"></h3><div class="fig" id="fig"></div><div id="ctl"></div>
      <div class="nav2"><button id="cp">Previous card</button><button id="cn">Next card</button></div></div>
    <div class="exp">
      <p class="sec">${(l.labels && l.labels.intu) || "What the picture shows"}</p><p class="txt" id="intu"></p>
      <p class="sec">Equation</p><div class="eq" id="eq"></div><div class="sym" id="sym"></div>
      <p class="sec">${(l.labels && l.labels.how) || "Where it comes from"}</p><ol class="st" id="how"></ol>
      <p class="sec">Say it correctly</p><p class="say" id="say"></p>
      <p class="sec">Numbers</p><div class="num" id="num"></div>
      <div id="notewrap"></div>
    </div>
  </div>
  <h2>30-second summary</h2><p class="big">${l.summary}</p>
  <h2>Equation sheet</h2><div class="sheet">${l.sheet.map((r, i) => `<div class="r"><span>${i + 1}</span><div><div class="e">${r[0]}</div><div class="c">${r[1]}</div></div></div>`).join("")}</div>
  ${l.consts ? `<p class="src" style="margin-top:10px"><b>Constants:</b> ${l.consts}</p>` : ""}
  ${l.teach ? `<h2>Teach it in 5 minutes</h2><p class="src">The whiteboard version. Say each step out loud while you draw it.</p><ol class="teach">${l.teach.map(x => `<li>${x}</li>`).join("")}</ol>` : ""}
  ${l.qa ? `<h2>Questions people will ask you</h2><div class="qa">${l.qa.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join("")}</div>` : ""}
  ${l.mistakes ? `<h2>Common mistakes</h2><ul class="mist">${l.mistakes.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
  ${l.videos ? `<h2>Videos</h2><ul class="src vids">${l.videos.map(([t, u, n]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a>${n ? `. ${n}` : ""}</li>`).join("")}</ul>` : ""}
  <h2>Sources</h2><ul class="src">${l.sources.map(x => `<li>${x}</li>`).join("")}</ul>
  <div class="nav2" style="margin-top:28px">${prev ? `<a href="#${prev.id}">← ${prev.short}</a>` : "<span></span>"}${next ? `<a href="#${next.id}">${next.short} →</a>` : `<span class="src">End of this chapter</span>`}</div>`;
  $("rd").onchange = e => { setRead(l.id, e.target.checked); tree(l.id); };
  cardIdx = 0;
  const draw = () => {
    stopAnim();
    const c = l.cards[cardIdx];
    $("tabs").innerHTML = l.cards.map((x, i) => `<button class="tab${i === cardIdx ? " on" : ""}" data-i="${i}">${x.s}</button>`).join("");
    $("tabs").querySelectorAll("button").forEach(b => b.onclick = () => { cardIdx = +b.dataset.i; draw(); });
    $("ct").innerHTML = c.t; $("intu").innerHTML = c.intu; $("eq").innerHTML = c.eq;
    $("sym").innerHTML = c.sym.map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join("");
    $("how").innerHTML = c.how.map(h => `<li>${h}</li>`).join("");
    $("say").innerHTML = c.say; $("num").innerHTML = c.num;
    $("notewrap").innerHTML = c.note ? `<p class="sec">${(l.labels && l.labels.note) || "Note for the defense"}</p><div class="dnote">${c.note}</div>` : "";
    $("fig").innerHTML = ""; $("ctl").innerHTML = "";
    typesetMath($("ct"), $("eq"), $("sym"), $("intu"), $("how"), $("say"), $("num"), $("notewrap"));
    c.r($("fig"), $("ctl"));
    $("cp").disabled = cardIdx === 0; $("cn").disabled = cardIdx === l.cards.length - 1;
  };
  typesetMath(...document.querySelectorAll("#view .big, #view .sheet, #view .src, #view .teach, #view .qa, #view .mist"));
  const jump = d => { cardIdx += d; draw(); const t = $("tabs"); if (t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: "start" }); };
  $("cp").onclick = () => jump(-1); $("cn").onclick = () => jump(1);
  draw();
}

function route() {
  stopAnim();
  const h = location.hash.replace("#", "");
  tree(h);
  if (h) lesson(h); else home();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
window.addEventListener("DOMContentLoaded", route);
