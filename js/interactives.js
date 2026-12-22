export function mountInteractive(name, host) {
  const map = {
    lab1_amdahl_mpi: mountLab1,
    lab3_iam_eval: mountLab3,
    lab5_vpc_cidr: mountLab5,
    lab6_asg_calc: mountLab6,
    lab7_serverless_dbg: mountLab7,
    lab89_arch_forensics: mountLab89,
    lab10_hcl_sandbox: mountLab10,
  };
  if (map[name]) map[name](host);
}

/* =========================================================
   1. LAB 1: Amdahl's Law Speedup Curve + MPI Collective SVG
   ========================================================= */
function mountLab1(host) {
  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head">
        <h4>Amdahl's Law Speedup Simulator</h4>
        <div class="btn-row">
          <button class="btn" data-preset="20">Exam Preset: 20% serial (5× cap)</button>
          <button class="btn" data-preset="10">10% serial (10× cap)</button>
          <button class="btn" data-preset="50">50% serial (2× cap)</button>
        </div>
      </div>
      <div class="control-grid">
        <label class="field">
          <span>Serial fraction (s): <strong id="am-s-val">20%</strong></span>
          <input type="range" id="am-s" min="5" max="90" value="20" step="1" />
        </label>
        <label class="field">
          <span>Workers / Cores (N): <strong id="am-n-val">4</strong></span>
          <input type="range" id="am-n" min="1" max="64" value="4" step="1" />
        </label>
      </div>
      <div class="grid-3">
        <div class="stat-card"><div class="stat-val" id="am-cur" style="color:#38bdf8">2.50×</div><div class="stat-lbl">Actual Speedup S(N)</div></div>
        <div class="stat-card"><div class="stat-val" id="am-cap" style="color:#f59e0b">5.00×</div><div class="stat-lbl">Theoretical Ceiling (1 / s)</div></div>
        <div class="stat-card"><div class="stat-val" id="am-eff" style="color:#10b981">62.5%</div><div class="stat-lbl">Parallel Efficiency (S/N)</div></div>
      </div>
      <div class="svg-stage" id="am-svg-wrap"></div>
    </div>

    <div class="widget-box" style="margin-top:14px">
      <div class="widget-head">
        <h4>MPI 4-Collective Visualizer (Ranks R0–R3)</h4>
        <div class="btn-row" id="mpi-btns">
          <button class="btn active" data-op="bcast">MPI_Bcast</button>
          <button class="btn" data-op="scatter">MPI_Scatter</button>
          <button class="btn" data-op="gather">MPI_Gather</button>
          <button class="btn" data-op="reduce">MPI_Reduce (SUM)</button>
        </div>
      </div>
      <div class="svg-stage" id="mpi-svg-wrap"></div>
      <div class="result-box" id="mpi-desc"></div>
    </div>
  `;

  const sIn = host.querySelector("#am-s");
  const nIn = host.querySelector("#am-n");

  function drawAmdahl() {
    const sPct = Number(sIn.value);
    const s = sPct / 100;
    const N = Number(nIn.value);
    const speedup = 1 / (s + (1 - s) / N);
    const cap = 1 / s;
    const eff = (speedup / N) * 100;

    host.querySelector("#am-s-val").textContent = `${sPct}%`;
    host.querySelector("#am-n-val").textContent = `${N}`;
    host.querySelector("#am-cur").textContent = `${speedup.toFixed(2)}×`;
    host.querySelector("#am-cap").textContent = `${cap.toFixed(2)}×`;
    host.querySelector("#am-eff").textContent = `${eff.toFixed(1)}%`;

    const W = 720, H = 220, padL = 52, padR = 24, padT = 22, padB = 34;
    const maxN = 64;
    const maxY = Math.max(cap * 1.15, 6);
    const x = (n) => padL + ((n - 1) / (maxN - 1)) * (W - padL - padR);
    const y = (v) => H - padB - (v / maxY) * (H - padT - padB);

    let pts = [];
    for (let k = 1; k <= maxN; k++) {
      const sv = 1 / (s + (1 - s) / k);
      pts.push(`${x(k).toFixed(1)},${y(sv).toFixed(1)}`);
    }
    const cy = y(cap);
    const px = x(N), py = y(speedup);

    host.querySelector("#am-svg-wrap").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#334155" />
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#334155" />
        <line x1="${padL}" y1="${cy}" x2="${W - padR}" y2="${cy}" stroke="#f59e0b" stroke-dasharray="6,5" stroke-width="1.6" />
        <text x="${W - padR - 6}" y="${Math.max(14, cy - 6)}" fill="#f59e0b" font-size="11" text-anchor="end">Hard ceiling 1/s = ${cap.toFixed(2)}×</text>
        <polyline fill="none" stroke="#38bdf8" stroke-width="2.6" points="${pts.join(" ")}" />
        <circle cx="${px}" cy="${py}" r="5.5" fill="#10b981" stroke="#0c111b" stroke-width="2" />
        <text x="${px + 8}" y="${Math.max(16, py - 8)}" fill="#a7f3d0" font-size="11.5">N=${N}: ${speedup.toFixed(2)}×</text>
        <text x="${W / 2}" y="${H - 8}" fill="#94a3b8" font-size="11" text-anchor="middle">Number of Workers (N = 1 .. 64)</text>
        <text x="16" y="${H / 2}" fill="#94a3b8" font-size="11" text-anchor="middle" transform="rotate(-90,16,${H / 2})">Speedup</text>
      </svg>
    `;
  }

  sIn.addEventListener("input", drawAmdahl);
  nIn.addEventListener("input", drawAmdahl);
  host.querySelectorAll("[data-preset]").forEach((b) =>
    b.addEventListener("click", () => {
      sIn.value = b.dataset.preset;
      drawAmdahl();
    })
  );
  drawAmdahl();

  const ops = {
    bcast: {
      top: ["[X]", "—", "—", "—"],
      bot: ["[X]", "[X]", "[X]", "[X]"],
      dir: "down",
      color: "#38bdf8",
      desc: "<strong>MPI_Bcast (1 → All):</strong> Root (Rank 0) sends an <em>identical full copy</em> of <code>X</code> to every rank.",
    },
    scatter: {
      top: ["[1,2 | 3,4 | 5,6 | 7,8]", "—", "—", "—"],
      bot: ["[1,2]", "[3,4]", "[5,6]", "[7,8]"],
      dir: "down",
      color: "#f59e0b",
      desc: "<strong>MPI_Scatter (1 → All, split):</strong> Root splits array into <code>chunk = N/size</code> pieces; each rank gets a <em>different</em> slice.",
    },
    gather: {
      top: ["3", "7", "11", "15"],
      bot: ["[3, 7, 11, 15]", "—", "—", "—"],
      dir: "up",
      color: "#a78bfa",
      desc: "<strong>MPI_Gather (All → 1, collect):</strong> Root keeps <em>every individual data point</em> ordered side-by-side in an array <code>[3, 7, 11, 15]</code>.",
    },
    reduce: {
      top: ["3", "7", "11", "15"],
      bot: ["36  (MPI_SUM)", "—", "—", "—"],
      dir: "up",
      color: "#10b981",
      desc: "<strong>MPI_Reduce (All → 1, combine):</strong> MPI applies operator <code>MPI_SUM</code> across all ranks and stores <em>one single scalar</em> (<code>36</code>) at root.",
    },
  };

  function drawMpi(opKey) {
    const o = ops[opKey];
    const xs = [110, 290, 470, 650];
    const labels = ["Rank 0 (root)", "Rank 1", "Rank 2", "Rank 3"];
    const arrows = xs
      .map((cx, i) => {
        if (o.dir === "down") {
          return `<line x1="110" y1="68" x2="${cx}" y2="128" stroke="${o.color}" stroke-width="2.2" marker-end="url(#arrMpi)" />`;
        }
        return `<line x1="${cx}" y1="68" x2="110" y2="128" stroke="${o.color}" stroke-width="2.2" marker-end="url(#arrMpi)" />`;
      })
      .join("");
    const boxes = (vals, yPos, isBot) =>
      vals
        .map((v, i) => {
          const w = v.length > 10 ? 156 : 120;
          const fill = v === "—" ? "#101622" : "#182338";
          const stroke = v === "—" ? "#243047" : o.color;
          return `<rect x="${xs[i] - w / 2}" y="${yPos}" width="${w}" height="38" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
                  <text x="${xs[i]}" y="${yPos + 23}" fill="${v === "—" ? "#475569" : "#f1f5f9"}" font-family="monospace" font-size="11.5" text-anchor="middle">${v}</text>
                  ${!isBot ? `<text x="${xs[i]}" y="${yPos - 7}" fill="#94a3b8" font-size="11" text-anchor="middle">${labels[i]}</text>` : ""}`;
        })
        .join("");

    host.querySelector("#mpi-svg-wrap").innerHTML = `
      <svg viewBox="0 0 760 185">
        <defs><marker id="arrMpi" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="${o.color}"/></marker></defs>
        ${boxes(o.top, 26, false)}
        ${arrows}
        ${boxes(o.bot, 130, true)}
      </svg>
    `;
    host.querySelector("#mpi-desc").innerHTML = o.desc;
  }

  host.querySelectorAll("#mpi-btns .btn").forEach((b) =>
    b.addEventListener("click", () => {
      host.querySelectorAll("#mpi-btns .btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      drawMpi(b.dataset.op);
    })
  );
  drawMpi("bcast");
}

