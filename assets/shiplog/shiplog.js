/* Ship log: the map of papers at /shiplog/. This file is the engine: data, spring layout, camera, selection,
   fact panel and the plain list. The Outer Wilds look and its screen (cards, arrows, prompts, text box, Map Mode)
   live in ow.js as parts, each one {key, name, css, setup(ctx)}; a part fills the ctx slots it owns. */

/* ---------- parts ---------- */
window.ShipLog = (() => {
  const parts = [],
    root = document.documentElement;
  // a part's name is set on <html> as data-<key>, and its CSS is injected once
  function part(p) {
    parts.push(p);
    root.setAttribute("data-" + p.key, p.name);
    if (p.css) {
      const s = document.createElement("style");
      s.id = "part-" + p.key;
      s.textContent = p.css;
      document.head.appendChild(s);
    }
  }
  return { part, parts };
})();

/* ---------- data: papers from the JSON blocks the page prints out of papers.bib, the rest from _data/shiplog.yml ---------- */
const CFG = window.SHIPLOG,
  BASE = CFG.base || "";
const IMG = BASE + "/assets/img/publication_preview/";
const ME = CFG.me;
const clean = (a) => a.replace(/\*/g, "").trim();
const fmtName = (a) => {
  const [l, f] = clean(a)
    .split(",")
    .map((s) => s.trim());
  return f ? f + " " + l : l;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const THREADS = CFG.threads,
  PLACES = CFG.places,
  LEADS = CFG.leads || [];
const BIB = {};
document.querySelectorAll("script.shiplog-paper").forEach((s) => {
  try {
    const b = JSON.parse(s.textContent);
    BIB[b.key] = b;
  } catch (e) {
    console.error("[shiplog] bad bibliography block", e);
  }
});
const file = (u) => (/^https?:/.test(u) ? u : BASE + "/assets/pdf/" + u);
const PAPERS = CFG.papers
  .map((x) => {
    const b = BIB[x.key];
    if (!b) {
      console.warn("[shiplog] no bibliography entry for", x.key);
      return null;
    }
    // "Last*, First": the star marks equal contribution, as in the bibliography
    const authors = b.authors.map((a) => {
      const n = a.last + ", " + a.first,
        star = n.includes("*");
      return clean(a.last) + (star ? "*" : "") + ", " + clean(a.first);
    });
    // links named and ordered as on the publications page
    const links = [];
    if (b.doi) links.push(["DOI", "https://doi.org/" + b.doi]);
    if (b.html) links.push(["HTML", b.html]);
    if (b.pdf) links.push(["PDF", file(b.pdf)]);
    [
      ["code", "Code"],
      ["website", "Website"],
      ["podcast", "Podcast"],
    ].forEach(([k, n]) => {
      if (b[k]) links.push([n, b[k]]);
    });
    const year = +b.year,
      venue = x.venue || b.abbr || "";
    return {
      id: x.id,
      key: x.key,
      thread: x.thread,
      places: x.places || [],
      short: x.short,
      year,
      date: Date.parse(b.date || `${b.month || "January"} 1, ${year}`) || 0,
      venue,
      venueLong: x.venue_long || `${venue} ${year}`,
      bibnote: b.note || "",
      title: b.title,
      authors,
      img: b.preview,
      clip: x.clip,
      crop: x.crop,
      invert: !!x.invert,
      links,
      pdf: b.pdf ? file(b.pdf) : "",
      abstract: b.abstract || "",
      bibtex: b.bibtex || "",
      tldr: x.tldr || "",
      note: x.note || "",
      open: !!x.open,
      at: x.at,
    };
  })
  .filter(Boolean);
Object.keys(BIB).forEach((k) => {
  if (!CFG.papers.some((x) => x.key === k)) console.warn("[shiplog] not on the map (add it to _data/shiplog.yml):", k);
});
// people have no cards: they are named in the facts
const PEOPLE = [];

/* The graph: ALL_N/ALL_L hold every entry and link ever added; NODES/LINKS/NODE are the visible ones
   (types hidden with hideType drop out, with their links). The visible arrays are rebuilt in place, so
   ctx.nodes and ctx.links stay the same objects. Link ids (l.i) are unique and never reused. */
const ALL_N = [],
  ALL_L = [],
  NODES = [],
  NODE = {},
  LINKS = [],
  HIDDEN = new Set();
let LID = 0,
  onGraph = null;
function syncGraph() {
  // entries pushed straight onto ctx.nodes / ctx.links are adopted, so they survive the rebuild
  NODES.forEach((d) => {
    if (!ALL_N.includes(d)) {
      d.key = d.key || d.type + "/" + d.id;
      if (d.data == null) d.data = {};
      ALL_N.push(d);
    }
  });
  LINKS.forEach((l) => {
    if (!ALL_L.includes(l)) {
      l.i = LID++;
      ALL_L.push(l);
    }
  });
  NODES.length = 0;
  for (const k in NODE) delete NODE[k];
  ALL_N.forEach((d) => {
    if (!HIDDEN.has(d.type)) {
      NODES.push(d);
      NODE[d.key] = d;
    }
  });
  LINKS.length = 0;
  ALL_L.forEach((l) => {
    l.a = NODE[l.s];
    l.b = NODE[l.t];
    if (l.a && l.b) {
      l.thread = l.a.thread || l.b.thread || null;
      LINKS.push(l);
    }
  });
  if (onGraph) onGraph();
}
function addNode(d) {
  if (!d || !/^[a-z][a-z0-9]*$/.test(d.type || "") || !/^[\w-]+$/.test(String(d.id ?? "")))
    throw new Error("addNode: needs a lowercase type and a word id");
  d.key = d.type + "/" + d.id;
  if (ALL_N.some((n) => n.key === d.key)) throw new Error("addNode: duplicate " + d.key);
  if (d.data == null) d.data = {};
  ALL_N.push(d);
  syncGraph();
  return d;
}
function addLink(l) {
  if (!l || !l.kind || !l.s || !l.t) throw new Error("addLink: needs kind, s and t");
  l.i = LID++;
  ALL_L.push(l);
  syncGraph();
  return l;
}
// a group with `hub: false` has no card: its papers sit loose
THREADS.forEach((t) => {
  if (t.hub !== false) addNode({ type: "thread", id: t.id, thread: t.id, data: t });
});
PAPERS.forEach((p) => addNode({ type: "paper", id: p.id, thread: p.thread, data: p }));
PEOPLE.forEach((p) => addNode({ type: "person", id: p.id, data: p }));
PLACES.forEach((p) => addNode({ type: "place", id: p.id, data: p }));
const CORE = (d) => d.type === "thread" || d.type === "paper";

// a paper hangs off its direction card, unless a paper of the same direction led to it: then it hangs off that paper
PAPERS.forEach((p) => {
  if (!LEADS.some((e) => e.to === p.id && (PAPERS.find((q) => q.id === e.from) || {}).thread === p.thread))
    addLink({ kind: "member", s: "thread/" + p.thread, t: "paper/" + p.id });
});
// a lead ends at a paper, or at a direction card when `to` names a direction
const leadKey = (id) => (PAPERS.some((p) => p.id === id) ? "paper/" : "thread/") + id;
LEADS.forEach((e) => addLink({ kind: "led", s: "paper/" + e.from, t: leadKey(e.to) }));
THREADS.forEach((t) => {
  if (t.leads_to) addLink({ kind: "led", s: "thread/" + t.id, t: "thread/" + t.leads_to });
});
PEOPLE.forEach((pe) =>
  PAPERS.forEach((p) => {
    if (p.authors.some((a) => clean(a) === pe.key)) addLink({ kind: "author", s: "person/" + pe.id, t: "paper/" + p.id });
  })
);
PAPERS.forEach((p) => p.places.forEach((pl) => addLink({ kind: "place", s: "paper/" + p.id, t: "place/" + pl })));
PEOPLE.forEach((pe) => pe.places.forEach((pl) => addLink({ kind: "place", s: "person/" + pe.id, t: "place/" + pl })));
const nbrs = (key) => LINKS.filter((l) => l.s === key || l.t === key).map((l) => (l.s === key ? l.t : l.s));

/* ---------- seed layout: organic thread clusters, then people and places around them ---------- */
function seedLayout() {
  const S = SIM.seed,
    n = THREADS.length,
    ctr = {};
  // a group starts at its `at: [x, y]` (in units of the seed ellipse radii), or spread around the ellipse
  THREADS.forEach((t, i) => {
    const a = Math.PI + (i * 2 * Math.PI) / n;
    ctr[t.id] = t.at ? { x: S.rx * t.at[0], y: S.ry * t.at[1] } : { x: S.rx * Math.cos(a), y: S.ry * Math.sin(a) };
  });
  const at = (d) => (d.thread && ctr[d.thread]) || { x: 0, y: 0 };
  NODES.forEach((d) => (d.home = at(d))); // the live layout keeps each group leaning toward where it started
  // papers start in "led to" order (rank = longest chain of predecessors), siblings stacked
  const rank = (id) => {
    const pr = LEADS.filter((e) => e.to === id);
    return pr.length ? 1 + Math.max(...pr.map((e) => rank(e.from))) : 0;
  };
  const slot = {};
  NODES.forEach((d, i) => {
    const c = at(d),
      a = i * 2.39996;
    d.x = c.x + 40 * Math.cos(a);
    d.y = c.y + 40 * Math.sin(a);
    if (d.type === "paper") {
      const r = rank(d.id),
        key = d.thread + r;
      slot[key] = (slot[key] || 0) + 1;
      d.x = c.x - S.step * 0.6 + r * S.step;
      d.y = c.y + (slot[key] - 1.5) * S.stack;
      // a paper's own `at: [x, y]` starts it there, relative to its group, in units of the rank step and the stacking gap
      if (d.data.at) {
        d.x = c.x + d.data.at[0] * S.step;
        d.y = c.y + d.data.at[1] * S.stack;
      }
    }
  });
  const core = NODES.filter(CORE),
    free = NODES.filter((d) => !CORE(d));
  const coreLinks = LINKS.filter((l) => l.kind === "member" || l.kind === "led").map((l) => ({ kind: l.kind, source: l.s, target: l.t }));
  const flow = (alpha) =>
    coreLinks.forEach((l) => {
      if (l.kind !== "led" || l.source.thread !== l.target.thread) return;
      const d = l.source.x + S.step - l.target.x;
      if (d > 0) {
        l.source.vx -= d * 0.2 * alpha;
        l.target.vx += d * 0.2 * alpha;
      }
    });
  const hx = (d) => at(d).x,
    hy = (d) => at(d).y + ((d.type === "thread" ? -140 : 60) * S.ry) / 175;
  d3.forceSimulation(core)
    .randomSource(d3.randomLcg(7))
    .force(
      "link",
      d3
        .forceLink(coreLinks)
        .id((d) => d.key)
        .distance((l) => (l.kind === "led" ? S.led : S.member))
        .strength((l) => (l.kind === "led" ? 0.5 : 0.35))
    )
    .force(
      "charge",
      d3
        .forceManyBody()
        .strength((d) => (d.type === "thread" ? -700 : -260))
        .distanceMax(600)
    )
    .force(
      "collide",
      d3
        .forceCollide((d) => S.rad[d.type] || 100)
        .strength(1)
        .iterations(3)
    )
    .force(
      "x",
      d3.forceX(hx).strength((d) => (d.type === "thread" ? 0.5 : 0.08))
    )
    .force(
      "y",
      d3.forceY(hy).strength((d) => (d.type === "thread" ? 0.5 : 0.16))
    )
    .force("flow", flow)
    .stop()
    .tick(600);
  free.forEach((d, i) => placeNear(d, i));
}
// a new or free entry starts beside the core entries it links to
function placeNear(d, i = ALL_N.indexOf(d)) {
  const all = nbrs(d.key)
      .map((k) => NODE[k])
      .filter((n) => n && n !== d && isFinite(n.x)),
    core = all.filter(CORE),
    a = i * 2.39996;
  const ns = core.length ? core : all;
  d.x = (ns.length ? d3.mean(ns, (m) => m.x) : 0) + SIM.seed.free * Math.cos(a);
  d.y = (ns.length ? d3.mean(ns, (m) => m.y) : 0) + SIM.seed.free * Math.sin(a);
}

/* ---------- live spring layout (Fruchterman-Reingold in spirit, run by d3-force) ---------- */
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
// soft springs, damped: a drag glides and settles in about 2.5 s. Dims may change these in setup or in a "layout" hook.
const SIM = {
  decay: 0.45,
  alphaDecay: 0.03,
  alphaMin: 0.005,
  hold: 0.14,
  collide: 0.5,
  pad: 16,
  charge: { thread: -640, paper: -460, other: -220 },
  cluster: 0.05,
  flow: 230,
  center: { x: 0.014, y: 0.05 },
  spread: { x: 0.5, y: 0.75 },
  settle: 700,
  link: {
    led: { d: 240, s: 0.2 },
    member: { d: 165, s: 0.16 },
    author: { d: 160, s: 0.045 },
    place: { d: 150, s: 0.05 },
    other: { d: 180, s: 0.05 },
  },
  // the seed layout the live one settles from: thread ellipse radii, rank step and stacking of papers, start distances
  seed: { rx: 440, ry: 175, step: 250, stack: 170, led: 255, member: 175, free: 110, rad: { thread: 150, paper: 108, person: 80, place: 74 } },
  // extra named d3 forces from dims, added to the live simulation before its first settle
  forces: {},
};
const linkSpec = (l) => SIM.link[l.kind] || SIM.link.other;

// boxes, not circles, decide overlaps: push apart along the shorter axis; a held entry never yields
function rectCollide(pad, k) {
  let nodes = [];
  const f = () => {
    for (let it = 0; it < 2; it++)
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i],
            b = nodes[j],
            dx = b.x + b.vx - (a.x + a.vx),
            dy = b.y + b.vy - (a.y + a.vy);
          const ox = (a.w + b.w) / 2 + pad - Math.abs(dx),
            oy = (a.h + b.h) / 2 + pad - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          const sa = a.fx != null ? 0 : b.fx != null ? 1 : 0.5,
            sb = 1 - sa;
          if (ox < oy) {
            const m = ox * k * (dx < 0 ? -1 : 1);
            a.vx -= m * sa;
            b.vx += m * sb;
          } else {
            const m = oy * k * (dy < 0 ? -1 : 1);
            a.vy -= m * sa;
            b.vy += m * sb;
          }
        }
  };
  f.initialize = (ns) => (nodes = ns);
  return f;
}
// each thread's cards drift toward their own centre, and the thread card toward a spot above its papers
function clusterForce(k) {
  let groups = [];
  const f = (alpha) =>
    groups.forEach((g) => {
      const ps = g.filter((d) => d.type === "paper"),
        cx = d3.mean(g, (d) => d.x),
        cy = d3.mean(g, (d) => d.y),
        py = ps.length ? d3.mean(ps, (d) => d.y) : cy;
      g.forEach((d) => {
        const ty = d.type === "thread" ? py - 150 : cy;
        d.vx += (cx - d.x) * k * alpha;
        d.vy += (ty - d.y) * k * alpha * (d.type === "thread" ? 2 : 1);
      });
    });
  f.initialize = (ns) => (groups = THREADS.map((t) => ns.filter((d) => d.thread === t.id)).filter((g) => g.length));
  return f;
}
// arrows stay off cards: an entry lying on an arrow between two others is pushed off it, and the arrow away from it
function clearLinks(k) {
  let nodes = [];
  const f = (alpha) =>
    LINKS.forEach((l) => {
      const a = l.a,
        b = l.b;
      if (!a || !b) return;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        L2 = dx * dx + dy * dy || 1;
      nodes.forEach((n) => {
        if (n === a || n === b) return;
        const t = ((n.x - a.x) * dx + (n.y - a.y) * dy) / L2;
        if (t < 0.05 || t > 0.95) return;
        let ox = n.x - (a.x + t * dx),
          oy = n.y - (a.y + t * dy),
          d = Math.hypot(ox, oy);
        const r = Math.hypot(n.w, n.h) * 0.42 + 18;
        if (d >= r) return;
        if (d < 1) {
          ox = -dy;
          oy = dx;
          d = Math.hypot(ox, oy) || 1;
        }
        const m = ((r - d) / d) * k * alpha;
        n.vx += ox * m;
        n.vy += oy * m;
        a.vx -= ox * m * 0.5;
        a.vy -= oy * m * 0.5;
        b.vx -= ox * m * 0.5;
        b.vy -= oy * m * 0.5;
      });
    });
  f.initialize = (ns) => (nodes = ns);
  return f;
}
let sim;
const simLinks = () => LINKS.map((l) => ({ kind: l.kind, source: l.s, target: l.t }));
function buildSim() {
  // "led to" arrows within a group lean left to right, gently, so dragging can still turn them
  const flow = (alpha) =>
    sim
      .force("link")
      .links()
      .forEach((l) => {
        if (l.kind !== "led" || l.source.thread !== l.target.thread) return;
        const d = l.source.x + SIM.flow - l.target.x;
        if (d > 0) {
          l.source.vx -= d * 0.08 * alpha;
          l.target.vx += d * 0.08 * alpha;
        }
      });
  sim = d3
    .forceSimulation(NODES)
    .randomSource(d3.randomLcg(5))
    .force(
      "link",
      d3
        .forceLink(simLinks())
        .id((d) => d.key)
        .distance((l) => linkSpec(l).d)
        .strength((l) => linkSpec(l).s)
    )
    .force(
      "charge",
      d3
        .forceManyBody()
        .strength((d) => (d.type === "thread" ? SIM.charge.thread : CORE(d) ? SIM.charge.paper : SIM.charge.other))
        .distanceMax(700)
    )
    .force("cluster", clusterForce(SIM.cluster))
    .force("flow", flow)
    .force("x", d3.forceX((d) => (d.home ? d.home.x : 0) * SIM.spread.x).strength(SIM.center.x))
    .force("y", d3.forceY((d) => (d.home ? d.home.y : 0) * SIM.spread.y).strength(SIM.center.y))
    .force("rect", rectCollide(SIM.pad, SIM.collide))
    .force("clear", clearLinks(3))
    .velocityDecay(reduce.matches ? 0.6 : SIM.decay)
    .alphaDecay(SIM.alphaDecay)
    .alphaMin(SIM.alphaMin)
    .stop();
  Object.entries(SIM.forces).forEach(([n, f]) => sim.force(n, f));
  sim.tick(ctx.arrange ? 0 : SIM.settle); // settle before the first paint, so the first view is already still
  sim.alpha(0).on("tick", paint);
}
function reheat(a = 0.3) {
  if (!sim) return;
  if (reduce.matches) {
    sim.alpha(a).tick(160);
    sim.alpha(0);
    paint();
  } else sim.alpha(Math.max(sim.alpha(), a)).restart();
}
// alpha starts just above alphaMin: from rest, one step toward hold would land below it and d3 would stop the sim
function grab(d) {
  d.fx = d.x;
  d.fy = d.y;
  d.el.classList.add("held");
  document.body.classList.add("dragging");
  if (!reduce.matches)
    sim
      .alpha(Math.max(sim.alpha(), SIM.alphaMin * 1.5))
      .alphaTarget(SIM.hold)
      .restart();
}
function moveTo(d, x, y) {
  d.fx = x;
  d.fy = y;
  if (reduce.matches) {
    sim.alpha(0.3).tick(20);
    paint();
  }
}
function release(d) {
  d.fx = d.fy = null;
  d.el.classList.remove("held");
  document.body.classList.remove("dragging");
  if (reduce.matches) {
    sim.alpha(0.3).tick(160);
    sim.alpha(0);
    paint();
  } else sim.alphaTarget(0);
}

