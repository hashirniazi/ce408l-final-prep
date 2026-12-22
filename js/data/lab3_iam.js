export const lab3Module = {
  id: "lab3",
  num: "02",
  group: "Pre-Mid (~25%)",
  shortTitle: "AWS IAM",
  title: "Lab 3: AWS IAM — Users, Groups, Policies & Roles",
  weightLabel: "Pre-Mid · High Yield",
  weightClass: "pill-cyan",
  sources: ["Lab 3 Manual", "Week 4/8 Policies"],
  summary:
    "Master least privilege, reading JSON policies line-by-line, the <strong>bucket vs. object ARN (<code>/*</code>) trap</strong>, <code>iam:PassRole</code>, Users vs. Roles (STS temporary credentials), and diagnosing <em>why IAM can't see X</em> vs. <em>Timeout vs. Access Denied</em>.",
  concepts: [
    {
      title: "Core IAM Identities (Office Building Analogy)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Identity</th><th>Analogy</th><th>Key Exam Fact</th></tr>
          <tr><td><strong>Root User</strong></td><td>Master key to entire building</td><td>Account email login; enable MFA, <strong>never create root access keys</strong>, never use for daily work.</td></tr>
          <tr><td><strong>IAM User</strong></td><td>Employee ID badge (person)</td><td>Starts with <strong>zero access (deny by default)</strong> until a policy is attached. Permanent credentials.</td></tr>
          <tr><td><strong>IAM Group</strong></td><td>Department badge template</td><td>Attach policies to the <em>group</em>, add users to group. Scales to 200 employees effortlessly.</td></tr>
          <tr><td><strong>IAM Policy</strong></td><td>List of doors badge opens</td><td>JSON document defining <code>Effect</code>, <code>Action</code>, <code>Resource</code>, optional <code>Condition</code>.</td></tr>
          <tr><td><strong>IAM Role</strong></td><td>Temporary visitor badge (machine/service)</td><td>No password/permanent keys! Service calls STS to assume it → gets <strong>short-lived, auto-rotated credentials</strong>.</td></tr>
        </table></div>
      `,
    },
    {
      title: "How to Read an IAM JSON Policy (Plus Evaluation Logic)",
      examSignal: true,
      html: `
        <pre><code>{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowScopedS3Access",
      "Effect": "Allow",
      "Action": ["s3:ListBucket", "s3:GetObject", "s3:PutObject"],
      "Resource": [
        "arn:aws:s3:::YOUR-BUCKET-NAME",      // Bucket itself (ListBucket)
        "arn:aws:s3:::YOUR-BUCKET-NAME/*"     // Objects inside (GetObject/PutObject)
      ]
    }
  ]
}</code></pre>
        <ul>
          <li><strong>Evaluation Order:</strong> (1) Any matching <strong>Explicit Deny</strong> wins immediately (cannot be overridden by Allow!). (2) Matching <strong>Explicit Allow</strong> grants access. (3) Otherwise → <strong>Implicit Deny</strong> (default).</li>
          <li><strong>ARN Format:</strong> <code>arn:aws:service:region:account-id:resource</code> (S3 omits region &amp; account).</li>
          <li><strong>Role setup has TWO parts:</strong> (a) <strong>Trust Policy</strong> = <em>who can assume</em> the role (e.g., <code>ec2.amazonaws.com</code>); (b) <strong>Permissions Policy</strong> = <em>what the role can do</em>.</li>
        </ul>
      `,
    },
    {
      title: "Why IAM User / Role Can't See Resource X",
      examSignal: true,
      html: `
        <p>When AWS prints <em>"not authorized to perform: X because no identity-based policy allows the action"</em>, check in this exact order:</p>
        <ol>
          <li><strong>No policy attached</strong> (or user belongs to an <strong>empty group</strong> with no policies).</li>
          <li><strong>Missing console listing action</strong> (e.g. <code>iam:ListPolicies</code>, <code>s3:ListAllMyBuckets</code>, <code>s3:ListBucket</code>).</li>
          <li><strong>Missing <code>/*</code> suffix</strong> on object-level actions (<code>s3:GetObject</code> / <code>s3:PutObject</code> need <code>bucket/*</code>, NOT just <code>bucket</code>!).</li>
          <li><strong>Case/name typo or wrong Region</strong> in the Resource ARN.</li>
          <li><strong>Explicit <code>Deny</code></strong> overriding an Allow in another attached policy, or <strong><code>iam:PassRole</code></strong> naming restriction (Week 4 requires roles named <code>week4-*</code> with <code>Condition: iam:PassedToService = ec2.amazonaws.com</code>).</li>
        </ol>
      `,
    },
    {
      title: "Timeout vs. Access Denied (Exact Diagnostic Rule)",
      examSignal: true,
      html: `
        <div class="callout callout-cyan">
          <strong>Memorize this rule:</strong><br/>
          • <strong>Timeout</strong> = <em>Server cannot be reached.</em> Packets never arrived (SG blocked port, stale IP, NACL deny, no IGW route, no public IP).<br/>
          • <strong>Access Denied (403 / AuthError)</strong> = <em>Server WAS reached, and rejected credentials/permissions.</em> Network &amp; SG are fine — inspect IAM policy, role attachment, bucket policy, or <code>.pem</code> permissions!
        </div>
        <div class="phrasing-grid">
          <div class="phrasing-bad">
            <div class="phrasing-lbl">Wrong Assumption</div>
            "My <code>aws s3 ls</code> failed with AccessDenied so I should open port 443 in the Security Group."
          </div>
          <div class="phrasing-good">
            <div class="phrasing-lbl">Right Reasoning</div>
            "<code>AccessDenied</code> proves S3 responded over HTTPS. Check the IAM role policy for <code>s3:ListBucket</code> on the bucket ARN (no <code>/*</code>)."
          </div>
        </div>
      `,
    },
  ],
  interactive: "lab3_iam_eval",
  mcqs: [
    {
      id: "l3q1",
      difficulty: "Trap",
      tag: "S3 ARN Scope",
      q: "An EC2 instance has an inline policy allowing Action: [\"s3:GetObject\"] on Resource: \"arn:aws:s3:::ml-iris-model-hashir\" (notice no /*). When Flask calls s3.download_file('ml-iris-model-hashir', 'iris_model.pkl', '/tmp/m.pkl'), what happens?",
      options: [
        "Succeeds because the bucket ARN automatically includes all child objects",
        "Fails with NoSuchKey because s3:ListBucket is missing",
        "Fails with AccessDenied because s3:GetObject acts on objects (bucket/*), not the bucket resource",
        "Times out because IAM policies block outbound HTTPS",
      ],
      answer: 2,
      explanation:
        "This is the #1 failure in Week 8 Part 7! s3:GetObject operates on object ARNs (`arn:aws:s3:::bucket/*`). Without `/*`, the policy only matches the bucket resource itself, triggering AccessDenied.",
      whyWrong: [
        "AWS never inherits object permissions from a bucket-only ARN.",
        "NoSuchKey happens when permissions succeed but the object key is wrong/missing.",
        null,
        "IAM never causes a network timeout — it responds with HTTP 403 AccessDenied.",
      ],
    },
    {
      id: "l3q2",
      difficulty: "Hard",
      tag: "Object vs Bucket Actions",
      q: "In Week 8, EC2-S3-ReadOnly intentionally grants ONLY `s3:GetObject` on `arn:aws:s3:::my-bucket/*` (omitting `s3:ListBucket`). What happens if you SSH into the EC2 and run `aws s3 ls s3://my-bucket/` followed by `aws s3 cp s3://my-bucket/iris_model.pkl .`?",
      options: [
        "Both succeed",
        "Both fail with AccessDenied",
        "ls succeeds; cp fails with AccessDenied",
        "ls fails with AccessDenied; cp succeeds",
      ],
      answer: 3,
      explanation:
        "`aws s3 ls` invokes `s3:ListBucket` on the bucket ARN (not granted → AccessDenied). `aws s3 cp` of a known key invokes `s3:GetObject` on the object ARN (granted → succeeds!).",
      whyWrong: [
        "ListBucket is explicitly missing.",
        "GetObject on the exact known key does NOT require ListBucket.",
        "Exact opposite of AWS action mapping.",
        null,
      ],
    },
    {
      id: "l3q3",
      difficulty: "Scenario",
      tag: "Policy Evaluation",
      q: "A user belongs to Group A (has `Allow s3:* on *`) AND has an inline user policy containing `Deny s3:DeleteObject on arn:aws:s3:::prod-data/*`. What happens when the user tries to delete an object in `prod-data`?",
      options: [
        "Allowed — Group policies override inline user policies",
        "Allowed — wildcard `s3:*` is broader than a specific action",
        "Denied — an Explicit Deny ALWAYS overrides any Allow",
        "Denied only if MFA is disabled",
      ],
      answer: 2,
      explanation:
        "AWS IAM policy evaluation always applies the golden rule: Explicit Deny > Explicit Allow > Implicit Deny (default). It does not matter which policy is inline vs. group vs. managed.",
      whyWrong: [
        "Policy attachment type never overrides an Explicit Deny.",
        "Specificity never overrides an Explicit Deny.",
        null,
        "No MFA condition is present in the scenario.",
      ],
    },
    {
      id: "l3q4",
      difficulty: "Hard",
      tag: "PassRole Condition",
      q: "In Week 4's `Week4LabAccess` policy, `iam:PassRole` is restricted to `Resource: \"arn:aws:iam::ACCOUNT:role/week4-*\"` with `Condition: { StringEquals: { \"iam:PassedToService\": \"ec2.amazonaws.com\" } }`. Why does attaching Week 8's role named `EC2-S3-ReadOnly` to an EC2 instance fail?",
      options: [
        "IAM role names cannot contain capital letters",
        "The role name does not match the `week4-*` ARN pattern required by the `iam:PassRole` statement",
        "S3 inline policies cannot be passed to EC2",
        "Only the root user can attach roles to EC2",
      ],
      answer: 1,
      explanation:
        "Week 8 Page 2 warns about this exact IAM naming clash! `Week4LabAccess` restricts `iam:PassRole` to `role/week4-*`. Naming the role `EC2-S3-ReadOnly` causes AccessDenied when attaching it.",
      whyWrong: [
        "IAM role names allow uppercase letters and hyphens.",
        null,
        "Inline policies work perfectly on EC2 instance profile roles.",
        "Any IAM user with properly scoped iam:PassRole can attach matching roles.",
      ],
    },
    {
      id: "l3q5",
      difficulty: "Scenario",
      tag: "IAM Roles vs Users",
      q: "What is the key difference between the first step of creating an IAM Role versus creating an IAM User?",
      options: [
        "A role asks for a permanent password; a user asks for a trust policy",
        "A role asks for a Trusted Entity (who is allowed to assume it) because a role has no identity of its own until assumed",
        "A role cannot be used with S3; only users can read S3",
        "A role skips policy evaluation entirely",
      ],
      answer: 1,
      explanation:
        "Lab 3 Sec 6 highlights this directly: an IAM User *is* a permanent person/identity, whereas an IAM Role requires a **trust policy** specifying which entity (e.g., `ec2.amazonaws.com`) is permitted to temporarily assume it via STS.",
      whyWrong: [
        "Reversed — users have passwords/keys, roles have trust policies.",
        null,
        "Roles are the *preferred* secure mechanism for EC2-to-S3 access.",
        "Roles are strictly evaluated against attached permissions policies.",
      ],
    },
    {
      id: "l3q6",
      difficulty: "Scenario",
      tag: "Timeout vs Access Denied",
      q: "After rotating to campus Wi-Fi, `ssh -i week4-key.pem ubuntu@3.81.169.137` hangs for 30 seconds and prints `Connection timed out`, while `aws s3 cp test.txt s3://private-bkt/` returns `An error occurred (AccessDenied)`. Which diagnosis is right?",
      options: [
        "Both are caused by expired AWS CLI credentials",
        "SSH is blocked by the Security Group/network (never reached sshd); S3 was reached over HTTPS and rejected IAM permissions",
        "SSH is missing chmod 400; S3 bucket does not exist",
        "Port 443 is blocked in the Security Group; port 22 is allowed",
      ],
      answer: 1,
      explanation:
        "Timeout = network/firewall layer dropped packets (SG SSH rule has old ISP IP). AccessDenied = service was reached and returned HTTP 403 because IAM policy disallowed `s3:PutObject`.",
      whyWrong: [
        "SSH uses `.pem` key pairs, not AWS CLI credentials.",
        null,
        "Wrong key permissions gives `UNPROTECTED PRIVATE KEY FILE` / `Permission denied (publickey)` immediately, NOT a timeout.",
        "S3 responded with AccessDenied, proving port 443 is open.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Explain why Week 8 assigns an IAM role (`EC2-S3-ReadOnly`) to the EC2 instance rather than running `aws configure` or hardcoding access keys in `app.py`. Include the least-privilege comparison against `AmazonS3ReadOnlyAccess`.",
      terms: ["STS temporary credentials", "IMDSv2 (169.254.169.254)", "automatic rotation", "blast radius", "inline policy", "s3:GetObject", "bucket/*"],
      answerHtml: `
        <p>Hardcoded access keys end up in Git history, AMIs, and disk copies; they never expire and require redeploying every server to rotate. An <strong>IAM role</strong> tied to the EC2 instance delivers <strong>short-lived, automatically rotated temporary credentials</strong> via the instance metadata service (<strong>IMDSv2</strong> at <code>169.254.169.254</code>) — no secrets sit in code or Git, and access is revocable centrally by detaching the role.</p>
        <p>Compared to AWS's managed <code>AmazonS3ReadOnlyAccess</code> (which grants read + list across <strong>every bucket in the account</strong>), the scoped inline policy allows <strong>only <code>s3:GetObject</code> on one bucket's objects (<code>bucket/*</code>)</strong>. If an attacker compromises the instance, the blast radius drops from the entire account's S3 data to one model file already on the machine.</p>
      `,
    },
    {
      type: "Short",
      marks: "Sec B · 4 marks",
      prompt: "A classmate attaches a scoped S3 policy with `Action: [\"s3:ListBucket\", \"s3:GetObject\"]` and `Resource: [\"arn:aws:s3:::my-bucket/*\"]`. They can download a known file, but the S3 console says they don't have permissions to list the bucket. Explain why and provide the exact fix.",
      terms: ["bucket-level vs object-level", "s3:ListBucket", "arn:aws:s3:::my-bucket", "/* suffix"],
      answerHtml: `
        <p><code>s3:GetObject</code> is an <strong>object-level action</strong>, which matches <code>arn:aws:s3:::my-bucket/*</code>, so downloading a known key works. However, <code>s3:ListBucket</code> is a <strong>bucket-level action</strong> that evaluates against the bucket ARN itself <em>without</em> the trailing <code>/*</code>. Fix: list <strong>both</strong> ARNs in the <code>Resource</code> array:</p>
        <pre><code>"Resource": [
  "arn:aws:s3:::my-bucket",
  "arn:aws:s3:::my-bucket/*"
]</code></pre>
      `,
    },
  ],
};
