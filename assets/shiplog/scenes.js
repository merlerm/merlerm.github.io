/* Drawn pictures for the research-direction cards, square (256x256) like the picture area of those cards, in the
   palette of the paper clips. Each is still at
   rest and moves only while its entry is current (.ow-cur). */
(() => {
  const css = `
.scene{display:block;width:100%;height:100%;background:#f1e8d6}
.scene svg{display:block;width:100%;height:100%}
.scene .l{fill:none;stroke:#25324a;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.scene .m{fill:none;stroke:#8f949b;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.scene .a{fill:none;stroke:#e8762c;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.scene .g{fill:none;stroke:#2f9e6b;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.scene .r{fill:none;stroke:#c0392b;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.scene .fl{fill:#25324a} .scene .fm{fill:#8f949b} .scene .fa{fill:#e8762c} .scene .fp{fill:#27364f} .scene .fw{fill:#faf5ea;stroke:#25324a;stroke-width:2.2} .scene .fb{fill:#b9c3cf}
@media (prefers-reduced-motion:no-preference){
.ow-cur .scene .st{animation:sc-st 4.8s linear infinite;animation-delay:calc(var(--i,0) * 1.2s)}
.ow-cur .scene .bug{animation:sc-bug 6s linear infinite}
.ow-cur .scene .ok{animation:sc-ok 6s linear infinite}
.ow-cur .scene .no{animation:sc-no 6s linear infinite}
}
@keyframes sc-st{0%,100%{stroke:var(--st,#8f949b)}8%,30%{stroke:#e8762c}}
.scene .l.st{--st:#25324a}
@keyframes sc-bug{0%,45%{fill:#e25545}55%,100%{fill:#e8762c}}
@keyframes sc-ok{0%,60%{opacity:.25}70%,100%{opacity:1}}
@keyframes sc-no{0%,10%{opacity:.25}20%,45%{opacity:1}55%,100%{opacity:.25}}`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);
  const svg = (body) => `<span class="fig scene"><svg viewBox="0 0 256 256" aria-hidden="true">${body}</svg></span>`;
  const bars = (x, y, ws, cls = "fm", h = 4, gap = 11) =>
    ws.map((w, i) => `<rect class="${cls}" x="${x}" y="${y + i * gap}" width="${w}" height="${h}" rx="2"/>`).join("");

  ShipLog.scenes = {
    // a program is written, run and checked; a failed check sends it back to be fixed
    "area-programs":
      svg(`<g transform="translate(22.4 -6.8) scale(1.3)"><rect class="fp" x="22" y="16" width="118" height="112" rx="6"/><rect class="fa" x="34" y="30" width="46" height="5" rx="2"/>${bars(
        34,
        44,
        [84, 60, 92, 48],
        "fb",
        5,
        13
      )}
      <rect class="fa bug" x="34" y="96" width="72" height="5" rx="2"/><rect class="fb" x="34" y="109" width="52" height="5" rx="2"/></g>
      <path class="l" d="M88 170 V192 m-7 -8 l7 8 l7 -8"/><g class="ok"><circle class="g" cx="88" cy="220" r="19"/><path class="g" d="M78 220 l7 8 l13 -15"/></g>
      <path class="l" d="M168 194 V172 m-7 8 l7 -8 l7 8"/><g class="no" style="opacity:.25"><circle class="r" cx="168" cy="220" r="19"/><path class="r" d="M160 212 l16 16 m0 -16 l-16 16"/></g>`),
    // a model looks at a scene and turns it into a sequence of actions
    "area-vlm":
      svg(`<g transform="translate(68.6 -19) scale(1.1)"><rect class="fw" x="12" y="30" width="84" height="84" rx="4"/><path class="l" d="M20 98 H88"/><rect class="fl" x="26" y="78" width="20" height="20"/><rect class="fa" x="26" y="58" width="20" height="20"/><rect class="fm" x="60" y="78" width="20" height="20"/></g>
      <g transform="translate(-2 72)"><path class="l" d="M106 72 Q130 46 154 72 Q130 98 106 72 Z"/><circle class="fa" cx="130" cy="72" r="8"/></g>
      <rect class="m st" style="--i:0" x="13" y="196" width="70" height="30" rx="5"/><rect class="m st" style="--i:1" x="93" y="196" width="70" height="30" rx="5"/><rect class="m st" style="--i:2" x="173" y="196" width="70" height="30" rx="5"/>
      <path class="l" d="M28 211 H68 m-7 -6 l7 6 l-7 6 M108 211 H148 m-7 -6 l7 6 l-7 6 M188 211 H228 m-7 -6 l7 6 l-7 6"/>`),
    // an agent at a terminal writes a program for a robot arm, and what the arm does comes back to it
    "area-agentic":
      svg(`<g transform="translate(56.7 -17.9) scale(1.15)"><rect class="fp" x="14" y="26" width="96" height="92" rx="6"/><path class="a" d="M26 44 l10 8 l-10 8"/><rect class="fa" x="42" y="57" width="18" height="4" rx="2"/>${bars(
        26,
        76,
        [70, 48, 62],
        "fb",
        5,
        13
      )}</g>
      <path class="l st" style="--i:0" d="M104 126 V152 m-7 -8 l7 8 l7 -8"/><path class="l st" style="--i:1" d="M152 152 V126 m-7 8 l7 -8 l7 8"/>
      <g transform="translate(-103.2 108.3) scale(1.15)"><path class="l" d="M158 118 H244"/><rect class="fl" x="166" y="104" width="26" height="14" rx="2"/><path class="l" style="stroke-width:5" d="M179 104 L190 62 L222 50"/><circle class="fw" cx="179" cy="104" r="5"/><circle class="fw" cx="190" cy="62" r="5"/>
      <path class="l" d="M222 50 v12 m-9 0 h18 m-18 0 v10 m18 -10 v10"/><rect class="fa" x="214" y="100" width="18" height="18"/></g>`),
  };
})();
