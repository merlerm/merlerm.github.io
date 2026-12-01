/* Ship log parts: the look and screen of the Outer Wilds ship log (Rumor Mode and Map Mode) for the map of papers.
   Papers are entries; research directions are curiosities (bigger cards); places are the planets of Map Mode.
   Parts load in this order and their CSS cascades in it. */
(() => {
  const Q = new URLSearchParams(location.search);

  // Outer Wilds ship log entry: header band in the curiosity colour over a dark 16:9 window for the paper's clip,
  // the green "!" (new) and orange "*" (more to explore) outside its top-right corner; the HUD part sets the states
  ShipLog.part({
    key: "cards",
    name: "ow",
    css: `
.owc{width:260px;height:212px;display:flex;flex-direction:column;background:#0b111b;border:2px solid var(--c);color:var(--ci);text-align:center}
.owc .owc-h{flex:none;height:64px;background:var(--c);color:var(--ci);display:flex;align-items:center;justify-content:center;padding:0 8px;
  font-family:var(--hdr-font);font-weight:var(--hdr-weight);font-size:calc(17px * var(--hdr-scale));letter-spacing:var(--hdr-track);text-transform:var(--hdr-case);line-height:1.16}
.owc .owc-p{flex:1 1 auto;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#05080d}
.owc .owc-p :is(img:not(.crop),video){display:block;width:100%;height:100%;object-fit:cover}
.owc .owc-p::after{content:"";position:absolute;inset:0;background:radial-gradient(75% 70% at 50% 50%,transparent 55%,rgba(0,0,0,.55));pointer-events:none}
.owc .owc-m{position:absolute;right:-31px;top:-3px;width:23px;height:23px;border:2px solid #74a98a;border-radius:50%;display:none;box-shadow:0 0 6px rgba(116,169,138,.35);font-size:0}
.owc .owc-m::before,.owc .owc-m::after{content:"";position:absolute;left:50%;width:3px;margin-left:-1.5px;background:#86c39d}
.owc .owc-m::before{top:4px;height:8px}
.owc .owc-m::after{top:14px;height:3px}
.owc.ow-unread .owc-m{display:flex}
.owc .star{top:-11px;right:-32px;font-size:30px;padding:0;text-shadow:0 0 8px var(--glow)}
.owc.ow-unread .star{top:22px}`,
    setup(ctx) {
      const e = ctx.esc;
      ctx.size.paper = () => ({ w: 260, h: 212 });
      ctx.draw.paper = (d) => {
        const p = d.data;
        return `<button class="n card owc" data-k="${ctx.key(d)}" data-t="${p.thread}" style="${ctx.colVars(p.thread)}" aria-label="${e(
          p.short
        )}, ${e(p.venue)} ${p.year}"><span class="owc-h hdr">${e(p.short)}</span><span class="owc-p">${ctx.fig(
          p,
          "",
          true
        )}</span><span class="owc-m" aria-hidden="true">!</span>${ctx.star()}</button>`;
      };
    },
  });

  // Outer Wilds curiosity card: the big entry a whole colour group hangs off ("Ash Twin Project"), shown with the
  // direction's own image, or the image of its newest paper; same anatomy as a paper card at about 1.45x
  ShipLog.part({
    key: "threads",
    name: "ow",
    css: `
.owt{width:260px;height:356px;display:flex;flex-direction:column;background:#0b111b;border:2px solid var(--c);color:var(--ci);text-align:center}
.owt .owc-h{flex:none;height:96px;background:var(--c);color:var(--ci);display:flex;align-items:center;justify-content:center;padding:0 14px;
  font-family:var(--hdr-font);font-weight:var(--hub-weight);font-size:calc(20px * var(--hub-scale));letter-spacing:var(--hdr-track);text-transform:var(--hdr-case);line-height:1.14}
.owt .owc-p{flex:1 1 auto;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#05080d}
.owt .owc-p img:not(.crop){width:100%;height:100%;object-fit:cover}
.owt .owc-p{background:#f1e8d6}
.owt .owc-p .scene{height:auto;aspect-ratio:1/1}
.owt .owc-p::after{content:"";position:absolute;inset:0;background:radial-gradient(75% 70% at 50% 50%,transparent 55%,rgba(0,0,0,.55));pointer-events:none}
.owt .owc-m{position:absolute;right:-33px;top:-3px;width:25px;height:25px;border:2px solid #74a98a;border-radius:50%;display:none;font-size:0}
.owt .owc-m::before,.owt .owc-m::after{content:"";position:absolute;left:50%;width:3px;margin-left:-1.5px;background:#86c39d}
.owt .owc-m::before{top:4px;height:9px}
.owt .owc-m::after{top:15px;height:3px}
.owt.ow-unread .owc-m{display:flex}
.owt .star{top:-11px;right:-34px;font-size:32px;padding:0;text-shadow:0 0 8px var(--glow)}
.owt.ow-unread .star{top:24px}`,
    setup(ctx) {
      const e = ctx.esc,
        newest = (id) => ctx.data.PAPERS.filter((p) => p.thread === id).reduce((a, p) => (!a || p.date >= a.date ? p : a), null);
      ctx.size.thread = () => ({ w: 260, h: 356 });
      ctx.draw.thread = (d) => {
        const t = d.data,
          p = t.scene || t.clip || t.image ? { scene: t.scene, clip: t.clip, img: t.image, crop: t.crop, invert: t.invert } : newest(t.id);
        return `<button class="n hub owt" data-k="${ctx.key(d)}" data-t="${t.id}" style="${ctx.colVars(t.id)}" aria-label="Thread: ${e(
          t.name
        )}"><span class="owc-h hdr">${e(t.name)}</span><span class="owc-p">${
          p ? ctx.fig(p) : ""
        }</span><span class="owc-m" aria-hidden="true">!</span>${ctx.star()}</button>`;
      };
    },
  });

  // the log has only entries: people are named in the facts, places are the planets of Map Mode; phones list the places
  ShipLog.part({
    key: "nodes",
    name: "ow",
    setup(ctx) {
      ctx.hideType("person");
      if (!matchMedia("(max-width:760px)").matches) ctx.hideType("place");
    },
  });

  // Outer Wilds rumor arrows: straight grey lines, a notched chevron at the middle; every arrow touching the current
  // entry (.ow-hot, set by the HUD part; .hot without it) turns near-white with a soft glow. No labels on the map.
  ShipLog.part({
    key: "connectors",
    name: "ow",
    css: `
.e.ow{stroke:#696d6b;stroke-width:5;stroke-linecap:butt;stroke-dasharray:none;opacity:1;transition:stroke .2s}
[data-extras="ow-hud"] .e.ow.hot:not(.ow-hot){stroke:#696d6b}
:root:not([data-extras="ow-hud"]) .e.ow.hot,.e.ow.ow-hot{stroke:#e2e4e1;filter:drop-shadow(0 0 4px rgba(226,228,225,.45))}
[data-connectors="ow"] .dim .e:not(.hot),[data-connectors="ow"] .hdim .e{opacity:1}
[data-connectors="ow"] .elabel{display:none}`,
    setup(ctx) {
      ctx.edge.defs = `<marker id="owchev" viewBox="0 0 12 12" refX="6" refY="6" markerWidth="4.9" markerHeight="4.9" orient="auto" markerUnits="strokeWidth"><path d="M0 .4 L11.6 6 L0 11.6 L4.2 6 Z" style="fill:context-stroke"/></marker>`;
      ctx.edge.markup = (l) => `<path ${ctx.edgeAttrs(l).replace('class="e ', 'class="e ow ')} marker-mid="url(#owchev)"/>`;
      ctx.edge.path = (l) =>
        `M${l.p1.x.toFixed(1)} ${l.p1.y.toFixed(1)} L${l.mid.x.toFixed(1)} ${l.mid.y.toFixed(1)} L${l.p2.x.toFixed(1)} ${l.p2.y.toFixed(1)}`;
    },
  });

  ShipLog.part({
    key: "palette",
    name: "ow",
    css: `:root[data-theme]{--programs:#fdb973; --programs-ink:#6e4521; --vlm:#86e3a6; --vlm-ink:#235237; --other:#e9ebe7; --other-ink:#4d4f4f;
  --agentic:#fc7579; --agentic-ink:#7a2a31;
  --bg:#02101c; --card:#0b111b; --plate:#0b111b; --panel:#0b1420; --panel-line:#6870b4; --frame:#36426c; --rule:rgba(104,112,180,.3);
  --reticle:rgba(70,100,165,.2); --ink:#eef0f2; --ink-2:#b8bec6; --ink-3:#7e8792; --edge:#696d6b; --edge-soft:rgba(160,166,170,.4);
  --key:#4f5359; --key-ink:#c4c8cc; --accent:#f39a3d; --accent-text:#f6ad5f; --glow:rgba(253,185,115,.35); --wash:transparent;
  --person:#dfe1e5; --person-bg:#0b111b; --person-line:rgba(190,196,206,.4); --place-ring:#6870b4; --place-fill:#0b111b}`,
  });

  // the game sets the log in Space Mono and its prompts in a Gill-like humanist sans; Cabin is the closest free one
  ShipLog.part({
    key: "type",
    name: "ow",
    css: `:root{--hdr-font:"Space Mono",monospace; --hdr-weight:400; --hdr-scale:1; --hdr-track:.02em; --hdr-case:none; --hub-weight:700; --hub-scale:1}
#stage,#panel,.hud,.cue{--hud:"Cabin",system-ui,sans-serif} .star{font-family:"Space Mono",monospace}`,
  });

  // measured from the game: flat navy, a 2px frame line inset from the glass edge, and a barely visible crosshair
  // through the screen centre
  ShipLog.part({
    key: "background",
    name: "ow",
    css: `
:root[data-theme]{--stage-bg:radial-gradient(62% 58% at 50% 50%,#04131f,#02101c 72%,#020d18),#02101c}
[data-background="ow"] body{background:#02101c}
@media (min-width:761px){
  [data-background="ow"] .screen{inset:16px;border:2px solid var(--frame);box-shadow:0 0 0 17px #02101c}
  /* cards passing under the prompts sink into the dark, so the prompts stay readable */
  [data-background="ow"] .fade{display:block;top:18px;left:18px;right:18px;height:120px;z-index:5;background:linear-gradient(rgba(2,16,28,.88) 0,rgba(2,16,28,.7) 58px,transparent)}
  [data-background="ow"] .view-list .fade,[data-background="ow"] .ow-mapmode .fade{display:none}
  [data-background="ow"] .reticle{display:block;background:rgba(48,72,128,.34);box-shadow:0 0 3px rgba(48,72,128,.3)}
  [data-background="ow"] .reticle.h{left:18px;right:18px}
  [data-background="ow"] .reticle.v{top:18px;bottom:18px}
}
`,
  });

  // room for tall portrait cards and arrows about a card long, as in the game. k: link and seed length factor
  // (ky: vertical seed spread); lk, ls: extra length and stiffness for led-to links; c: repulsion; pad: gap between boxes
  ShipLog.part({
    key: "layout",
    name: "ow",
    setup(ctx) {
      const k = 1.55,
        ky = 1.75,
        lk = 1.15,
        ls = 1.6,
        c = 1.9,
        pad = 46;
      ctx.on("layout", () => {
        const S = ctx.SIM,
          L = S.link,
          seed = S.seed;
        Object.values(L).forEach((l) => (l.d *= k));
        L.led.d *= lk;
        L.led.s *= ls;
        Object.keys(S.charge).forEach((t) => (S.charge[t] *= c));
        S.pad += pad;
        S.flow *= k * lk;
        seed.rx *= k;
        seed.ry *= ky;
        seed.step *= k * lk;
        seed.stack *= ky;
        seed.led *= k * lk;
        seed.member *= k;
        seed.free *= k;
        Object.keys(seed.rad).forEach((t) => (seed.rad[t] += pad / 2));
      });
    },
  });

  // Outer Wilds rumored entry: a "?" card at the end of an arrow from a paper, for work that continues it and is not
  // published yet (rumors in _data/shiplog.yml). It always carries the "more to explore" mark.
  ShipLog.part({
    key: "discovery",
    name: "ow",
    css: `.owr .owr-q{flex:1;display:flex;align-items:center;justify-content:center;background:#05080d;font:600 104px/1 "Cabin",system-ui,sans-serif;color:color-mix(in srgb,var(--c) 72%,#05080d)}`,
    setup(ctx) {
      const e = ctx.esc,
        paper = (id) => ctx.data.PAPERS.find((p) => p.id === id);
      ctx.size.rumor = () => ({ w: 260, h: 212 });
      ctx.draw.rumor = (d) => {
        const r = d.data;
        return `<button class="n card owc owr" data-k="${ctx.key(d)}" data-t="${d.thread}" style="${ctx.colVars(
          d.thread
        )}" aria-label="Not published yet: ${e(r.short)}"><span class="owc-h hdr">${e(
          r.short
        )}</span><span class="owr-q" aria-hidden="true">?</span><span class="owc-m" aria-hidden="true">!</span>${ctx.star()}</button>`;
      };
      ctx.panel.register(
        "rumor",
        (d) =>
          `<div class="pcol"><h2 class="ptitle">${e(d.data.short)}</h2>${ctx.panel.facts([
            ...[].concat(d.data.text).map(e),
            ...ctx.panel.more(d.key),
          ])}</div>`,
        { label: "In progress" }
      );
      ctx.data.RUMORS.forEach((r) => {
        const p = paper(r.from);
        if (!p) return;
        ctx.addNode({ type: "rumor", id: r.id, thread: p.thread, data: { ...r, open: true } });
        ctx.addLink({ kind: "lq", s: "paper/" + r.from, t: "rumor/" + r.id });
      });
      ctx.SIM.link.lq = { d: 300, s: 0.12 };
    },
  });

  // Outer Wilds: every entry rests at about 60% brightness; the current one (under the reticle, hovered or open:
  // .ow-cur from the HUD part, else .sel/.focus/:hover) is full brightness with a steady bloom in its own colour.
  // No pulse and no dimming of the rest of the map, as in the game.
  ShipLog.part({
    key: "selection",
    name: "ow",
    css: `
[data-selection="ow"] #world .n{filter:brightness(.6) saturate(.9)}
[data-selection="ow"] #world .n.ow-cur,:root[data-selection="ow"]:not([data-extras="ow-hud"]) #world :is(.n.sel,.n.focus,.n:hover){filter:none;
  box-shadow:0 0 22px 3px color-mix(in srgb,var(--c,#e9ebe7) 45%,transparent),0 0 60px 10px color-mix(in srgb,var(--c,#e9ebe7) 16%,transparent)!important}
[data-selection="ow"] #world.dim .n:not(.near),[data-selection="ow"] #world.hdim .n:not(.near){opacity:1}
[data-selection="ow"] #world .n.sel:not(.ow-cur){box-shadow:none!important}
[data-selection="ow"] #world .n .owc-m{filter:brightness(1.5)}
[data-selection="ow"] #world .n:not(.ow-cur) .star{filter:brightness(1.45) saturate(.85)}`,
  });

  /* ow-hud: the Outer Wilds ship log around the map. The entry under the
     screen centre is the current one; E opens its facts in the game's text box (CRT on and off, new facts typed at
     60 characters a second); C switches to Map Mode, where the places are planets with their entries; Shift and Ctrl
     step the Zoom View. Desktop only: phones keep the core list and panel. */
  const OW_RM = matchMedia("(prefers-reduced-motion: reduce)");
  // each place's line colour; the drawings are in places.js
  const OW_TONES = { trento: "#a6dcc4", helsinki: "#f0f6f9", princeton: "#f7c27c", tuebingen: "#e3a084" };
  const OW_CHEV = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M0 .4 L11.6 6 L0 11.6 L4.2 6 Z"/></svg>`;
  const OWHUD = `
@media (min-width:761px){
[data-extras="ow-hud"] .hud{top:40px;left:56px;right:56px;gap:0;transition:top .3s}
[data-extras="ow-hud"] .hud .prompts,[data-extras="ow-hud"] .cue{display:none}
[data-extras="ow-hud"] #world .n:focus-visible{outline:none}
/* the list view (key L) keeps the core prompts, so Map Mode is one click away */
[data-extras="ow-hud"] .view-list .hud .prompts{display:flex}
.view-list :is(.ow-top,.ow-bot,.ow-map){display:none}
.ow-top{margin-left:auto;display:flex;align-items:center;gap:54px;transition:opacity .08s}
.ow-top.swap,.ow-bot.swap{opacity:0}
.owp,.owb{display:inline-flex;align-items:center;font-family:"Cabin",var(--hud);font-weight:500;white-space:nowrap;
  text-shadow:0 0 3px #02101c,0 0 9px rgba(2,16,28,.95),0 0 1px rgba(255,255,255,.4)}
.owp{gap:15px;font-size:19.5px;color:#d6d8dc}
.owk{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 6px;background:#4f5359;color:#c3c7cc;
  border:1px solid #686c73;border-radius:2px;font:600 15px/1 "Cabin",sans-serif;letter-spacing:0;text-shadow:none;box-shadow:0 0 7px rgba(0,0,0,.55)}
.owk.w{height:22px;font-size:10.5px;letter-spacing:.03em;padding:0 7px}
.owk + .owk{margin-left:30px}
button.owk:hover{background:#71757c;color:#fff}
.owp button:hover{color:#fff}
.ow-ghost .close{display:none}
.ow-bot{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:8;display:flex;flex-direction:column;align-items:center;gap:15px;transition:opacity .08s}
.ow-bot:not(:empty)::before{content:"";position:absolute;inset:-26px -90px -30px;z-index:-1;pointer-events:none;background:radial-gradient(closest-side,rgba(2,16,28,.86),rgba(2,16,28,.6) 60%,transparent)}
body.ow-mapmode .ow-bot::before{display:none}
.owb{gap:22px;font-size:21.5px;color:#e6e8eb}
.owb:hover{color:#fff}
.ow-bot .owb:nth-child(2){font-size:20px}

/* the text box: fixed height along the bottom of the frame, the card stays where it is above it */
[data-extras="ow-hud"] :is(#panel,.ow-ghost){position:fixed;left:40px;right:40px;bottom:38px;height:31vh;max-height:none;padding:0;z-index:6;
  background:linear-gradient(90deg,#08111c,#0f1824 22%,#0f1824 78%,#08111c);border:2px solid #6870b4;box-shadow:0 0 10px rgba(104,112,180,.22)}
[data-extras="ow-hud"] #panel.open{display:block;animation:ow-crt-on 70ms cubic-bezier(.2,.8,.3,1)}
[data-extras="ow-hud"] #panel .close{display:none}
.ow-ghost{display:block;animation:ow-crt-off 60ms cubic-bezier(.6,0,.9,.6) forwards;pointer-events:none}
@keyframes ow-power{0%{transform:scale(1,.004);filter:brightness(4)}45%{transform:scale(1,.92);filter:brightness(1.5)}100%{transform:none;filter:none}}
body.ow-power{animation:ow-power 240ms cubic-bezier(.2,.8,.3,1)}
@keyframes ow-crt-on{0%{transform:scale(1.035,.014);filter:brightness(3)}55%{transform:scale(1.025,.9);filter:brightness(1.35)}100%{transform:none;filter:none}}
@keyframes ow-crt-off{0%{transform:none}65%{transform:scale(1.03,.1);filter:brightness(1.8)}100%{transform:scale(1.05,0);filter:brightness(3)}}
[data-extras="ow-hud"] #panel .owf,.ow-ghost .owf,.owm-facts .owf{height:100%;overflow:auto;padding:14px 34px 16px 22px;scrollbar-width:none;border:0}
.owf::-webkit-scrollbar{display:none}
.owf .facts li{font:400 clamp(16px,2.55vh,26px)/1.28 "Space Mono",monospace;letter-spacing:.035em;color:#fff;margin:0 0 .45em;
  text-shadow:0 0 7px rgba(255,255,255,.38),0 0 1px rgba(255,255,255,.8)}
.owf .facts li::before{left:-22px;top:.64em;width:15px;height:2px;background:#6870b4}
.owf .facts li.ow-wait{visibility:hidden}
.owf .facts .more-ex{color:#f39a3d;text-shadow:0 0 8px rgba(243,154,61,.45)}
.owf .facts li:has(.more-ex)::before{background:#6870b4}
.owf .links{font-size:inherit;margin:0}
.owf p.foldbox{font-size:.84em;line-height:1.4;color:#c3c9d1;text-shadow:none;margin:.6em 0 .3em}
.owf pre.foldbox{font-size:.62em;line-height:1.45;letter-spacing:0;color:#c3c9d1;text-shadow:none}
/* everything clickable in the text is grey and underlined, and turns orange under the pointer */
.owf :is(a,.go.in,.lk){color:#aab3c2;font:inherit;text-shadow:0 0 6px rgba(170,179,194,.3);text-decoration:underline;text-decoration-color:rgba(170,179,194,.5);text-underline-offset:4px}
.owf .go.in .t{color:inherit;text-decoration:inherit}
.owf :is(a,.go.in,.lk):hover,.owf .go.in:hover .t,.owf .lk.on{color:#fdb973;text-decoration-color:rgba(253,185,115,.6)}
[data-extras="ow-hud"] #panel.ow-scrolls::after{content:"Scroll Text";position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);background:#0b131e;padding:0 10px;
  font:500 14px/24px "Cabin",sans-serif;color:#c3c7cc}

/* Map Mode: the places as planets on the crosshair line, a title bar, and the entries view */
#stage{transition:transform .5s cubic-bezier(.2,.75,.25,1),opacity .42s}
body.ow-mapmode #stage{transform:scale(.35);opacity:0;pointer-events:none}
.ow-map{position:fixed;inset:0;z-index:5;opacity:0;transform:scale(.6);pointer-events:none;color:#eef0f2;font-family:"Space Mono",monospace;
  transition:transform .5s cubic-bezier(.2,.75,.25,1),opacity .42s}
body.ow-mapmode .ow-map{opacity:1;transform:none;pointer-events:auto}
body.ow-mapmode .hud{top:54px}
body.ow-mapmode .ow-bot{bottom:58px}
.owm-bar{position:absolute;left:34px;right:34px;top:30px;height:78px;border:2px solid #6272b1;background:rgba(3,16,28,.92);display:flex;align-items:center;padding:0 38px}
.owm-name{font:700 42px/1 "Space Mono",monospace;color:#9ce5a7;letter-spacing:.01em;text-shadow:0 0 12px rgba(156,229,167,.5),0 0 2px rgba(156,229,167,.9)}
.owm-row{--gap:min(330px,calc((100vw - 300px) / (var(--n) - 1)));position:absolute;left:50%;top:50%;transform:translateX(calc((var(--n) - 1) * var(--gap) / -2));transition:transform .55s cubic-bezier(.45,0,.25,1)}
.owm-row{--rise:min(230px,26vh)}
.owm-pl{position:absolute;left:calc(var(--x) * var(--gap));top:calc(var(--y,0) * var(--rise));transform:translate(-50%,-50%);display:block;line-height:0;transition:filter .3s}
.owm-pl svg{display:block;overflow:visible}
.owm-pl .owm-new[hidden]{display:none}
.owm-img .owm-art{width:auto;height:86%}
.owm-art{filter:drop-shadow(0 0 3px color-mix(in srgb,var(--c) 55%,transparent))}
.owm-art .w{fill:none;stroke:var(--c);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.owm-art .d{fill:none;stroke:var(--c);stroke-width:.9;opacity:.55;stroke-linejoin:round}
.owm-art .g{fill:none;stroke:var(--c);stroke-width:1.2;opacity:.35}
.owm-art .r{fill:none;stroke:var(--c);stroke-width:1.1;opacity:.7;stroke-linejoin:round}
.owm-art .rim{fill:none;stroke:var(--c);stroke-width:1.5;opacity:.55}
.owm-art .halo{fill:var(--c);opacity:.06}
.owm-art .under{fill:var(--c);opacity:.05}
.owm-pl:not(.on){filter:brightness(.72)}
.owm-pl .owm-new{position:absolute;right:-6px;top:6px;width:24px;height:24px;border:2px solid #74a98a;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font:700 17px/1 "Space Mono",monospace;color:#86c39d;padding-top:5px}
.owm-pl .owm-ship{position:absolute;left:30px;top:30px;width:26px;height:26px;border:2px solid #f39a3d;border-radius:50%;box-shadow:0 0 8px rgba(243,154,61,.55)}
.owm-pl .owm-ship::after{content:"";position:absolute;left:7px;top:7px;width:8px;height:8px;background:#f6ad5f;border-radius:50%}
.owm-ent{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .25s}
body.ow-entries .owm-ent{opacity:1;pointer-events:auto}
body.ow-entries .owm-row{opacity:0;transition:transform .55s,opacity .25s}
.owm-list,.owm-photo,.owm-facts{position:absolute;border:2px solid #6272b1;background:#03111d}
.owm-list{left:34px;top:120px;right:calc(31% + 6px);bottom:calc(31vh + 50px);padding:34px 0 0;overflow:hidden}
.owm-photo{right:34px;top:120px;width:calc(31% - 40px);bottom:calc(31vh + 50px);display:flex;flex-direction:column}
.owm-img{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#05080d;position:relative;container-type:size}
.owm-sq{position:relative;overflow:hidden;width:min(100cqw,100cqh);aspect-ratio:1;display:flex;align-items:center;justify-content:center}
.owm-sq.wide{width:min(100cqw,calc(100cqh * 16 / 9));aspect-ratio:16/9}
.owm-sq :is(img:not(.crop),video){display:block;width:100%;height:100%;object-fit:contain}
.owm-img::after{content:"";position:absolute;inset:0;background:radial-gradient(75% 70% at 50% 50%,transparent 55%,rgba(0,0,0,.55))}
.owm-mark{flex:none;height:46px;border-top:2px solid #6272b1;display:flex;align-items:center;justify-content:center}
.owm-mark .owb{font-size:17px;gap:14px}
.owm-mark .owk{min-width:23px;height:23px;font-size:12px}
.owm-mark .owk.w{height:19px;font-size:9.5px}
.owm-facts{left:40px;right:40px;bottom:38px;height:31vh;border-color:#6870b4;background:linear-gradient(90deg,#08111c,#0f1824 22%,#0f1824 78%,#08111c)}
.owm-it{position:relative;display:block;width:100%;padding:5px 0 5px 70px;font:400 clamp(15px,2.4vh,24px)/1.3 "Space Mono",monospace;letter-spacing:.035em;
  color:#6a7076;opacity:var(--o,1);text-align:left}
.owm-it::before{content:"";position:absolute;left:0;top:50%;width:15px;height:2px;background:#6272b1}
.owm-it svg{position:absolute;left:28px;top:50%;width:22px;height:22px;margin-top:-11px;fill:#e59d4a;display:none;filter:drop-shadow(0 0 4px rgba(229,157,74,.5))}
.owm-it.on{color:#e6e9ec;text-shadow:0 0 6px rgba(255,255,255,.35)}
.owm-it.on svg{display:block}
.owm-it .star{position:static;font-size:.9em;margin-left:.4em;line-height:0}
}
@media (max-width:760px){.ow-top,.ow-bot,.ow-map,.ow-ghost{display:none}}`;

  function owHud(ctx) {
    if (matchMedia("(max-width:760px)").matches) return;
    const D = ctx.data,
      P = ctx.panel,
      esc = ctx.esc,
      root = ctx.root,
      $ = (s) => document.querySelector(s),
      body = document.body;
    const OW_HERE = (D.PLACES.find((p) => p.here) || D.PLACES[D.PLACES.length - 1]).id; // the ship's marker in Map Mode: where the work is now
    if (!OW_RM.matches && !Q.has("still")) {
      body.classList.add("ow-power");
      body.addEventListener("animationend", (e) => {
        if (e.target === body) body.classList.remove("ow-power");
      });
    }
    const store = (k, v) => {
      try {
        if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {
        return null;
      }
    };
    const opened = (k) => ctx.opened(k);
    const NEWEST = D.PAPERS.reduce((a, p) => (!a || p.date > a.date ? p : a), null);
    // "!" marks a paper added since the last visit, until it is opened; on a first visit, the newest paper
    const known = store("shiplog-known"),
      fresh = new Set(store("shiplog-new") || []);
    if (known)
      D.PAPERS.forEach((p) => {
        if (!known.includes(p.key)) fresh.add(p.key);
      });
    else if (NEWEST) fresh.add(NEWEST.key);
    store(
      "shiplog-known",
      D.PAPERS.map((p) => p.key)
    );
    store("shiplog-new", [...fresh]);
    const unread = (d) => d.type === "paper" && fresh.has(d.data.key) && !opened(d.key);
    const nearK = () => Math.max(0.5, (0.28 * innerHeight) / 246);

    /* ---- facts, written the way the game writes them ---- */
    const paperFacts = (d) => [`${esc(d.data.title)}.`, ...P.paperFacts(d.data)];
    const paper = (id) => D.PAPERS.find((p) => p.id === id);
    // a direction with a story names its papers there; without one, they are listed
    function threadFacts(d) {
      const t = d.data,
        ps = D.PAPERS.filter((p) => p.thread === t.id).sort((a, b) => a.date - b.date);
      return [
        ...P.threadFacts(t),
        !t.story && `Entries: ${ps.map((p, i) => P.ref("paper/" + p.id, p.short, i === ps.length - 1 ? "." : ",")).join(" ")}`,
        ...P.more(d.key),
      ].filter(Boolean);
    }
    const boxHTML = (fs) => `<div class="pcol owf">${P.facts(fs)}</div>`;
    P.register("paper", (d) => boxHTML(paperFacts(d)));
    P.register("thread", (d) => boxHTML(threadFacts(d)));
    P.register("rumor", (d) => boxHTML([...[].concat(d.data.text).map((x) => esc(x)), ...P.more(d.key)]));

    /* ---- camera: the screen centre is the reticle; moves ease in and out, zoom steps ease out ---- */
    let booting = true;
    ctx.camera.area = (a) => ({ ...a, cx: a.W / 2, cy: a.H / 2, w: a.W - 120, h: a.H - 200 });
    ctx.camera.focus = (d) => {
      const c = ctx.cam();
      if (!d) return booting ? null : c;
      return { x: d.x, y: d.y, k: c.k < nearK() * 0.75 ? nearK() : c.k };
    };
    // measured: a pan runs at a steady ~0.9 px/ms at 1080p, reaching speed in ~60 ms and stopping in ~160 ms; a zoom
    // step takes 330 ms and eases out
    const TA = 60,
      TD = 160,
      span = (s, t) => Math.hypot(t.x - s.x, t.y - s.y) * Math.min(s.k, t.k);
    const msFor = (s, t) => {
      const px = span(s, t);
      return px < 3 ? 330 : Math.max(260, Math.min(1600, px / ((0.9 * innerHeight) / 1080) + (TA + TD) / 2));
    };
    ctx.camera.ms = (ms, s, t) => (ms ? msFor(s, t) : ms);
    ctx.camera.ease = (u, s, t) => {
      if (span(s, t) < 3) return 1 - Math.pow(1 - u, 3);
      const T = msFor(s, t),
        tau = u * T,
        v = 1 / (T - (TA + TD) / 2);
      return tau < TA ? (0.5 * v * tau * tau) / TA : tau <= T - TD ? v * (tau - TA / 2) : 1 - (0.5 * v * (T - tau) * (T - tau)) / TD;
    };
    const fit = () => {
      const ns = ctx.nodes,
        a = ctx.area();
      const x0 = Math.min(...ns.map((d) => d.x - d.w / 2)),
        x1 = Math.max(...ns.map((d) => d.x + d.w / 2)),
        y0 = Math.min(...ns.map((d) => d.y - d.h / 2)),
        y1 = Math.max(...ns.map((d) => d.y + d.h / 2));
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, k: Math.min(a.w / (x1 - x0 + 60), a.h / (y1 - y0 + 50), 1.1) };
    };
    function zoomStep(dir) {
      const c = ctx.cam(),
        o = fit(),
        L = [o.k, Math.sqrt(o.k * nearK()), nearK()];
      const i = L.reduce((b, k, j) => (Math.abs(Math.log(k / c.k)) < Math.abs(Math.log(L[b] / c.k)) ? j : b), 0),
        j = Math.max(0, Math.min(2, i + dir));
      const d = cur && ctx.node(cur);
      if (j === i && Math.abs(Math.log(L[j] / c.k)) < 0.05) return;
      ctx.fly(j === 0 ? o : d && dir > 0 ? { x: d.x, y: d.y, k: L[j] } : { x: c.x, y: c.y, k: L[j] }, 330);
    }

    /* ---- the current entry: open, hovered, or under the reticle ---- */
    let cur = null,
      ptr = null;
    // only a pointer that really moves picks an entry; a card sliding under a resting pointer does not
    ctx.stage.addEventListener("pointermove", (e) => {
      if (!e.movementX && !e.movementY) return;
      const n = e.target.closest(".n"),
        k = n ? n.dataset.k : null;
      if (k !== ptr) {
        ptr = k;
        setCur();
      }
    });
    ctx.stage.addEventListener("pointerleave", () => {
      if (ptr) {
        ptr = null;
        setCur();
      }
    });
    function nearest() {
      const a = ctx.area(),
        k = ctx.cam().k;
      let best = null,
        bd = Infinity;
      ctx.nodes.forEach((d) => {
        const s = ctx.toScreen(d.x, d.y),
          r = Math.hypot(s.x - a.cx, s.y - a.cy);
        if (r < (Math.max(d.w, d.h) / 2) * k + 24 && r < bd) {
          bd = r;
          best = d.key;
        }
      });
      return best;
    }
    // the log opens with no current entry: the reticle picks one only once the visitor has moved or pressed something
    let awake = false;
    const wake = (e) => {
      if (awake || (e.type === "pointermove" && !e.movementX && !e.movementY)) return;
      awake = true;
      ["pointermove", "pointerdown", "keydown", "wheel"].forEach((t) => removeEventListener(t, wake, true));
      requestAnimationFrame(() => setCur());
    };
    ["pointermove", "pointerdown", "keydown", "wheel"].forEach((t) => addEventListener(t, wake, true));
    function setCur(force) {
      const s = ctx.state,
        k = mode === "rumor" ? s.sel || (ptr && ctx.node(ptr) ? ptr : null) || (awake ? nearest() : null) : null;
      if (k === cur && !force) return;
      cur = k;
      ctx.nodes.forEach((d) => d.el && d.el.classList.toggle("ow-cur", d.key === k));
      ctx.links.forEach((l) => l.el && l.el.classList.toggle("ow-hot", !!k && (l.s === k || l.t === k)));
      // only the current entry's clip plays; a clip that stops goes back to its resting frame
      ctx.nodes.forEach((d) => {
        const v = d.el && d.el.querySelector("video.clip");
        if (!v) return;
        if (d.key === k && !OW_RM.matches) v.play().catch(() => {});
        else if (!v.paused || v.currentTime > 0) {
          v.pause();
          v.load();
        }
      });
      prompts();
    }
    const marks = () => ctx.nodes.forEach((d) => d.el && d.el.classList.toggle("ow-unread", unread(d)));

    /* ---- prompts: label then key at the top right, key then label at the bottom centre ---- */
    const top = document.createElement("div");
    top.className = "ow-top";
    $(".hud").appendChild(top);
    const bot = document.createElement("div");
    bot.className = "ow-bot";
    body.appendChild(bot);
    const kb = (k, act) =>
      `<${act ? `button type="button" data-ow="${act}"` : "span"} class="owk${k.length > 1 ? " w" : ""}">${k}</${act ? "button" : "span"}>`;
    const tp = (label, act, keys) =>
      `<span class="owp"><button type="button" data-ow="${act}">${label}</button>${keys.map(([k, a]) => kb(k, a)).join("")}</span>`;
    const bp = (k, label, act) => `<button type="button" class="owb" data-ow="${act}">${kb(k)}<span>${label}</span></button>`;
    const zoomP = tp("Zoom View", "zin", [
      ["L Shift", "zin"],
      ["L Ctrl", "zout"],
    ]);
    let lastTop = "",
      lastBot = "";
    function prompts(swap) {
      const s = ctx.state,
        d = cur && ctx.node(cur);
      let t = "",
        b = "";
      if (mode === "rumor") {
        if (s.sel) t = tp("Find in Map Mode", "map", [["C", "map"]]) + zoomP;
        else {
          t = tp("Map Mode", "map", [["C", "map"]]) + zoomP + tp("Leave Ship Log", "leave", [["Q", "leave"]]);
          if (d)
            b =
              bp("E", d.type === "rumor" ? "View Rumored Entry" : "View Entry", "view") +
              (d.type === "paper" ? bp("Space", "Read Paper", "read") : "");
        }
      } else if (mode === "planets") {
        t = tp("Rumor Mode", "rumor", [["C", "rumor"]]) + tp("Leave Ship Log", "leave", [["Q", "leave"]]);
        b = bp("E", "View Entries", "entries");
      } else t = tp("Find In Rumor Mode", "find", [["C", "find"]]) + tp("Back to Map", "back", [["Q", "back"]]);
      if (t === lastTop && b === lastBot) return;
      lastTop = t;
      lastBot = b;
      const put = () => {
        top.innerHTML = t;
        bot.innerHTML = b;
        top.classList.remove("swap");
        bot.classList.remove("swap");
      };
      // a mode switch blanks the prompts for a moment, as in the game
      if (swap && !OW_RM.matches) {
        top.classList.add("swap");
        bot.classList.add("swap");
        setTimeout(put, 170);
      } else put();
    }

    /* ---- the text box: CRT on and off, new facts typed in ---- */
    let seen = new Set(store("shiplog-seen") || []),
      typing = null,
      lastSel = null,
      lastHTML = "";
    function crtOff(html) {
      if (OW_RM.matches || !html) return;
      const g = document.createElement("section");
      g.className = "ow-ghost";
      g.setAttribute("aria-hidden", "true");
      g.innerHTML = html;
      body.appendChild(g);
      g.addEventListener("animationend", () => g.remove());
      setTimeout(() => g.remove(), 3000);
    }
    function finish() {
      if (!typing) return;
      cancelAnimationFrame(typing.raf);
      typing.jobs.forEach((j) => {
        j.ns.forEach((n, i) => (n.nodeValue = j.full[i]));
        j.li.classList.remove("ow-wait");
      });
      typing = null;
      overflow();
    }
    function typeIn(Pn, key) {
      finish();
      if (OW_RM.matches || seen.has(key)) return;
      seen.add(key);
      store("shiplog-seen", [...seen]);
      const col = Pn.querySelector(".owf"),
        jobs = [...Pn.querySelectorAll(".owf .facts > li")]
          .filter((li) => !li.querySelector(".foldbox"))
          .map((li) => {
            const w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT),
              ns = [];
            let n;
            while ((n = w.nextNode())) ns.push(n);
            const full = ns.map((x) => x.nodeValue);
            ns.forEach((x) => (x.nodeValue = ""));
            li.classList.add("ow-wait");
            // 60 characters a second, as measured; a long fact speeds up so it never takes more than 1.2 s
            const len = full.join("").length;
            return { li, ns, full, len, rate: Math.max(60, len / 1.2) };
          });
      let j = 0,
        c = 0,
        carry = 0,
        t0 = performance.now();
      const step = (now) => {
        if (!typing) return;
        const job = jobs[j];
        job.li.classList.remove("ow-wait");
        carry += ((now - t0) / 1000) * job.rate;
        t0 = now;
        const add = Math.floor(carry);
        carry -= add;
        c = Math.min(job.len, c + add);
        let left = c;
        job.ns.forEach((n, i) => {
          const f = job.full[i],
            m = Math.min(f.length, left);
          n.nodeValue = f.slice(0, m);
          left -= m;
        });
        if (col) col.scrollTop = Math.max(col.scrollTop, job.li.offsetTop + job.li.offsetHeight - col.clientHeight + 16);
        if (c >= job.len) {
          j++;
          c = 0;
          carry = 0;
          if (j >= jobs.length) {
            typing = null;
            overflow();
            return;
          }
        }
        typing.raf = requestAnimationFrame(step);
      };
      typing = { jobs, raf: requestAnimationFrame(step) };
    }
    const overflow = () => {
      const Pn = $("#panel"),
        col = Pn.querySelector(".owf");
      Pn.classList.toggle("ow-scrolls", !!col && col.scrollHeight > col.clientHeight + 4);
    };
    // a press while text is still appearing only shows the rest of it; the click it makes does nothing else
    let skipped = false;
    addEventListener(
      "pointerdown",
      () => {
        skipped = !!typing;
        finish();
      },
      true
    );
    addEventListener(
      "click",
      (e) => {
        if (!skipped) return;
        skipped = false;
        e.stopPropagation();
        e.preventDefault();
      },
      true
    );
    document.addEventListener("shiplog-fold", () => overflow());

    ctx.on("highlight", () => {
      const Pn = $("#panel"),
        open = Pn.classList.contains("open"),
        sel = ctx.state.sel;
      if (sel !== lastSel) {
        const html = open ? Pn.innerHTML : "";
        if (lastSel) {
          finish();
          crtOff(lastHTML);
        }
        if (open && lastSel) {
          Pn.style.animation = "none";
          void Pn.offsetHeight;
          Pn.style.animation = "";
        }
        if (open && sel) typeIn(Pn, sel);
        lastSel = sel;
        lastHTML = html;
        overflow();
      }
      marks();
      setCur(true);
    });
    ctx.on("render", () => {
      marks();
      setCur(true);
    });
    ctx.on("camera", () => setCur());

    /* ---- Map Mode ---- */
    let mode = "rumor",
      planet = 0,
      entry = 0;
    const PL = D.PLACES,
      ix = (id) =>
        Math.max(
          0,
          PL.findIndex((p) => p.id === id)
        );
    // a place is a globe, as the planets are in the game: a dark disc lit from the upper left, its rim, and the place's
    // drawing seen through it, standing on a horizon that crosses the disc
    const planetSVG = (pl, scale = 1) => {
      const id = `owg-${pl.id}-${String(scale).replace(".", "")}`,
        s = 240 * scale;
      return `<svg class="owm-art" viewBox="0 0 240 240" width="${s}" height="${s}" style="--c:${
        OW_TONES[pl.id] || "#d0d4d8"
      }" aria-hidden="true"><defs>
<radialGradient id="${id}-l" cx=".34" cy=".3" r=".85"><stop offset="0" stop-color="var(--c)" stop-opacity=".16"/><stop offset=".55" stop-color="var(--c)" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
<clipPath id="${id}-c"><circle cx="120" cy="120" r="108"/></clipPath></defs>
<circle class="halo" cx="120" cy="120" r="116"/><circle cx="120" cy="120" r="108" fill="#03111d"/><circle cx="120" cy="120" r="108" fill="url(#${id}-l)"/>
<g clip-path="url(#${id}-c)"><rect class="under" x="0" y="155" width="240" height="85"/><g transform="translate(18 36) scale(.85)">${
        (ShipLog.places || {})[pl.id] || ""
      }</g><path class="g" d="M0 155 H240"/></g>
<circle class="rim" cx="120" cy="120" r="108"/></svg>`;
    };
    // places in sequence sit on the line; one that ran `alongside` others sits above it, between them
    const MAIN = PL.filter((p) => !p.alongside),
      at = (id) => MAIN.findIndex((p) => p.id === id);
    const spot = (pl) =>
      pl.alongside ? { x: pl.alongside.map(at).reduce((a, b) => a + b, 0) / pl.alongside.length, y: -1 } : { x: at(pl.id), y: 0 };
    const papersAt = (pl) => D.PAPERS.filter((p) => p.places.includes(pl.id)).sort((a, b) => a.date - b.date);
    const entriesOf = (pl) => [
      { key: "place/" + pl.id, name: pl.name, pl },
      ...papersAt(pl).map((p) => ({ key: "paper/" + p.id, name: p.short, p })),
    ];
    const placeOf = (k) => {
      const d = k && ctx.node(k);
      if (!d) return null;
      if (d.type === "paper") return d.data.places[0];
      if (d.type === "thread") {
        const ps = D.PAPERS.filter((p) => p.thread === d.data.id).sort((a, b) => b.date - a.date);
        return ps.length ? ps[0].places[0] : null;
      }
      return null;
    };

    const map = document.createElement("div");
    map.className = "ow-map";
    map.setAttribute("aria-label", "Map Mode");
    map.innerHTML = `<div class="owm-bar"><span class="owm-name"></span></div>
      <div class="owm-row">${PL.map(
        (pl, i) =>
          `<button type="button" class="owm-pl" data-pl="${i}" style="--x:${spot(pl).x};--y:${spot(pl).y}" aria-label="${esc(pl.name)}">${planetSVG(
            pl
          )}${pl.id === OW_HERE ? `<span class="owm-ship" title="The ship"></span>` : ""}<span class="owm-new" hidden>*</span></button>`
      ).join("")}</div>
      <div class="owm-ent"><div class="owm-list"></div><div class="owm-photo"><div class="owm-img"></div><div class="owm-mark"></div></div><div class="owm-facts"><div class="pcol owf"></div></div></div>`;
    body.appendChild(map);
    const row = map.querySelector(".owm-row");
    row.style.setProperty("--n", MAIN.length);
    function renderMap() {
      const pl = PL[planet];
      map.querySelector(".owm-name").textContent = pl.name;

      map.querySelectorAll(".owm-pl").forEach((b, i) => {
        b.classList.toggle("on", i === planet);
        b.querySelector(".owm-new").hidden = !entriesOf(PL[i]).some((e) => ctx.node(e.key) && ctx.node(e.key).data.open);
      });
      if (mode !== "entries") return;
      const es = entriesOf(pl),
        e = es[entry];
      map.querySelector(".owm-list").innerHTML = es
        .map(
          (x, i) =>
            `<button type="button" class="owm-it${i === entry ? " on" : ""}" data-en="${i}" style="--o:${
              i === entry ? 1 : Math.max(0.3, 1 - 0.17 * Math.abs(i - entry)).toFixed(2)
            }">${OW_CHEV}${esc(x.name)}${
              ctx.node(x.key) && ctx.node(x.key).data.open ? `<span class="star" aria-hidden="true">*</span>` : ""
            }</button>`
        )
        .join("");
      map.querySelector(".owm-img").innerHTML = e.p
        ? `<span class="owm-sq${e.p.clip ? " wide" : ""}">${ctx.fig(e.p, "Figure from " + e.p.short, true)}</span>`
        : planetSVG(pl, 1.15);
      const mv = map.querySelector(".owm-img video");
      if (mv && !OW_RM.matches) mv.play().catch(() => {});
      map.querySelector(".owm-mark").innerHTML = e.p ? bp("Space", "Read Paper", "read") : "";
      const fs = e.p ? paperFacts(ctx.node(e.key) || { key: e.key, data: e.p }) : [...pl.facts, ...P.more(e.key)];
      map.querySelector(".owm-facts .owf").innerHTML = P.facts(fs);
    }
    function setMode(m) {
      const was = mode;
      mode = m;
      body.classList.toggle("ow-mapmode", m !== "rumor");
      body.classList.toggle("ow-entries", m === "entries");
      renderMap();
      setCur(true);
      prompts(was === "rumor" || m === "rumor");
    }
    // Map Mode, or "Find in Map Mode" for an entry: its planet, with the entry picked in the list
    function enterMap(k) {
      const find = !!ctx.state.sel,
        at = placeOf(k);
      if (ctx.state.sel) ctx.select(null);
      planet = ix(at || OW_HERE);
      const es = entriesOf(PL[planet]),
        i = es.findIndex((e) => e.key === k);
      entry = i >= 0 ? i : 0;
      setMode(find && at ? "entries" : "planets");
    }
    // "Find In Rumor Mode": back on the map with that entry under the reticle
    function findInRumor() {
      const e = entriesOf(PL[planet])[entry],
        d = e && ctx.node(e.key);
      if (d) ctx.fly({ x: d.x, y: d.y, k: nearK() }, 0);
      setMode("rumor");
    }
    const read = (k) => {
      const d = k && ctx.node(k);
      if (!d) return;
      if (d.type === "paper") {
        const u = d.data.pdf || (d.data.links[0] || [])[1];
        if (u) window.open(u, "_blank", "noopener");
      }
    };
    const act = (a) => {
      if (a === "map") return enterMap(ctx.state.sel || cur);
      if (a === "zin" || a === "zout") return zoomStep(a === "zin" ? 1 : -1);
      if (a === "leave") return $("[data-leave]").click();
      if (a === "view") return cur && ctx.select(cur);
      if (a === "read") return read(mode === "rumor" ? ctx.state.sel || cur : entriesOf(PL[planet])[entry].key);
      if (a === "rumor") return setMode("rumor");
      if (a === "entries") {
        entry = 0;
        return setMode("entries");
      }
      if (a === "find") return findInRumor();
      if (a === "back") return setMode("planets");
    };
    // a named entry in the Map Mode facts: pick it in the list, or find it in Rumor Mode
    map.addEventListener("click", (ev) => {
      const g = ev.target.closest("[data-go]");
      if (!g) return;
      ev.stopPropagation();
      const i = entriesOf(PL[planet]).findIndex((x) => x.key === g.dataset.go);
      if (i >= 0) {
        entry = i;
        renderMap();
      } else {
        const d = ctx.node(g.dataset.go);
        if (d) {
          ctx.fly({ x: d.x, y: d.y, k: nearK() }, 0);
          setMode("rumor");
        }
      }
    });
    document.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-ow],[data-pl],[data-en]");
      if (!b) return;
      if (b.dataset.ow) return act(b.dataset.ow);
      if (b.dataset.pl) {
        const i = +b.dataset.pl;
        if (i === planet) act("entries");
        else {
          planet = i;
          renderMap();
        }
        return;
      }
      if (b.dataset.en) {
        entry = +b.dataset.en;
        renderMap();
      }
    });

    /* ---- keys: C map, E view, Space read, Shift/Ctrl zoom; arrows close the box first, as moving does in the game ---- */
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.target.closest?.("input,textarea,select") || e.metaKey || e.altKey || state() !== "map") return;
        finish();
        ptr = null;
        const k = e.key,
          kl = k.toLowerCase(),
          stop = () => {
            e.preventDefault();
            e.stopPropagation();
          };
        if (mode !== "rumor") {
          stop();
          if (mode === "planets") {
            if (k === "ArrowLeft" || k === "ArrowRight") {
              planet = Math.max(0, Math.min(PL.length - 1, planet + (k === "ArrowLeft" ? -1 : 1)));
              renderMap();
            } else if (kl === "e" || k === "Enter") act("entries");
            else if (kl === "c" || k === "Escape") act("rumor");
            else if (kl === "q") act("leave");
          } else {
            const n = entriesOf(PL[planet]).length;
            if (k === "ArrowUp" || k === "ArrowDown") {
              entry = Math.max(0, Math.min(n - 1, entry + (k === "ArrowUp" ? -1 : 1)));
              renderMap();
            } else if (kl === "c") act("find");
            else if (kl === "q" || k === "Escape" || k === "Backspace") act("back");
            else if (k === " ") act("read");
          }
          return;
        }
        if (k === "Shift") return zoomStep(1);
        if (k === "Control") {
          e.preventDefault();
          return zoomStep(-1);
        }
        if (e.ctrlKey) return;
        if (kl === "c") {
          stop();
          return act("map");
        }
        if ((kl === "e" || k === "Enter") && !ctx.state.sel) {
          stop();
          return act("view");
        }
        if (k === "Enter") return stop();
        if (k === " ") {
          stop();
          return act("read");
        }
        if (k.startsWith("Arrow")) {
          const from = ctx.state.sel || cur;
          if (ctx.state.sel) ctx.select(null);
          const el = from && ctx.node(from) && ctx.node(from).el;
          if (el && document.activeElement !== el) el.focus({ preventScroll: true });
        }
      },
      true
    );
    const state = () => ctx.state.view;

    /* ---- opening the log: the whole map in view, unless the address names an entry ---- */
    const start = () => {
      booting = false;
      if (!ctx.state.sel && ctx.state.view === "map") ctx.fly(fit(), 0);
      setCur(true);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 40));
    prompts();
  }
  ShipLog.part({ key: "extras", name: "ow-hud", css: OWHUD, setup: owHud });

  // Phones: the same map, moved with a finger and pinched to zoom. There is no reticle, so every entry is lit and the one
  // tapped glows; it opens near the current work, and the entry's text rises from the bottom in the game's text box.
  ShipLog.part({
    key: "phone",
    name: "ow",
    css: `
@media (max-width:760px){
[data-selection="ow"] #world .n{filter:none}
[data-selection="ow"] #world .n.sel{box-shadow:0 0 18px 3px color-mix(in srgb,var(--c,#e9ebe7) 50%,transparent),0 0 44px 8px color-mix(in srgb,var(--c,#e9ebe7) 18%,transparent)!important}
.hud{background:rgba(2,16,28,.9);border-color:#6272b1;font-family:"Cabin",var(--hud)}
.view-list .hud{background:var(--bg)}
#panel{top:auto;left:8px;right:8px;bottom:8px;height:46vh;background:linear-gradient(90deg,#08111c,#0f1824 22%,#0f1824 78%,#08111c);
  border:2px solid #6870b4;box-shadow:0 0 10px rgba(104,112,180,.22);color:#fff}
#panel.open{animation:ow-phone-on 90ms cubic-bezier(.2,.8,.3,1)}
body.panel-open{overflow:visible}
#panel .pcol{padding:14px 16px 18px}
#panel .ptitle{font:700 18px/1.25 "Space Mono",monospace;color:#9ce5a7;margin:0 64px 10px 0}
#panel .facts li{font:400 14px/1.45 "Space Mono",monospace;letter-spacing:.02em;color:#fff;text-shadow:0 0 6px rgba(255,255,255,.3)}
#panel :is(a,.go.in,.lk){color:#aab3c2;text-decoration-color:rgba(170,179,194,.5)}
#panel .more-ex{color:#f39a3d}
#panel .close{left:auto;right:12px;top:12px;font:500 14px/1 "Cabin",sans-serif;color:#c3c7cc}
@keyframes ow-phone-on{0%{transform:scale(1.02,.03);filter:brightness(2.5)}100%{transform:none;filter:none}}
}`,
    setup(ctx) {
      if (!matchMedia("(max-width:760px)").matches) return;
      // phones have no Map Mode: the places are listed in List Mode and left off the map
      const places = () => (document.body.classList.contains("view-list") ? ctx.showType("place") : ctx.hideType("place"));
      let was = null;
      new MutationObserver(() => {
        const v = document.body.classList.contains("view-list");
        if (v !== was) {
          was = v;
          places();
        }
      }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
      was = document.body.classList.contains("view-list");
      places();
      if (ctx.state.sel) return;
      // once the springs have settled, start on the current direction at a readable size
      setTimeout(() => {
        const a = ctx.node("thread/agentic"),
          b = ctx.node("paper/gentamp") || a;
        if (a && !ctx.state.sel) ctx.fly({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, k: 0.5 }, 0);
      }, 900);
    },
  });
})();