/* ---------- rendering ---------- */
const $ = (s) => document.querySelector(s);
const stage = $("#stage"),
  world = $("#world"),
  svg = $("#edges");
const tcol = (id) => `var(--${id})`;
const threadOf = (id) => THREADS.find((t) => t.id === id);

let opened = new Set();
try {
  opened = new Set(JSON.parse(localStorage.getItem("shiplog-opened") || "[]"));
} catch (e) {}
const markOpened = (k) => {
  opened.add(k);
  try {
    localStorage.setItem("shiplog-opened", JSON.stringify([...opened]));
  } catch (e) {}
};
// "more to explore" is said only of entries flagged `open`: work in progress, questions not answered yet
const moreToExplore = (k) => !!(NODE[k] && NODE[k].data.open);
// an entry's picture: a drawn scene, its looping clip (a video when `play`, else the resting frame), or its
// figure; a figure with a crop [left, top, side] shows only that square, filling its box
const MEDIA = BASE + "/assets/shiplog/media/";
const figHTML = (o, alt = "", play = false) => {
  const c = o.crop,
    inv = o.invert ? " inv" : "";
  if (o.scene && ShipLog.scenes[o.scene]) return ShipLog.scenes[o.scene];
  if (o.clip && play)
    return `<video class="fig clip${inv}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" poster="${
      MEDIA + o.clip
    }-still.png"><source src="${MEDIA + o.clip}.webm" type="video/webm"><source src="${MEDIA + o.clip}.mp4" type="video/mp4"></video>`;
  if (o.clip) return `<img class="fig${inv}" src="${MEDIA + o.clip}-still.png" alt="${esc(alt)}" draggable="false">`;
  return `<img class="fig${c ? " crop" : ""}${inv}" src="${IMG + o.img}" alt="${esc(alt)}" draggable="false"${
    c ? ` style="--x:${+c[0]};--y:${+c[1]};--s:${+c[2]}"` : ""
  }>`;
};
const MORE = "There's more to explore here.";
const starHTML = () => `<span class="star" data-tip="${MORE}" aria-hidden="true" hidden>*</span>`;

