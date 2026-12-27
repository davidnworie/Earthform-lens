/* ===== Round of fixes from user testing (Dec 2026) =====
   1. Tool tabs grouped by purpose, each with a one-line description.
   2. The map shows only the open tool's results unless "Keep results from other tools" is ticked.
*/

/* ---------- 1. tool tabs grouped by purpose ---------- */
const XTGROUPS = [
  ["Overview", ["interp"]],
  ["Along the river", ["profile", "reaches", "width", "tribs"]],
  ["Valley and basin", ["catchment", "network", "floodplain"]],
  ["Deltas and fans", ["delta", "dnet"]],
  ["Process and change", ["sediment", "time"]],
  ["Compare and export", ["compare", "figures", "data"]]
];
const XTHELP = {
  interp: "Plain-language summary of the river and what the measurements suggest",
  profile: "Elevation and slope from source to mouth; concavity, steepness, knickpoints",
  reaches: "Reach-by-reach sinuosity, meander wavelength and amplitude, bend radius",
  width: "Channel width measured across the mapped water, with threads and bars",
  tribs: "Tributaries along the river: where they join and how large they are",
  catchment: "Basin area, relief and hypsometry upstream of the mouth or an outlet you pick",
  network: "Drainage network from the terrain, with Strahler stream order",
  floodplain: "Floodplain and valley width at cross-sections, and a quick-look flood extent",
  delta: "Delta mouths, apex and bifurcations at the river's end",
  dnet: "Distributary channel network of a delta or fan: order, angles, normalised widths",
  sediment: "Rule-based source, transfer and storage zones along the river",
  time: "Channel change between dated images or outlines",
  compare: "Compare rivers or reaches side by side on the same scale",
  figures: "Compose multi-panel, journal-ready figures",
  data: "Downloads, data sources, project save and self-tests"
};
function groupXTabs(){
  const bar = $("xTabs"); if (!bar || bar.classList.contains("grp")) return;
  const btn = k => bar.querySelector(`button[data-xt="${k}"]`), used = new Set();
  const frag = document.createDocumentFragment();
  for (const [label, keys] of XTGROUPS){
    const bs = keys.map(btn).filter(Boolean); if (!bs.length) continue;
    const g = document.createElement("div"); g.className = "xtg"; g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
    g.innerHTML = `<b>${esc(label)}</b><div class="xtgb"></div>`;
    for (const b of bs){ used.add(b); if (XTHELP[b.dataset.xt]) b.title = XTHELP[b.dataset.xt]; g.lastChild.appendChild(b); }
    frag.appendChild(g);
  }
  // any tab not listed above keeps working, in an "Other" group
  const rest = [...bar.querySelectorAll("button[data-xt]")].filter(b => !used.has(b));
  if (rest.length){ const g = document.createElement("div"); g.className = "xtg"; g.innerHTML = `<b>Other</b><div class="xtgb"></div>`; rest.forEach(b => g.lastChild.appendChild(b)); frag.appendChild(g); }
  bar.innerHTML = ""; bar.appendChild(frag); bar.classList.add("grp");
  // a line under the groups says what the open tool does
  if (!$("xTabHelp")){ const h = document.createElement("div"); h.id = "xTabHelp"; h.className = "xtabhelp"; bar.after(h); }
  syncTabHelp();
}
function syncTabHelp(){ const h = $("xTabHelp"); if (h) h.textContent = XTHELP[XR.tab] || ""; }
{ const _sx = showXTab; showXTab = function(k){ _sx(k); syncTabHelp(); }; }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", groupXTabs); else groupXTabs();

/* ---------- 2. results from other tools stay off the map unless asked for ---------- */
if (XR.lay.keepOthers === undefined) XR.lay.keepOthers = false;
LAYDEF.push(["keepOthers", "Keep results from other tools on the map (catchment, drainage network, channel network)"]);
const TOOLMAP = {basin: ["catchment", "network"], dnet: ["dnet", "delta"]};
const toolShown = kind => XR.lay.keepOthers === true || TOOLMAP[kind].includes(XR.tab);
{ const _db = drawBasinOnMap; drawBasinOnMap = function(ctx, M, w, h){ if (!toolShown("basin")) return; return _db(ctx, M, w, h); }; }
{ const _dn = drawNet; drawNet = function(ctx, M){ if (!toolShown("dnet")) return; return _dn(ctx, M); }; }
{ const _dl = dnMapLegend; dnMapLegend = function(ctx, w, h){ if (!toolShown("dnet")) return; return _dl(ctx, w, h); }; }
