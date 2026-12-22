export const overviewModule = {
  id: "overview",
  num: "00",
  group: "Start Here",
  shortTitle: "Exam Blueprint",
  title: "Exam Blueprint & Master Cheat Sheet",
  weightLabel: "2h Final",
  weightClass: "pill-amber",
  sources: ["Revision Notes", "Labs 1–10"],
  summary:
    "Your roadmap for tomorrow's 2-hour CE408L Cloud Computing Lab final. Roughly <strong>25% Pre-Mid</strong> (OpenMP/MPI, IAM, EC2/S3, VPC/NAT) and <strong>75% Post-Mid</strong> (ALB/ASG, GCP Serverless, Connected Flask+S3+ALB Deployment, and Terraform IaC). Toggle <strong>Exam Signal Only</strong> in the sidebar to spotlight every topic your instructor specifically flagged today.",
  stats: [
    { value: "2 hrs", label: "Total Exam Duration", color: "#38bdf8" },
    { value: "25% / 75%", label: "Pre-Mid vs. Post-Mid Split", color: "#f59e0b" },
    { value: "20 MCQs", label: "Section A (Expect Tricky Ones)", color: "#f43f5e" },
    { value: "Sec B + C", label: "Short + Long / Terraform Code", color: "#10b981" },
  ],
  concepts: [
    {
      title: "Confirmed Exam Structure (From Revision Session)",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Section A — 20 MCQs:</strong> Instructor explicitly noted you need to <em>study a bit extra</em> for MCQs — expect nuanced edge cases (e.g., <code>/*</code> ARN traps, <code>404</code> vs <code>502</code> vs <code>400</code>, Amdahl's cap, Gather vs Reduce, Terraform symbols, SG egress behavior).</li>
          <li><strong>Section B — Short Questions:</strong> Explicitly called out <strong>Terraform short</strong>, <strong>MPI short</strong>, and <strong>Deployment (Weeks 8–9) short</strong>.</li>
          <li><strong>Section C — Long / Scenario Questions:</strong> Heavy focus on <strong>Terraform code completion &amp; structs</strong>, connected Week 8/9 <strong>architecture diagram</strong>, failure forensics (public IP rotation, OOM, missing IAM policy, stale SG rules), ASG/ALB capacity analysis, and expandable Serverless architecture.</li>
        </ul>
      `,
    },
    {
      title: "How to Earn Full Marks: Technical Terms Over Vague Phrasing",
      examSignal: true,
      html: `
        <p>Your instructor emphasized: <strong>use technical terms, do not keep answers vague.</strong> Examiners grade for exact mechanisms and trade-offs.</p>
        <div class="phrasing-grid">
          <div class="phrasing-bad">
            <div class="phrasing-lbl">Avoid (Vague)</div>
            "It timed out because permissions were wrong."<br/>
            "Terraform remembers stuff and doesn't break."<br/>
            "ALB checks if the server is working."
          </div>
          <div class="phrasing-good">
            <div class="phrasing-lbl">Write This (Technical)</div>
            "A <strong>timeout</strong> means packets were dropped by the SG/NACL or missing route; <strong>AccessDenied (403)</strong> means the server responded and rejected the IAM identity."<br/>
            "Terraform achieves <strong>idempotence</strong> by reconciling HCL against <code>terraform.tfstate</code>."<br/>
            "The ALB executes <strong>Layer 7 HTTP health checks</strong> against <code>/health</code> expecting matcher <code>200</code>."
          </div>
        </div>
      `,
    },
    {
      title: "Timeout vs. Access Denied (Guaranteed Exam Question)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Symptom</th><th>Network Layer Reached?</th><th>Root Cause</th></tr>
          <tr><td><strong>Connection Timeout</strong> (<code>000</code> / hangs)</td><td><strong>No</strong> — packet dropped silently</td><td>Security Group missing inbound rule, stale <code>My IP</code>, NACL deny, no IGW/NAT route, or missing public IP.</td></tr>
          <tr><td><strong>Connection Refused</strong></td><td><strong>Yes</strong> — host rejected port</td><td>Server is reachable through firewall, but no process (Nginx/Gunicorn) is listening on that port (<code>systemctl status</code>).</td></tr>
          <tr><td><strong>Access Denied / 403</strong></td><td><strong>Yes</strong> — service rejected auth</td><td>Wrong/missing IAM policy, missing <code>/*</code> on object ARN, missing role binding, or Block Public Access enabled.</td></tr>
          <tr><td><strong>Permission denied (publickey)</strong></td><td><strong>Yes</strong> — SSH daemon rejected key</td><td>Wrong <code>.pem</code> file, wrong username (<code>ubuntu@</code>), or overly open key permissions (forgot <code>chmod 400</code> / <code>icacls</code>).</td></tr>
        </table></div>
      `,
    },
    {
      title: "Mandatory Cleanup Dependency Orders Across Labs",
      examSignal: false,
      html: `
        <p>Why AWS/GCP reject out-of-order deletions (classic MCQ / debugging question):</p>
        <ul>
          <li><strong>Lab 4 (EC2 + S3):</strong> Delete bucket policy → re-enable Block Public Access → <strong>Empty</strong> bucket (incl. versions) → Delete bucket; Terminate EC2 → Delete SG → Delete Key Pair → Delete IAM Role.</li>
          <li><strong>Lab 5 (VPC + NAT):</strong> Delete <strong>NAT Gateway</strong> (wait until <em>Deleted</em>) → Release <strong>Elastic IP</strong> → Terminate EC2s → Delete VPC.</li>
          <li><strong>Lab 6 (ALB + ASG):</strong> Delete <strong>ASG</strong> first (otherwise it replaces terminated EC2s!) → Delete ALB → Delete Target Group → Delete Launch Template.</li>
          <li><strong>Lab 7 (GCP Serverless):</strong> Delete <strong>Gateway</strong> (only idle-billed item) → Delete <strong>API Config</strong> → Delete <strong>API</strong> → Delete Function → Delete Bucket → Delete Service Account.</li>
          <li><strong>Lab 9 (Flask + ALB):</strong> Delete <strong>ALB</strong> → Delete <strong>Target Group</strong> → Terminate EC2s → Empty/Delete S3 → Delete <code>ml-flask-sg</code> before <code>alb-sg</code> (referencing rule trap!).</li>
        </ul>
      `,
    },
  ],
  extraHtml: `
    <div class="section-head"><h3><span class="section-tag">REF</span> Master HTTP Status Code Forensics Table (Labs 6–9)</h3></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Code</th><th>Layer Where It Occurs</th><th>Did App / Function Code Run?</th><th>Typical Lab Cause</th></tr></thead>
        <tbody>
          <tr><td><code>200 OK</code></td><td>App / ALB Target</td><td>Yes</td><td>Successful <code>GET /health</code> or <code>POST /predict</code> (matches TG success code <code>200</code>).</td></tr>
          <tr><td><code>201 Created</code></td><td>Cloud Run Function</td><td>Yes</td><td>Valid form JSON saved to Cloud Storage bucket (<code>submissions/YYYY-MM-DD/&lt;uuid&gt;.json</code>).</td></tr>
          <tr><td><code>204 No Content</code></td><td>Cloud Run Function</td><td>Yes (<code>OPTIONS</code> branch)</td><td>CORS preflight approved with <code>Access-Control-Allow-*</code> headers.</td></tr>
          <tr><td><code>400 Bad Request</code></td><td>Cloud Run / Flask</td><td>Yes</td><td>Malformed JSON, missing required fields, invalid email, or message &gt; 5000 chars / features != 4 numbers.</td></tr>
          <tr><td><code>403 Forbidden</code></td><td>Cloud Storage / S3 / IAM</td><td>Yes (failed at storage call)</td><td>Missing <code>roles/storage.objectCreator</code> binding, missing <code>/*</code> ARN, or private static S3 website.</td></tr>
          <tr><td><code>404 Not Found</code></td><td>API Gateway</td><td><strong>No</strong> (config mismatch)</td><td>Client called wrong path (e.g. <code>/submt</code> instead of <code>/submit</code> defined in OpenAPI YAML).</td></tr>
          <tr><td><code>405 Method Not Allowed</code></td><td>Cloud Run / Flask</td><td>Yes</td><td>Called <code>GET /submit</code> instead of <code>POST</code> (or <code>GET /predict</code>).</td></tr>
          <tr><td><code>415 Unsupported Media Type</code></td><td>Flask (without <code>force=True</code>)</td><td>Barely (rejected parsing)</td><td><code>curl</code> omitted <code>-H "Content-Type: application/json"</code> header.</td></tr>
          <tr><td><code>500 Internal Server Error</code></td><td>Cloud Run / Flask</td><td>Yes (crashed)</td><td>Unset <code>BUCKET_NAME</code> env var or unhandled exception inside function.</td></tr>
          <tr><td><code>502 Bad Gateway</code></td><td>API Gateway / ALB</td><td><strong>No</strong> (bad backend) or crashed</td><td>GCP: empty/wrong <code>x-google-backend</code> address. AWS ALB: reached target but Gunicorn crashed/connection dropped.</td></tr>
          <tr><td><code>503 Service Unavailable</code></td><td>ALB / Flask <code>/health</code></td><td>Yes (if Flask) / <strong>No</strong> (if ALB)</td><td>ALB: <strong>zero healthy targets</strong> (or provisioning). Flask: model failed to load (<code>NoCredentialsError</code> / <code>AccessDenied</code> / <code>NoSuchKey</code>).</td></tr>
          <tr><td><code>504 Gateway Timeout</code></td><td>ALB</td><td>Target hung</td><td>Target accepted TCP or didn't respond within timeout (e.g. dead/stopped EC2 during detection window).</td></tr>
          <tr><td><code>000</code> (curl) / <code>0</code> (PS)</td><td>Client Network</td><td><strong>No</strong></td><td>No HTTP response at all — TCP connect failed or client timed out (<code>--max-time 5</code>).</td></tr>
        </tbody>
      </table>
    </div>
  `,
};