/* =========================================================
   2. LAB 3: IAM JSON Policy Evaluator
   ========================================================= */
function mountLab3(host) {
  const policies = [
    {
      id: "none",
      name: "No Policy Attached",
      json: `// User exists, zero policies attached (default state)`,
      eval: () => ({ ok: false, reason: "IMPLICIT DENY — Default IAM posture denies every action until explicitly allowed." }),
    },
    {
      id: "broad",
      name: "Broad (s3:* on *)",
      json: `{ "Effect": "Allow", "Action": "s3:*", "Resource": "*" }`,
      eval: (a) => a.startsWith("s3:")
        ? { ok: true, warn: true, reason: "ALLOWED — but violates Least Privilege! Blast radius covers EVERY bucket & delete action in the account." }
        : { ok: false, reason: "IMPLICIT DENY — s3:* does not grant non-S3 actions like iam:PassRole." },
    },
    {
      id: "no_slash",
      name: "Trap: Missing /*",
      json: `{ "Effect": "Allow", "Action": ["s3:GetObject"], "Resource": "arn:aws:s3:::ml-iris-model" }`,
      eval: (a) => a === "s3:GetObject"
        ? { ok: false, reason: "ACCESS DENIED (403) — s3:GetObject is an OBJECT-level action and requires /* (arn:aws:s3:::ml-iris-model/*)!" }
        : { ok: false, reason: "IMPLICIT DENY — action not listed in policy." },
    },
    {
      id: "w8_role",
      name: "Week 8 Scoped Role",
      json: `{ "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::ml-iris-model/*" }`,
      eval: (a) => a === "s3:GetObject"
        ? { ok: true, reason: "ALLOWED (Least Privilege ✓) — aws s3 cp succeeds! Object-level GetObject matches bucket/*." }
        : a === "s3:ListBucket"
          ? { ok: false, reason: "ACCESS DENIED (403) — Week 8 intentionally omits s3:ListBucket, so aws s3 ls fails while cp succeeds!" }
          : { ok: false, reason: "IMPLICIT DENY — action not granted." },
    },
    {
      id: "deny_override",
      name: "Allow + Explicit Deny",
      json: `Stmt 1: { "Effect": "Allow", "Action": "s3:*", "Resource": "*" }\nStmt 2: { "Effect": "Deny", "Action": "s3:DeleteObject", "Resource": "*" }`,
      eval: (a) => a === "s3:DeleteObject"
        ? { ok: false, reason: "EXPLICIT DENY — Explicit Deny ALWAYS beats Allow, regardless of policy order or attachment type!" }
        : a.startsWith("s3:")
          ? { ok: true, reason: "ALLOWED — matches Allow and does not hit the Explicit Deny." }
          : { ok: false, reason: "IMPLICIT DENY." },
    },
    {
      id: "passrole",
      name: "Week 4 PassRole Guard",
      json: `{ "Effect": "Allow", "Action": "iam:PassRole",\n  "Resource": "arn:aws:iam::123:role/week4-*",\n  "Condition": { "StringEquals": { "iam:PassedToService": "ec2.amazonaws.com" } } }`,
      eval: (a) => a === "iam:PassRole (EC2-S3-ReadOnly)"
        ? { ok: false, reason: "ACCESS DENIED — Role name 'EC2-S3-ReadOnly' does NOT start with 'week4-'! (Week 8 page 2 naming clash.)" }
        : a === "iam:PassRole (week4-ec2-s3)"
          ? { ok: true, reason: "ALLOWED — Role name matches week4-* AND target service is ec2.amazonaws.com." }
          : { ok: false, reason: "IMPLICIT DENY — policy only grants iam:PassRole." },
    },
  ];

  const actions = ["s3:ListBucket", "s3:GetObject", "s3:DeleteObject", "iam:PassRole (EC2-S3-ReadOnly)", "iam:PassRole (week4-ec2-s3)"];

  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head"><h4>Interactive IAM Policy Evaluator (AccessDenied Debugger)</h4></div>
      <div class="control-grid">
        <label class="field"><span>Select IAM Policy</span><select id="iam-pol">${policies.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</select></label>
        <label class="field"><span>Attempted AWS Action</span><select id="iam-act">${actions.map((a) => `<option value="${a}">${a}</option>`).join("")}</select></label>
      </div>
      <pre><code id="iam-json"></code></pre>
      <div class="result-box" id="iam-out"></div>
    </div>
  `;

  const polSel = host.querySelector("#iam-pol");
  const actSel = host.querySelector("#iam-act");
  polSel.value = "no_slash";
  actSel.value = "s3:GetObject";

  function run() {
    const p = policies.find((x) => x.id === polSel.value);
    const r = p.eval(actSel.value);
    host.querySelector("#iam-json").textContent = p.json;
    const col = r.ok ? (r.warn ? "#f59e0b" : "#10b981") : "#f43f5e";
    host.querySelector("#iam-out").innerHTML = `<strong style="color:${col}">${r.ok ? "✓" : "✗"} ${r.reason}</strong>`;
  }
  polSel.addEventListener("change", run);
  actSel.addEventListener("change", run);
  run();
}

/* =========================================================
   3. LAB 5: VPC CIDR Calculator + Packet Journey SVG
   ========================================================= */
function mountLab5(host) {
  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head"><h4>AWS VPC Subnet / CIDR Host Calculator (Minus-5 Rule)</h4></div>
      <div class="control-grid">
        <label class="field">
          <span>Subnet Prefix: <strong id="cidr-lbl">/24</strong></span>
          <input type="range" id="cidr-slider" min="16" max="28" value="24" />
        </label>
        <label class="field">
          <span>Split /24 into equal subnets</span>
          <select id="cidr-split">
            <option value="24">1 × /24 (251 usable)</option>
            <option value="25">2 × /25 (123 usable each)</option>
            <option value="26" selected>4 × /26 (59 usable each)</option>
            <option value="27">8 × /27 (27 usable each)</option>
            <option value="28">16 × /28 (11 usable each)</option>
          </select>
        </label>
      </div>
      <div class="grid-3">
        <div class="stat-card"><div class="stat-val" id="cidr-total" style="color:#38bdf8">256</div><div class="stat-lbl">Total IPs (2^(32−prefix))</div></div>
        <div class="stat-card"><div class="stat-val" style="color:#f59e0b">− 5</div><div class="stat-lbl">AWS Reserved (.0 .1 .2 .3 bcast)</div></div>
        <div class="stat-card"><div class="stat-val" id="cidr-usable" style="color:#10b981">251</div><div class="stat-lbl">Usable IPs for EC2/ALB/NAT</div></div>
      </div>
      <div class="result-box" id="cidr-split-out"></div>
    </div>

    <div class="widget-box" style="margin-top:14px">
      <div class="widget-head">
        <h4>lab5-vpc Packet Journey Tracer</h4>
        <div class="btn-row" id="vpc-jbtns">
          <button class="btn active" data-j="A">A: You → Bastion (SSH)</button>
          <button class="btn" data-j="B">B: Bastion → Private EC2</button>
          <button class="btn" data-j="C">C: Private → apt update (NAT)</button>
          <button class="btn" data-j="D">D: Internet → Private (Blocked)</button>
        </div>
      </div>
      <div class="svg-stage" id="vpc-svg-wrap"></div>
      <div class="result-box" id="vpc-jdesc"></div>
    </div>
  `;

  const sl = host.querySelector("#cidr-slider");
  const sp = host.querySelector("#cidr-split");

  function calcCidr() {
    const p = Number(sl.value);
    const total = Math.pow(2, 32 - p);
    host.querySelector("#cidr-lbl").textContent = `/${p}`;
    host.querySelector("#cidr-total").textContent = total.toLocaleString();
    host.querySelector("#cidr-usable").textContent = (total - 5).toLocaleString();

    const spVal = Number(sp.value);
    const count = Math.pow(2, spVal - 24);
    const size = Math.pow(2, 32 - spVal);
    const blocks = [];
    for (let i = 0; i < Math.min(count, 4); i++) blocks.push(`10.0.1.${i * size}/${spVal}`);
    host.querySelector("#cidr-split-out").innerHTML =
      `<strong>Splitting <code>10.0.1.0/24</code> into <code>${count}</code> × <code>/${spVal}</code>:</strong> ` +
      blocks.map((b) => `<code>${b}</code>`).join(", ") +
      (count > 4 ? ` … (${count} total)` : "") +
      ` — each gives <strong>${size - 5} usable IPs</strong>.`;
  }
  sl.addEventListener("input", calcCidr);
  sp.addEventListener("change", calcCidr);
  calcCidr();

  const journeys = {
    A: { path: "M 380,44 L 380,92 L 245,148", color: "#38bdf8", text: "<strong>Journey A (Allowed):</strong> Laptop TCP:22 → IGW (1:1 NAT to private IP) → <code>lab5-bastion-sg</code> (source=My IP) → Bastion. Reply auto-allowed (stateful SG)." },
    B: { path: "M 245,186 L 245,232", color: "#a78bfa", text: "<strong>Journey B (Local VPC):</strong> Bastion (<code>10.0.1.x</code>) → <code>10.0.3.y</code>. Route table matches <code>10.0.0.0/16 → local</code> (longest prefix!). <code>lab5-private-sg</code> permits port 22 from <code>lab5-bastion-sg</code>. No IGW/NAT touched." },
    C: { path: "M 205,232 L 150,186 L 150,148 L 350,92 L 350,44", color: "#f59e0b", text: "<strong>Journey C (Outbound via NAT):</strong> Private EC2 → private RT <code>0.0.0.0/0 → nat-xxx</code> → NAT GW (in public subnet!) rewrites source to its EIP → public RT <code>0.0.0.0/0 → igw</code> → Internet. Reply mapped back via NAT table." },
    D: { path: "M 410,44 L 410,92 L 500,150", color: "#f43f5e", text: "<strong>Journey D (Blocked ✗):</strong> Internet cannot route to private IP <code>10.0.3.y</code>. Even targeting the NAT's Elastic IP fails — NAT has no table entry for unsolicited inbound traffic and drops it." },
  };

  function drawVpc(jKey) {
    const j = journeys[jKey];
    host.querySelector("#vpc-svg-wrap").innerHTML = `
      <svg viewBox="0 0 760 285">
        <rect x="305" y="10" width="150" height="34" rx="7" fill="#1e293b" stroke="#64748b"/>
        <text x="380" y="31" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">INTERNET</text>
        <rect x="30" y="76" width="700" height="198" rx="10" fill="none" stroke="#334155" stroke-width="1.5"/>
        <text x="44" y="94" fill="#94a3b8" font-size="11" font-family="monospace">VPC lab5-vpc (10.0.0.0/16)</text>
        <rect x="310" y="64" width="140" height="28" rx="6" fill="#2d1f0e" stroke="#f59e0b"/>
        <text x="380" y="82" fill="#fde68a" font-size="11" font-weight="700" text-anchor="middle">Internet Gateway</text>
        <rect x="60" y="114" width="320" height="82" rx="8" fill="rgba(16,185,129,0.08)" stroke="#10b981"/>
        <text x="72" y="131" fill="#6ee7b7" font-size="10.5" font-weight="700">Public Subnet 10.0.1.0/24 (RT: 0.0.0.0/0 → IGW)</text>
        <rect x="78" y="142" width="128" height="42" rx="6" fill="#172336" stroke="#f59e0b"/>
        <text x="142" y="160" fill="#fde68a" font-size="11" text-anchor="middle">NAT Gateway</text>
        <text x="142" y="174" fill="#94a3b8" font-size="9.5" text-anchor="middle">+ Elastic IP</text>
        <rect x="220" y="142" width="142" height="42" rx="6" fill="#172336" stroke="#38bdf8"/>
        <text x="291" y="160" fill="#bae6fd" font-size="11" text-anchor="middle">Bastion EC2</text>
        <text x="291" y="174" fill="#94a3b8" font-size="9.5" text-anchor="middle">Public IP | SG: My IP</text>
        <rect x="60" y="210" width="320" height="54" rx="8" fill="rgba(56,189,248,0.07)" stroke="#38bdf8"/>
        <text x="72" y="226" fill="#7dd3fc" font-size="10.5" font-weight="700">Private Subnet 10.0.3.0/24 (RT: 0.0.0.0/0 → NAT)</text>
        <rect x="130" y="232" width="210" height="26" rx="5" fill="#172336" stroke="#a78bfa"/>
        <text x="235" y="249" fill="#ddd6fe" font-size="11" text-anchor="middle">Private EC2 (NO Public IP)</text>
        <rect x="430" y="114" width="270" height="150" rx="8" fill="rgba(255,255,255,0.02)" stroke="#334155" stroke-dasharray="5,4"/>
        <text x="565" y="136" fill="#64748b" font-size="11" text-anchor="middle">AZ-b (Multi-AZ Expansion)</text>
        <text x="565" y="162" fill="#94a3b8" font-size="10.5" text-anchor="middle">Public 10.0.2.0/24</text>
        <text x="565" y="234" fill="#64748b" font-size="10.5" text-anchor="middle">Private 10.0.4.0/24 (Bonus)</text>
        <path d="${j.path}" fill="none" stroke="${j.color}" stroke-width="3.2" stroke-dasharray="${jKey === "D" ? "6,5" : "none"}" marker-end="url(#arrVpc)" />
        ${jKey === "D" ? `<text x="515" y="160" fill="#f43f5e" font-size="14" font-weight="800">✗ DROPPED</text>` : ""}
        <defs><marker id="arrVpc" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="${j.color}"/></marker></defs>
      </svg>
    `;
    host.querySelector("#vpc-jdesc").innerHTML = j.text;
  }

  host.querySelectorAll("#vpc-jbtns .btn").forEach((b) =>
    b.addEventListener("click", () => {
      host.querySelectorAll("#vpc-jbtns .btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      drawVpc(b.dataset.j);
    })
  );
  drawVpc("A");
}

/* =========================================================
   4. LAB 6: ASG Capacity Solver + Average-CPU Trap + HC Timer
   ========================================================= */
function mountLab6(host) {
  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head"><h4>ASG Target Tracking Capacity Solver</h4></div>
      <div class="control-grid">
        <label class="field"><span>Current Capacity</span><input type="number" id="asg-cur" min="1" max="20" value="3" /></label>
        <label class="field"><span>Avg CPU (%)</span><input type="number" id="asg-cpu" min="1" max="100" value="75" /></label>
        <label class="field"><span>Target CPU (%)</span><input type="number" id="asg-tgt" min="10" max="90" value="50" /></label>
        <label class="field"><span>Min / Max</span><div style="display:flex;gap:6px"><input type="number" id="asg-min" value="2" min="1" style="width:65px"/><input type="number" id="asg-max" value="6" min="1" style="width:65px"/></div></label>
      </div>
      <div class="result-box" id="asg-out"></div>
    </div>

    <div class="widget-box" style="margin-top:14px">
      <div class="widget-head">
        <h4>Average-CPU Trap Simulator (3 Instances)</h4>
        <div class="btn-row">
          <button class="btn" id="trap-btn-1">Load 1 Node Only (100/3/3%)</button>
          <button class="btn" id="trap-btn-all">Load All 3 Nodes (85/80/75%)</button>
        </div>
      </div>
      <div class="control-grid">
        <label class="field"><span>EC2-1 CPU: <strong id="c1-v">100%</strong></span><input type="range" id="c1" min="0" max="100" value="100" /></label>
        <label class="field"><span>EC2-2 CPU: <strong id="c2-v">3%</strong></span><input type="range" id="c2" min="0" max="100" value="3" /></label>
        <label class="field"><span>EC2-3 CPU: <strong id="c3-v">3%</strong></span><input type="range" id="c3" min="0" max="100" value="3" /></label>
      </div>
      <div class="result-box" id="trap-out"></div>
    </div>

    <div class="widget-box" style="margin-top:14px">
      <div class="widget-head"><h4>ALB Health-Check Detection Window Calculator</h4></div>
      <div class="control-grid">
        <label class="field"><span>Interval (sec)</span><input type="number" id="hc-int" min="5" max="300" value="30" /></label>
        <label class="field"><span>Unhealthy Threshold</span><input type="number" id="hc-thr" min="2" max="10" value="2" /></label>
        <label class="field"><span>Timeout (sec)</span><input type="number" id="hc-tmo" min="2" max="60" value="5" /></label>
      </div>
      <div class="result-box" id="hc-out"></div>
    </div>
  `;

  function calcAsg() {
    const cur = Math.max(1, Number(host.querySelector("#asg-cur").value));
    const cpu = Math.max(1, Number(host.querySelector("#asg-cpu").value));
    const tgt = Math.max(1, Number(host.querySelector("#asg-tgt").value));
    const min = Math.max(0, Number(host.querySelector("#asg-min").value));
    const max = Math.max(min, Number(host.querySelector("#asg-max").value));
    const raw = cur * (cpu / tgt);
    const rounded = raw >= cur ? Math.ceil(raw) : Math.floor(raw);
    const clamped = Math.min(max, Math.max(min, rounded));
    const action = clamped > cur ? "SCALE OUT" : clamped < cur ? "SCALE IN (slow ~15 pts)" : "HOLD";
    host.querySelector("#asg-out").innerHTML =
      `<code>new_capacity ≈ ${cur} × (${cpu} / ${tgt}) = ${raw.toFixed(2)}</code> → rounded: <strong>${rounded}</strong> → clamped to <code>[${min}, ${max}]</code>: <strong style="color:${clamped > cur ? "#f59e0b" : clamped < cur ? "#38bdf8" : "#10b981"}">${clamped} (${action})</strong>`;
  }
  ["#asg-cur", "#asg-cpu", "#asg-tgt", "#asg-min", "#asg-max"].forEach((id) => host.querySelector(id).addEventListener("input", calcAsg));
  calcAsg();

  function calcTrap() {
    const v1 = Number(host.querySelector("#c1").value);
    const v2 = Number(host.querySelector("#c2").value);
    const v3 = Number(host.querySelector("#c3").value);
    host.querySelector("#c1-v").textContent = `${v1}%`;
    host.querySelector("#c2-v").textContent = `${v2}%`;
    host.querySelector("#c3-v").textContent = `${v3}%`;
    const avg = (v1 + v2 + v3) / 3;
    const hit = avg > 50;
    host.querySelector("#trap-out").innerHTML =
      `Group Average = <code>(${v1} + ${v2} + ${v3}) ÷ 3 = <strong>${avg.toFixed(1)}%</strong></code> vs target <code>50%</code> → ` +
      (hit
        ? `<strong style="color:#f59e0b">ALARM HIGH triggers scale-out!</strong>`
        : `<strong style="color:#f43f5e">NO scale-out! (Average-CPU trap if one node is pegged at 100%.)</strong>`);
  }
  ["#c1", "#c2", "#c3"].forEach((id) => host.querySelector(id).addEventListener("input", calcTrap));
  host.querySelector("#trap-btn-1").addEventListener("click", () => {
    host.querySelector("#c1").value = 100; host.querySelector("#c2").value = 3; host.querySelector("#c3").value = 3; calcTrap();
  });
  host.querySelector("#trap-btn-all").addEventListener("click", () => {
    host.querySelector("#c1").value = 85; host.querySelector("#c2").value = 80; host.querySelector("#c3").value = 75; calcTrap();
  });
  calcTrap();

  function calcHc() {
    const iv = Number(host.querySelector("#hc-int").value);
    const th = Number(host.querySelector("#hc-thr").value);
    const tm = Number(host.querySelector("#hc-tmo").value);
    const minW = (th - 1) * iv;
    const maxW = iv + (th - 1) * iv;
    host.querySelector("#hc-out").innerHTML =
      `Formula: <code>gap (0..${iv}s) + (${th} − 1) × ${iv}s</code> → <strong>${minW}s to ${maxW}s</strong>` +
      ` (up to ~${maxW + tm}s if target hangs until <code>${tm}s</code> timeout).` +
      (iv <= 5 && th <= 2 ? ` <span style="color:#f43f5e"><strong>Warning:</strong> risk of flapping & high HTTP check load!</span>` : "");
  }
  ["#hc-int", "#hc-thr", "#hc-tmo"].forEach((id) => host.querySelector(id).addEventListener("input", calcHc));
  calcHc();
}

/* =========================================================
   5. LAB 7: Serverless Pipeline & HTTP Fault Debugger
   ========================================================= */
function mountLab7(host) {
  const faults = [
    { id: "ok", lbl: "Valid POST", code: "201 Created", stage: 3, ran: true, col: "#10b981", desc: "Passed API GW → Cloud Run validated JSON & generated UUID → uploaded <code>submissions/YYYY-MM-DD/&lt;uuid&gt;.json</code> → returned <code>201 Created</code>." },
    { id: "cors", lbl: "OPTIONS Preflight", code: "204 No Content", stage: 2, ran: true, col: "#38bdf8", desc: "Browser sent <code>OPTIONS</code>. Function answered with <code>204</code> + <code>Access-Control-Allow-*</code> headers. (If missing, browser blocks while <code>curl</code> still works!)" },
    { id: "404", lbl: "Typo /submt", code: "404 Not Found", stage: 1, ran: false, col: "#f43f5e", desc: "<strong>API Gateway config mismatch!</strong> Path not defined in OpenAPI YAML. <strong>Python function NEVER executed!</strong>" },
    { id: "502", lbl: "Bad x-google-backend", code: "502 Bad Gateway", stage: 1, ran: false, col: "#f43f5e", desc: "API Gateway's backend URL is empty/wrong (or you forgot to deploy <code>config-v2</code>). <strong>Python function NEVER executed!</strong>" },
    { id: "400", lbl: "Missing email / Bad JSON", code: "400 Bad Request", stage: 2, ran: true, col: "#f59e0b", desc: "API Gateway routed fine! <strong>Function RAN</strong> and rejected malformed JSON / missing fields via <code>get_json(silent=True)</code>." },
    { id: "403", lbl: "No objectCreator role", code: "403 Forbidden", stage: 3, ran: true, col: "#f43f5e", desc: "Function ran fine until writing to Cloud Storage! Service account lacks <code>roles/storage.objectCreator</code> binding on the bucket." },
    { id: "500", lbl: "Missing BUCKET_NAME", code: "500 Server Error", stage: 2, ran: true, col: "#f43f5e", desc: "Function crashed (<code>KeyError: 'BUCKET_NAME'</code>). Check <code>--set-env-vars</code> and <code>gcloud functions logs read</code>." },
  ];

  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head">
        <h4>Interactive Serverless Pipeline &amp; Status-Code Fault Debugger</h4>
        <label class="toggle-chip" style="color:#a78bfa"><input type="checkbox" id="srv-expand" /> Show Expanded Prod Architecture</label>
      </div>
      <div class="btn-row" id="srv-faults">${faults.map((f, i) => `<button class="btn ${i === 0 ? "active" : ""}" data-fid="${f.id}">${f.lbl}</button>`).join("")}</div>
      <div class="svg-stage" id="srv-svg"></div>
      <div class="result-box" id="srv-out"></div>
    </div>
  `;

  let curFid = "ok";
  const exp = host.querySelector("#srv-expand");

  function draw() {
    const f = faults.find((x) => x.id === curFid);
    const expanded = exp.checked;
    const boxes = [
      { label: "Client", sub: "Browser / curl", x: 30, col: "#38bdf8" },
      { label: "API Gateway", sub: "OpenAPI 2.0", x: 215, col: f.stage === 1 ? f.col : "#64748b" },
      { label: "Cloud Run Func", sub: "Python (stateless)", x: 400, col: f.stage === 2 ? f.col : "#64748b" },
      { label: "Cloud Storage", sub: "YYYY-MM-DD/uuid", x: 585, col: f.stage === 3 ? f.col : "#64748b" },
    ];
    host.querySelector("#srv-svg").innerHTML = `
      <svg viewBox="0 0 760 ${expanded ? 220 : 120}">
        ${boxes.map((b, i) => `
          <rect x="${b.x}" y="24" width="145" height="62" rx="8" fill="#162033" stroke="${b.col}" stroke-width="${i === f.stage ? 3 : 1.5}"/>
          <text x="${b.x + 72.5}" y="51" fill="#f8fafc" font-size="12" font-weight="700" text-anchor="middle">${b.label}</text>
          <text x="${b.x + 72.5}" y="69" fill="#94a3b8" font-size="10.2" text-anchor="middle">${b.sub}</text>
          ${i < 3 ? `<line x1="${b.x + 145}" y1="55" x2="${b.x + 185}" y2="55" stroke="${i < f.stage ? f.col : "#334155"}" stroke-width="2.4" marker-end="url(#arrSrv)"/>` : ""}
        `).join("")}
        ${expanded ? `
          <line x1="472" y1="86" x2="230" y2="140" stroke="#a78bfa" stroke-width="1.6" stroke-dasharray="4,3"/>
          <line x1="472" y1="86" x2="472" y2="140" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4,3"/>
          <line x1="472" y1="86" x2="660" y2="140" stroke="#10b981" stroke-width="1.6" stroke-dasharray="4,3"/>
          <rect x="130" y="140" width="200" height="52" rx="7" fill="#1a1829" stroke="#a78bfa"/>
          <text x="230" y="162" fill="#ddd6fe" font-size="11.5" font-weight="700" text-anchor="middle">Firestore / DynamoDB</text>
          <text x="230" y="179" fill="#94a3b8" font-size="9.8" text-anchor="middle">Queryable metadata</text>
          <rect x="372" y="140" width="200" height="52" rx="7" fill="#231c10" stroke="#f59e0b"/>
          <text x="472" y="162" fill="#fde68a" font-size="11.5" font-weight="700" text-anchor="middle">Pub/Sub → Email Func</text>
          <text x="472" y="179" fill="#94a3b8" font-size="9.8" text-anchor="middle">Async bus (AWS: SNS)</text>
          <rect x="592" y="140" width="142" height="52" rx="7" fill="#0f231e" stroke="#10b981"/>
          <text x="663" y="162" fill="#a7f3d0" font-size="11" font-weight="700" text-anchor="middle">VPC + Cloud NAT</text>
          <text x="663" y="179" fill="#94a3b8" font-size="9.8" text-anchor="middle">Private DB / Static IP</text>
        ` : ""}
        <defs><marker id="arrSrv" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#94a3b8"/></marker></defs>
      </svg>
    `;
    host.querySelector("#srv-out").innerHTML =
      `<strong style="color:${f.col}">HTTP ${f.code}</strong> &nbsp;|&nbsp; Did Python Function Run? <strong>${f.ran ? "YES" : "NO"}</strong><br/>${f.desc}`;
  }

  host.querySelectorAll("#srv-faults .btn").forEach((b) =>
    b.addEventListener("click", () => {
      host.querySelectorAll("#srv-faults .btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      curFid = b.dataset.fid;
      draw();
    })
  );
  exp.addEventListener("change", draw);
  draw();
}

/* =========================================================
   6. LAB 8 & 9: Connected Architecture Switcher + Forensics
   ========================================================= */
function mountLab89(host) {
  const symptoms = [
    ["504 Gateway Time-out on ALB, localhost:5000 OK", "ml-flask-sg missing inbound TCP 5000 from alb-sg (or mixed inline/standalone SG rule wiped it), or target AZ disabled on ALB."],
    ["503 {'error':'S3 error: NoCredentialsError'}", "No IAM role attached to EC2! Attach EC2-S3-ReadOnly and sudo systemctl restart flaskapp."],
    ["503 {'error':'S3 error: AccessDenied'}", "Role IS attached, but policy ARN is wrong or missing trailing /* for s3:GetObject."],
    ["503 {'error':'S3 error: NoSuchKey'}", "Role & bucket OK, object key typo (must be iris_model.pkl)."],
    ["Log ends in 'Killed' during pip install", "Linux OOM killer hit 1 GB t3.micro RAM. Add --no-cache-dir, swap, or use t3.small."],
    ["App vanished after EC2 Stop → Start", "User Data runs first-boot only! Must wrap Gunicorn in a systemd unit (flaskapp.service)."],
    ["415 Unsupported Media Type on POST /predict", "curl omitted -H 'Content-Type: application/json' (fixed by get_json(force=True))."],
    ["InconsistentVersionWarning loading .pkl", "Model trained with a different scikit-learn version than requirements.txt (e.g. CloudShell)."],
    ["502/504/000 for 60–90s after stopping 1 node", "NORMAL expected HA failover window (30s interval × 2 failures). Self-corrects to steady 200s!"],
  ];

  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head">
        <h4>Connected Architecture Switcher (Week 8 → Week 9)</h4>
        <div class="btn-row">
          <button class="btn" id="w8-btn">Week 8 (Direct :5000)</button>
          <button class="btn active" id="w9-btn">Week 9 (ALB + SG Layering)</button>
        </div>
      </div>
      <div class="svg-stage" id="w89-svg"></div>
    </div>

    <div class="widget-box" style="margin-top:14px">
      <div class="widget-head"><h4>Command &amp; Payload Error Forensics Lookup</h4></div>
      <label class="field">
        <span>Pick Observed Error / Symptom</span>
        <select id="w89-sym">${symptoms.map((s, i) => `<option value="${i}">${s[0]}</option>`).join("")}</select>
      </label>
      <div class="result-box" id="w89-diag"></div>
    </div>
  `;

  function drawArch(isW9) {
    host.querySelector("#w89-svg").innerHTML = isW9 ? `
      <svg viewBox="0 0 760 280">
        <rect x="295" y="10" width="170" height="32" rx="6" fill="#1e293b" stroke="#64748b"/>
        <text x="380" y="30" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">Public Internet</text>
        <line x1="380" y1="42" x2="380" y2="68" stroke="#f59e0b" stroke-width="2.2" marker-end="url(#a89)"/>
        <text x="392" y="59" fill="#fde68a" font-size="10">HTTP :80 (0.0.0.0/0)</text>
        <rect x="145" y="70" width="470" height="52" rx="8" fill="#1f2536" stroke="#f59e0b" stroke-width="2"/>
        <text x="380" y="92" fill="#fff" font-size="12.5" font-weight="700" text-anchor="middle">ALB: ml-flask-alb (Layer 7) · SG: alb-sg</text>
        <text x="380" y="110" fill="#fde68a" font-size="10.2" text-anchor="middle">TG: ml-flask-targets (HTTP:5000, /health = 200, 30s, 2/2)</text>
        <line x1="290" y1="122" x2="215" y2="154" stroke="#38bdf8" stroke-width="2" marker-end="url(#a89)"/>
        <line x1="470" y1="122" x2="545" y2="154" stroke="#38bdf8" stroke-width="2" marker-end="url(#a89)"/>
        <text x="380" y="143" fill="#7dd3fc" font-size="10" text-anchor="middle">TCP :5000 — Source: alb-sg ONLY</text>
        <rect x="95" y="156" width="240" height="52" rx="8" fill="#152236" stroke="#38bdf8"/>
        <text x="215" y="177" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">EC2: ml-flask-1 (us-east-1a)</text>
        <text x="215" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">Gunicorn :5000 + systemd | ml-flask-sg</text>
        <rect x="425" y="156" width="240" height="52" rx="8" fill="#152236" stroke="#38bdf8"/>
        <text x="545" y="177" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">EC2: ml-flask-2 (us-east-1b)</text>
        <text x="545" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">Gunicorn :5000 + systemd | ml-flask-sg</text>
        <line x1="215" y1="208" x2="310" y2="232" stroke="#10b981" stroke-width="1.8" marker-end="url(#a89g)"/>
        <line x1="545" y1="208" x2="450" y2="232" stroke="#10b981" stroke-width="1.8" marker-end="url(#a89g)"/>
        <text x="380" y="225" fill="#6ee7b7" font-size="9.8" text-anchor="middle">s3:GetObject via EC2-S3-ReadOnly (IMDSv2)</text>
        <rect x="195" y="234" width="370" height="38" rx="7" fill="#0f231e" stroke="#10b981"/>
        <text x="380" y="257" fill="#a7f3d0" font-size="11.2" font-weight="700" text-anchor="middle">S3: ml-iris-model-* (iris_model.pkl · Block Public Access ON)</text>
        <defs>
          <marker id="a89" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#38bdf8"/></marker>
          <marker id="a89g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#10b981"/></marker>
        </defs>
      </svg>
    ` : `
      <svg viewBox="0 0 760 220">
        <rect x="295" y="10" width="170" height="32" rx="6" fill="#1e293b" stroke="#64748b"/>
        <text x="380" y="30" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">Student Laptop (My IP)</text>
        <line x1="330" y1="42" x2="215" y2="86" stroke="#f59e0b" stroke-width="2"/>
        <line x1="430" y1="42" x2="545" y2="86" stroke="#f59e0b" stroke-width="2"/>
        <text x="380" y="72" fill="#fde68a" font-size="10.2" text-anchor="middle">Direct TCP :5000 &amp; SSH :22 (NO ALB yet!)</text>
        <rect x="95" y="88" width="240" height="54" rx="8" fill="#152236" stroke="#f59e0b"/>
        <text x="215" y="110" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">EC2: ml-flask-1 (us-east-1a)</text>
        <text x="215" y="128" fill="#94a3b8" font-size="10" text-anchor="middle">Gunicorn :5000 | ml-flask-sg (My IP)</text>
        <rect x="425" y="88" width="240" height="54" rx="8" fill="#152236" stroke="#f59e0b"/>
        <text x="545" y="110" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">EC2: ml-flask-2 (us-east-1b)</text>
        <text x="545" y="128" fill="#94a3b8" font-size="10" text-anchor="middle">Gunicorn :5000 | ml-flask-sg (My IP)</text>
        <line x1="215" y1="142" x2="310" y2="170" stroke="#10b981" stroke-width="1.8"/>
        <line x1="545" y1="142" x2="450" y2="170" stroke="#10b981" stroke-width="1.8"/>
        <rect x="195" y="172" width="370" height="38" rx="7" fill="#0f231e" stroke="#10b981"/>
        <text x="380" y="195" fill="#a7f3d0" font-size="11.2" font-weight="700" text-anchor="middle">S3: ml-iris-model-* (via EC2-S3-ReadOnly Role)</text>
      </svg>
    `;
  }

  host.querySelector("#w8-btn").addEventListener("click", (e) => {
    e.target.classList.add("active"); host.querySelector("#w9-btn").classList.remove("active"); drawArch(false);
  });
  host.querySelector("#w9-btn").addEventListener("click", (e) => {
    e.target.classList.add("active"); host.querySelector("#w8-btn").classList.remove("active"); drawArch(true);
  });
  drawArch(true);

  const symSel = host.querySelector("#w89-sym");
  function showDiag() {
    host.querySelector("#w89-diag").innerHTML = `<strong>Root Cause &amp; Fix:</strong> ${symptoms[Number(symSel.value)][1]}`;
  }
  symSel.addEventListener("change", showDiag);
  showDiag();
}

/* =========================================================
   7. LAB 10: Terraform Fill-in-the-Blank HCL Code Sandbox
   ========================================================= */
function mountLab10(host) {
  const blanks = [
    { id: "b1", ans: "~> 5.0", hint: "Pessimistic constraint allowing 5.x only" },
    { id: "b2", ans: "contains", hint: "HCL function checking list membership" },
    { id: "b3", ans: "security_groups", hint: "SG attribute referencing another SG ID list" },
    { id: "b4", ans: "-1", hint: "Protocol value meaning ALL protocols in egress" },
    { id: "b5", ans: "element", hint: "Function indexing subnets with count.index" },
    { id: "b6", ans: "forward", hint: "ALB listener default_action type" },
  ];

  host.innerHTML = `
    <div class="widget-box">
      <div class="widget-head">
        <h4>Terraform HCL Fill-in-the-Blank Code Completion (Section C Practice)</h4>
        <div class="btn-row">
          <button class="btn btn-emerald" id="tf-check">Check Code</button>
          <button class="btn" id="tf-reveal">Reveal Answers</button>
        </div>
      </div>
      <pre><code>terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "<input class="hcl-blank" id="b1" placeholder="constraint" size="9" />" }
  }
}

variable "environment" {
  type    = string
  default = "dev"
  validation {
    condition     = <input class="hcl-blank" id="b2" placeholder="func" size="10" />(["dev", "staging", "prod"], var.environment)
    error_message = "Must be dev, staging, or prod."
  }
}

resource "aws_security_group" "web" {
  ingress {
    from_port       = 80
    to_port         = 80
    protocol        = "tcp"
    <input class="hcl-blank" id="b3" placeholder="attr" size="16" /> = [aws_security_group.alb.id]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "<input class="hcl-blank" id="b4" placeholder="all" size="4" />"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "web" {
  count     = 2
  subnet_id = <input class="hcl-blank" id="b5" placeholder="func" size="9" />(data.aws_subnets.default.ids, count.index)
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.web.arn
  port              = 80
  protocol          = "HTTP"
  default_action {
    type             = "<input class="hcl-blank" id="b6" placeholder="action" size="9" />"
    target_group_arn = aws_lb_target_group.web.arn
  }
}</code></pre>
      <div class="result-box" id="tf-out">Fill all 6 blanks and click <strong>Check Code</strong>!</div>
    </div>
  `;

  host.querySelector("#tf-check").addEventListener("click", () => {
    let ok = 0;
    const notes = [];
    blanks.forEach((b) => {
      const el = host.querySelector(`#${b.id}`);
      const val = el.value.trim().replace(/\s+/g, " ");
      const exp = b.ans.replace(/\s+/g, " ");
      if (val === exp) {
        el.classList.remove("bad");
        el.classList.add("ok");
        ok++;
      } else {
        el.classList.remove("ok");
        el.classList.add("bad");
        notes.push(`<code>${b.id}</code>: ${b.hint}`);
      }
    });
    host.querySelector("#tf-out").innerHTML =
      ok === blanks.length
        ? `<strong style="color:#10b981">✓ 6 / 6 Perfect! You nailed every core Lab 10 HCL struct.</strong>`
        : `<strong style="color:#f59e0b">${ok} / 6 correct.</strong> Hints:<br/>${notes.join(" · ")}`;
  });

  host.querySelector("#tf-reveal").addEventListener("click", () => {
    blanks.forEach((b) => {
      const el = host.querySelector(`#${b.id}`);
      el.value = b.ans;
      el.classList.remove("bad");
      el.classList.add("ok");
    });
    host.querySelector("#tf-out").innerHTML = `<strong style="color:#38bdf8">All answers revealed — study why each one is required!</strong>`;
  });
}
