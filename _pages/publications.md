---
layout: page
permalink: /publications/
title: publications
description:
nav: true
nav_order: 2
---

<!-- _pages/publications.md -->

<!-- Bibsearch Feature -->

<!-- { % include bib_search.liquid %} -->

<!-- A small door into /shiplog/, in the ship log's own look: the Hearthian Wink emoticon from Outer Wilds (Mobius Digital, a Steam
     emoticon, 18 px pixel art shown at twice its size), one line, the game's key prompt. -->
<style>
.shiplog-wrap{margin:0 0 1.6rem}
.shiplog-door{display:flex;align-items:center;gap:16px;padding:10px 16px;background:#02101c;border:1px solid #6272b1;
  color:#c9cfdb;font:400 .85rem/1.45 "Space Mono",ui-monospace,monospace;text-decoration:none!important;transition:border-color .2s,box-shadow .2s}
.shiplog-door:hover{border-color:#9aa6e0;box-shadow:0 0 10px rgba(98,114,177,.45)}
.shiplog-door .emote{flex:none;width:36px;height:36px;margin:0 6px;image-rendering:pixelated}
/* the site colours links; the banner keeps its own colours */
.shiplog-door .t{flex:1;color:#c9cfdb!important}
.shiplog-door b{color:#9ce5a7!important;font-weight:700;margin-right:.5em}
.shiplog-door .k{flex:none;white-space:nowrap;color:#e6e9ec!important;font-family:system-ui,sans-serif}
.shiplog-door .k i{display:inline-block;min-width:20px;margin-right:6px;padding:0 4px;border-radius:3px;background:#5d6470;color:#eef0f3;
  font-style:normal;font-size:.75rem;text-align:center;line-height:20px}
@media (max-width:576px){.shiplog-door .k{display:none}}
</style>
<div class="shiplog-wrap" markdown="0"><a class="shiplog-door" href="{{ '/shiplog/' | relative_url }}"><img class="emote" src="{{ '/assets/shiplog/hearthian-wink.png' | relative_url }}" width="36" height="36" alt="" title="Hearthian Wink, an emoticon from Outer Wilds by Mobius Digital"><span class="t"><b>Ship Log</b>Explore how my papers connect in a ship log inspired by Outer Wilds.</span><span class="k"><i>E</i>Access Ship Log</span></a></div>

<div class="publications">

{% bibliography %}

<p><em>* Denotes equal contribution</em></p>

</div>
