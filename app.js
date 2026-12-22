"use strict";
const $ = (id) => document.getElementById(id);
const email = $("email").textContent;
let phase = "healthy";

// Only predefined commands run. User input is always inserted as text.
const commands = new Map([
  ["help", () => [...commands.keys()].join("  ·  ")],
  ["whoami", () => "Kristian Kogotkov / Cloud Operations Engineer"],
  [
    "about",
    () =>
      "Cloud Operations Engineer at T1 Cloud. I investigate compute, network and storage incidents and automate routine checks.",
  ],
  [
    "experience",
    () =>
      "T1 Cloud\nDec 2026 – present   Cloud Operations Engineer\nApr – Oct 2025       Senior Shift Engineer\nSep 2024 – Apr 2025  Technical Support Engineer\nMar – Aug 2024       Junior Technical Support Engineer",
  ],
  [
    "skills",
    () =>
      "OpenStack · Linux · Ceph · VMware · Python · Bash · Grafana · Zabbix\nLabs: K3s · Ansible · perf · bpftrace\nLearning: GitLab CI · Terraform · Prometheus",
  ],
  [
    "incidents",
    () =>
      "01  VM reachability and fault isolation\n02  OpenStack resource lookup automation\n03  VPN routing and NAT\nRun outage to simulate a failure.",
  ],
  ["runbook", () => "VM unreachable: check instance state and console logs; inspect port status and network reachability; compare volume state. Escalate with timestamps and observed symptoms."],
  ["contact", () => email + "  ·  t.me/rootkiz"],
  ["sudo hire-me", () => "Access granted. Send the role and team details to " + email],
  [
    "kubectl get nodes",
    () =>
      "[SIM] Nodes (independent of service endpoints)\nNAME           STATUS     ROLE\n" +
      ["control-01", "worker-01", "worker-02"]
        .map(
          (node, i) =>
            node.padEnd(15) +
            "Ready      " +
            (i ? "worker" : "control-plane"),
        )
        .join("\n"),
  ],
  ["kubectl get pods", () => "[SIM] " + (phase === "healthy" ? "3/3 ready" : "0/3 ready; no service endpoints")],
  [
    "uptime",
    () =>
      phase === "healthy" ? "[SIM] 3/3 endpoints ready" : "Demo cluster unavailable",
  ],
  [
    "outage",
    () => {
      simulate();
      return "See Reliability sandbox for recovery status.";
    },
  ],
  [
    "clear",
    () => {
      $("log").replaceChildren();
    },
  ],
]);
function write(text, type = "") {
  const line = document.createElement("div");
  line.className = type;
  line.textContent = text;
  $("log").append(line);
  if ($("log").childElementCount > 80) $("log").firstChild.remove();
  $("screen").scrollTop = $("screen").scrollHeight;
}
function run(raw) {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!key) return;
  write(key, "prompt");
  const result = commands.has(key) ? commands.get(key)() : "Unknown command. Try help.";
  if (result) write(result);
}
["whoami", "kubectl get pods", "uptime"].forEach(run);
$("shell").onsubmit = (event) => {
  event.preventDefault();
  run($("cmd").value);
  $("cmd").value = "";
};
document.querySelectorAll("[data-cmd]").forEach((button) => {
  button.onclick = () => {
    run(button.dataset.cmd);
    $("cmd").focus({ preventScroll: true });
  };
});
function expand(active) {
  $("terminal").classList.toggle("expanded", active);
  $("expand").setAttribute("aria-pressed", active);
  $("expand").setAttribute("aria-label", active ? "Collapse terminal" : "Expand terminal");
  if (active) $("cmd").focus({ preventScroll: true });
  else $("expand").focus({ preventScroll: true });
}
$("expand").onclick = () => expand(!$("terminal").classList.contains("expanded"));
function menu(open) {
  $("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
}
$("menu").onclick = () => menu(!$("nav").classList.contains("open"));
$("nav").onclick = () => menu(false);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if ($("nav").classList.contains("open")) { menu(false); $("menu").focus(); }
    if ($("terminal").classList.contains("expanded")) expand(false);
  }
});

