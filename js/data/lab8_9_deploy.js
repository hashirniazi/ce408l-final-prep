export const lab89Module = {
  id: "lab89",
  num: "07",
  group: "Post-Mid (~75%)",
  shortTitle: "Flask+S3+ALB",
  title: "Labs 8 & 9: Connected Deployment (EC2 + Flask + S3 → ALB & HA)",
  weightLabel: "Post-Mid · Diagram & Sec B",
  weightClass: "pill-rose",
  sources: ["Week 8 Guide", "Week 9 Guide"],
  summary:
    "Your instructor flagged the <strong>two connected deployment labs</strong> and a <strong>Week 8/9 diagram question</strong>! Master the full deployment path: <code>input → Flask/Gunicorn → S3 model via IAM role → systemd → Multi-AZ ALB → SG layering → failover &amp; recovery forensics</code>.",
  concepts: [
    {
      title: "Week 8 Critical Deployment Mechanics",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Two different identities, one bucket:</strong> Your <em>laptop</em> runs <code>upload_model.py</code> using <code>aws login</code> (temporary console session; requires CLI ≥2.32 &amp; <code>boto3 ≥ 1.40</code>). Your <em>EC2 instance</em> downloads the model using its <strong>IAM Role (<code>EC2-S3-ReadOnly</code>)</strong> via <strong>IMDSv2</strong> (<code>169.254.169.254</code>). Same code line: <code>boto3.client("s3")</code>!</li>
          <li><strong><code>load_model()</code> runs ONCE at startup (import time):</strong> NOT inside <code>/predict</code> (downloading on every request adds seconds of latency).</li>
          <li><strong><code>/health</code> returns <code>503</code> when <code>model is None</code>:</strong> A running Gunicorn process that failed to load S3 must report <em>unhealthy</em> so Week 9's ALB stops sending traffic to it!</li>
          <li><strong><code>.gitignore</code> BEFORE first <code>git add</code>:</strong> Public repo required so User Data's <code>git clone</code> works without credentials. Never commit <code>*.pkl</code>, <code>*.pem</code>, <code>.env</code>, or <code>venv/</code>.</li>
          <li><strong><code>requirements.txt</code> exact pins:</strong> Prevents <code>scikit-learn InconsistentVersionWarning</code> (common when training in CloudShell with newer sklearn!).</li>
          <li><strong><code>--no-cache-dir</code> in User Data:</strong> Prevents <code>pip</code> from being OOM-<code>Killed</code> on 1 GB <code>t3.micro</code> RAM.</li>
        </ul>
      `,
    },
    {
      title: "User Data First-Boot vs. systemd (Why Recovery Works!)",
      examSignal: true,
      html: `
        <p><strong>EC2 User Data runs ONCE, as root, on first boot ONLY!</strong></p>
        <ul>
          <li>If you start Gunicorn as a plain background process (<code>gunicorn --daemon</code>) and stop/start the EC2 before Week 9, <strong>the app never comes back</strong> — User Data won't re-run!</li>
          <li><strong>Fix:</strong> User Data creates and enables <code>/etc/systemd/system/flaskapp.service</code> with <code>Restart=always</code> and <code>WantedBy=multi-user.target</code>, fetching <code>INSTANCE_ID</code> via IMDSv2 token and injecting <code>MODEL_BUCKET</code> &amp; <code>INSTANCE_ID</code> via <code>Environment=</code>.</li>
          <li><strong>Result in Week 9 Part 7:</strong> Restarting a stopped EC2 auto-boots Gunicorn, downloads <code>iris_model.pkl</code> from S3, passes 2 health checks, and rejoins ALB rotation seamlessly (takes <strong>2–3 min total</strong>, NOT 60s!).</li>
        </ul>
      `,
    },
    {
      title: "Week 9 Target States, SG Layering & Failover Math",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Expected progression:</strong> After TG created → <strong><code>Unused</code></strong> (no LB attached yet, checks don't run!) → After ALB created → <strong><code>Initial</code> / <code>Unhealthy</code></strong> (<code>ml-flask-sg</code> still blocks ALB!) → After <code>alb-sg</code> added to <code>ml-flask-sg:5000</code> → <strong><code>Healthy</code></strong>.</li>
          <li><strong>Why reference <code>alb-sg</code> ID, NOT an IP CIDR?</strong> AWS dynamically scales and replaces ALB nodes behind its DNS name — its IPs change over time. A CIDR rule silently breaks later; referencing <code>sg-...</code> always means <em>"whichever nodes are currently this ALB."</em></li>
          <li><strong>Cutover discipline:</strong> Add <code>alb-sg → 5000</code> FIRST, verify <code>http://&lt;alb-dns&gt;/health</code> works, THEN delete direct <code>My IP → 5000</code> (keep SSH <code>22</code> for logs).</li>
          <li><strong>Failover Detection Window:</strong> <code>gap (0..interval) + (unhealthy_threshold - 1) × interval</code>. For <code>30s</code> / <code>2</code> → <strong>60–90s</strong> (or <strong>20–30s</strong> at <code>10s</code> / <code>2</code>). During this window, ~50% of requests fail (<code>502</code>/<code>504</code>/<code>000</code>).</li>
          <li><strong>Why NOT <code>interval=5s, threshold=1</code>?</strong> Higher HTTP health-check load, <strong>flapping</strong> (evicting good nodes on a brief GC/network blip), and in-flight requests still fail regardless.</li>
        </ul>
      `,
    },
    {
      title: "The 4 Design-Decision Trade-Offs (Week 9 Part 9)",
      examSignal: true,
      html: `
        <ol>
          <li><strong>S3 for model vs. baking into AMI:</strong> Model retrains often → single upload + restart converges all servers, keeps AMI generic &amp; Git clean. <em>Trade-off:</em> boot-time S3 dependency (mitigated by <code>/health → 503</code>).</li>
          <li><strong>ALB (L7) vs. NLB (L4):</strong> ALB evaluates HTTP <code>/health</code> status codes (catches alive process with failed model load) + path routing. <em>Trade-off:</em> slightly higher latency &amp; dynamic IPs vs. NLB's lower latency/static IP/TCP speed.</li>
          <li><strong>2 Instances across 2 AZs:</strong> 2 instances remove single-VM SPOF; 2 AZs survive facility power/cooling failure (and ALB <em>requires</em> ≥2 AZs). <em>Trade-off:</em> 2× baseline compute + minor cross-AZ latency.</li>
          <li><strong>SG Layering (<code>alb-sg</code> → <code>ml-flask-sg</code>):</strong> Single public front door, port scans of EC2 <code>:5000</code> time out, dynamic node-IP resilience.</li>
        </ol>
      `,
    },
  ],
  interactive: "lab89_arch_forensics",
  mcqs: [
    {
      id: "l89q1",
      difficulty: "Trap",
      tag: "Target Group Unused",
      q: "In Week 9 Part 2, right after creating Target Group `ml-flask-targets` and registering both healthy EC2 instances on port 5000, both show status `Unused` ('not configured to receive traffic from the load balancer'). What should you do?",
      options: [
        "Open port 5000 to 0.0.0.0/0 on `ml-flask-sg`",
        "Restart Gunicorn via `sudo systemctl restart flaskapp`",
        "Proceed to create the ALB and attach the listener — `Unused` is expected because health checks only start once an ALB forwards to the target group",
        "Re-upload `iris_model.pkl` to S3",
      ],
      answer: 2,
      explanation:
        "AWS does not run health checks against an orphaned target group. `Unused` is the exact expected state after Part 2 — checks start as soon as the ALB listener attaches in Part 3.",
      whyWrong: [
        "Never open port 5000 to 0.0.0.0/0 — that breaks SG layering.",
        "Both instances already passed `/health` in Part 1.",
        null,
        "S3 model is unrelated to `Unused` target group state.",
      ],
    },
    {
      id: "l89q2",
      difficulty: "Hard",
      tag: "Failover Window Math",
      q: "Your Target Group uses `interval = 30s`, `unhealthy_threshold = 2`, `healthy_threshold = 2`. An instance stops unexpectedly right after a health check succeeded. Roughly how long until the ALB marks it `unhealthy`, and what do users experience meanwhile?",
      options: [
        "0 seconds; zero requests fail",
        "30 seconds; 100% of requests fail",
        "~60 seconds (30s gap + 30s for 2nd consecutive fail; range 60–90s generally, ~30–60s depending on exact timing); roughly 50% of requests fail with 502/504/000 during that window",
        "5 minutes; ALB waits for EC2 Auto Scaling grace period",
      ],
      answer: 2,
      explanation:
        "Gap until next check (up to 30s) + `(threshold − 1) × interval` (1 × 30s) = 30–60s (Week 9 notes 60–90s accounting for stop/TCP-drain/timeout delays). Until evicted, ALB keeps routing ~50% of requests to the dead node.",
      whyWrong: [
        "Health checks are periodic, never instant.",
        "With 2 healthy targets, only half of traffic hits the dead node.",
        null,
        "Grace period belongs to ASG, not ALB target eviction.",
      ],
    },
    {
      id: "l89q3",
      difficulty: "Trap",
      tag: "ALB vs NLB Health Check",
      q: "Gunicorn starts and binds to TCP port 5000, but S3 throws `AccessDenied` so `model` is `None`. Flask's `/health` returns HTTP `503`. Why does an ALB catch this while a basic TCP-check NLB misses it?",
      options: [
        "NLB cannot route to port 5000",
        "ALB operates at Layer 7 and inspects HTTP status codes (`200` matcher); a Layer 4 TCP check sees an open socket on :5000 and falsely marks the broken server healthy",
        "NLB blocks IAM role metadata calls",
        "ALB automatically fixes the S3 IAM policy",
      ],
      answer: 1,
      explanation:
        "Exact Week 9 Part 9.2 design decision! A dead model still leaves TCP port 5000 open. Only Layer 7 HTTP health checks evaluating `GET /health` → `200` detect the application-level failure.",
      whyWrong: [
        "NLB handles any TCP port including 5000.",
        null,
        "Load balancers never block IMDSv2.",
        "ALB never modifies IAM policies.",
      ],
    },
    {
      id: "l89q4",
      difficulty: "Scenario",
      tag: "Error Forensics",
      q: "You test your freshly launched Week 8 Flask instance: `curl http://<IP>:5000/health` returns `503` with `{\"error\":\"S3 error: AccessDenied\",\"status\":\"unhealthy\"}`. What does this immediately prove?",
      options: [
        "The Security Group is blocking port 5000",
        "Gunicorn crashed / `flaskapp.service` is stopped",
        "Network, SG, Gunicorn, and IAM role attachment ALL worked far enough to hit S3 — the problem is specifically the IAM role's policy (wrong bucket or missing `/*`)",
        "The client omitted Content-Type: application/json",
      ],
      answer: 2,
      explanation:
        "Because you got a JSON 503 *from Flask itself*, SG + Gunicorn worked! And `AccessDenied` (not `NoCredentialsError`) proves a role *is* attached — its policy ARN or `/*` is wrong.",
      whyWrong: [
        "An SG block causes a Timeout, never a JSON 503.",
        "A dead Gunicorn causes Connection Refused / 502, never a JSON 503.",
        null,
        "Missing Content-Type on POST causes 415, not GET /health 503 AccessDenied.",
      ],
    },
    {
      id: "l89q5",
      difficulty: "Hard",
      tag: "Recovery & systemd",
      q: "During Week 9 recovery, you restart `ml-flask-1`. The `loadtest.sh` status loop shows unbroken `200s` during the 2–3 minute wait, unlike the failure burst when stopping it. Why is recovery smooth AND why did it take 2–3 minutes instead of 60 seconds?",
      options: [
        "ALB hides failed checks by returning cached predictions; 2 min is DNS TTL",
        "Traffic only enters `ml-flask-1` AFTER it boots (40–70s), systemd starts Gunicorn, S3 downloads the model (5–20s), and 2 consecutive 30s health checks pass (30–60s)",
        "EC2 User Data re-runs `pip install` on every reboot",
        "CloudWatch waits 15 minutes before sending traffic",
      ],
      answer: 1,
      explanation:
        "Week 9 Part 7 highlights the **failure vs. recovery asymmetry**: failure is abrupt and drops requests until detected; recovery is graceful (zero errors) because the node stays out of rotation until boot + systemd + S3 load + 2×30s checks succeed.",
      whyWrong: [
        "ALB does not cache POST `/predict` responses.",
        null,
        "User Data runs on FIRST boot only — `systemd` restarts Gunicorn on subsequent boots!",
        "CloudWatch is not involved in target group re-entry.",
      ],
    },
    {
      id: "l89q6",
      difficulty: "Scenario",
      tag: "Week 8 Boot Failure",
      q: "A student launches a `t3.micro` (1 GB RAM) with Week 8 User Data, waits 10 minutes, and `curl localhost:5000/health` returns Connection Refused. `/var/log/flask-app.log` ends abruptly with the word `Killed` during `pip install`. What happened?",
      options: [
        "The GitHub repo was private",
        "The Linux OOM killer terminated `pip` for exceeding 1 GB RAM (fix: `--no-cache-dir`, swap, or `t3.small`)",
        "The S3 bucket did not exist",
        "Flask returned 415 Unsupported Media Type",
      ],
      answer: 1,
      explanation:
        "Installing `scikit-learn` + `numpy` + `boto3` spikes RAM near 1 GB on `t3.micro`. `Killed` with no Python traceback is the unmistakable signature of the OS OOM killer.",
      whyWrong: [
        "Private repo fails during `git clone` (auth prompt/hang), not `pip`.",
        null,
        "Missing S3 bucket produces HTTP `503 NoSuchBucket` after Flask starts.",
        "415 happens on POST requests missing `Content-Type`.",
      ],
    },
    {
      id: "l89q7",
      difficulty: "Trap",
      tag: "Why Localhost Works",
      q: "You SSH into `ml-flask-1` and `curl http://localhost:5000/health` returns `200 healthy`, yet `curl http://<EC2-PUBLIC-IP>:5000/health` from your laptop times out. What is the single most accurate conclusion?",
      options: [
        "Flask/Gunicorn is broken and needs reinstalling",
        "The application is healthy; the **Security Group** (inbound port 5000) or network firewall is blocking external access",
        "The IAM role is missing `s3:GetObject`",
        "The model file is corrupted",
      ],
      answer: 1,
      explanation:
        "In Week 9 Part 4.2, this exact side-by-side result is *desired* (ALB succeeds while direct IP:5000 times out). In Week 8, it pinpoints a Security Group / stale IP block — never touch the app code when localhost works!",
      whyWrong: [
        "`localhost:5000` returned 200 healthy, proving Flask/Gunicorn work.",
        null,
        "Model loaded fine (`healthy`).",
        "Model loaded fine (`healthy`).",
      ],
    },
  ],
  questions: [
    {
      type: "Long",
      marks: "Sec C · 12 marks",
      prompt: "Draw and label the complete Week 9 connected architecture (from Internet through ALB, Target Group, both EC2 instances across 2 AZs, Gunicorn/systemd, IAM Role, and S3). Then explain (a) why the architecture is called 'high availability' rather than 'fault-free', and (b) why your EC2 SG references `alb-sg` instead of an IP CIDR.",
      terms: ["Internet → HTTP:80 → alb-sg", "ALB (2+ AZs)", "Listener HTTP:80 → TG ml-flask-targets", "TCP:5000", "ml-flask-sg source=alb-sg ONLY", "Gunicorn + systemd", "IMDSv2", "EC2-S3-ReadOnly", "s3:GetObject bucket/*", "bounded self-correcting failure", "dynamic ALB node IPs"],
      answerHtml: `
        <p><strong>Diagram checklist (worth full marks):</strong> Show (1) <code>Internet</code> → <code>HTTP :80 (0.0.0.0/0)</code> → <strong>ALB</strong> (<code>ml-flask-alb</code>, <code>alb-sg</code>, spanning 2 subnets in <code>us-east-1a</code> &amp; <code>1b</code>); (2) Port translation <code>HTTP :80 → TCP :5000</code> into Target Group <code>ml-flask-targets</code> (health check <code>GET /health</code>, matcher <code>200</code>); (3) <code>ml-flask-1</code> (<code>1a</code>) &amp; <code>ml-flask-2</code> (<code>1b</code>) running <code>Gunicorn</code> under <code>systemd</code> with <code>ml-flask-sg</code> allowing <code>:5000</code> from <strong><code>alb-sg</code> ONLY</strong> (and SSH <code>:22</code> from My IP); (4) Outbound <code>s3:GetObject</code> via <code>EC2-S3-ReadOnly</code> IAM role (IMDSv2) to private S3 bucket <code>ml-iris-model-*</code> (Block Public Access ON).</p>
        <p><strong>(a) HA vs. Fault-Free:</strong> Requests <em>did</em> fail during the 60–90s detection window (shown by <code>502</code>/<code>504</code>/<code>000</code> bursts in <code>loadtest.sh</code>). High availability guarantees <strong>bounded, self-correcting failure</strong> with zero human intervention — not zero failed packets. Fault-free requires connection draining, retries, and eliminating remaining SPOFs (region, S3 bucket, ALB).</p>
        <p><strong>(b) SG referencing SG:</strong> AWS dynamically scales and replaces ALB nodes behind its DNS name, rotating IP addresses over time. A CIDR rule would silently break; referencing <code>alb-sg</code> dynamically authorizes whichever ENIs currently belong to the load balancer.</p>
      `,
    },
  ],
};
