export const lab4Module = {
  id: "lab4",
  num: "03",
  group: "Pre-Mid (~25%)",
  shortTitle: "EC2 & S3",
  title: "Lab 4: AWS Compute & Storage (EC2 & S3)",
  weightLabel: "Pre-Mid · Core",
  weightClass: "pill-cyan",
  sources: ["Week 4 EC2+S3 Manual"],
  summary:
    "EC2 ports, key pairs, IP types (and why public IPs fluctuate on stop/start), S3 object storage vs. EBS block storage, and the <strong>three S3 bucket patterns (B1, B2, B3)</strong> across the semester including static website hosting, <strong>versioning</strong>, and <strong>lifecycle rules</strong>.",
  concepts: [
    {
      title: "EC2 Ports & When to Use Each (Plus SSH Key Fix)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Port</th><th>Protocol / Purpose</th><th>Allowed Source</th></tr>
          <tr><td><code>22</code></td><td><strong>SSH</strong> (admin terminal)</td><td><strong>My IP (<code>/32</code>) ONLY</strong> — never <code>0.0.0.0/0</code>!</td></tr>
          <tr><td><code>80</code></td><td><strong>HTTP</strong> (Nginx / ALB listener)</td><td><code>0.0.0.0/0</code> (public web traffic)</td></tr>
          <tr><td><code>443</code></td><td><strong>HTTPS</strong> (TLS / AWS APIs / CloudFront)</td><td><code>0.0.0.0/0</code> (encrypted web)</td></tr>
          <tr><td><code>5000</code></td><td><strong>Flask / Gunicorn</strong> (Weeks 8–9)</td><td>Week 8: <code>My IP</code> → Week 9: <strong><code>alb-sg</code> ONLY</strong></td></tr>
        </table></div>
        <p style="margin-top:8px"><strong>Private key error fix:</strong> <code>UNPROTECTED PRIVATE KEY FILE</code> → Linux/macOS/WSL: <code>chmod 400 key.pem</code> · Windows: <code>icacls key.pem /inheritance:r</code> + <code>/grant:r "$env:USERNAME:R"</code>.</p>
      `,
    },
    {
      title: "Public IP vs. Private IP vs. Elastic IP (IP Fluctuation!)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>IP Type</th><th>Survives Stop / Start?</th><th>Reachable from Internet?</th><th>Cost &amp; Lab Use</th></tr>
          <tr><td><strong>Private IP</strong></td><td><strong>Yes</strong> (fixed to ENI)</td><td>No (RFC 1918)</td><td>Free. Bastion → private SSH, VPC internal.</td></tr>
          <tr><td><strong>Public IPv4</strong> (auto)</td><td><strong>NO — changes!</strong></td><td>Yes (via IGW)</td><td>~\$0.005/hr. Quick SSH/HTTP demos.</td></tr>
          <tr><td><strong>Elastic IP (EIP)</strong></td><td><strong>Yes</strong> (until released)</td><td>Yes (via IGW)</td><td>~\$0.005/hr <strong>even unattached</strong>. NAT Gateway.</td></tr>
        </table></div>
        <div class="callout callout-amber" style="margin-top:8px">
          <strong>Why Labs Break Next Week:</strong> Stopping an EC2 releases its auto-assigned Public IP; starting assigns a <em>new</em> one. Also your ISP rotates your home IP, breaking the SG's <code>My IP</code> SSH rule (causing <strong>Timeout</strong>).
        </div>
      `,
    },
    {
      title: "S3 Buckets Across Labs: B1, B2 & B3 Patterns",
      examSignal: true,
      html: `
        <p>Remember all three bucket archetypes built during the course (and how <strong>versioning</strong> &amp; <strong>lifecycle</strong> work):</p>
        <div class="table-wrap"><table>
          <tr><th>Pattern</th><th>Bucket Example</th><th>Access Model</th><th>Key Feature Tested</th></tr>
          <tr><td><strong>B1 — Private Data</strong></td><td><code>ce408-test-*</code> (W4)</td><td>Block Public Access <strong>ON</strong></td><td>Console upload + CLI round-trip via EC2 IAM role; integrity check with <code>SHA256</code> (<code>Get-FileHash</code> / <code>sha256sum</code>).</td></tr>
          <tr><td><strong>B2 — Static Website</strong></td><td><code>ce408-site-*</code> (W4 Adv)</td><td><strong>Public Read</strong> (2 steps: disable Block Public Access at account+bucket AND attach policy ending in <code>/*</code>)</td><td>HTTP-only website endpoint (<code>index.html</code> / <code>error.html</code>), <strong>Bucket Versioning</strong> (v1 → v2 kept), <strong>Lifecycle</strong> rule: Standard → Standard-IA after <strong>30 days</strong>.</td></tr>
          <tr><td><strong>B3 — Private ML Artifact</strong></td><td><code>ml-iris-model-*</code> (W8)</td><td>Block Public Access <strong>ON</strong>, scoped <code>s3:GetObject</code></td><td>Single source of truth for <code>iris_model.pkl</code> fetched at boot via IAM role <code>EC2-S3-ReadOnly</code>.</td></tr>
        </table></div>
        <p style="margin-top:6px"><strong>Standard-IA Lifecycle Traps:</strong> Minimum <strong>30 days</strong> before transition (AWS forbids &lt;30d), <strong>128 KB</strong> min billable object size, 30-day min storage duration, per-GB retrieval fee, and current-version rule doesn't expire noncurrent old versions unless you add a separate rule.</p>
      `,
    },
    {
      title: "S3 (Object Storage) vs. EBS (Block Storage)",
      examSignal: false,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Feature</th><th>EBS (Block)</th><th>S3 (Object)</th></tr>
          <tr><td>Data Model</td><td>Raw blocks + filesystem (<code>ext4</code>)</td><td>Whole objects (<code>key + data + metadata</code>)</td></tr>
          <tr><td>Scope / Attach</td><td>Single AZ, typically 1 EC2 at a time</td><td>Regional (multi-AZ replicated), HTTPS API anywhere</td></tr>
          <tr><td>Editing</td><td>Modify blocks in-place</td><td>Replace whole object (no partial in-place edits)</td></tr>
          <tr><td>OS Features</td><td>Boot volume, POSIX permissions, file locks</td><td>No POSIX semantics, no file locking</td></tr>
          <tr><td>Best For</td><td>OS disks, relational databases</td><td>Backups, media, logs, static sites, ML models</td></tr>
        </table></div>
        <p style="margin-top:6px"><em>Exam line:</em> An OS/database cannot use S3 directly as a filesystem because it needs low-latency random block I/O, in-place writes, file locking, and POSIX permissions.</p>
      `,
    },
  ],
  extraHtml: `
    <div class="callout callout-rose">
      <strong>Windows PowerShell Trap in Lab 4:</strong> Running plain <code>&gt;</code> redirect in PowerShell saves <strong>UTF-16</strong> files (changing the SHA256 hash!), so Lab 4 uses <code>Set-Content -Encoding ascii</code>. Also use <code>Get-FileHash</code> on Windows vs <code>sha256sum</code> on Linux, and <code>ssh-keygen -R &lt;old-ip&gt;</code> if AWS reuses a public IP and triggers <em>"REMOTE HOST IDENTIFICATION HAS CHANGED"</em>.
    </div>
  `,
  mcqs: [
    {
      id: "l4q1",
      difficulty: "Trap",
      tag: "S3 Static Website",
      q: "You enable Static Website Hosting on bucket `ce408-site-hashir`, upload `index.html`, and attach a bucket policy allowing `Principal: \"*\"`, `Action: \"s3:GetObject\"`, `Resource: \"arn:aws:s3:::ce408-site-hashir/*\"`. Opening the website endpoint still returns `403 Forbidden`. What did you miss?",
      options: [
        "You must also enable Bucket Versioning before static hosting works",
        "You must use https:// instead of http:// on the S3 website endpoint",
        "Block Public Access is still enabled at the bucket or account level",
        "You must attach an Internet Gateway to the S3 bucket",
      ],
      answer: 2,
      explanation:
        "Lab 4 Sec 6.3 explicitly stresses BOTH steps are required for public read: (1) turn off Block Public Access (at account AND bucket level), and (2) attach the public-read bucket policy ending in `/*`.",
      whyWrong: [
        "Versioning is optional and unrelated to 403 Forbidden.",
        "S3 static website endpoints are HTTP-only (not HTTPS).",
        null,
        "S3 is a managed regional service accessed over AWS's public endpoint; IGWs attach to VPCs, not buckets.",
      ],
    },
    {
      id: "l4q2",
      difficulty: "Hard",
      tag: "S3 Lifecycle",
      q: "You configure an S3 Lifecycle rule transitioning current versions from Standard to Standard-IA after 30 days on a bucket holding two 2 KB HTML files with Versioning enabled. What is true after 35 days?",
      options: [
        "Both files are deleted permanently and the website returns 404",
        "Both current objects move to Standard-IA, keep their URLs/names, and are billed at the 128 KB minimum object size",
        "All old noncurrent versions automatically move to Glacier",
        "You can shorten the transition to 7 days in Standard-IA to save money faster",
      ],
      answer: 1,
      explanation:
        "Transition changes storage class only (URLs/data intact, nothing deleted). Standard-IA enforces a 128 KB minimum billable size and a 30-day minimum storage duration.",
      whyWrong: [
        "Lifecycle *transition* moves storage class; *expiration* deletes objects.",
        null,
        "Current-version rules do not affect noncurrent versions unless a separate noncurrent rule is added.",
        "AWS strictly prohibits Standard-IA transitions under 30 days.",
      ],
    },
    {
      id: "l4q3",
      difficulty: "Scenario",
      tag: "IP Fluctuation",
      q: "A student stops their EC2 instance `week4-nginx-test` overnight to save credits, starts it the next morning, and tries opening `http://<yesterday-ip>`. It hangs and fails. What changed?",
      options: [
        "Stopping deleted the EBS root volume and uninstalled Nginx",
        "The Private IP changed inside the VPC",
        "The auto-assigned Public IPv4 changed on stop/start (only an Elastic IP persists)",
        "The SSH key pair expired after 12 hours",
      ],
      answer: 2,
      explanation:
        "Auto-assigned public IPv4 addresses are released when an instance is stopped and reassigned from AWS's pool on start. Only an Elastic IP stays fixed across stop/start.",
      whyWrong: [
        "Stopping preserves the EBS root volume (termination deletes it).",
        "Private IP stays attached to the network interface across stop/start.",
        null,
        "EC2 SSH key pairs never expire.",
      ],
    },
    {
      id: "l4q4",
      difficulty: "Trap",
      tag: "S3 vs EBS",
      q: "Why should a PostgreSQL database NOT store its live data files directly on Amazon S3?",
      options: [
        "S3 is limited to a single Availability Zone",
        "S3 has a maximum object size of 10 MB",
        "S3 is an HTTP object store lacking low-latency random block I/O, in-place block modification, POSIX permissions, and file locking",
        "S3 cannot be accessed from EC2 instances in the same region",
      ],
      answer: 2,
      explanation:
        "Databases require block storage (EBS): low-latency random reads/writes, partial in-place updates, file locking, and POSIX semantics. S3 replaces whole objects over HTTP.",
      whyWrong: [
        "Opposite — S3 replicates across multiple AZs; EBS is single-AZ.",
        "S3 objects can be up to 5 TB.",
        null,
        "EC2 reaches S3 easily over AWS APIs (and VPC endpoints).",
      ],
    },
    {
      id: "l4q5",
      difficulty: "Scenario",
      tag: "EC2 Cleanup",
      q: "You click Actions → Delete on `week4-sg` right after clicking Terminate on `week4-nginx-test`, and AWS prints a dependency error (`object is in use`). Why?",
      options: [
        "You must delete the Key Pair before deleting a Security Group",
        "The EC2 instance is still in the 'Shutting down' state and still holds its ENI referencing `week4-sg`",
        "You are trying to delete the VPC's default Security Group",
        "Security groups can only be deleted by the root user",
      ],
      answer: 1,
      explanation:
        "An instance's ENI remains bound to the security group until the instance finishes transitioning from `shutting-down` to `terminated`.",
      whyWrong: [
        "Key pairs are independent of security groups.",
        null,
        "`week4-sg` is a custom SG, not `default`.",
        "Any IAM user with `ec2:DeleteSecurityGroup` can delete it.",
      ],
    },
    {
      id: "l4q6",
      difficulty: "Scenario",
      tag: "SSH Key Error",
      q: "On Windows PowerShell, `ssh -i week4-key.pem ubuntu@3.81.169.137` fails immediately with `WARNING: UNPROTECTED PRIVATE KEY FILE!` and `Permission denied (publickey)`. What is the exact fix?",
      options: [
        "Add port 22 from 0.0.0.0/0 in the Security Group",
        "Remove inherited Windows permissions and grant read-only access solely to your user via `icacls` (Windows equivalent of `chmod 400`)",
        "Reboot the EC2 instance from the console",
        "Run `aws login` in PowerShell first",
      ],
      answer: 1,
      explanation:
        "OpenSSH refuses to read a private key file readable by other users/groups. Fix with `icacls key.pem /inheritance:r` and `icacls key.pem /grant:r \"${env:USERNAME}:R\"` (on Linux/WSL: `chmod 400`).",
      whyWrong: [
        "The client didn't even send the key yet — it rejected the local file permissions. Never open SSH to 0.0.0.0/0.",
        null,
        "Instance state is unrelated to local file ACLs.",
        "SSH does not use AWS CLI console credentials.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Explain why two separate steps are required to host a public static website on S3 (`ce408-site-*`), and why leaving public access on a general data bucket (`ce408-test-*`) is dangerous.",
      terms: ["Block Public Access (account & bucket)", "bucket policy", "Principal: *", "s3:GetObject", "/* ARN", "least privilege", "data exfiltration"],
      answerHtml: `
        <p>By default, S3 enables <strong>Block Public Access</strong> as a guardrail that overrides any public policy. Step 1 disables Block Public Access at the bucket level (and account level if enabled). Step 2 attaches a <strong>bucket policy</strong> granting <code>Principal: "*"</code>, <code>Action: "s3:GetObject"</code> on <code>arn:aws:s3:::&lt;bucket&gt;/*</code>. Both are required — without the policy you get <code>403 Forbidden</code>; without disabling Block Public Access AWS rejects saving the policy.</p>
        <p>For general storage buckets holding private/confidential data, public read violates <strong>least privilege</strong> and causes accidental data leaks/exfiltration — the #1 real-world cloud breach pattern.</p>
      `,
    },
  ],
};