// point where the segment from a's centre towards b leaves a's box (or circle, if a.round)
function clip(a, b, pad = 5) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    L = Math.hypot(dx, dy) || 1;
  if (a.round) {
    const r = a.w / 2 + pad - 1;
    return { x: a.x + (dx / L) * r, y: a.y + (dy / L) * r };
  }
  const t = Math.min((a.w / 2 + pad) / Math.abs(dx || 1e-9), (a.h / 2 + pad) / Math.abs(dy || 1e-9));
  return { x: a.x + dx * t, y: a.y + dy * t };
}
/* A link as one quadratic curve that bows around the cards between its ends (README, "ctx.route").
   o: bow (preferred bow, fraction of the length), side (+1/-1 preferred side), inset (gap at each end), pad (clearance
   around other entries), avoid (extra boxes {x,y,w,h}), lines (polylines to avoid crossing), bows (candidate list).
   Returns the path "d"; l.route keeps {p1, c, p2, k, mid, pts, cost}. */
const bbOf = (ps) => {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of ps) {
    if (p.x < x0) x0 = p.x;
    if (p.x > x1) x1 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.y > y1) y1 = p.y;
  }
  return { x0, y0, x1, y1 };
};
function route(l, o = {}) {
  const A = l.a,
    B = l.b,
    inset = o.inset ?? 6,
    pad = o.pad ?? 8,
    side = o.side || 1,
    bow = o.bow || 0,
    N = 24;
  const dx = B.x - A.x,
    dy = B.y - A.y,
    L = Math.hypot(dx, dy) || 1,
    nx = -dy / L,
    ny = dx / L;
  const inBox = (d, p, m) =>
    d.round ? Math.hypot(p.x - d.x, p.y - d.y) < d.w / 2 + m : Math.abs(p.x - d.x) < d.w / 2 + m && Math.abs(p.y - d.y) < d.h / 2 + m;
  const at = (c, t) => ({
    x: (1 - t) * (1 - t) * A.x + 2 * (1 - t) * t * c.x + t * t * B.x,
    y: (1 - t) * (1 - t) * A.y + 2 * (1 - t) * t * c.y + t * t * B.y,
  });
  const edge = (c, d, lo, hi) => {
    for (let i = 0; i < 18; i++) {
      const m = (lo + hi) / 2;
      inBox(d, at(c, m), inset) === (d === A) ? (lo = m) : (hi = m);
    }
    return (lo + hi) / 2;
  };
  const crossN = (p, q, ps) => {
    let n = 0;
    for (let i = 1; i < ps.length; i++) {
      const r = ps[i - 1],
        s = ps[i];
      const d1 = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x),
        d2 = (q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x);
      const d3 = (s.x - r.x) * (p.y - r.y) - (s.y - r.y) * (p.x - r.x),
        d4 = (s.x - r.x) * (q.y - r.y) - (s.y - r.y) * (q.x - r.x);
      if (d1 * d2 < 0 && d3 * d4 < 0) n++;
    }
    return n;
  };
  const others = NODES.filter((d) => d !== A && d !== B),
    avoid = o.avoid || [],
    lines = o.lines || [],
    lbs = lines.map(bbOf);
  const ks = o.bows || [bow, 0, 0.1, -0.1, 0.2, -0.2, 0.32, -0.32, 0.46, -0.46, 0.62, -0.62];
  const cand = (k) => {
    const c = { x: (A.x + B.x) / 2 + nx * k * side * L, y: (A.y + B.y) / 2 + ny * k * side * L };
    if (inBox(A, at(c, 0.5), inset) || inBox(B, at(c, 0.5), inset)) return null;
    const t0 = edge(c, A, 0, 0.5),
      t1 = edge(c, B, 0.5, 1),
      pts = [];
    for (let i = 0; i <= N; i++) pts.push(at(c, t0 + ((t1 - t0) * i) / N));
    let cost = Math.abs(k - bow) * 2 + (k * side < 0 ? 0.3 : 0);
    pts.forEach((p, i) => {
      if (i === 0 || i === N) return;
      others.forEach((d) => {
        if (inBox(d, p, pad)) cost += 10;
      });
      avoid.forEach((b) => {
        if (Math.abs(p.x - b.x) < b.w / 2 + pad && Math.abs(p.y - b.y) < b.h / 2 + pad) cost += 6;
      });
      if (inBox(A, p, 0) || inBox(B, p, 0)) cost += 4;
    });
    // most polylines are far from the candidate: skip them on a bounding-box test (same cost, less work)
    const bx = bbOf(pts);
    lines.forEach((ps, j) => {
      const b = lbs[j];
      if (b.x0 > bx.x1 || b.x1 < bx.x0 || b.y0 > bx.y1 || b.y1 < bx.y0) return;
      for (let i = 1; i <= N; i++) cost += 3 * crossN(pts[i - 1], pts[i], ps);
    });
    // control point of the curve between t0 and t1 (blossom of the quadratic)
    const w0 = (1 - t0) * (1 - t1),
      w1 = t0 * (1 - t1) + (1 - t0) * t1,
      w2 = t0 * t1;
    return { k, cost, pts, p1: pts[0], p2: pts[N], mid: pts[N / 2], c: { x: w0 * A.x + w1 * c.x + w2 * B.x, y: w0 * A.y + w1 * c.y + w2 * B.y } };
  };
  let best = null;
  for (const k of ks) {
    const r = cand(k);
    if (r && (!best || r.cost < best.cost)) best = r;
  }
  // keep the previous bow unless another is clearly better, so lines do not jump while cards move
  if (best && l.route && l.route.k !== best.k) {
    const r = cand(l.route.k);
    if (r && r.cost <= best.cost + 0.6) best = r;
  }
  if (!best) {
    l.route = { k: 0, cost: 0, p1: l.p1, p2: l.p2, mid: l.mid, c: l.mid, pts: [l.p1, l.p2] };
    return `M${l.p1.x.toFixed(1)} ${l.p1.y.toFixed(1)} L${l.p2.x.toFixed(1)} ${l.p2.y.toFixed(1)}`;
  }
  l.route = best;
  const f = (p) => p.x.toFixed(1) + " " + p.y.toFixed(1);
  return `M${f(best.p1)} Q${f(best.c)} ${f(best.p2)}`;
}
/* World boxes {x, y, w, h, k, el} (centre and size) of what is drawn: every visible entry (its box joined with its
   rendered root, for entries drawn tilted or offset), plus the visible elements matching sel (slips, marks under
   cards, bubbles on lines). Measured on screen once per frame (cached until the next paint or animation frame). */
