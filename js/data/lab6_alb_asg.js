export const lab6Module = {
  id: "lab6",
  num: "05",
  group: "Post-Mid (~75%)",
  shortTitle: "ALB, ASG & CW",
  title: "Lab 6: Elastic Load Balancing, Auto Scaling & CloudWatch",
  weightLabel: "Post-Mid · Numericals",
  weightClass: "pill-amber",
  sources: ["Week 6 Theory Manual"],
  summary:
    "Horizontal scaling mechanics, 4 ELB types, <strong>High Availability vs. Elasticity vs. Fault Tolerance</strong>, <strong>ALB/ASG capacity numericals</strong>, the <strong>Average-CPU trap</strong>, Target Tracking vs. Step/Simple scaling, and CloudWatch delay timelines.",
  concepts: [
    {
      title: "High Availability vs. Elasticity vs. Fault Tolerance",
      examSignal: true,
      html: `
        <ul>
          <li><strong>High Availability (HA):</strong> App keeps serving even if a component or entire AZ fails, via redundant copies across 2+ AZs + ALB health checks. <em>Does NOT mean zero failed requests — failure is bounded &amp; self-correcting!</em></li>
          <li><strong>Elasticity:</strong> Capacity automatically expands and shrinks to follow demand (Auto Scaling policies).</li>
          <li><strong>Fault Tolerance / Self-Healing:</strong> Failed workers are detected and replaced automatically without human action (ALB health checks + ASG replacement).</li>
          <li><strong>One-sentence rule:</strong> <em>ALB distributes traffic across <strong>existing</strong> workers; ASG changes <strong>how many</strong> workers exist.</em></li>
        </ul>
      `,
    },
    {
      title: "4 ELB Types & ALB Target States",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>ELB Type</th><th>Layer</th><th>Understands / Best For</th></tr>
          <tr><td><strong>ALB</strong> (Application)</td><td><strong>L7</strong></td><td>HTTP/HTTPS/gRPC/WebSocket, paths (<code>/api/*</code>), hosts, headers, HTTP status health checks.</td></tr>
          <tr><td><strong>NLB</strong> (Network)</td><td><strong>L4</strong></td><td>TCP/UDP/TLS, extreme throughput, ultra-low latency, <strong>static IP</strong>.</td></tr>
          <tr><td><strong>GWLB</strong> (Gateway)</td><td><strong>L3</strong></td><td>IP packets via GENEVE tunnels (firewalls / IDS appliances).</td></tr>
          <tr><td><strong>CLB</strong> (Classic)</td><td>L4/L7</td><td>Legacy — do not use for new workloads.</td></tr>
        </table></div>
        <p style="margin-top:8px"><strong>Target States:</strong> <code>initial</code> (checking, no traffic) → <code>healthy</code> (receives traffic) → <code>unhealthy</code> (removed; if <em>ALL</em> are unhealthy, ALB <strong>fails-open</strong> and routes anyway!) → <code>draining</code> (deregistering, default <strong>300s</strong> delay) · <code>unused</code> (no LB attached or target's AZ disabled on ALB).</p>
      `,
    },
    {
      title: "ASG Capacity Numericals & The Average-CPU Trap",
      examSignal: true,
      html: `
        <p><strong>Invariant:</strong> <code>min ≤ desired ≤ max</code> always. Target Tracking sizes scale changes roughly by:</p>
        <pre><code>new_capacity ≈ ceil( current_capacity × (current_metric / target_value) )
// Clamp final value into [min, max]!</code></pre>
        <ul>
          <li><code>3</code> instances at <code>100%</code> CPU, target <code>50%</code> → <code>3 × (100/50) = 6</code> (clamped to max 6).</li>
          <li><code>3</code> instances at <code>75%</code> CPU, target <code>50%</code> → <code>3 × (75/50) = 4.5 → 5</code> (rounds up).</li>
          <li><code>4</code> instances at <code>20%</code> CPU, target <code>50%</code> → <code>4 × (20/50) = 1.6 → 2</code> (respects min 2).</li>
        </ul>
        <div class="callout callout-rose" style="margin-top:6px">
          <strong>Average-CPU Trap (Exam Classic):</strong> Stressing ONLY 1 of 3 instances at <code>100%</code> while the other 2 idle at <code>3%</code> gives group average <code>(100 + 3 + 3) ÷ 3 = 35.3%</code> — <strong>below the 50% target → NO scale-out!</strong>
        </div>
      `,
    },
    {
      title: "Target Tracking vs. Step/Simple & 4 ASG Timers",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Aspect</th><th>Target Tracking</th><th>Step / Simple Scaling</th></tr>
          <tr><td>Config</td><td>1 metric + 1 target (e.g., CPU 50%) — <strong>NO fixed thresholds!</strong></td><td>User alarms with thresholds (e.g., &gt;70% +1, &lt;30% −1)</td></tr>
          <tr><td>Alarms</td><td>AWS auto-creates <code>AlarmHigh</code> / <code>AlarmLow</code></td><td>Created &amp; owned by you</td></tr>
          <tr><td>Scale speed</td><td><strong>Fast out</strong> (~3 min pts), <strong>slow in</strong> (~15 min pts)</td><td>Follows your alarm periods</td></tr>
        </table></div>
        <p style="margin-top:8px"><strong>4 Timers:</strong> <code>Health check grace period</code> (300s, don't kill booting server) · <code>Instance warm-up</code> (300s, don't trust new metrics yet) · <code>Cooldown</code> (300s, simple scaling pause) · <code>Deregistration delay</code> (300s, finish in-flight requests). <strong>CloudWatch:</strong> Basic = <strong>5 min</strong> (free) · Detailed = <strong>1 min</strong> (paid).</p>
      `,
    },
  ],
  interactive: "lab6_asg_calc",
  mcqs: [
    {
      id: "l6q1",
      difficulty: "Hard",
      tag: "ASG Numerical",
      q: "An ASG has `min = 2`, `desired = 3`, `max = 6`, with a Target Tracking policy set to `Average CPU = 50%`. Sudden traffic pushes all 3 instances to `75%` CPU. What new desired capacity does AWS calculate?",
      options: [
        "4",
        "5 (3 × 75/50 = 4.5, rounded up to 5)",
        "6 (immediately jumps to max)",
        "3 (no change until CPU hits 100%)",
      ],
      answer: 1,
      explanation:
        "Using the Target Tracking proportional formula: new_capacity ≈ 3 × (75 / 50) = 4.5 → rounded up to 5 (within [2, 6]).",
      whyWrong: [
        "AWS rounds up on scale-out to guarantee capacity meets target.",
        null,
        "Jumping to 6 would happen at ~100% CPU (3 × 100/50 = 6), not 75%.",
        "Target tracking reacts continuously to stay near 50%, not only at 100%.",
      ],
    },
    {
      id: "l6q2",
      difficulty: "Trap",
      tag: "Average-CPU Trap",
      q: "You have 3 running EC2 instances behind an ALB + ASG (target CPU = 50%). To test scaling, you run `stress` on Instance 1 pushing it to 100% CPU while Instances 2 and 3 sit at 3% CPU for 20 minutes. Nothing scales out. Why?",
      options: [
        "CloudWatch basic monitoring only checks Instance 2",
        "Target tracking scales on the GROUP average: (100 + 3 + 3) / 3 ≈ 35.3%, which is below 50%",
        "Health check grace period blocks scaling forever",
        "ALB cross-zone load balancing is disabled by default",
      ],
      answer: 1,
      explanation:
        "Classic Lab 6 trap (Sec 6.4): ASG evaluates the *group* average CPU across dimension `AutoScalingGroupName`. One pinned instance + two idle ones averages ~35%, well below 50%.",
      whyWrong: [
        "CloudWatch aggregates all instances in the ASG.",
        null,
        "Grace period applies only to newly launched instances (typically 300s), not 20 min on existing ones.",
        "Cross-zone load balancing is always ON for ALBs.",
      ],
    },
    {
      id: "l6q3",
      difficulty: "Trap",
      tag: "Target Tracking vs Step",
      q: "An exam prompt reads: 'Configure the ASG to scale out +1 instance when CPU > 70% and scale in −1 instance when CPU < 30%, doing nothing between 30% and 70%.' Which scaling policy is this describing?",
      options: [
        "Target Tracking scaling",
        "Step / Simple scaling with two user-managed CloudWatch alarms",
        "Scheduled scaling",
        "Predictive scaling",
      ],
      answer: 1,
      explanation:
        "Lab 6 Page 9 warns explicitly: Target Tracking takes ONE target value and has NO fixed thresholds/dead zone. Explicit >70% / <30% alarms with a 30–70% dead zone describe **Step or Simple scaling**.",
      whyWrong: [
        "Target tracking holds a single metric near a target value — no dead zone.",
        null,
        "Scheduled scaling uses cron timestamps, not CPU alarms.",
        "Predictive scaling uses ML forecasts from historical patterns.",
      ],
    },
    {
      id: "l6q4",
      difficulty: "Hard",
      tag: "ALB Fail-Open",
      q: "All 3 registered instances in an ALB Target Group fail their `/health` checks and turn `unhealthy`. What does the ALB do when a new HTTP request arrives?",
      options: [
        "Always returns 503 and refuses every connection permanently",
        "Automatically launches a new EC2 instance",
        "Enters 'fail-open' behavior and routes requests to all targets anyway rather than refusing all traffic",
        "Switches into NLB Layer-4 mode automatically",
      ],
      answer: 2,
      explanation:
        "Lab 6 Sec 3.2 notes that if *every* target in a target group is marked unhealthy, the ALB fails-open and sends requests to all registered targets rather than blackholing 100% of traffic (note: if 0 targets are registered or AZs mismatched, ALB returns 503).",
      whyWrong: [
        "That applies when there are zero registered/in-AZ targets; fail-open applies when targets exist but all fail health checks.",
        "ALB NEVER launches EC2 instances — that is the ASG's job.",
        null,
        "ALB cannot morph into an NLB.",
      ],
    },
    {
      id: "l6q5",
      difficulty: "Scenario",
      tag: "ALB vs ASG",
      q: "An architect deploys an Auto Scaling Group (`min 2, desired 3, max 6`) across two AZs, WITHOUT an Application Load Balancer. What is the resulting system behavior?",
      options: [
        "Highly available and elastic behind one DNS endpoint",
        "Balanced traffic across fixed instances, never replaced when dead",
        "Elastic and self-healing, but unusable as a single service because each EC2 has its own changing IP and nothing distributes traffic",
        "Completely non-functional because ASGs require ALBs to boot EC2s",
      ],
      answer: 2,
      explanation:
        "Lab 6 Sec 7: ALB without ASG = balanced but not elastic/self-healing. ASG without ALB = elastic/self-healing, but no single endpoint and no request distribution.",
      whyWrong: [
        "Requires BOTH ALB + ASG.",
        "Describes ALB *without* ASG.",
        null,
        "ASGs can launch EC2s independently of ALBs.",
      ],
    },
    {
      id: "l6q6",
      difficulty: "Scenario",
      tag: "ASG Health Check Type",
      q: "An EC2 instance behind an ALB stays `Running` (EC2 status checks 2/2 OK), but Gunicorn crashed so ALB marks it `unhealthy`. Yet the ASG never replaces it! Why?",
      options: [
        "The ASG's Health Check Type is set to EC2 (default) instead of ELB",
        "Cross-zone load balancing hides unhealthy targets from ASG",
        "CloudWatch detailed monitoring is turned off",
        "Instance warm-up prevents replacement forever",
      ],
      answer: 0,
      explanation:
        "By default, an ASG only monitors EC2 hypervisor/OS status checks. To make the ASG replace app-level failures detected by the ALB, you must enable **ELB health checks** on the ASG.",
      whyWrong: [
        null,
        "Cross-zone LB only controls routing across AZs.",
        "Detailed monitoring speeds up CPU alarms, not health replacement.",
        "Warm-up is finite (e.g., 300s) and affects scaling metric aggregation.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 6 marks",
      prompt: "Explain why scale-out is never instant in AWS Auto Scaling (list at least 5 sequential delays in basic monitoring) and why Target Tracking is deliberately faster to scale out than to scale in.",
      terms: ["Basic monitoring (5 min)", "evaluation periods", "EC2 boot + User Data", "ALB healthy threshold", "instance warm-up", "conservative scale-in (15 pts vs 3 pts)"],
      answerHtml: `
        <ol>
          <li><strong>CloudWatch collection delay:</strong> Basic monitoring reports CPU once every <strong>5 minutes</strong> (1 min if detailed).</li>
          <li><strong>Alarm evaluation periods:</strong> Needs several consecutive breaching points to enter <code>ALARM</code>.</li>
          <li><strong>ASG reaction:</strong> Raises <code>desired</code> capacity (seconds).</li>
          <li><strong>EC2 boot + User Data:</strong> Launches VM, boots OS, installs/starts app (1–3 min).</li>
          <li><strong>ALB health check:</strong> Must pass <code>healthy_threshold</code> consecutive checks (e.g., 2 × 15s = ~30s+).</li>
          <li><strong>Instance warm-up:</strong> Up to 300s before metrics are fully trusted in group average.</li>
        </ol>
        <p><strong>Asymmetry:</strong> Target tracking scales out aggressively (~3 one-minute points) because under-provisioning drops user traffic, but scales in conservatively (~15 consecutive low points) because premature termination causes flapping and degraded latency.</p>
      `,
    },
  ],
};