// Illustrative series, never attributed to the employer. Keep the samples
// stable between renders so that a redraw does not create fictitious spikes.
const metrics = [
  [
    "Latency · p95",
    "42",
    "ms",
    "SIM",
    "#00ff94",
    [
      84, 81, 86, 74, 78, 68, 71, 68, 60, 67, 61, 58, 56, 66, 49, 47, 51, 46, 38, 44, 41, 33, 38, 31, 34, 25,
      30, 26,
    ],
  ],
  [
    "Latency · mean",
    "18.4",
    "ms",
    "SIM",
    "#62bbff",
    [
      89, 83, 86, 72, 72, 72, 63, 69, 67, 75, 60, 61, 49, 51, 50, 53, 40, 45, 43, 38, 32, 36, 37, 29, 30, 33,
      27, 25,
    ],
  ],
  [
    "Successful requests",
    "240",
    "req/s",
    "SIM",
    "#b69aff",
    [
      10, 10, 14, 19, 19, 21, 24, 24, 29, 30, 34, 39, 39, 45, 46, 46, 53, 57, 60, 60, 64, 69, 71, 78, 78, 82,
      86, 90,
    ],
  ],
  [
    "CPU usage",
    "38",
    "%",
    "SIM",
    "#ffb800",
    [
      11, 21, 19, 26, 32, 26, 31, 35, 34, 44, 49, 42, 47, 55, 50, 58, 59, 64, 60, 67, 75, 70, 78, 75, 81, 88,
      84, 91,
    ],
  ],
];
const charts = metrics.map(([label, value, unit, delta, color, points], i) => {
  const panel = document.createElement("article");
  panel.style.setProperty("--series", color);
  panel.innerHTML = `<h3>${label}</h3><div class="value"><strong>${value}</strong> ${unit}<em>${delta}</em></div>
    <svg viewBox="0 0 270 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="fill${i}" x2="0" y2="1">
        <stop stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </linearGradient></defs>
      <path fill="url(#fill${i})"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </svg>`;
  $("graphs").append(panel);
  const [area, line] = panel.querySelectorAll("path");
  // Scrub a simulated 24-hour history using touch, mouse or arrow keys.
  const cursor = document.createElement("input");
  cursor.type = "range";
  cursor.min = 0;
  cursor.max = points.length - 1;
  cursor.value = cursor.max;
  cursor.setAttribute("aria-label", label + " history");
  const tip = document.createElement("output");
  panel.append(cursor, tip);
  function inspect() {
    const index = Number(cursor.value);
    const age = Math.round(24 * (1 - index / Number(cursor.max)));
    const sample = (Number(value.replace(/[^0-9.]/g, "")) * points[index]) / points.at(-1);
    const formatted = sample.toFixed(i === 1 ? 1 : 0) + " " + unit;
    tip.textContent = (age ? age + "h ago" : "Now") + " · " + formatted;
    cursor.setAttribute("aria-valuetext", tip.textContent);
    panel.style.setProperty("--pos", (100 * index) / Number(cursor.max) + "%");
  }
  cursor.oninput = inspect;
  cursor.onpointermove = (event) => {
    if (cursor.disabled || event.pointerType !== "mouse") return;
    cursor.value = Math.round((event.offsetX / cursor.clientWidth) * Number(cursor.max));
    inspect();
  };
  inspect();
  return (failed) => {
    cursor.disabled = failed;
    const samples = failed ? points.slice(0, -6) : points;
    const path = samples.map((v, j) => (j ? "L" : "M") + j * 10 + " " + (96 - v)).join(" ");
    line.setAttribute("d", path);
    area.setAttribute("d", path + " L" + (samples.length - 1) * 10 + " 100 H0 Z");
    panel.querySelector("strong").textContent = failed ? "—" : value;
    panel.querySelector("em").textContent = failed ? "NO DATA" : delta;
  };
});
charts.forEach((draw) => draw(false));