const boxCache = new Map();
let boxClear = 0;
const cached = (key, fn) => {
  if (!boxCache.has(key)) {
    boxCache.set(key, fn());
    if (!boxClear)
      boxClear = requestAnimationFrame(() => {
        boxCache.clear();
        boxClear = 0;
      });
  }
  return boxCache.get(key);
};
function boxes(sel) {
  const drawn = cached(
    "",
    () =>
      new Map(
        NODES.filter((d) => d.el).map((d) => {
          const r = d.el.getBoundingClientRect();
          return [d, [toWorld(r.left, r.top), toWorld(r.right, r.bottom)]];
        })
      )
  );
  const out = NODES.filter((d) => d.el && isFinite(d.x)).map((d) => {
    const m = drawn.get(d);
    let x0 = d.x - d.w / 2,
      x1 = d.x + d.w / 2,
      y0 = d.y - d.h / 2,
      y1 = d.y + d.h / 2;
    // a measured root more than a few px off the box (a tilted or shifted label) widens it
    if (m && m[1].x - m[0].x > 2) {
      const [a, b] = m;
      if (Math.abs(a.x - x0) + Math.abs(a.y - y0) + Math.abs(b.x - x1) + Math.abs(b.y - y1) > 6) {
        x0 = Math.min(x0, a.x);
        y0 = Math.min(y0, a.y);
        x1 = Math.max(x1, b.x);
        y1 = Math.max(y1, b.y);
      }
    }
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, k: d.key, d };
  });
  return sel ? out.concat(cached(sel, () => furniture(sel))) : out;
}
function furniture(sel) {
  const out = [];
  world.querySelectorAll(sel).forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const a = toWorld(r.left, r.top),
      b = toWorld(r.right, r.bottom),
      n = el.closest(".n");
    out.push({
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      w: b.x - a.x,
      h: b.y - a.y,
      k: el.dataset.k || (n ? "on:" + n.dataset.k : el.className.baseVal ?? el.className),
      el,
    });
  });
  return out;
}
const bbox = (ns) => ({
  x0: Math.min(...ns.map((d) => d.x - d.w / 2)),
  x1: Math.max(...ns.map((d) => d.x + d.w / 2)),
  y0: Math.min(...ns.map((d) => d.y - d.h / 2)),
  y1: Math.max(...ns.map((d) => d.y + d.h / 2)),
});

/* ---------- dimension context: slots that dims fill, events they hear ---------- */
const hooks = { layout: [], render: [], tick: [], camera: [], theme: [], highlight: [] };
const emit = (ev, ...a) =>
  hooks[ev].forEach((f) => {
    try {
      f(...a);
    } catch (e) {
      console.error(`[shiplog] ${ev} hook`, e);
    }
  });
// links of added kinds also carry "extra", which core.css draws as a plain dotted line until a dim styles the kind
const KINDS = ["led", "member", "author", "place"];
const edgeAttrs = (l) => `class="e ${l.kind}${KINDS.includes(l.kind) ? "" : " extra"}" data-i="${l.i}" data-s="${l.s}" data-t="${l.t}"`;
const ctx = {
  d3,
  root: document.documentElement,
  stage,
  world,
  svg,
  data: { PAPERS, THREADS, PEOPLE, PLACES, LEADS, RUMORS: CFG.rumors || [], EDGES: LINKS, ME, IMG },
  nodes: NODES,
  links: LINKS,
  node: (k) => NODE[k],
  nbrs,
  sel: { nodes: null, links: null },
  sim: null,
  SIM,
  state: null,
  // graph edits: work in setup (before layout) and later (the map re-renders and the springs take the change)
  addNode: (d) => addNode(d),
  addLink: (l) => addLink(l),
  hideType: (type) => {
    HIDDEN.add(type);
    syncGraph();
  },
  showType: (type) => {
    HIDDEN.delete(type);
    syncGraph();
  },
  hidden: (type) => HIDDEN.has(type),
  opened: (k) => opened.has(k),
  // slots: entry markup and box size per type; size returning null means "measure the rendered element"
  draw: { paper: null, thread: null, person: null, place: null },
  size: { paper: null, thread: null, person: null, place: null },
  // slots: link layer. defs = SVG <defs> content; markup(l) = SVG string with one element carrying edgeAttrs(l); path(l) = its "d"
  edge: {
    defs: "",
    markup: (l) => `<path ${edgeAttrs(l)}/>`,
    path: (l) => `M${l.p1.x.toFixed(1)} ${l.p1.y.toFixed(1)} L${l.p2.x.toFixed(1)} ${l.p2.y.toFixed(1)}`,
  },
  on: (ev, fn) => {
    if (!hooks[ev]) throw new Error("unknown event " + ev);
    hooks[ev].push(fn);
  },
  setSize: (d, w, h, round) => {
    d.w = w;
    d.h = h;
    if (round != null) d.round = round;
  },
  reheat,
  rerender: () => rerender(),
  measure: (d) => {
    d.w = d.el.offsetWidth;
    d.h = d.el.offsetHeight;
  },
  theme: () => document.documentElement.dataset.theme,
  cssVar: (name, el = document.documentElement) => getComputedStyle(el).getPropertyValue(name).trim(),
  css: (text) => {
    const s = document.createElement("style");
    s.textContent = text;
    document.head.appendChild(s);
    return s;
  },
  cam: () => ({ ...cam }),
  area: () => area(),
  // camera hooks: area(a) adjusts the framed screen area; focus(d or null) returns the camera for a selection, or for
  // none (null result: the default framing); ms(ms, from, to) and ease(u, from, to) shape every camera move
  camera: { area: null, focus: null, ms: null, ease: null },
  fly: (t, ms) => flyTo(t, ms),
  select: (k, opts) => select(k, opts),
  toScreen: (x, y) => {
    const a = area();
    return { x: a.cx + (x - cam.x) * cam.k, y: a.cy + (y - cam.y) * cam.k };
  },
  toWorld: (sx, sy) => toWorld(sx, sy),
  // a layer behind the map: pan=true moves with the map (svg/div only), pan=false stays on screen (canvas is screen-sized)
  layer: (name, { type = "svg", pan = false, over = false } = {}) => {
    const el = document.createElementNS(type === "svg" ? "http://www.w3.org/2000/svg" : "http://www.w3.org/1999/xhtml", type);
    el.classList.add("layer", pan ? "world-layer" : "screen-layer", "layer-" + name);
    el.setAttribute("aria-hidden", "true");
    if (pan) over ? world.appendChild(el) : world.insertBefore(el, svg);
    else {
      stage.insertBefore(el, over ? null : world);
      if (over) el.style.zIndex = 3;
    }
    if (type === "canvas") {
      const fitC = () => {
        const r = devicePixelRatio || 1;
        el.width = innerWidth * r;
        el.height = innerHeight * r;
      };
      fitC();
      addEventListener("resize", fitC);
    }
    return el;
  },
  key: (d) => d.key,
  esc,
  tcol,
  star: starHTML,
  fig: figHTML,
  edgeAttrs,
  clip,
  route,
  boxes,
  // slot: (ctx) => places every entry (sets d.x, d.y); when set, it replaces the seed layout and the force settle
  arrange: null,
  // thread colour pair for inline style: header fill and header text
  colVars: (id) => `--c:${tcol(id)};--ci:var(--${id}-ink)`,
};

