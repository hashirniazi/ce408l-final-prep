export const lab10Module = {
  id: "lab10",
  num: "08",
  group: "Post-Mid (~75%)",
  shortTitle: "Terraform IaC",
  title: "Lab 10: Infrastructure as Code with Terraform (Sec B & C Core!)",
  weightLabel: "Post-Mid · Sec C Heavy",
  weightClass: "pill-rose",
  sources: ["Lab 10 Manual (All 27 pp.)", "01/02/03 .tf"],
  summary:
    "Your instructor heavily emphasized <strong>Terraform</strong> for <strong>Section B &amp; Section C</strong> — including <strong>code completion, structs, fill-in-the-blank, init/plan/apply/destroy &amp; symbols, idempotence, state &amp; drift, Terraform vs. AWS SGs, and IaC critiques</strong>. This tab covers the <em>entire</em> 27-page manual including the full Appendix HCL.",
  concepts: [
    {
      title: "The 4 Lifecycle Commands & Plan Symbols",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Command</th><th>What It Actually Does</th></tr>
          <tr><td><code>terraform init</code></td><td>Downloads provider plugins (<code>.terraform/</code>) &amp; creates lock file (<code>.terraform.lock.hcl</code>). Run once per folder.</td></tr>
          <tr><td><code>terraform plan</code></td><td>Read-only refresh vs state; shows exact <em>execution plan</em>. <strong>Creates nothing!</strong></td></tr>
          <tr><td><code>terraform apply</code></td><td>Executes plan after typing <code>yes</code>; writes real IDs to <code>terraform.tfstate</code>.</td></tr>
          <tr><td><code>terraform destroy</code></td><td>Deletes every managed resource in <strong>reverse dependency order</strong> (listener → ALB → TG → EC2s → SGs).</td></tr>
        </table></div>
        <p style="margin-top:8px"><strong>Plan Symbols (Exam Favorite):</strong><br/>
        <code>+</code> <strong>create</strong> &nbsp;·&nbsp; <code>-</code> <strong>destroy</strong> &nbsp;·&nbsp; <code>~</code> <strong>update in-place</strong> &nbsp;·&nbsp; <code>-/+</code> <strong>destroy then replace</strong> (<code>forces replacement</code>, e.g., changing <code>instance_type</code> or <code>local_file</code>!) &nbsp;·&nbsp; <code>&lt;=</code> read data source.</p>
      `,
    },
    {
      title: "Idempotence, State File & Drift Detection",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Idempotence:</strong> Running <code>terraform apply</code> twice with unchanged code gives <code>0 added, 0 changed, 0 destroyed</code> — random values (<code>random_pet</code>, <code>random_integer</code>) do <strong>NOT</strong> regenerate, one-time creation, no unintended reversals!</li>
          <li><strong>State File (<code>terraform.tfstate</code>):</strong> JSON file mapping HCL blocks to real cloud IDs ("Terraform's memory"). <strong>Delete it →</strong> Terraform forgets existing infra and tries to recreate everything (causing <code>InvalidKeyPair.Duplicate</code> &amp; orphaned billable servers!).</li>
          <li><strong>State lock error:</strong> Interrupted run → <code>terraform force-unlock &lt;ID&gt;</code>.</li>
          <li><strong>State security risk:</strong> <code>tls_private_key</code> stores the <strong>private key in plaintext</strong> inside <code>tfstate</code>! Never commit <code>*.tfstate</code> or <code>*.pem</code>; production uses encrypted remote S3 backend + DynamoDB locking.</li>
          <li><strong>Drift (Part 5.1):</strong> Adding port <code>8080</code> manually in AWS Console → <code>terraform plan</code> prints <em>"Objects have changed outside of Terraform"</em> → <code>apply</code> deletes it. <strong>Code is the single source of truth!</strong></li>
        </ul>
      `,
    },
    {
      title: "Terraform SGs vs. AWS Console SGs (Huge Trap!)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Behavior</th><th>AWS Console SG</th><th>Terraform <code>aws_security_group</code></th></tr>
          <tr><td><strong>Default Egress</strong></td><td>Automatically adds Allow-All outbound (<code>0.0.0.0/0</code>)</td><td><strong>STRIPS default egress!</strong> You must explicitly write <code>egress { from_port=0, to_port=0, protocol="-1", cidr_blocks=["0.0.0.0/0"] }</code> (or instances can't run <code>apt</code>/S3!).</td></tr>
          <tr><td><strong>SG-to-SG Ref</strong></td><td>Pick <code>sg-...</code> from dropdown</td><td><code>security_groups = [aws_security_group.alb.id]</code> (also builds <strong>implicit dependency graph</strong>!).</td></tr>
          <tr><td><strong>Inline vs Standalone Rules</strong></td><td>Flat list of rules</td><td><strong>NEVER mix</strong> inline <code>ingress{}</code> inside <code>aws_security_group</code> with standalone <code>aws_security_group_rule</code> — Terraform silently wipes the standalone rules! <em>(Real bug we hit in Week 9!)</em></td></tr>
          <tr><td><strong>Manual Edits</strong></td><td>Persist silently forever</td><td>Flagged as <strong>drift</strong> on next <code>plan</code> and reverted on <code>apply</code>.</td></tr>
        </table></div>
      `,
    },
    {
      title: "HCL Structs, Variables, Versioning & Compression",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Version constraints:</strong> <code>version = "~&gt; 5.0"</code> = pessimistic operator (allows <code>5.x</code>, blocks breaking <code>6.0</code>!).</li>
          <li><strong>Variables &amp; Validation (<code>dev</code>/<code>staging</code>/<code>prod</code>):</strong>
            <code>variable "environment" { type = string; default = "dev"; validation { condition = contains(["dev","staging","prod"], var.environment); error_message = "..." } }</code>
            — catches typos like <code>environment="banana"</code> at <strong>plan time</strong> before touching AWS!</li>
          <li><strong>Precedence:</strong> <code>-var</code> CLI flag &gt; <code>terraform.tfvars</code> &gt; <code>default</code> in <code>variables.tf</code>.</li>
          <li><strong>Multi-AZ distribution:</strong> <code>count = var.instance_count</code> + <code>element(data.aws_subnets.default.ids, count.index)</code> + splat output <code>aws_instance.web[*].id</code> + <code>for</code> comprehension.</li>
          <li><strong><code>data</code> vs <code>resource</code>:</strong> <code>data</code> <em>reads</em> existing infra (<code>aws_vpc</code>, <code>aws_subnets</code>, <code>aws_ami</code>); <code>resource</code> <em>creates/manages</em> infra.</li>
          <li><strong>Packaging / Compression (notes):</strong> Serverless code bundles use <strong><code>zip</code></strong> (e.g., Terraform <code>archive_file</code> producing <code>.zip</code> for Lambda); HTTP/asset transfers use <strong><code>gzip</code></strong> for extra compression (smaller payloads, lower latency/egress cost).</li>
        </ul>
      `,
    },
    {
      title: "IaC Critique: What's Good & What Can Be Improved (Fill-in-the-Blank / Long)",
      examSignal: true,
      span: 2,
      html: `
        <div class="grid-2" style="margin-top:4px">
          <div>
            <strong style="color:var(--emerald)">Strengths (Lab 10):</strong>
            <ul>
              <li>Repeatable, version-controlled, peer-reviewable infrastructure.</li>
              <li>Implicit dependency graph orders creation &amp; destruction automatically.</li>
              <li>Pre-flight safety via <code>plan</code> &amp; variable <code>validation</code> blocks.</li>
              <li>Continuous drift detection &amp; 1-command teardown (prevents idle bills).</li>
            </ul>
          </div>
          <div>
            <strong style="color:var(--rose)">Lab 10 Limitations → Production Improvements:</strong>
            <ul>
              <li><strong>Local plaintext <code>tfstate</code> + embedded private key</strong> → Remote encrypted S3 backend + state locking + AWS Secrets Manager / pre-existing key pairs.</li>
              <li><strong><code>-/+</code> replacement downtime</strong> (changing <code>instance_type</code> destroys live VM first) → <code>lifecycle { create_before_destroy = true }</code> or ASG rolling refresh.</li>
              <li><strong>Default VPC + HTTP-only <code>:80</code></strong> → Custom VPC module (public/private subnets + NAT per AZ) + ACM TLS (<code>:443</code>) / CloudFront.</li>
              <li><strong>Copy-pasted files per env</strong> → Reusable <strong>Terraform modules</strong> + separate <code>dev.tfvars</code> / <code>staging.tfvars</code> / <code>prod.tfvars</code> &amp; CI/CD pipelines.</li>
            </ul>
          </div>
        </div>
        <p style="margin-top:8px"><strong>Docker vs. Kubernetes vs. Terraform (Lab 10 Part 7 Q1):</strong> All solve <em>reproducibility &amp; automation</em> at different layers — <strong>Docker</strong> = app packaging/runtime container, <strong>Kubernetes</strong> = container orchestration &amp; scaling, <strong>Terraform</strong> = cloud infrastructure provisioning (VPCs, EC2, ALB, IAM, S3).</p>
      `,
    },
  ],
  interactive: "lab10_hcl_sandbox",
  mcqs: [
    {
      id: "l10q1",
      difficulty: "Trap",
      tag: "Plan Symbols",
      q: "You run `terraform plan -var=\"instance_type=t3.small\"` on a running `t3.micro` EC2. Terraform prints `-/+ resource \"aws_instance\" \"web\"` with `# forces replacement` and `Plan: 2 to add, 0 to change, 2 to destroy`. What does `-/+` mean?",
      options: [
        "Update in-place with zero downtime",
        "Remove the resource from `terraform.tfstate` without touching AWS",
        "Destroy the existing instance first, then create a brand-new replacement instance (causes downtime unless mitigated)",
        "Create a data source lookup only",
      ],
      answer: 2,
      explanation:
        "`-/+` indicates **destroy and recreate (replacement)**. Because changing certain attributes (or `local_file` content) forces replacement, Terraform destroys the old resource first (by default) then builds the new one — causing downtime on live servers unless `create_before_destroy` / ASG is used.",
      whyWrong: [
        "`~` (tilde) means update in-place.",
        "`terraform state rm` removes from state without destroying.",
        null,
        "`<=` means read a data source.",
      ],
    },
    {
      id: "l10q2",
      difficulty: "Trap",
      tag: "Terraform vs AWS SG",
      q: "In Terraform, you define an `aws_security_group` with two `ingress` blocks (22, 80) and **omit** any `egress` block, assuming AWS will keep the default allow-all outbound rule. What actually happens after `terraform apply`?",
      options: [
        "AWS preserves default Allow-All egress automatically",
        "Terraform strips the default egress rule, leaving ZERO outbound rules — blocking `apt update`, S3 API calls, and external connections",
        "Terraform fails syntax validation with MissingEgressError",
        "Terraform opens port 443 outbound automatically",
      ],
      answer: 1,
      explanation:
        "Major Terraform-vs-AWS-Console difference! Unlike the Console, Terraform's `aws_security_group` **removes the default allow-all egress rule** unless you explicitly declare `egress { from_port = 0, to_port = 0, protocol = \"-1\", cidr_blocks = [\"0.0.0.0/0\"] }`.",
      whyWrong: [
        "That's only true in the AWS Console, NOT Terraform.",
        null,
        "`egress` is optional in HCL — Terraform silently applies zero outbound rules.",
        "Terraform never invents undeclared port 443 rules.",
      ],
    },
    {
      id: "l10q3",
      difficulty: "Hard",
      tag: "Mixed SG Rules Bug",
      q: "A team defines an inline `ingress` block (SSH 22) inside `aws_security_group.ml_flask_sg` in `main.tf`, AND defines a separate `aws_security_group_rule` (ALB port 5000) in `alb.tf`. On the next `terraform apply`, the ALB starts returning `504 Gateway Time-out` / `Target.Timeout`. Why?",
      options: [
        "Port 5000 is reserved by AWS",
        "Mixing inline `ingress` blocks with standalone `aws_security_group_rule` causes Terraform to treat inline rules as authoritative and WIPE the standalone port 5000 rule",
        "ALB ignores standalone security group rules",
        "Two `.tf` files cannot share the same folder",
      ],
      answer: 1,
      explanation:
        "Exact real-world bug we diagnosed in Week 9! HashiCorp explicitly warns never to mix inline `ingress`/`egress` with `aws_security_group_rule` on the same SG — they conflict and Terraform deletes the standalone rule on apply.",
      whyWrong: [
        "Port 5000 is totally valid for Flask/Gunicorn.",
        null,
        "AWS treats all SG rules identically regardless of how Terraform created them.",
        "Terraform merges all `.tf` files in a directory into one root module.",
      ],
    },
    {
      id: "l10q4",
      difficulty: "Hard",
      tag: "Version Constraint",
      q: "In `required_providers`, what does `version = \"~> 5.0\"` allow Terraform to download during `terraform init`?",
      options: [
        "Only exactly 5.0.0",
        "Any version >= 5.0.0 and < 6.0.0 (allows minor/patch updates, blocks breaking major 6.0)",
        "Any version >= 5.0.0 including 6.0 and 7.0",
        "Only versions older than 5.0",
      ],
      answer: 1,
      explanation:
        "The pessimistic constraint operator `~>` allows only the rightmost specified component to increment. `~> 5.0` permits `5.0`, `5.1`, `5.99`, while blocking `6.0`. (`~> 5.0.1` would allow `5.0.x` only.)",
      whyWrong: [
        "Exact match would be `= 5.0.0` or `5.0.0`.",
        null,
        "That would be `>= 5.0`, risking breaking major changes.",
        "That would be `< 5.0`.",
      ],
    },
    {
      id: "l10q5",
      difficulty: "Scenario",
      tag: "Lost State File",
      q: "You accidentally delete `terraform.tfstate` after creating your Lab 10 Part 4 stack (2 EC2s, ALB, key pair `lab10-hashir-key`), and then run `terraform apply`. What happens?",
      options: [
        "Terraform refreshes everything cleanly from AWS tags with 0 changes",
        "Terraform forgets every existing resource and tries to recreate all 11 from scratch — colliding with existing names (`InvalidKeyPair.Duplicate`) and risking orphaned billable resources",
        "Terraform automatically destroys the running EC2s for safety",
        "Terraform reads the state from `.terraform.lock.hcl`",
      ],
      answer: 1,
      explanation:
        "Lab 10 Sec 2.6 & Part 7 Q2: `terraform.tfstate` is Terraform's sole record of managed resources. Deleting it breaks idempotence and causes Terraform to attempt duplicate creation.",
      whyWrong: [
        "Terraform does not discover unmanaged AWS resources by tags.",
        null,
        "Without state, Terraform has no idea those EC2s exist to destroy.",
        "`.terraform.lock.hcl` records provider plugin versions/hashes, NOT infrastructure state.",
      ],
    },
    {
      id: "l10q6",
      difficulty: "Scenario",
      tag: "Variable Validation",
      q: "You run `terraform apply -var=\"environment=banana\"` on `01-mechanics/main.tf`. At what stage does Terraform fail, and what happens to existing resources?",
      options: [
        "Fails after creating `random_pet` and leaves half-built infra",
        "Fails during **plan/validation** BEFORE any resource is touched or created",
        "Silently defaults back to `\"dev\"`",
        "Fails only during `terraform destroy`",
      ],
      answer: 1,
      explanation:
        "The `validation { condition = contains([\"dev\",\"staging\",\"prod\"], var.environment) }` block runs before mutating anything, catching typos safely at plan time.",
      whyWrong: [
        "Nothing is created when validation fails.",
        null,
        "Explicitly passed invalid `-var` never silently falls back to default.",
        "Destroy does not silently accept invalid variable values either.",
      ],
    },
    {
      id: "l10q7",
      difficulty: "Trap",
      tag: "Data vs Resource",
      q: "Which statement correctly distinguishes `data \"aws_ami\" \"ubuntu\"` from `resource \"aws_instance\" \"web\"`?",
      options: [
        "`data` creates a new AMI; `resource` reads an existing instance",
        "`data` is a read-only lookup of existing cloud objects (never created/destroyed by Terraform); `resource` defines lifecycle-managed infrastructure",
        "`terraform destroy` deletes both `data` and `resource` blocks",
        "`data` blocks require `count`",
      ],
      answer: 1,
      explanation:
        "`data` sources only query external existing objects (default VPC, Canonical Ubuntu AMI, subnets) and are never destroyed. `resource` blocks are created, tracked in state, updated, and destroyed.",
      whyWrong: [
        "Completely reversed.",
        null,
        "`terraform destroy` never deletes `data` sources (you'd be deleting Canonical's public AMI!).",
        "`count` is optional on both.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Define **idempotence** and **drift** in Terraform, using concrete examples from Lab 10 (Part 2 `01-mechanics` and Part 5.1 security group experiment).",
      terms: ["idempotence", "terraform.tfstate", "0 added, 0 changed, 0 destroyed", "drift", "Objects have changed outside of Terraform", "single source of truth"],
      answerHtml: `
        <p><strong>Idempotence</strong> means applying the same configuration repeatedly converges on the exact same state with no unintended side effects or reversals. In Part 2, running <code>terraform apply</code> a second time checks <code>terraform.tfstate</code>, sees <code>random_pet</code> and <code>random_integer</code> already exist, does <em>not</em> regenerate them, and outputs <code>0 added, 0 changed, 0 destroyed</code>.</p>
        <p><strong>Drift</strong> occurs when real-world infrastructure diverges from HCL code due to manual edits. In Part 5.1, manually opening TCP port <code>8080</code> in the AWS Console causes <code>terraform plan</code> to report <em>"Objects have changed outside of Terraform"</em>; running <code>terraform apply</code> removes port <code>8080</code> so code remains the single source of truth.</p>
      `,
    },
    {
      type: "Long",
      marks: "Sec C · 10 marks",
      prompt: "Identify 4 security/operational flaws in Lab 10's `03-load-balanced/main.tf` as a production blueprint, and explain the exact Terraform improvement for each.",
      terms: ["remote encrypted backend (S3 + locking)", "plaintext private key in tfstate", "create_before_destroy / ASG", "custom VPC + private subnets + NAT", "HTTPS ACM :443", "reusable modules & per-env tfvars"],
      answerHtml: `
        <ol>
          <li><strong>Local unencrypted <code>terraform.tfstate</code> with <code>tls_private_key</code>:</strong> Stores a plaintext RSA private key on one laptop with no team locking. <em>Improvement:</em> Move state to an encrypted remote backend (e.g., S3 + SSE-KMS + locking) and use pre-provisioned keys / SSM Session Manager instead of generating keys in HCL.</li>
          <li><strong>In-place EC2 replacement downtime (<code>-/+</code>):</strong> Changing <code>instance_type</code> destroys the live server before building the replacement. <em>Improvement:</em> Use <code>lifecycle { create_before_destroy = true }</code> or an Auto Scaling Group with Launch Template rolling instance refresh.</li>
          <li><strong>Default VPC + Public EC2s + HTTP-only <code>:80</code>:</strong> Uses the shared default VPC with public IPs on web servers and unencrypted HTTP. <em>Improvement:</em> Build a custom VPC module placing EC2s in private subnets (NAT GW per AZ) behind an HTTPS <code>:443</code> ALB with ACM certificate (or CloudFront).</li>
          <li><strong>Duplicated single-file config:</strong> Hard to manage <code>dev</code>/<code>staging</code>/<code>prod</code> safely. <em>Improvement:</em> Refactor into reusable Terraform modules parameterized by per-environment <code>dev.tfvars</code> / <code>staging.tfvars</code> / <code>prod.tfvars</code> and variable <code>validation</code> blocks.</li>
        </ol>
      `,
    },
  ],
};
