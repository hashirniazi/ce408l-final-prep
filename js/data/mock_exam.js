export const mockExamModule = {
  id: "mock-exam",
  num: "09",
  group: "Final Simulator",
  shortTitle: "2h Mock Final",
  title: "Timed 2-Hour Mock Final Exam (CE408L)",
  weightLabel: "20 MCQs · Sec B · Sec C",
  weightClass: "pill-emerald",
  sources: ["25% Pre-Mid / 75% Post-Mid", "Revision Blueprint"],
  summary:
    "Full dress rehearsal for tomorrow's exam! Hit <strong>Start</strong> on the <strong>120:00 timer</strong> in the top bar. <strong>Section A</strong> has exactly <strong>20 hard MCQs</strong> (5 Pre-Mid / 15 Post-Mid). <strong>Section B &amp; C</strong> cover short technical questions plus 3 full long scenario &amp; Terraform code-completion problems.",
  stats: [
    { value: "5", label: "Pre-Mid MCQs (25%)", color: "#38bdf8" },
    { value: "15", label: "Post-Mid MCQs (75%)", color: "#f59e0b" },
    { value: "6", label: "Section B Short Qs", color: "#a78bfa" },
    { value: "3", label: "Section C Long Qs", color: "#10b981" },
  ],
  mcqs: [
    // --- 5 Pre-Mid MCQs (25%) ---
    {
      id: "m1",
      difficulty: "Hard",
      tag: "Pre-Mid · Amdahl's Law",
      q: "Your ML preprocessing pipeline has 25% strictly serial code and 75% perfectly parallelizable work. What is the maximum possible speedup even on a 512-core cluster?",
      options: ["4.0×", "5.0×", "128×", "512×"],
      answer: 0,
      explanation: "S_max = 1 / s = 1 / 0.25 = 4.0×. Even with N = 512, S(512) = 1 / (0.25 + 0.75/512) ≈ 3.98×.",
      whyWrong: [null, "5.0× corresponds to 20% serial (1/0.20).", "Ignores the serial fraction.", "Assumes 0% serial code."],
    },
    {
      id: "m2",
      difficulty: "Trap",
      tag: "Pre-Mid · MPI",
      q: "Each of 4 MPI ranks computes a partial dot product. You want Rank 0 to receive an array containing all 4 individual values so it can log each rank's contribution separately. Which collective call is required?",
      options: ["MPI_Reduce with MPI_SUM", "MPI_Gather", "MPI_Bcast", "MPI_Scatter"],
      answer: 1,
      explanation: "MPI_Gather preserves all individual values in rank order inside Rank 0's receive buffer. MPI_Reduce collapses them into one scalar.",
      whyWrong: ["Reduce sums them into one number, losing individual values.", null, "Bcast sends 1→all (wrong direction).", "Scatter splits 1→all (wrong direction)."],
    },
    {
      id: "m3",
      difficulty: "Trap",
      tag: "Pre-Mid · IAM",
      q: "An IAM user is given `Allow s3:GetObject` on `arn:aws:s3:::ce408-data` (missing `/*`) and `Allow s3:ListBucket` on `arn:aws:s3:::ce408-data`. When they run `aws s3 ls s3://ce408-data/` and then `aws s3 cp s3://ce408-data/file.txt .`, what happens?",
      options: [
        "Both succeed",
        "ls succeeds; cp fails with AccessDenied",
        "ls fails with AccessDenied; cp succeeds",
        "Both time out",
      ],
      answer: 1,
      explanation: "`s3:ListBucket` is a bucket-level action matching the bucket ARN (no `/*`), so `ls` succeeds! `s3:GetObject` is an object-level action needing `/*`, so `cp` fails with AccessDenied.",
      whyWrong: ["GetObject lacks /*.", null, "Exact opposite.", "IAM never causes network timeouts."],
    },
    {
      id: "m4",
      difficulty: "Scenario",
      tag: "Pre-Mid · EC2 & S3",
      q: "After stopping and restarting an EC2 instance used for a static demo, SSH fails with `Connection timed out`, while yesterday's browser link `http://<old-ip>` also times out. Which combination explains BOTH failures?",
      options: [
        "S3 Block Public Access turned back on",
        "The auto-assigned Public IPv4 changed on stop/start (no Elastic IP), AND/OR your ISP rotated your home IP making the SG's SSH rule stale",
        "The `.pem` private key expired overnight",
        "The instance lost its IAM role on stop/start",
      ],
      answer: 1,
      explanation: "Auto-assigned public IPv4 changes on every stop/start (unlike an EIP), and ISP IP rotation makes SG `/32` SSH rules stale → timeouts.",
      whyWrong: ["S3 doesn't affect EC2 SSH/HTTP.", null, "EC2 key pairs never expire.", "IAM instance profiles persist across stop/start."],
    },
    {
      id: "m5",
      difficulty: "Hard",
      tag: "Pre-Mid · VPC CIDR",
      q: "A custom VPC is `10.10.0.0/16`. You create a private database subnet `10.10.4.0/27`. How many usable IPv4 addresses can AWS assign to resources in that subnet?",
      options: ["32", "30", "27", "25"],
      answer: 2,
      explanation: "/27 gives 2^(32−27) = 32 total addresses. AWS reserves 5 (.0 network, .1 router, .2 DNS, .3 future, .31 broadcast), leaving 32 − 5 = 27 usable.",
      whyWrong: ["Forgets AWS reserved IPs.", "Subtracts 2 (standard IPv4) instead of 5 (AWS).", null, "Arithmetic error."],
    },
    // --- 15 Post-Mid MCQs (75%) ---
    {
      id: "m6",
      difficulty: "Hard",
      tag: "Post-Mid · ASG Numerical",
      q: "An ASG has `min=2, desired=4, max=8`, Target Tracking = `Average CPU 50%`. All 4 instances spike to `80%` CPU. What approximate new desired capacity is calculated?",
      options: ["5", "6", "7 (4 × 80/50 = 6.4 → rounds up to 7)", "8"],
      answer: 2,
      explanation: "4 × (80 / 50) = 6.4 → rounded up to 7, which stays within [min=2, max=8].",
      whyWrong: ["Too low to bring average CPU back to 50% (80×4/5 = 64%).", "80×4/6 = 53.3% > 50%; AWS rounds up on scale-out.", null, "Only hits 8 at 100% CPU (4 × 100/50 = 8)."],
    },
    {
      id: "m7",
      difficulty: "Trap",
      tag: "Post-Mid · ASG Trap",
      q: "You have 4 instances in an ASG (target CPU = 60%). You stress 1 instance to 100% CPU while the other 3 idle at 2%. Why does NO scale-out trigger?",
      options: [
        "ASG uses the max CPU across instances, not average",
        "Group average CPU is (100 + 2 + 2 + 2) / 4 = 26.5%, well below the 60% target",
        "Target tracking needs at least 5 instances",
        "ALB suppresses CloudWatch alarms",
      ],
      answer: 1,
      explanation: "Classic average-CPU trap: Target tracking evaluates the fleet-wide mean CPU across `AutoScalingGroupName`.",
      whyWrong: ["If it used max, it WOULD have scaled out.", null, "Works with any min/max >= 1.", "ALB never suppresses CloudWatch alarms."],
    },
    {
      id: "m8",
      difficulty: "Hard",
      tag: "Post-Mid · ALB Detection",
      q: "A Target Group has `interval = 10s`, `unhealthy_threshold = 2`. An instance crashes abruptly. What is the realistic detection window before the ALB marks it unhealthy?",
      options: ["0–10s", "10–20s (max 20–30s including timeout/drain)", "60–90s", "300s (deregistration delay)"],
      answer: 1,
      explanation: "Gap (0..10s) + (2−1)×10s = 10–20s (Lab 9 cites ~20–30s in practice with timeout overhead). Compare to 60–90s at interval=30s.",
      whyWrong: ["Can't detect 2 consecutive failures in 10s.", null, "That's for interval = 30s, not 10s.", "Deregistration delay applies to graceful removal, not failure detection."],
    },
    {
      id: "m9",
      difficulty: "Trap",
      tag: "Post-Mid · Serverless 502 vs 400",
      q: "A student runs `curl -X POST $GATEWAY_URL/submit -d '{\"name\":\"Ali\"}'` and gets `502 Bad Gateway`. A classmate runs the exact same command on their gateway and gets `400 Bad Request`. What is the difference?",
      options: [
        "Student 1's request never reached their function (broken `x-google-backend` in API GW); Student 2's function executed and rejected missing fields",
        "Student 1 had missing fields; Student 2 had a broken YAML",
        "502 means CORS error; 400 means IAM denied",
        "Both mean Cloud Storage rejected the upload",
      ],
      answer: 0,
      explanation: "502 at API Gateway = backend routing failure (function NEVER ran). 400 = function ran and validation rejected incomplete JSON (`Missing fields`).",
      whyWrong: [null, "Exact opposite.", "CORS is browser-only; IAM denial is 403.", "Storage IAM denial is 403."],
    },
    {
      id: "m10",
      difficulty: "Scenario",
      tag: "Post-Mid · Serverless Storage",
      q: "Your Cloud Run Function writes `submissions/2026-12-22/abc.json` to Cloud Storage and returns `403 PERMISSION_DENIED`. Yet `POST` with bad JSON returns `400`. What is missing?",
      options: [
        "API Gateway OpenAPI `/submit` route",
        "CORS `OPTIONS` handler",
        "`roles/storage.objectCreator` IAM binding on the bucket for the function's service account",
        "`BUCKET_NAME` environment variable",
      ],
      answer: 2,
      explanation: "400 proves API Gateway + Python validation work! 403 happens specifically at Step 8 when uploading to Cloud Storage without `roles/storage.objectCreator` on the bucket.",
      whyWrong: ["Bad JSON reached Python → route works.", "curl ignores CORS.", null, "Missing `BUCKET_NAME` raises KeyError → HTTP 500, not 403."],
    },
    {
      id: "m11",
      difficulty: "Trap",
      tag: "Post-Mid · Serverless CORS",
      q: "Which statement about CORS is FALSE?",
      options: [
        "CORS is enforced by the browser, not the server",
        "curl bypasses CORS preflight completely",
        "CORS protects your backend API from unauthorized hackers running Python scripts",
        "On GCP API Gateway, the Cloud Run Function itself must return `OPTIONS → 204` and `Access-Control-Allow-*` headers",
      ],
      answer: 2,
      explanation: "Lab 7 Theory Sec 7 explicitly states: **CORS is NOT an API security feature against attackers** — anyone can still call it via curl/Python! It protects *users* from malicious websites.",
      whyWrong: ["True.", "True.", null, "True — unlike AWS API Gateway, GCP requires handling CORS in function code."],
    },
    {
      id: "m12",
      difficulty: "Scenario",
      tag: "Post-Mid · Flask Deployment",
      q: "A Week 8 EC2 instance works when freshly booted. You stop it to save credits, start it the next day, and `http://<new-ip>:5000/health` returns `Connection refused` (even inside SSH on `localhost:5000`). Why?",
      options: [
        "The model in S3 was deleted overnight",
        "Gunicorn was started with `gunicorn --daemon` in User Data instead of being enabled as a `systemd` service, and User Data runs on first boot ONLY",
        "Security Group forgot port 5000",
        "The EC2 IAM role stopped rotating",
      ],
      answer: 1,
      explanation: "User Data runs ONCE on first boot. Without a `systemd` unit (`enable flaskapp`), a stop/start leaves the OS running with no Gunicorn process.",
      whyWrong: ["Would cause Flask to return 503 NoSuchKey, NOT Connection refused.", null, "SG block causes Timeout (not Connection refused inside localhost).", "Unrelated to port 5000 refusing connections."],
    },
    {
      id: "m13",
      difficulty: "Hard",
      tag: "Post-Mid · Week 8/9 Codes",
      q: "In Week 8, running `curl -X POST http://<ip>:5000/predict -d '{\"features\":[5.1,3.5,1.4,0.2]}'` on a vanilla Flask route (using `request.get_json()` without `force=True`) returns what HTTP status code?",
      options: ["400 Bad Request", "403 Forbidden", "415 Unsupported Media Type", "502 Bad Gateway"],
      answer: 2,
      explanation: "Omitting `-H \"Content-Type: application/json\"` causes Flask's strict `request.get_json()` to return **415 Unsupported Media Type** (Week 8 Sec 0.2 Issue 3).",
      whyWrong: ["400 is for invalid/malformed JSON when Content-Type IS set.", "Not an auth failure.", null, "No gateway/ALB is even in front."],
    },
    {
      id: "m14",
      difficulty: "Trap",
      tag: "Post-Mid · Week 9 SG Layering",
      q: "In Week 9 Part 4, why should you add `alb-sg → port 5000` FIRST and verify `http://<alb-dns>/health` BEFORE deleting your temporary `My IP → port 5000` rule?",
      options: [
        "AWS blocks adding a second rule on port 5000 otherwise",
        "So you keep a direct debugging path to the EC2s if the ALB path has a misconfiguration (verify new path before closing old path)",
        "Because `alb-sg` copies settings from `My IP`",
        "To avoid triggering a CloudWatch alarm",
      ],
      answer: 1,
      explanation: "Cutover discipline (Week 9 Sec 4.2): removing direct access before verifying the ALB strips your ability to isolate whether a failure is in Flask or in the ALB.",
      whyWrong: ["AWS allows multiple rules on the same port.", null, "SG rules don't copy from each other.", "No alarm triggers on SG edits."],
    },
    {
      id: "m15",
      difficulty: "Hard",
      tag: "Post-Mid · Terraform Lifecycle",
      q: "Which Terraform command creates ZERO cloud resources, compares HCL code against `terraform.tfstate` and real-world APIs, and prints `+`, `~`, `-`, or `-/+` symbols?",
      options: ["terraform init", "terraform plan", "terraform apply", "terraform refresh --destroy"],
      answer: 1,
      explanation: "`terraform plan` is strictly read-only — it inspects drift and prints the exact execution plan without mutating infrastructure.",
      whyWrong: ["`init` downloads provider plugins.", null, "`apply` executes mutations.", "Not a valid workflow flag."],
    },
    {
      id: "m16",
      difficulty: "Trap",
      tag: "Post-Mid · Terraform SG",
      q: "You write an `aws_security_group` in Terraform with `ingress` for port 22 and port 80, and NO `egress` block. After `terraform apply`, your EC2 `user_data` hangs on `apt-get update`. Why?",
      options: [
        "Ubuntu AMIs disable apt by default",
        "Unlike the AWS Console, Terraform strips the default Allow-All egress rule when no `egress` block is declared",
        "Terraform blocks port 80 inside `user_data`",
        "`user_data` needs `sudo`",
      ],
      answer: 1,
      explanation: "Terraform removes the default outbound rule unless you explicitly declare `egress { from_port=0, to_port=0, protocol=\"-1\", cidr_blocks=[\"0.0.0.0/0\"] }`.",
      whyWrong: ["apt works out of the box.", null, "Not true.", "User Data runs as root already."],
    },
    {
      id: "m17",
      difficulty: "Hard",
      tag: "Post-Mid · Terraform Code",
      q: "In Lab 10 Part 4, which expression assigns `aws_instance.web[count.index]` across different subnets (and thus different AZs)?",
      options: [
        "`subnet_id = data.aws_subnets.default.ids`",
        "`subnet_id = element(data.aws_subnets.default.ids, count.index)`",
        "`subnet_id = count(data.aws_subnets.default.ids)`",
        "`subnet_id = aws_subnet.all[*]`",
      ],
      answer: 1,
      explanation: "`element(list, index)` wraps cleanly across the subnet IDs list using `count.index` (0, 1, ...) so Server 0 lands in AZ-a and Server 1 in AZ-b.",
      whyWrong: ["Passes a list instead of a single string.", null, "`count` is not a function.", "Invalid syntax."],
    },
    {
      id: "m18",
      difficulty: "Scenario",
      tag: "Post-Mid · Terraform Drift",
      q: "An ops engineer adds port `8080` to `lab10-hashir-web-sg` via the AWS Console for a quick debug session. The next morning, running `terraform plan` displays `Objects have changed outside of Terraform` and plans to remove port `8080`. What is this called?",
      options: ["Idempotence failure", "Configuration drift (resolved by applying HCL as single source of truth)", "State corruption", "Circular dependency"],
      answer: 1,
      explanation: "Out-of-band manual changes cause **drift** between real infrastructure and Terraform code. `terraform apply` reconciles reality back to the HCL truth.",
      whyWrong: ["Idempotence means repeat runs match state.", null, "State file is intact and working as designed.", "No circular resource reference exists."],
    },
    {
      id: "m19",
      difficulty: "Trap",
      tag: "Post-Mid · Terraform State",
      q: "What sensitive security risk exists in Lab 10's `02-first-instance/main.tf` and `03-load-balanced/main.tf`?",
      options: [
        "`aws_ami` lookup exposes account passwords",
        "`tls_private_key.lab` writes the **RSA private key in plaintext inside `terraform.tfstate`** (local, unencrypted)",
        "`random_pet` uses weak MD5 hashing",
        "HCL comments are uploaded publicly to HashiCorp",
      ],
      answer: 1,
      explanation: "Explicitly warned in Lab 10 Appendix A.2: generating keys with `tls_private_key` embeds the private key directly inside `terraform.tfstate` — fine for a lab, unsafe for production without remote encrypted state/secrets management.",
      whyWrong: ["Public AMI metadata contains no secrets.", null, "Irrelevant.", "Comments stay local."],
    },
    {
      id: "m20",
      difficulty: "Hard",
      tag: "Post-Mid · Packaging & IaC",
      q: "When comparing packaging/transfer compression and IaC layers, which pairing is accurate?",
      options: [
        "Docker provisions VPCs; Terraform orchestrates pods; gzip archives Lambda functions",
        "Terraform provisions cloud infra (and `zip` bundles serverless code e.g. `archive_file`); `gzip` provides extra HTTP/asset compression; Docker packages apps; Kubernetes orchestrates containers",
        "Kubernetes replaces IAM; zip replaces TLS",
        "Terraform `init` deletes resources; `destroy` builds plugins",
      ],
      answer: 1,
      explanation: "Matches Lab 10 Part 7 Q1 + revision notes: Docker = packaging, Kubernetes = orchestration, Terraform = cloud infrastructure, `zip` = serverless deployment bundle, `gzip` = extra transfer/payload compression.",
      whyWrong: ["All roles scrambled.", null, "False.", "Opposite of actual commands."],
    },
  ],
  questions: [
    // Section B (6 short)
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "[Terraform] Explain what `terraform init`, `plan`, `apply`, and `destroy` do, and contrast the plan symbols `+`, `~`, `-`, and `-/+`.",
      terms: ["providers & lock file", "read-only diff", "terraform.tfstate", "reverse dependency order", "create / in-place / destroy / replacement"],
      answerHtml: `<p><code>init</code> downloads provider plugins and writes <code>.terraform.lock.hcl</code>. <code>plan</code> compares HCL, state, and live cloud APIs read-only. <code>apply</code> mutates infra and updates <code>terraform.tfstate</code>. <code>destroy</code> deletes resources in reverse dependency order.</p><p>Symbols: <code>+</code> create · <code>~</code> update in-place · <code>-</code> destroy · <code>-/+</code> destroy then recreate (forces replacement, e.g., changing <code>instance_type</code>).</p>`,
    },
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "[MPI & OpenMP] A job is 20% serial. Using Amdahl's Law, compute speedup at N=4 and N→∞. Then explain how `MPI_Gather` differs from `MPI_Reduce`.",
      terms: ["1/(s + (1-s)/N)", "2.5×", "5.0× ceiling", "all values array", "single aggregated value", "MPI_SUM"],
      answerHtml: `<p>At <code>N = 4</code>: <code>1 / (0.20 + 0.80/4) = 1 / 0.40 = 2.5×</code>. As <code>N → ∞</code>: <code>1 / 0.20 = 5.0×</code> hard ceiling. <code>MPI_Gather</code> collects every rank's individual output into an ordered array on root; <code>MPI_Reduce</code> applies an operator (e.g., <code>MPI_SUM</code>) to collapse all ranks' values into one scalar on root.</p>`,
    },
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "[Deployment] In Week 8, `curl localhost:5000/health` returns `503` with `NoCredentialsError` on one EC2 and `503` with `AccessDenied` on the second EC2. Diagnose each one separately.",
      terms: ["NoCredentialsError = no IAM role", "IMDSv2", "AccessDenied = bad policy/ARN", "/* suffix", "systemctl restart flaskapp"],
      answerHtml: `<p><strong>EC2 #1 (<code>NoCredentialsError</code>):</strong> No IAM role/instance profile is attached to the EC2, so <code>boto3</code> finds no credentials via IMDSv2. Fix: attach <code>EC2-S3-ReadOnly</code> and restart <code>flaskapp.service</code>.</p><p><strong>EC2 #2 (<code>AccessDenied</code>):</strong> Role <em>is</em> attached, but its inline policy rejected <code>s3:GetObject</code> — usually a typo in bucket name or missing trailing <code>/*</code> on the object ARN.</p>`,
    },
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "[Serverless] What causes a **cold start**, why does it conflict with low-latency constant workloads, and when would you pick an EC2/container fleet instead?",
      terms: ["scale-to-zero", "fresh container boot", "warm start", "bounded timeout/memory", "heavy bandwidth"],
      answerHtml: `<p>Because serverless scales to zero when idle, the first request after inactivity requires provisioning a fresh container runtime and loading dependencies (<strong>cold start</strong>, ~1–2s). Subsequent requests reuse the container (<strong>warm start</strong>). For constant high traffic, strict sub-10ms latency, heavy sustained bandwidth, or long-running jobs exceeding timeout/memory bounds, an EC2 + ASG fleet is cheaper and faster.</p>`,
    },
    {
      type: "Short",
      marks: "Sec B · 4 marks",
      prompt: "[ALB / HA] Define `healthy_threshold` and `unhealthy_threshold`. Why would setting `interval = 5s` and `unhealthy_threshold = 1` be a poor production choice?",
      terms: ["consecutive successes/failures", "health-check HTTP load", "flapping", "in-flight requests still fail"],
      answerHtml: `<p><code>healthy_threshold</code> = consecutive passing checks required to add a target into rotation. <code>unhealthy_threshold</code> = consecutive failures required to remove it. Setting <code>5s / 1</code> increases continuous HTTP load on every backend, causes <strong>flapping</strong> (evicting healthy nodes on a single brief GC pause/network blip), and still fails requests already in flight.</p>`,
    },
    {
      type: "Short",
      marks: "Sec B · 4 marks",
      prompt: "[VPC & IAM] Distinguish **Timeout** vs **Access Denied**, and state the 2 rules required for a private subnet EC2 to run `apt update` securely.",
      terms: ["network drop vs HTTP 403 auth reject", "NAT Gateway in public subnet + EIP", "private RT 0.0.0.0/0 -> nat"],
      answerHtml: `<p><strong>Timeout:</strong> packet dropped before reaching server (SG, NACL, missing route, stale IP). <strong>Access Denied:</strong> server reached and responded rejecting credentials/IAM policy. For <code>apt update</code> securely: (1) place a <strong>NAT Gateway with an Elastic IP inside a public subnet</strong>; (2) route <code>0.0.0.0/0 → nat-xxx</code> in the <strong>private</strong> subnet's route table.</p>`,
    },
    // Section C (3 long)
    {
      type: "Long",
      marks: "Sec C · 12 marks",
      prompt: "[Terraform Code Bug Hunt & Completion] Spot ALL 4 bugs/omissions in the Terraform snippet below and write the corrected blocks.",
      code: `variable "env" {
  type = string
  default = "dev"
  # TODO 1: reject anything not in ["dev","staging","prod"]
}

resource "aws_security_group" "web" {
  name   = "app-web-sg"
  vpc_id = data.aws_vpc.default.id
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # TODO 2: allow ONLY from aws_security_group.alb
  }
  # TODO 3: missing outbound rule!
}

resource "aws_instance" "web" {
  count         = 2
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
  subnet_id     = data.aws_subnets.default.ids # TODO 4: spread across AZs!
}`,
      terms: ["validation { condition = contains(...) }", "security_groups = [aws_security_group.alb.id]", "egress protocol = -1", "element(..., count.index)"],
      answerHtml: `
        <pre><code># Fix 1: Variable validation
variable "env" {
  type    = string
  default = "dev"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be one of: dev, staging, prod."
  }
}

# Fix 2 & 3: SG-to-SG ingress + explicit egress (Terraform strips default!)
resource "aws_security_group" "web" {
  name   = "app-web-sg"
  vpc_id = data.aws_vpc.default.id
  ingress {
    from_port       = 80
    to_port         = 80
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id]
  }
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Fix 4: Spread instances across subnets/AZs using element() + count.index
resource "aws_instance" "web" {
  count         = 2
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
  subnet_id     = element(data.aws_subnets.default.ids, count.index)
}</code></pre>
      `,
    },
    {
      type: "Long",
      marks: "Sec C · 12 marks",
      prompt: "[Connected Deployment Forensics] Trace the exact root cause and fix for each symptom observed during a Week 8 → Week 9 deployment: (a) `pip` log ends in `Killed`; (b) `curl http://<ALB>/health` returns `504` while `localhost:5000/health` works inside EC2; (c) `/health` returns `503 AccessDenied`; (d) `POST /predict` works through `curl` once then fails with `000`/`502` for 70 seconds after stopping `ml-flask-1` before returning to `200`.",
      terms: ["OOM killer (--no-cache-dir / t3.small)", "SG layering missing alb-sg -> 5000", "missing /* or wrong bucket ARN", "30s×2 detection window (60–90s)", "bounded HA failover"],
      answerHtml: `
        <ul>
          <li><strong>(a) <code>Killed</code> during pip:</strong> Linux OOM killer terminated pip on 1 GB <code>t3.micro</code> RAM. Fix: add <code>--no-cache-dir</code> in User Data, add swap, or upgrade to <code>t3.small</code>.</li>
          <li><strong>(b) ALB <code>504</code> vs. <code>localhost:5000</code> OK:</strong> App is healthy; <code>ml-flask-sg</code> is missing inbound TCP <code>5000</code> sourced from <code>alb-sg</code> (or inline/standalone SG conflict wiped it), or target AZ isn't enabled on ALB.</li>
          <li><strong>(c) <code>503 AccessDenied</code>:</strong> Role is attached, but IAM policy ARN is missing trailing <code>/*</code> or names the wrong bucket. Fix policy JSON and restart <code>flaskapp</code>.</li>
          <li><strong>(d) 70s burst of <code>000</code>/<code>502</code> → steady <code>200</code>:</strong> <strong>Normal expected HA failover!</strong> At <code>interval=30s</code>, <code>unhealthy_threshold=2</code>, detection takes 60–90s; half of traffic failed until <code>ml-flask-1</code> was marked <code>unhealthy</code> and removed, leaving <code>ml-flask-2</code> serving 100% cleanly.</li>
        </ul>
      `,
    },
    {
      type: "Long",
      marks: "Sec C · 10 marks",
      prompt: "[Serverless Expansion Scenario] Start with `Client → API Gateway → Cloud Run Function → Cloud Storage`. Design an expanded production architecture supporting: (1) searchable submission metadata, (2) async email alerts, (3) calling a private internal database inside a VPC, and (4) diagnosing a `404` on `/submt`, a `502` after editing YAML, and a `400` on invalid payload.",
      terms: ["Firestore / DynamoDB", "Pub/Sub + notifier function", "VPC Connector + Cloud NAT", "immutable config-v2", "404 route mismatch", "502 bad backend", "400 validation"],
      answerHtml: `
        <p><strong>Expanded Architecture:</strong> <code>Client → API Gateway (HTTPS, API keys, rate limits) → Cloud Run Function</code> which fans out to: (1) <strong>Firestore</strong> (indexed searchable metadata; note project-level IAM trade-off), (2) <strong>Cloud Storage</strong> (raw JSON/files with date prefix + UUID + bucket-scoped <code>objectCreator</code>), (3) <strong>Pub/Sub topic → Email-sender Function</strong> (since Pub/Sub has no native email sub), and (4) <strong>Serverless VPC Access Connector → Private Subnet DB</strong> (with <strong>Cloud NAT</strong> if outbound external API calls need a static EIP).</p>
        <p><strong>Error Trace:</strong> <code>404</code> on <code>/submt</code> = API Gateway path mismatch (function never ran). <code>502</code> after editing YAML = API configs are immutable; must deploy <code>config-v2</code> and update gateway with valid <code>x-google-backend</code>. <code>400</code> = API Gateway routed fine, Python function ran and rejected malformed JSON / missing fields.</p>
      `,
    },
  ],
};