// fallbacks keep the map usable if a dim leaves a slot empty
const FALLBACK = {
  draw: (d) =>
    `<button class="n" data-k="${
      d.key
    }" style="border:1px solid var(--edge);background:var(--card);padding:6px 10px;font-family:var(--mono);font-size:13px">${esc(
      d.data.short || d.data.name || d.data.title || d.id
    )}${starHTML()}</button>`,
};
function buildWorld() {
  svg.innerHTML =
    `<defs>${typeof ctx.edge.defs === "function" ? ctx.edge.defs(ctx) : ctx.edge.defs}</defs>` + LINKS.map((l) => ctx.edge.markup(l, ctx)).join("");
  world.querySelectorAll(".n,.elabel").forEach((n) => n.remove());
  world.insertAdjacentHTML(
    "beforeend",
    NODES.map((d) => (ctx.draw[d.type] || FALLBACK.draw)(d, ctx)).join("") +
      LINKS.map((l) => (l.label ? `<div class="elabel" data-e="${l.i}">${esc(l.label)}</div>` : "")).join("")
  );
  LINKS.forEach((l) => {
    l.el = svg.querySelector(`.e[data-i="${l.i}"]`);
    l.lab = world.querySelector(`.elabel[data-e="${l.i}"]`);
  });
  NODES.forEach((d) => {
    d.el = world.querySelector(`[data-k="${d.key}"]`);
    // a draw function that forgot data-k still gets a working entry
    if (!d.el) {
      world.insertAdjacentHTML("beforeend", FALLBACK.draw(d));
      d.el = world.lastElementChild;
      console.error("[shiplog] no element with data-k for", d.key);
    }
  });
  NODES.forEach((d) => {
    if (d.measure) ctx.measure(d);
  });
  ctx.sel.nodes = d3.selectAll(NODES.map((d) => d.el)).data(NODES);
  ctx.sel.links = d3.selectAll(LINKS.map((l) => l.el)).data(LINKS);
}
function sizeNodes() {
  NODES.forEach((d) => {
    const s = ctx.size[d.type] ? ctx.size[d.type](d, ctx) : null;
    d.measure = !s;
    if (s) {
      d.w = s.w;
      d.h = s.h;
      d.round = !!s.round;
    } else {
      d.w = 120;
      d.h = 40;
      d.round = false;
    }
  });
}
function rerender() {
  sizeNodes();
  buildWorld();
  paint();
  renderStars();
  highlight();
  emit("render", ctx);
}
function renderStars() {
  NODES.forEach((d) => {
    const s = d.el && d.el.querySelector(".star");
    if (s) s.hidden = !moreToExplore(d.key);
  });
}

// called on every simulation tick
function paint() {
  boxCache.clear();
  NODES.forEach((d) => (d.el.style.transform = `translate(${(d.x - d.w / 2).toFixed(1)}px,${(d.y - d.h / 2).toFixed(1)}px)`));
  LINKS.forEach((l) => {
    const p1 = clip(l.a, l.b),
      p2 = clip(l.b, l.a);
    l.p1 = p1;
    l.p2 = p2;
    l.mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    l.len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (l.el) l.el.setAttribute("d", ctx.edge.path(l, ctx));
  });
  emit("tick", ctx);
  showLabels();
}

/* ---------- camera ---------- */
let cam = { x: 0, y: 0, k: 1 },
  anim = null;