// One incident at a time, independent of the real page and network.
function simulate() {
  if (phase !== "healthy") return;
  const start = performance.now();
  function transition(next, message) {
    phase = next;
    const failed = phase !== "healthy";
    document.body.dataset.phase = phase;
    $("outage").disabled = failed;
    $("health").textContent = {
      down: "SERVICE UNAVAILABLE",
      healing: "AUTO-HEALING",
      healthy: "DEMO CLUSTER HEALTHY",
    }[phase];
    $("uptime").textContent = failed ? "0/3 READY" : "3/3 READY";
    $("report").textContent = message;
    write(message, "event");
    charts.forEach((draw) => draw(failed));
  }
  transition("down", "[SIM] SEV-1 · All endpoints lost. No successful samples.");
  setTimeout(() => {
    transition("healing", "[SIM] Auto-healing · Restarting replicas and checking readiness…");
    setTimeout(() => {
      const elapsed = ((performance.now() - start) / 1000).toFixed(1);
      transition("healthy", `[SIM] Recovered in ${elapsed}s · 3/3 endpoints ready · Health check passed.`);
    }, 1000);
  }, 3000);
}
$("outage").onclick = simulate;

// Real browser diagnostics. FCP is the first contentful paint since navigation.
// This static site has no backend. Probe its local JSON endpoint on demand.
let frame, request;
function debug(enabled) {
  $("debug").hidden = !enabled;
  document.body.classList.toggle("debugging", enabled);
  $("hr").setAttribute("aria-pressed", !enabled);
  $("sre").setAttribute("aria-pressed", enabled);
  cancelAnimationFrame(frame);
  request?.abort();
  if (!enabled) return;
  const paint = performance.getEntriesByName("first-contentful-paint")[0];
  $("paint").textContent = paint ? "FCP " + Math.round(paint.startTime) + " ms" : "FCP unavailable";
  let last = performance.now(),
    count = 0;
  function tick(now) {
    count++;
    if (now - last >= 1000) {
      $("fps").textContent = Math.round((count * 1000) / (now - last)) + " FPS";
      count = 0;
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  $("fps").textContent = "FPS …";
  frame = requestAnimationFrame(tick);
  request = new AbortController();
  const start = performance.now();
  $("api").textContent = "GET status.json …";
  fetch("status.json", { cache: "no-store", signal: request.signal })
    .then((response) => {
      $("api").textContent =
        "GET status.json " + response.status + " · " + Math.round(performance.now() - start) + " ms";
    })
    .catch((error) => {
      if (error.name !== "AbortError") $("api").textContent = "GET status.json failed";
    });
}
$("hr").onclick = () => debug(false);
$("sre").onclick = () => debug(true);
let toastTimeout;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    $("toast").textContent = "Copied to clipboard";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($("email"));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $("toast").textContent = "Email selected. Copy manually.";
  }
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => ($("toast").textContent = ""), 2500);
};

// Independent hands-on lab for individual replica failures.
const demo = document.getElementById("demo");
const replicaCount = document.getElementById("replica-count");
const demoEvent = document.getElementById("demo-event");
const pods = demo.querySelectorAll("[data-pod]");
demo.hidden = false;

function updateCluster(message) {
  const replacing = demo.querySelectorAll('[aria-disabled="true"]').length;
  replicaCount.textContent = pods.length - replacing + " / " + pods.length + " ready";
  demoEvent.textContent = replacing === pods.length ? "No ready endpoints. Service unavailable." : message;
}

pods.forEach((button) => {
  const id = button.dataset.pod;
  const rack = document.getElementById("rack-" + id);
  const route = document.getElementById("route-" + id);
  rack.addEventListener("click", () => button.click());
  rack.addEventListener("pointerenter", () => button.classList.add("pointed"));
  rack.addEventListener("pointerleave", () => button.classList.remove("pointed"));

  function setReplacing(replacing) {
    if (replacing) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
    rack.classList.toggle("offline", replacing);
    route.classList.toggle("offline", replacing);
    button.querySelector("span").textContent = replacing ? "Replacing" : "Ready";
    updateCluster(
      "nginx-" + id + (replacing ? " deleted. Scheduling a replacement…" : " replacement is ready."),
    );
  }

  button.addEventListener("click", () => {
    if (button.hasAttribute("aria-disabled")) return;
    setReplacing(true);
    window.setTimeout(() => setReplacing(false), 4000);
  });
});
