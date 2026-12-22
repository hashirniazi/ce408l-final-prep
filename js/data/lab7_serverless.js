export const lab7Module = {
  id: "lab7",
  num: "06",
  group: "Post-Mid (~75%)",
  shortTitle: "Serverless (GCP)",
  title: "Lab 7: Serverless Architecture — API Gateway, Cloud Run & Storage",
  weightLabel: "Post-Mid · High Yield",
  weightClass: "pill-amber",
  sources: ["Week 7 Theory", "Week 7 GCP Lab Manual"],
  summary:
    "Pay-as-you-go event-driven computing, <strong>cold starts vs. warm starts</strong>, statelessness &amp; bounded limits, tracing the <strong>9-step request flow &amp; exact HTTP codes (<code>404</code>, <code>502</code>, <code>400</code>, <code>403</code>, <code>201</code>)</strong>, CORS, immutable OpenAPI configs, and expandable serverless architectures.",
  concepts: [
    {
      title: "5 Properties of Serverless (Taxi vs. Owning a Car)",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Event-driven:</strong> Code sleeps until triggered by HTTP request, file upload, timer, or message.</li>
          <li><strong>Scales to zero (pay-as-you-go):</strong> Zero requests = zero running containers = <strong>\$0 idle cost</strong>.</li>
          <li><strong>Auto scales out:</strong> 1,000 concurrent requests spawn many parallel copies with zero config.</li>
          <li><strong>Stateless:</strong> Every container starts fresh; local RAM/disk vanish! Persist state in <strong>Cloud Storage / Firestore / DynamoDB</strong>.</li>
          <li><strong>Bounded:</strong> Hard limits on <strong>timeout, memory (e.g., 256Mi), and payload/bandwidth</strong>. <em>NOT for long-running video renders or heavy streaming bandwidth!</em></li>
        </ul>
        <p style="margin-top:6px"><strong>Cold Start:</strong> On the first call (or after idle), provider boots a fresh container (takes 1–2s — "waiting for the taxi"). Subsequent calls hit a warm container (<strong>warm start</strong>).</p>
      `,
    },
    {
      title: "Core Pipeline + How to Expand It (Open-Ended Exam Q!)",
      examSignal: true,
      html: `
        <p><strong>Base Lab 7 flow:</strong> <code>Client → API Gateway (OpenAPI 2.0) → Cloud Run Function → Cloud Storage</code></p>
        <p>Instructor noted: <em>"More than just a singular architecture can be correct — expand as needed!"</em> Good extensions:</p>
        <ul>
          <li><strong>Queryable data:</strong> Add <strong>Firestore</strong> (AWS: DynamoDB) — note <code>roles/datastore.user</code> is <em>project-level</em> (widens blast radius vs. bucket-level <code>objectCreator</code>!).</li>
          <li><strong>Async / email fan-out:</strong> Add <strong>Pub/Sub</strong> (message bus — has <em>no direct email subscriber</em>, unlike AWS SNS! Chain a 2nd function to send email).</li>
          <li><strong>Private DB / static outbound IP:</strong> Add <strong>Serverless VPC Access Connector + private subnet + Cloud NAT</strong> to reach private VPC resources securely.</li>
          <li><strong>Security/Scale:</strong> Add Cloud Armor / API keys / rate limits / CDN at gateway layer.</li>
        </ul>
      `,
    },
    {
      title: "4 Design Choices & CORS (Exam Favorites)",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Why UUID instead of counter <code>1,2,3</code>?</strong> Because serverless is <strong>stateless &amp; concurrent</strong> — 3 simultaneous copies reading a counter all get <code>5</code> and overwrite each other. A UUID requires <strong>zero coordination</strong>.</li>
          <li><strong>Why date prefix <code>submissions/YYYY-MM-DD/&lt;uuid&gt;.json</code>?</strong> Object stores are <strong>flat</strong> (no real folders). Slashes enable daily listing, lifecycle expiration rules, and avoiding millions of keys in one flat prefix.</li>
          <li><strong>Why <code>roles/storage.objectCreator</code> on 1 bucket?</strong> Write-only least privilege — cannot read, list, delete, or touch other buckets.</li>
          <li><strong>CORS Rule:</strong> Enforced by the <strong>BROWSER, NOT the server!</strong> <code>curl</code> skips preflight (<code>OPTIONS</code>) so <code>curl</code> succeeds while browser fails. CORS protects <em>users from malicious websites</em>, NOT APIs from attackers. GCP API GW doesn't inject CORS headers → function must handle <code>OPTIONS → 204</code> and return <code>Access-Control-Allow-*</code>.</li>
        </ul>
      `,
    },
    {
      title: "GCP vs. AWS Translation & Immutable API Configs",
      examSignal: false,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Concept</th><th>GCP (Lab 7)</th><th>AWS Equivalent</th></tr>
          <tr><td>Isolation Box / CLI</td><td>Project / <code>gcloud</code></td><td>Account / <code>aws</code></td></tr>
          <tr><td>Serverless Function</td><td>Cloud Run Function (<code>request.get_json()</code>)</td><td>Lambda (<code>json.loads(event['body'])</code>)</td></tr>
          <tr><td>Object Store</td><td>Cloud Storage (<code>gs://</code>)</td><td>S3 (<code>s3://</code>)</td></tr>
          <tr><td>Machine Identity</td><td>Service Account + Role binding</td><td>IAM Role + Inline Policy</td></tr>
          <tr><td>APIs Enabled?</td><td><strong>Must run <code>gcloud services enable</code></strong></td><td>Enabled by default</td></tr>
          <tr><td>Messaging</td><td>Pub/Sub (message bus, no email)</td><td>SNS (has native email sub)</td></tr>
        </table></div>
        <p style="margin-top:6px"><strong>OpenAPI Config Immutability Trap:</strong> Editing <code>openapi2-functions.yaml</code> changes NOTHING until you create a <strong>NEW config (<code>config-v2</code>)</strong> and run <code>gcloud api-gateway gateways update</code>.</p>
      `,
    },
  ],
  interactive: "lab7_serverless_dbg",
  mcqs: [
    {
      id: "l7q1",
      difficulty: "Trap",
      tag: "Status Code Layer",
      q: "You curl `POST $GATEWAY_URL/submit` and get `502 Bad Gateway`. Where should you look FIRST?",
      options: [
        "Line 25 of `main.py` where JSON fields are validated",
        "The `x-google-backend` address in `openapi2-functions.yaml` (and check if `$FUNC_URL` was empty when creating the config)",
        "The Cloud Storage bucket lifecycle rules",
        "Browser CORS settings",
      ],
      answer: 1,
      explanation:
        "A `502` from API Gateway occurs at **Step 3 — BEFORE your Python function ever executes**. There is zero point reading `main.py` until you fix the OpenAPI backend URL and deploy a new immutable config (`config-v2`).",
      whyWrong: [
        "Malformed JSON / validation inside `main.py` returns `400`, never `502`.",
        null,
        "Storage errors return `403` (permission) or `500` (crash), never `502`.",
        "CORS is enforced in browsers, not `curl`.",
      ],
    },
    {
      id: "l7q2",
      difficulty: "Scenario",
      tag: "HTTP Codes",
      q: "Match the client-observed HTTP status codes to their exact meanings in Lab 7: (i) `/submt` typo, (ii) missing `email` field, (iii) missing `roles/storage.objectCreator`, (iv) valid POST.",
      options: [
        "(i) 502, (ii) 403, (iii) 400, (iv) 200",
        "(i) 404, (ii) 400, (iii) 403, (iv) 201",
        "(i) 400, (ii) 404, (iii) 500, (iv) 201",
        "(i) 403, (ii) 405, (iii) 502, (iv) 204",
      ],
      answer: 1,
      explanation:
        "404 = path not found at API GW (config mismatch, function never ran); 400 = function ran and rejected bad input; 403 = Cloud Storage denied IAM write; 201 = Created successfully.",
      whyWrong: [
        "Every code is mismatched.",
        null,
        "Wrong path is 404 (not 400); IAM denial is 403 (not 500).",
        "204 is for CORS OPTIONS preflight, not POST creation.",
      ],
    },
    {
      id: "l7q3",
      difficulty: "Trap",
      tag: "CORS",
      q: "Your classmate comments out the `if request.method == \"OPTIONS\":` block in `main.py` and redeploys. `curl -X POST $GATEWAY_URL/submit ...` returns `201 Created`, but their web browser shows a CORS error. Why?",
      options: [
        "API Gateway blocks web browsers using User-Agent filtering",
        "CORS is enforced by the browser (not the server). `curl` never sends an OPTIONS preflight or checks Access-Control-Allow-* headers",
        "Browsers require HTTP/1.0 while curl uses HTTP/2",
        "The service account expired in the browser session",
      ],
      answer: 1,
      explanation:
        "CORS is strictly a **browser-enforced** safeguard implementing exceptions to the same-origin policy. The server merely gives consent via `OPTIONS → 204` + `Access-Control-Allow-*` headers. `curl` ignores CORS completely.",
      whyWrong: [
        "API Gateway does not block browsers by User-Agent.",
        null,
        "HTTP version is unrelated to CORS preflight failures.",
        "The function runs under the SA — browsers never touch GCP service accounts.",
      ],
    },
    {
      id: "l7q4",
      difficulty: "Hard",
      tag: "Stateless Concurrency",
      q: "Three users submit the contact form in the exact same millisecond. Why does Lab 7 generate a random UUID (`uuid.uuid4()`) instead of reading a counter from a file and adding 1?",
      options: [
        "Cloud Storage forbids numeric filenames",
        "Cloud Run scales out to 3 independent stateless containers; a shared counter causes race conditions/overwrites unless coordinated by a slow lock or transaction",
        "UUIDs compress better with gzip",
        "API Gateway requires UUIDs in HTTP headers",
      ],
      answer: 1,
      explanation:
        "Because serverless containers are stateless and run concurrently, all three would read the same counter value (e.g., `5`) and overwrite `5.json`. UUIDs guarantee uniqueness with zero coordination.",
      whyWrong: [
        "Numeric object keys like `5.json` are totally valid.",
        null,
        "Random UUIDs actually compress worse than small integers.",
        "API Gateway does not enforce UUID headers.",
      ],
    },
    {
      id: "l7q5",
      difficulty: "Hard",
      tag: "OpenAPI Config Immutability",
      q: "You fix a typo in `openapi2-functions.yaml` (changing `/submt` to `/submit`), save the file, and immediately curl `$GATEWAY_URL/submit`. It still returns `404`. Why?",
      options: [
        "You must restart the Cloud Storage bucket",
        "API Gateway API configs are immutable — editing the local YAML does nothing until you create a new config (e.g., `config-v2`) and run `gateways update`",
        "Cloud Run caches 404 errors for 24 hours",
        "You forgot to run `terraform init`",
      ],
      answer: 1,
      explanation:
        "Lab 7 Part 6 & Troubleshooting table: **API configs are immutable.** You must create a new config ID (`contact-form-config-v2`) and update the gateway to point to it.",
      whyWrong: [
        "Buckets don't restart or control API Gateway routes.",
        null,
        "The gateway never even routed the request to Cloud Run.",
        "Lab 7 uses gcloud CLI, not Terraform.",
      ],
    },
    {
      id: "l7q6",
      difficulty: "Scenario",
      tag: "Serverless Limits",
      q: "For which workload is a serverless Cloud Run Function / AWS Lambda a POOR architectural choice?",
      options: [
        "A contact form receiving 15 submissions per day",
        "Processing a 6-hour 4K video transcoding stream requiring 16 GB VRAM and heavy sustained bandwidth",
        "Validating JSON webhooks and writing records to S3/Cloud Storage",
        "Triggering a notification whenever a file lands in a bucket",
      ],
      answer: 1,
      explanation:
        "Serverless functions are **bounded** (timeout, memory, payload/bandwidth limits) and optimized for short, bursty, event-driven jobs. Long-running heavy-bandwidth workloads belong on dedicated VMs/containers.",
      whyWrong: [
        "Ideal for scale-to-zero pay-as-you-go.",
        null,
        "Classic serverless use case (Lab 7).",
        "Ideal event-driven trigger.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Compare AWS Lambda's JSON parsing (`json.loads(event['body'])`) with GCP Cloud Run Functions (`request.get_json(silent=True)`), AND explain why `roles/datastore.user` (Firestore bonus) increases the blast radius compared to `roles/storage.objectCreator` on a bucket.",
      terms: ["event dict raw string", "Flask request object", "silent=True → 400", "project-level IAM", "bucket-level IAM", "least privilege / blast radius"],
      answerHtml: `
        <p><strong>Lambda vs Cloud Run contract:</strong> AWS API Gateway wraps the HTTP request inside an <code>event</code> dictionary where <code>event['body']</code> is a raw JSON string, requiring <code>json.loads()</code>. A GCP Cloud Run Function receives a Flask-style <code>request</code> object whose <code>request.get_json(silent=True)</code> parses the JSON directly (returning <code>None</code> on bad JSON so code can politely return HTTP <code>400</code> instead of crashing with <code>500</code>).</p>
        <p><strong>Blast radius trade-off:</strong> Cloud Storage supports <strong>bucket-level</strong> IAM bindings (<code>roles/storage.objectCreator</code> on one bucket — write-only, no read/list/delete). Firestore lacks per-collection IAM, so <code>roles/datastore.user</code> must be granted at the <strong>project level</strong>, widening the blast radius across all collections/documents if the function is compromised.</p>
      `,
    },
  ],
};