const isMobile = () => matchMedia("(max-width:760px)").matches;
function area() {
  const W = innerWidth,
    H = innerHeight,
    P = $("#panel");
  const top = isMobile() ? 64 : document.documentElement.dataset.chrome === "b" ? 96 : 66;
  // an open panel covers the bottom of the screen: a phone's text box sits 8 px from the edge, the desktop one higher
  const bottom = P.classList.contains("open") ? P.offsetHeight + (isMobile() ? 16 : 40) : 70;
  const w = W - 60,
    h = H - top - bottom,
    a = { W, H, cx: W / 2, cy: top + h / 2, w, h };
  return ctx.camera.area ? ctx.camera.area(a, ctx) : a;
}
function fit(b, cap) {
  const a = area(),
    bw = b.x1 - b.x0 + 60,
    bh = b.y1 - b.y0 + 50;
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, k: Math.min(a.w / bw, a.h / bh, cap) };
}
function overviewCam() {
  const c = fit(bbox(NODES), 1.1);
  // phones get a readable zoom on the middle of the map instead of the whole map
  if (isMobile()) c.k = Math.max(c.k, 0.55);
  return c;
}
// the selected entry sits at the centre, as in the game; zoom out just enough to show what it reveals
function camFor(k) {
  const own = ctx.camera.focus && ctx.camera.focus(NODE[k], ctx);
  if (own) return own;
  const d = NODE[k],
    a = area(),
    ks = [k, ...reveal(k)];
  if (k.startsWith("person/") || k.startsWith("place/")) ks.push(...nbrs(k).filter((x) => x.startsWith("paper/")));
  else if (!CORE(d)) ks.push(...nbrs(k));
  const b = bbox(ks.map((x) => NODE[x]));
  // people and places: frame them with their papers
  if (!CORE(d)) {
    const c = fit(b, 1.1);
    c.k = Math.max(c.k, isMobile() ? 0.55 : 0.6);
    return c;
  }
  const rx = Math.max(d.x - b.x0, b.x1 - d.x) + 30,
    ry = Math.max(d.y - b.y0, b.y1 - d.y) + 24;
  const lo = isMobile() ? 0.55 : 1.05;
  return { x: d.x, y: d.y, k: Math.max(lo, Math.min(1.25, a.w / 2 / rx, a.h / 2 / ry)) };
}
// the camera with nothing selected: a dim's focus(null), else the whole map
const restCam = () => (ctx.camera.focus && ctx.camera.focus(null, ctx)) || overviewCam();
function apply() {
  const a = area();
  world.style.transform = `translate(${a.cx - cam.x * cam.k}px,${a.cy - cam.y * cam.k}px) scale(${cam.k})`;
  world.style.setProperty("--k", cam.k);
  $(".reticle.h").style.top = a.cy + "px";
  $(".reticle.v").style.left = a.cx + "px";
  emit("camera", ctx);
  showLabels();
}
function flyTo(t, ms = 700) {
  cancelAnimationFrame(anim);
  if (reduce.matches || ms === 0) {
    cam = { ...t };
    return apply();
  }
  const s = { ...cam },
    t0 = performance.now(),
    lk0 = Math.log(s.k),
    lk1 = Math.log(t.k);
  if (ctx.camera.ms) ms = ctx.camera.ms(ms, s, t);
  const ease = ctx.camera.ease ? (u) => ctx.camera.ease(u, s, t) : (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const step = (now) => {
    const u = Math.min(1, (now - t0) / ms),
      e = ease(u);
    cam = { x: s.x + (t.x - s.x) * e, y: s.y + (t.y - s.y) * e, k: Math.exp(lk0 + (lk1 - lk0) * e) };
    apply();
    if (u < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
const KMIN = () => Math.min(fit(bbox(NODES), 1).k * 0.8, 0.35),
  KMAX = 2.4;
function zoomAt(f, sx, sy) {
  const a = area(),
    k = Math.max(KMIN(), Math.min(KMAX, cam.k * f));
  const wx = cam.x + (sx - a.cx) / cam.k,
    wy = cam.y + (sy - a.cy) / cam.k;
  cam = { x: wx - (sx - a.cx) / k, y: wy - (sy - a.cy) / k, k };
  apply();
}

/* ---------- highlight: a hovered or selected entry lights its links ---------- */
const state = { sel: null, hover: null, view: "map" };
ctx.state = state;
// what a selection is framed with
function reveal(k) {
  if (!NODE[k]) return [];
  const [type] = k.split("/"),
    ns = nbrs(k);
  if (type === "paper") return ns.filter((x) => x.startsWith("person/") || x.startsWith("place/"));
  if (type === "person") return ns.filter((x) => x.startsWith("place/"));
  if (type === "place") return ns.filter((x) => x.startsWith("person/"));
  return [];
}
function highlight() {
  const sel = state.sel && NODE[state.sel] ? state.sel : null,
    k = sel || state.hover;
  world.classList.toggle("dim", !!sel);
  world.classList.toggle("hdim", !sel && !!state.hover);
  const near = new Set(k ? [k, ...nbrs(k)] : []);
  NODES.forEach((d) => {
    d.el.classList.toggle("near", near.has(d.key));
    d.el.classList.toggle("sel", d.key === state.sel);
  });
  LINKS.forEach((l) => (l.hot = !!k && (l.s === k || l.t === k)));
  LINKS.forEach((l) => l.el && l.el.classList.toggle("hot", l.hot));
  emit("highlight", ctx, k);
  showLabels();
  cue();
}
// labels sit under a lit arrow, only where they clear every card
function showLabels() {
  LINKS.forEach((l) => {
    if (!l.lab || !l.mid) return;
    const hot = !!l.hot,
      lw = l.label.length * 7.4 + 16,
      x = l.mid.x,
      y = l.mid.y + 20;
    const free = hot && l.len > lw + 30 && !NODES.some((d) => Math.abs(d.x - x) < (d.w + lw) / 2 && Math.abs(d.y - y) < (d.h + 20) / 2);
    l.lab.style.transform = `translate(${(x - lw / 2 + 8).toFixed(1)}px,${(y - 10).toFixed(1)}px)`;
    l.lab.classList.toggle("show", free);
    l.lab.classList.toggle("hot", free);
  });
}
// bottom-centre prompt, as in the game
function cue() {
  const c = $("#cue"),
    k = state.hover || document.activeElement?.closest?.(".n")?.dataset.k;
  const on = state.view === "map" && !state.sel && (k || opened.size === 0);
  c.hidden = !on;
  $("#cue-t").textContent = k ? "View Entry" : "Select an Entry";
  c.querySelector("kbd").style.display = k ? "" : "none";
}

/* ---------- panel ---------- */
// an entry of a hidden type has no page: it is named as plain text
const goBtn = (key, title, sub, chip) =>
  NODE[key]
    ? `<button class="go" data-go="${key}">${chip ? `<span class="chip" style="--c:${tcol(chip)}"></span>` : ""}<span class="t">${esc(title)}</span>${
        sub ? `<em>${esc(sub)}</em>` : ""
      }</button>`
    : `<div class="go off"><span class="t">${esc(title)}</span>${sub ? `<em>${esc(sub)}</em>` : ""}</div>`;
// buttons do not wrap like inline text, so trailing punctuation goes inside them
const inBtn = (key, title, tail = "") =>
  NODE[key] ? `<button class="go in" data-go="${key}"><span class="t">${esc(title)}</span>${tail}</button>` : esc(title) + tail;
const paperBy = (id) => PAPERS.find((p) => p.id === id);
const placeBy = (id) => PLACES.find((x) => x.id === id);
const shared = (pe) => PAPERS.filter((p) => p.authors.some((a) => clean(a) === pe.key));
const isStar = (p, k) => p.authors.some((a) => clean(a) === k && a.includes("*"));
const listNames = (ps) =>
  ps
    .map((p) => p.short)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");
const closeBtn = () => `<button class="close" data-close>${isMobile() ? "&larr; Back" : "Close"} <kbd>Esc</kbd></button>`;
// a marked entry ends its facts with this line, as in the game
const more = (k) => (moreToExplore(k) ? [`<span class="more-ex">${MORE}</span>`] : []);
// fact lines that dims add to the built-in panels: type -> [(d, ctx) => [html, ...]]
const FACTS = {};
const addedFacts = (k) =>
  (FACTS[k.split("/")[0]] || []).flatMap((f) => {
    try {
      return f(NODE[k] || { key: k }, ctx) || [];
    } catch (e) {
      console.error("[shiplog] facts for", k, e);
      return [];
    }
  });
const facts = (fs) => `<ul class="facts">${fs.map((f) => `<li>${f}</li>`).join("")}</ul>`;

// coauthors' pages, from _data/coauthors.yml: keyed by last name without accents, matched on the first name
const CO = CFG.coauthors || {};
const coURL = (a) => {
  const [l, f] = clean(a)
      .split(",")
      .map((x) => x.trim()),
    k = l
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const c = (CO[k] || []).find((c) => [].concat(c.firstname).includes(f));
  return c && c.url;
};
const authorsHTML = (p) =>
  p.authors
    .map((a) => {
      const n = esc(fmtName(a)) + (a.includes("*") ? "*" : ""),
        u = coURL(a);
      return clean(a) === ME ? `<span class="me">${n}</span>` : u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : n;
    })
    .join(", ");
// one row of links: Abstract and BibTeX unfold a block under the row, the rest open the paper's pages
const linksHTML = (p) => {
  const sep = ' <span class="d">·</span> ';
  const row = [
    p.abstract && `<button class="lk" data-fold="abs">Abstract</button>`,
    p.bibtex && `<button class="lk" data-fold="bib">BibTeX</button>`,
    ...p.links.map(([k, u]) => `<a class="lk" href="${esc(u)}" target="_blank" rel="noopener">${k}</a>`),
  ]
    .filter(Boolean)
    .join(sep);
  return `<span class="links">${row}</span>${p.abstract ? `<p class="foldbox" data-box="abs" hidden>${esc(p.abstract)}</p>` : ""}${
    p.bibtex ? `<pre class="foldbox" data-box="bib" hidden>${esc(p.bibtex.trim())}</pre>` : ""
  }`;
};
// escaped text where [text](url) becomes a link
const rich = (t) => esc(t).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
// a lead sentence with {} replaced by the paper or direction at its other end, as a link
const leadName = (id) => (paperBy(id) || {}).short || (THREADS.find((t) => t.id === id) || {}).name;
const leadText = (t, id) => {
  const [a, b = ""] = String(t).split("{}");
  return rich(a) + inBtn(leadKey(id), leadName(id)) + rich(b);
};
// what an entry says about a paper: venue and authors, the summary, how it connects to other papers, then the links
function paperFacts(p) {
  return [
    `${esc(p.venueLong)}${p.bibnote ? ` (${esc(p.bibnote.toLowerCase())})` : ""}. ${authorsHTML(p)}.${
      p.authors.some((a) => a.includes("*")) ? " (* equal contribution)" : ""
    }`,
    ...LEADS.filter((e) => e.to === p.id && e.back && paperBy(e.from)).map((e) => leadText(e.back, e.from)),
    p.tldr && esc(p.tldr),
    p.note && rich(p.note),
    ...LEADS.filter((e) => e.from === p.id && e.forward && leadName(e.to)).map((e) => leadText(e.forward, e.to)),
    linksHTML(p),
    ...addedFacts("paper/" + p.id),
  ].filter(Boolean);
}
function paperPanel(p) {
  return `<div class="pcol"><h2 class="ptitle">${esc(p.title)}</h2>${facts(paperFacts(p))}</div>
    <div class="pcol"><div class="pfig"><img src="${IMG + p.img}" alt="Figure from ${esc(p.short)}"></div></div>`;
}
function placePanel(pl) {
  const ps = PAPERS.filter((p) => p.places.includes(pl.id)),
    pe = PEOPLE.filter((x) => x.places.includes(pl.id));
  return `<div class="pcol"><h2 class="ptitle">${esc(pl.name)}</h2>${facts([
    ...pl.facts,
    ...addedFacts("place/" + pl.id),
    ...more("place/" + pl.id),
  ])}</div>
    <div class="pcol"><div class="conn"><h3>Papers from here</h3>${ps
      .map((p) => goBtn("paper/" + p.id, p.short, p.venue + " " + p.year, p.thread))
      .join("")}
      ${pe.length ? `<h3>People</h3>${pe.map((x) => goBtn("person/" + x.id, x.name)).join("")}` : ""}</div></div>`;
}
// a direction's story: sentences where {id} names a paper or a direction and links to its card
const storyText = (t) => rich(t).replace(/\{([\w-]+)\}/g, (m, id) => (leadName(id) ? inBtn(leadKey(id), leadName(id)) : m));
// what a direction's entry says: what it is, then its story; without a story, the papers that lead into it
const threadFacts = (t) => [
  esc(t.text),
  ...(t.story ? t.story.map(storyText) : LEADS.filter((e) => e.to === t.id && e.back && paperBy(e.from)).map((e) => leadText(e.back, e.from))),
];
function threadPanel(t) {
  const ps = PAPERS.filter((p) => p.thread === t.id).sort((a, b) => a.year - b.year);
  return `<div class="pcol"><h2 class="ptitle">${esc(t.name)}</h2>${facts([
    ...threadFacts(t),
    ...addedFacts("thread/" + t.id),
    ...more("thread/" + t.id),
  ])}</div>
    <div class="pcol"><div class="conn"><h3>Papers</h3>${ps
      .map((p) => goBtn("paper/" + p.id, p.short, p.venue + " " + p.year, p.thread))
      .join("")}</div></div>`;
}
// one renderer per entry type: (d, ctx) => one or two <div class="pcol"> columns; the close button is added here
const PANELS = { paper: (d) => paperPanel(d.data), place: (d) => placePanel(d.data), thread: (d) => threadPanel(d.data) };
const LISTED = {}; // type -> {label, note}: added types that also get a section in the list view
const entryName = (d) => d.data.short || d.data.name || d.data.title || d.id;
function renderPanel() {
  const P = $("#panel"),
    d = state.sel && NODE[state.sel];
  let html = "";
  if (d && PANELS[d.type])
    try {
      html = PANELS[d.type](d, ctx);
    } catch (e) {
      console.error("[shiplog] panel for", d.key, e);
    }
  if (!html) {
    P.className = "";
    P.innerHTML = "";
    document.body.classList.remove("panel-open");
    return;
  }
  P.innerHTML = closeBtn() + html;
  P.className = "open";
  document.body.classList.add("panel-open");
  P.querySelectorAll(".pcol").forEach((c) => (c.scrollTop = 0));
  P.scrollTop = 0;
}
ctx.panel = {
  register: (type, fn, list) => {
    PANELS[type] = fn;
    if (list) LISTED[type] = typeof list === "string" ? { label: list } : list;
  },
  addFacts: (type, fn) => (FACTS[type] = FACTS[type] || []).push(fn),
  render: () => renderPanel(),
  facts,
  more,
  paperFacts,
  threadFacts,
  leadText,
  go: goBtn,
  ref: inBtn,
  name: entryName,
  MORE,
};

/* ---------- plain list ---------- */
function renderList() {
  const star = (k) => (moreToExplore(k) ? `<span class="star" data-tip="${MORE}">*</span>` : "");
  const pBtn = (id) => `<button data-go="paper/${id}">${esc(paperBy(id).short)}</button>`;
  const groups = THREADS.map((t) => {
    const ps = PAPERS.filter((p) => p.thread === t.id).sort((a, b) => b.date - a.date);
    return `<section class="grp" style="--c:${tcol(t.id)};--ci:var(--${t.id}-ink)"><h2>${esc(t.name)}</h2><p class="gd">${esc(t.text)}</p>
      ${ps
        .map(
          (p) => `<div class="row"><div class="th">${figHTML(p)}</div><div>
          <button class="rt" data-go="paper/${p.id}">${esc(p.title)}</button>
          <span class="rm">${esc(p.venue)} ${p.year}</span>
          <div class="rl">${esc(p.tldr)}</div></div></div>`
        )
        .join("")}</section>`;
  }).join("");
  const places = `<section class="grp plain"><h2>Places</h2><p class="gd">Where the work happened.</p>
    ${PLACES.map(
      (pl) => `<div class="row np"><div><button class="rt" data-go="place/${pl.id}">${esc(pl.name)}</button><span class="rm">${esc(pl.sub)}</span>
      <div class="rl">${PAPERS.filter((p) => p.places.includes(pl.id))
        .map((p) => pBtn(p.id))
        .join(", ")}</div></div></div>`
    ).join("")}</section>`;
  // added types listed through ctx.panel.register(type, fn, {label, note})
  const added = Object.entries(LISTED)
    .map(([type, o]) => {
      const ns = NODES.filter((d) => d.type === type);
      if (!ns.length) return "";
      return `<section class="grp plain"><h2>${esc(o.label)}</h2>${o.note ? `<p class="gd">${esc(o.note)}</p>` : ""}
    ${ns
      .map(
        (d) => `<div class="row np"><div><button class="rt" data-go="${d.key}">${esc(entryName(d))}${star(d.key)}</button>
      <div class="rl">${nbrs(d.key)
        .filter((k) => k.startsWith("paper/"))
        .map((k) => pBtn(k.slice(6)))
        .join(", ")}</div></div></div>`
      )
      .join("")}</section>`;
    })
    .join("");
  const credits = CFG.credits ? `<p class="credits">${CFG.credits}</p>` : "";
  $("#lwrap").innerHTML = groups + (HIDDEN.has("place") ? "" : places) + added + credits;
}

/* ---------- state + URL ---------- */
function readURL() {
  const q = new URLSearchParams(location.search);
  const v = q.get("view");
  state.view = v === "list" ? "list" : "map";
  const h = location.hash.replace(/^#\/?/, "");
  state.sel = /^[a-z][a-z0-9]*\/[\w-]+$/.test(h) && NODE[h] ? h : null;
}
function setQuery(k, v) {
  const q = new URLSearchParams(location.search);
  v == null ? q.delete(k) : q.set(k, v);
  const s = q.toString();
  history.replaceState(null, "", (s ? "?" + s : location.pathname) + location.hash);
}
function syncChrome() {
  document.body.classList.toggle("view-list", state.view === "list");
  $("[data-view-toggle] span").textContent = state.view === "list" ? "Map Mode" : "List Mode";
  $("[data-view-toggle] kbd").textContent = state.view === "list" ? "M" : "L";
  cue();
}
function setView(v) {
  state.view = v;
  setQuery("view", v);
  syncChrome();
  if (v === "map") requestAnimationFrame(() => flyTo(state.sel && NODE[state.sel] ? camFor(state.sel) : restCam(), 0));
}
function select(k, opts = {}) {
  state.sel = k;
  state.hover = null;
  if (!opts.fromURL) history.pushState(null, "", k ? "#" + k : location.pathname + location.search);
  if (k && NODE[k]) {
    markOpened(k);
    renderStars();
    renderList();
  }
  renderPanel();
  highlight();
  syncChrome();
  if (state.view === "map") {
    if (k && NODE[k]) flyTo(camFor(k), opts.instant ? 0 : 750);
    else if (!k && !opts.stay) flyTo(restCam(), opts.instant ? 0 : 750);
  }
  if (opts.focus && k && NODE[k]) world.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
}

/* ---------- input ---------- */
document.addEventListener("click", (ev) => {
  if (moved) {
    moved = false;
    return;
  }
  // Abstract / BibTeX: show that block under the row of links, or hide it again
  const fb = ev.target.closest("[data-fold]");
  if (fb) {
    const li = fb.closest("li"),
      k = fb.dataset.fold;
    li.querySelectorAll(".foldbox").forEach((x) => (x.hidden = x.dataset.box !== k || !x.hidden));
    li.querySelectorAll("[data-fold]").forEach((x) => x.classList.toggle("on", x === fb && !li.querySelector(`[data-box="${k}"]`).hidden));
    document.dispatchEvent(new Event("shiplog-fold"));
    return;
  }
  const b = ev.target.closest("button");
  // a click on the empty map closes the open entry and leaves the view where it is
  if (!b && state.sel && state.view === "map" && ev.target.closest("#stage")) return select(null, { stay: true });
  if (!b) return;
  if (b.dataset.k) return select(state.sel === b.dataset.k ? null : b.dataset.k);
  if (b.dataset.go) {
    if (state.view === "list" && !isMobile() && NODE[b.dataset.go]) {
      state.view = "map";
      setQuery("view", "map");
      syncChrome();
    }
    return select(b.dataset.go);
  }
  if ("close" in b.dataset) return select(null);
  if ("viewToggle" in b.dataset) return setView(state.view === "list" ? "map" : "list");
});
world.addEventListener("pointerover", (e) => {
  const n = e.target.closest(".n");
  if (n && !state.sel) {
    state.hover = n.dataset.k;
    highlight();
  }
});
world.addEventListener("pointerout", (e) => {
  const n = e.target.closest(".n");
  if (n && state.hover === n.dataset.k) {
    state.hover = null;
    highlight();
  }
});

// drag an entry (its neighbours follow on the springs), drag the background to pan, wheel and pinch to zoom
const ptrs = new Map();
let moved = false,
  start = null,
  pinch0 = null,
  grabbed = null;
const toWorld = (sx, sy) => {
  const a = area();
  return { x: cam.x + (sx - a.cx) / cam.k, y: cam.y + (sy - a.cy) / cam.k };
};
stage.addEventListener("pointerdown", (e) => {
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  moved = false;
  cancelAnimationFrame(anim);
  const n = e.target.closest(".n"),
    w = toWorld(e.clientX, e.clientY);
  grabbed = n && ptrs.size === 1 ? NODE[n.dataset.k] : null;
  start = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, ox: grabbed ? grabbed.x - w.x : 0, oy: grabbed ? grabbed.y - w.y : 0 };
  if (ptrs.size === 2) {
    if (grabbed) release(grabbed);
    grabbed = null;
    const [a, b] = [...ptrs.values()];
    pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), k: cam.k };
  }
});
stage.addEventListener("pointermove", (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 2 && pinch0) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    zoomAt((pinch0.k * d) / pinch0.d / cam.k, (a.x + b.x) / 2, (a.y + b.y) / 2);
    moved = true;
    return;
  }
  const dx = e.clientX - start.x,
    dy = e.clientY - start.y;
  if (!moved && Math.hypot(dx, dy) > 5) {
    moved = true;
    stage.setPointerCapture(e.pointerId);
    if (grabbed) grab(grabbed);
    else stage.classList.add("drag");
  }
  if (!moved) return;
  if (grabbed) {
    const w = toWorld(e.clientX, e.clientY);
    moveTo(grabbed, w.x + start.ox, w.y + start.oy);
  } else {
    cam.x = start.cx - dx / cam.k;
    cam.y = start.cy - dy / cam.k;
    apply();
  }
});
const up = (e) => {
  ptrs.delete(e.pointerId);
  if (ptrs.size < 2) pinch0 = null;
  stage.classList.remove("drag");
  if (grabbed && moved) release(grabbed);
  grabbed = null;
  if (moved) setTimeout(() => (moved = false), 0);
};
stage.addEventListener("pointerup", up);
stage.addEventListener("pointercancel", up);
stage.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    cancelAnimationFrame(anim);
    zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY);
  },
  { passive: false }
);

