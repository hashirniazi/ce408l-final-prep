export const lab5Module = {
  id: "lab5",
  num: "04",
  group: "Pre-Mid (~25%)",
  shortTitle: "VPC & NAT",
  title: "Lab 5: VPC, CIDR Subnetting, Route Tables, IGW & NAT",
  weightLabel: "Pre-Mid · Numericals",
  weightClass: "pill-cyan",
  sources: ["Week 5 Theory Manual", "Week 5 Procedure"],
  summary:
    "Design isolated custom VPCs, calculate <strong>CIDR host counts (minus 5 AWS-reserved IPs)</strong>, separate public vs. private subnets via route tables, secure private servers with <strong>NAT Gateways &amp; Bastion hosts</strong>, and contrast stateful Security Groups with stateless NACLs.",
  concepts: [
    {
      title: "CIDR Math & How to Divide Subnets (AWS Minus-5 Rule!)",
      examSignal: true,
      html: `
        <p><strong>Total IPs</strong> = <code>2^(32 - prefix)</code> · <strong>AWS Usable IPs</strong> = <code>Total - 5</code> (allowed VPC range: <code>/16</code> to <code>/28</code>).</p>
        <ul>
          <li><strong>The 5 AWS-reserved addresses</strong> (example <code>10.0.1.0/24</code>): <code>.0</code> network, <code>.1</code> VPC router (default gateway), <code>.2</code> Amazon DNS, <code>.3</code> future use, <code>.255</code> broadcast. First EC2 gets <code>10.0.1.4</code>.</li>
          <li><strong>Quick table:</strong> <code>/16</code> = 65,536 total · <code>/24</code> = 256 (<strong>251 usable</strong>) · <code>/25</code> = 128 (<strong>123 usable</strong>) · <code>/26</code> = 64 (<strong>59 usable</strong>) · <code>/27</code> = 32 (<strong>27 usable</strong>) · <code>/28</code> = 16 (<strong>11 usable</strong>).</li>
          <li><strong>Dividing a subnet:</strong> Each <code>+1</code> to prefix length halves the block into 2 equal subnets (e.g., <code>10.0.1.0/24</code> → 4 subnets of <code>/26</code>: <code>.0/26</code>, <code>.64/26</code>, <code>.128/26</code>, <code>.192/26</code>). Subnets must sit inside the VPC CIDR and <strong>never overlap</strong>.</li>
        </ul>
      `,
    },
    {
      title: "Public vs. Private Subnets, Route Tables & Longest Prefix Match",
      examSignal: true,
      html: `
        <p><strong>There is NO "public/private" checkbox on a subnet!</strong> A subnet is <strong>public</strong> if and only if its associated route table has <code>0.0.0.0/0 → igw-xxx</code>.</p>
        <ul>
          <li><strong>Automatic local route:</strong> Every route table has <code>10.0.0.0/16 → local</code> (cannot be deleted) — allows inter-subnet/inter-AZ VPC traffic.</li>
          <li><strong>Longest Prefix Match:</strong> Packet to <code>10.0.3.15</code> matches both <code>10.0.0.0/16</code> and <code>0.0.0.0/0</code> → <code>/16</code> is longer (more specific), so it stays <strong>local</strong>.</li>
          <li><strong>Association rules:</strong> 1 subnet = <strong>exactly 1</strong> route table; 1 route table can serve <strong>many</strong> subnets.</li>
          <li><strong>4-Item Internet Checklist:</strong> (1) IGW attached to VPC, (2) route <code>0.0.0.0/0 → igw</code>, (3) instance has Public IPv4/EIP, (4) SG + NACL allow traffic.</li>
        </ul>
      `,
    },
    {
      title: "NAT Gateway Placement & Security Purpose",
      examSignal: true,
      html: `
        <ul>
          <li><strong>Problem solved:</strong> Private EC2s (no public IP) must stay unreachable from the internet, yet still need <em>outbound</em> access (<code>apt update</code>, patches, external APIs).</li>
          <li><strong>Why IGW alone fails:</strong> IGW performs 1:1 NAT only for instances that <em>already have a public IP</em>. It drops traffic from private-only instances.</li>
          <li><strong>Placement rules:</strong> NAT Gateway MUST live in a <strong>PUBLIC subnet</strong> with an <strong>Elastic IP</strong>. Private route table routes <code>0.0.0.0/0 → nat-xxx</code>.</li>
          <li><strong>Security property:</strong> NAT tracks outbound connections in its translation table and forwards replies back — any <strong>unsolicited inbound connection from the internet is dropped</strong>.</li>
          <li><strong>HA &amp; Cost:</strong> Zonal (1 AZ). Production needs <strong>1 NAT Gateway per AZ</strong>. Bills <strong>hourly (~\$0.045/hr) + per GB</strong>.</li>
        </ul>
      `,
    },
    {
      title: "Security Groups vs. NACLs & Bastion Host",
      examSignal: false,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Property</th><th>Security Group</th><th>Network ACL (NACL)</th></tr>
          <tr><td>Scope</td><td>Instance (ENI)</td><td>Subnet</td></tr>
          <tr><td>State</td><td><strong>Stateful</strong> (reply auto-allowed)</td><td><strong>Stateless</strong> (must allow return traffic!)</td></tr>
          <tr><td>Rules</td><td><strong>Allow only</strong> (evaluated together)</td><td><strong>Allow &amp; Deny</strong> (lowest number first-match)</td></tr>
          <tr><td>Default (new)</td><td>Deny all in, allow all out</td><td>Allow all in &amp; out</td></tr>
        </table></div>
        <p style="margin-top:8px"><strong>Bastion (Jump Host):</strong> Hardened EC2 in public subnet (SSH <code>22</code> from My IP). Private EC2 SG allows SSH <code>22</code> from <strong><code>bastion-sg</code></strong> only. Best key forwarding: <code>ssh -A</code> or <code>ProxyJump (-J)</code> (keeps key on laptop — avoid <code>scp</code>). Modern replacement: <strong>AWS SSM Session Manager</strong> (zero inbound ports, IAM-controlled).</p>
      `,
    },
  ],
  interactive: "lab5_vpc_cidr",
  mcqs: [
    {
      id: "l5q1",
      difficulty: "Hard",
      tag: "CIDR Math",
      q: "You need to split `10.0.1.0/24` into 4 equal, non-overlapping subnets in AWS. What prefix length do you use, and how many USABLE IP addresses does EACH subnet give EC2 instances?",
      options: [
        "/25 with 123 usable IPs each",
        "/26 with 62 usable IPs each",
        "/26 with 59 usable IPs each",
        "/28 with 11 usable IPs each",
      ],
      answer: 2,
      explanation:
        "4 equal splits need 2 extra network bits (/24 + 2 = /26). Each /26 has 2^(32−26) = 64 total IPs. AWS reserves 5 IPs per subnet (.0, .1, .2, .3, broadcast), leaving 64 − 5 = 59 usable IPs.",
      whyWrong: [
        "/25 only creates 2 subnets, not 4.",
        "64 − 2 = 62 is classic textbook IPv4, NOT AWS! AWS reserves 5 addresses per subnet.",
        null,
        "/28 creates 16 subnets inside a /24, not 4.",
      ],
    },
    {
      id: "l5q2",
      difficulty: "Trap",
      tag: "NAT Gateway Placement",
      q: "A student creates a NAT Gateway inside `lab5-private-1a` (where their private app server lives), attaches an Elastic IP, and adds `0.0.0.0/0 → nat-xxx` to `lab5-private-rt`. Running `apt update` on the private EC2 hangs forever. Why?",
      options: [
        "NAT Gateways do not support apt update (HTTP/HTTPS)",
        "A NAT Gateway must be placed in a PUBLIC subnet (with a route to the IGW); inside a private subnet it has no path to the internet",
        "The private EC2 needs a Public IP attached to use NAT",
        "NAT Gateways require a Security Group allowing port 443",
      ],
      answer: 1,
      explanation:
        "A NAT Gateway needs outbound access through the IGW itself, so it MUST sit inside a public subnet whose route table sends `0.0.0.0/0 → igw`. Placing it in a private subnet creates a dead-end / routing loop.",
      whyWrong: [
        "NAT translates outbound TCP/UDP/ICMP including HTTP/HTTPS for apt.",
        null,
        "Private EC2s deliberately have NO public IP — that's the entire reason NAT exists.",
        "You cannot attach Security Groups to a managed AWS NAT Gateway.",
      ],
    },
    {
      id: "l5q3",
      difficulty: "Hard",
      tag: "Longest Prefix Match",
      q: "Subnet `lab5-public-1a` (`10.0.1.0/24`) has route table entries `10.0.0.0/16 → local` and `0.0.0.0/0 → igw-123`. When the bastion (`10.0.1.25`) sends an SSH packet to the private EC2 (`10.0.3.14`), which target does the VPC router choose?",
      options: [
        "`igw-123`, because `0.0.0.0/0` matches all traffic",
        "`local`, because `/16` is a more specific prefix than `/0` (longest prefix match)",
        "Dropped, because private EC2 is in a different subnet",
        "Sent to the NAT Gateway first",
      ],
      answer: 1,
      explanation:
        "AWS route tables always apply **longest prefix match**. `10.0.3.14` matches both `10.0.0.0/16` (16 bits) and `0.0.0.0/0` (0 bits); `/16` wins so the packet stays completely inside the VPC.",
      whyWrong: [
        "`0.0.0.0/0` is only the catch-all fallback when no more specific route matches.",
        null,
        "The immutable `local` route connects all subnets across all AZs inside the same VPC.",
        "NAT is only for outbound internet destinations outside the VPC CIDR.",
      ],
    },
    {
      id: "l5q4",
      difficulty: "Trap",
      tag: "SG vs NACL",
      q: "You add a Security Group inbound rule allowing TCP 443 from `0.0.0.0/0`, but forget to add a matching outbound rule for ephemeral return ports (1024–65535). On a fresh default NACL, do replies get back to the client?",
      options: [
        "No — Security Groups are stateless and drop return packets",
        "Yes — Security Groups are stateful (return traffic for an allowed inbound flow is automatically allowed), and default NACLs allow all",
        "Only if the instance has an Elastic IP",
        "No — default NACLs block ephemeral ports",
      ],
      answer: 1,
      explanation:
        "Security Groups are **stateful** (track active flows and permit replies automatically regardless of outbound rules). **NACLs** are **stateless** and require explicit return rules on custom NACLs — the *default* NACL allows all in/out.",
      whyWrong: [
        "NACLs are stateless; SGs are stateful.",
        null,
        "Statefulness is unrelated to EIP vs auto-assigned public IP.",
        "The *default* NACL starts with allow-all rules (rule 100).",
      ],
    },
    {
      id: "l5q5",
      difficulty: "Scenario",
      tag: "VPC Cleanup Order",
      q: "In Lab 5, you try to release the Elastic IP that was used by your NAT Gateway, and AWS says the address is currently associated. What is the correct teardown order?",
      options: [
        "Delete VPC → Release EIP → Delete NAT Gateway → Terminate EC2",
        "Delete NAT Gateway (wait until status is Deleted, not Deleting) → Release EIP → Terminate EC2 → Delete VPC",
        "Release EIP → Delete NAT Gateway → Delete IGW → Delete VPC",
        "Terminate EC2 → Delete VPC → Release EIP",
      ],
      answer: 1,
      explanation:
        "The NAT Gateway holds the EIP until its state reaches `Deleted` (not merely `Deleting`). Only then can you release the EIP, terminate EC2s (releasing ENIs), and delete the VPC.",
      whyWrong: [
        "VPC cannot be deleted while NAT/EC2/ENIs exist.",
        null,
        "Cannot release an EIP while attached to a NAT Gateway.",
        "EC2 termination does not delete the NAT Gateway.",
      ],
    },
    {
      id: "l5q6",
      difficulty: "Hard",
      tag: "Custom VPC Subnet Design",
      q: "Can a single AWS subnet (`10.0.1.0/24`) span both `us-east-1a` and `us-east-1b` to save IP addresses?",
      options: [
        "Yes, if you attach it to a multi-AZ route table",
        "No — a VPC spans all AZs in a region, but each subnet lives in EXACTLY one Availability Zone",
        "Yes, only for private subnets",
        "Yes, only if using CIDR /16",
      ],
      answer: 1,
      explanation:
        "Fundamental AWS networking rule (Lab 5 Sec 2): Regions contain AZs; a **VPC spans all AZs** of its region, while a **subnet is pinned to exactly one AZ** (cannot be moved after creation).",
      whyWrong: [
        "Route tables do not make a subnet multi-AZ.",
        null,
        "Applies to both public and private subnets.",
        "CIDR size does not change AZ affinity.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Why does a private EC2 instance need a NAT Gateway (in a public subnet) instead of routing `0.0.0.0/0` straight to the Internet Gateway? Include what happens if an attacker on the internet targets the NAT Gateway's Elastic IP directly.",
      terms: ["no public IP", "1:1 NAT vs SNAT/PAT", "public subnet", "Elastic IP", "connection tracking table", "outbound-initiated only", "unsolicited inbound dropped"],
      answerHtml: `
        <p>An <strong>Internet Gateway (IGW)</strong> performs 1:1 NAT only for instances that possess a public IPv4 address or EIP. A private instance has only a private RFC 1918 IP, which is non-routable on the internet, so the IGW cannot translate its packets and drops them. Giving it a public IP would expose it directly to the internet.</p>
        <p>A <strong>NAT Gateway</strong> sits in a <strong>public subnet</strong> with an <strong>Elastic IP</strong>, receives traffic via the private route table (<code>0.0.0.0/0 → nat-xxx</code>), rewrites the source IP to its EIP, forwards it to the IGW, and records the flow in its <strong>connection tracking table</strong> so replies return safely. If an attacker initiates an <strong>unsolicited inbound connection</strong> directly to the NAT's Elastic IP, no matching entry exists in the table and the NAT Gateway silently drops it.</p>
      `,
    },
  ],
};
