# CE408L Cloud Computing Lab — Final Exam Prep

> **Live Website (GitHub Pages):** **[https://hashirniazi.github.io/ce408l-final-prep/](https://hashirniazi.github.io/ce408l-final-prep/)**

An interactive, dark-mode, zero-dependency study site covering **Labs 1–10** of **CE408L Cloud Computing Lab**, built straight from the official lab manuals and final revision notes.

> **Exam split:** ~25% Pre-Mid (Labs 1–5) · ~75% Post-Mid (Labs 6–10)  
> **Format:** 2 hours · 20 MCQs · Section B (Short Technical) · Section C (Long Scenario & Terraform Code Completion)

---

## Features

- **10 structured tabs:** Exam Blueprint + Labs 1, 3, 4, 5, 6, 7, 8+9 (Connected Deployment), 10 (Terraform & IaC), and a **Timed 2-Hour Mock Final**
- **7 interactive labs & SVG diagrams:**
  - Amdahl's Law speedup curve & MPI collective animator (`Bcast`, `Scatter`, `Gather`, `Reduce`)
  - IAM JSON policy evaluator & Timeout vs. Access Denied diagnostic
  - VPC CIDR/subnet host calculator (with AWS 5-reserved IP breakdown) & `lab5-vpc` packet-journey SVG
  - ALB/ASG capacity numerical solver, Average-CPU trap simulator & health-check window calculator
  - Serverless `Client → API GW → Cloud Run → Cloud Storage` pipeline & HTTP status fault debugger (`404`/`502`/`400`/`403`/`201`)
  - Connected Week 8 vs. Week 9 Flask+S3+ALB architecture switcher & error forensics lookup
  - Terraform plan-symbol quizzer & fill-in-the-blank HCL code-completion sandbox
- **Hard scenario-based MCQs** on every topic with instant grading, persistent progress (`localStorage`), and explanations of **both** why the right option works and why each distractor fails
- **Technical-term checklists** and collapsible rubric-style model answers for Short & Long questions
- **Zero npm / build step:** pure HTML, CSS, and ES modules — runs in seconds on Windows, macOS, Linux, or WSL

---

## Quick Start (10 Seconds)

### 1. Clone the repo
```bash
git clone https://github.com/hashirniazi/ce408l-final-prep.git
cd ce408l-final-prep
```

### 2. Run locally

**macOS / Linux / WSL:**
```bash
chmod +x start.sh
./start.sh
```

**Windows (PowerShell):**
```powershell
.\start.ps1
```
*(If PowerShell blocks local scripts, run `powershell -ExecutionPolicy Bypass -File .\start.ps1` or just run `python -m http.server 8080` and open `http://localhost:8080`.)*

**Manual (any OS with Python 3):**
```bash
python3 -m http.server 8080
# Open http://localhost:8080 in your browser
```

> **Note:** Always serve over `http://localhost:8080` rather than double-clicking `index.html` (`file://`), because modern browsers block ES module imports on `file://`.

---

## Project Structure

```text
ce408l-final-prep/
├── index.html               # Dark-mode SPA shell
├── styles.css               # Theme, layout, code blocks, SVG & quiz styling
├── start.sh                 # macOS / Linux / WSL launcher
├── start.ps1                # Windows PowerShell launcher
└── js/
    ├── app.js               # Tab router, progress tracking, Exam Signal filter
    ├── quiz.js              # MCQ engine + Short/Long rubric cards
    ├── interactives.js      # All 7 SVG diagrams, calculators & HCL sandbox
    └── data/                # Ground-truth content modules (one file per tab)
```

Good luck on the final!