// keyboard: arrows move between entries along connections, Enter opens, Esc closes
function stepFrom(k, dx, dy) {
  const a = NODE[k];
  let best = null,
    bs = Infinity;
  const pick = (pool) =>
    pool.forEach((key) => {
      const b = NODE[key];
      if (!b || key === k) return;
      const vx = b.x - a.x,
        vy = b.y - a.y,
        L = Math.hypot(vx, vy) || 1,
        c = (vx * dx + vy * dy) / L;
      if (c < 0.35) return;
      const s = L / (c * c);
      if (s < bs) {
        bs = s;
        best = key;
      }
    });
  pick(nbrs(k));
  if (!best) pick(Object.keys(NODE));
  return best;
}
document.addEventListener("keydown", (e) => {
  if (e.target.closest?.("input,textarea,select") || e.metaKey || e.ctrlKey || e.altKey) return;
  const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] },
    key = e.key.toLowerCase();
  if (e.key === "Escape" && state.sel) {
    const k = state.sel;
    select(null);
    if (NODE[k]) world.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (key === "q" && !state.sel) return $("[data-leave]").click();
  if (state.view !== "map") {
    if (key === "m") setView("map");
    return;
  }
  if (key === "l") return setView("list");
  if (key === "0") return flyTo(overviewCam());
  if (key === "+" || key === "=") {
    const a = area();
    zoomAt(1.25, a.cx, a.cy);
    return;
  }
  if (key === "-") {
    const a = area();
    zoomAt(0.8, a.cx, a.cy);
    return;
  }
  if (dirs[e.key]) {
    const first = "thread/" + THREADS[0].id,
      cur = document.activeElement?.closest?.(".n")?.dataset.k || state.sel || first;
    const nx = NODE[cur] ? stepFrom(cur, ...dirs[e.key]) : first;
    if (!nx) return;
    e.preventDefault();
    world.querySelector(`[data-k="${nx}"]`).focus({ preventScroll: true });
    if (state.sel && NODE[state.sel]) select(nx);
    else {
      state.hover = nx;
      highlight();
      const d = NODE[nx];
      flyTo({ x: d.x, y: d.y, k: Math.max(cam.k, 0.9) }, 450);
    }
  }
});
world.addEventListener("focusin", (e) => {
  const n = e.target.closest(".n");
  world.querySelectorAll(".focus").forEach((x) => x.classList.remove("focus"));
  if (n) n.classList.add("focus");
  cue();
});
stage.addEventListener("scroll", () => {
  stage.scrollTop = 0;
  stage.scrollLeft = 0;
});
addEventListener("popstate", () => {
  readURL();
  syncChrome();
  select(state.sel, { fromURL: true });
});
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(() => flyTo(state.sel && NODE[state.sel] ? camFor(state.sel) : restCam(), 0), 100);
});

