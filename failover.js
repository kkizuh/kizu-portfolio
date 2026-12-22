// Independent deterministic browser model. Requests precede probes on each tick.
(() => {
  "use strict";
  const IDs = ["A", "B"];
  const name = id => id ? "AZ-" + id : "no eligible zone";
  const zone = () => ({ up: true, misses: 0 });
  function initial() {
    return { time: 0, success: 0, last: null, route: "A", zones: { A: zone(), B: zone() },
      events: [{ time: 0, text: "Router initialized: AZ-A active, AZ-B on standby." }] };
  }
  function log(s, text) {
    s.events.unshift({time:s.time, text});
    if (s.events.length > 12) s.events.pop();
  }
  function toggle(s, id) {
    const z = s.zones[id];
    z.up = !z.up;
    log(s, name(id) + (z.up ? " restored" : " taken offline") + ". Routing updates after probes.");
  }
  function tick(s) {
    s.time++;
    const ok = Boolean(s.route && s.zones[s.route].up);
    s.success += Number(ok);
    if (!s.last || ok !== s.last.ok || s.route !== s.last.route)
      log(s, ok ? "Request served by " + name(s.route) + "."
        : "Request failed: " + (s.route ? name(s.route) + " is offline." : "no eligible zone."));
    s.last = { ok, route: s.route };
    for (const id of IDs) {
      const z = s.zones[id], before = z.misses;
      z.misses = z.up ? 0 : Math.min(z.misses + 1, 2);
      if (z.misses === before) continue;
      log(s, name(id) + (z.misses === 0 ? ": probe succeeded; eligible." : z.misses === 1 ? ": first probe missed." : ": second miss; ineligible."));
    }
    const prev = s.route;
    if (!prev || s.zones[prev].misses === 2)
      s.route = IDs.find(id => s.zones[id].misses < 2) || null;
    if (s.route !== prev)
      log(s, s.route ? "Routing switched to " + name(s.route) + " for the next request." : "No eligible zone remains.");
  }
  function advance(s, count) {
    for (let i=0; i<count; i++) tick(s);
  }
  function example() {
    const s = initial();
    advance(s,3); toggle(s,"A"); advance(s,5);
    return s;
  }
  if (typeof module !== "undefined" && module.exports)
    module.exports = { initial, toggle, advance, example };
  if (typeof document === "undefined") return;
  const $ = id => document.getElementById(id);
  const el = $("fo-widget");
  if (!el) return;
  let s = initial();
  function draw(announce = false) {
    const pct = s.time ? (100*s.success/s.time).toFixed(1) + "%" : "No samples";
    $("fo-clock").textContent = "t + " + s.time + " s";
    $("fo-route").textContent = s.route ? "Routing to " + name(s.route) : "No eligible route";
    for (const id of IDs) {
      const z = s.zones[id], node = $("fo-" + id);
      node.dataset.active = String(s.route === id);
      node.dataset.up = String(z.up);
      const status = z.misses === 2 ? "Ineligible" : z.misses === 1 ? "1/2 probes missed" : "Eligible";
      node.querySelector(".fo-role").textContent = s.route === id ? "Active route" : z.misses === 2 ? "Out of rotation" : "Standby";
      node.querySelector(".fo-detail").textContent = (z.up ? "Online" : "Offline") + " · " + status;
      node.querySelector("button").textContent = (z.up ? "Fail " : "Restore ") + name(id);
    }
    $("fo-availability").textContent = pct; $("fo-count").textContent = s.success + " / " + s.time;
    $("fo-last").textContent = s.last ? (s.last.ok ? "OK" : "Failed") + " · " + (s.last.route ? name(s.last.route) : "no route") : "Not sent";
    const list = s.events.map(e => {
      const li = document.createElement("li"), t = document.createElement("span");
      t.textContent = "T+" + String(e.time).padStart(2,"0") + "s";
      li.append(t,document.createTextNode(e.text)); return li;
    });
    $("fo-events").replaceChildren(...list);
    if (announce) $("fo-announcement").textContent = "Time " + s.time + " seconds. " + s.events[0].text + " Successful requests: " + s.success + " of " + s.time + ".";
  }
  el.querySelectorAll("[data-zone]").forEach(b => b.addEventListener("click", () => {toggle(s,b.dataset.zone);draw(true)}));
  el.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", () => {advance(s,Number(b.dataset.step));draw(true)}));
  $("fo-example").onclick = () => { s=example(); draw(true) };
  $("fo-reset").onclick = () => { s=initial(); draw(true) };
  draw(); el.hidden = false;
})();