/* ---------- boot: dims fill slots, then layout, render and camera ---------- */
let booted = false,
  refreshing = false;
// graph edits after boot: new entries start beside their neighbours, then the springs take over
function refreshGraph() {
  refreshing = false;
  if (ctx.arrange) ctx.arrange(ctx);
  else
    NODES.forEach((d) => {
      if (d.x == null || !isFinite(d.x)) placeNear(d);
    });
  sim.nodes(NODES);
  sim.force("link").links(simLinks());
  if (state.hover && !NODE[state.hover]) state.hover = null;
  if (state.sel && !NODE[state.sel]) {
    state.sel = null;
    history.replaceState(null, "", location.pathname + location.search);
    renderPanel();
    syncChrome();
  }
  rerender();
  renderList();
  reheat(0.3);
  if (!state.sel && state.view === "map")
    setTimeout(() => {
      if (!state.sel) flyTo(restCam(), 600);
    }, 900);
}
function boot() {
  ShipLog.ctx = ctx; // for the console and tests
  for (const p of ShipLog.parts)
    try {
      p.setup && p.setup(ctx);
    } catch (e) {
      console.error(`[shiplog] part ${p.key} setup failed`, e);
    }
  syncGraph();
  sizeNodes();
  buildWorld();
  // "layout": entries exist and are measured; last chance to change SIM or sizes before the first settle
  emit("layout", ctx);
  if (ctx.arrange) ctx.arrange(ctx);
  else seedLayout();
  buildSim();
  ctx.sim = sim;
  paint();
  renderStars();
  emit("render", ctx);
  booted = true;
  onGraph = () => {
    if (!refreshing) {
      refreshing = true;
      queueMicrotask(refreshGraph);
    }
  };
  renderList();
  readURL();
  syncChrome();
  cam = restCam();
  apply();
  select(state.sel, { fromURL: true, instant: true });
  if (document.fonts) document.fonts.ready.then(() => flyTo(state.sel && NODE[state.sel] ? camFor(state.sel) : restCam(), 0));
  // transitions start after the first paint, so hidden entries never fade out on load
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("boot")));
}
document.addEventListener("DOMContentLoaded", boot);
