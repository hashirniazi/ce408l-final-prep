export const lab1Module = {
  id: "lab1",
  num: "01",
  group: "Pre-Mid (~25%)",
  shortTitle: "OpenMP & MPI",
  title: "Lab 1: Parallel & Distributed Computing (OpenMP & MPI)",
  weightLabel: "Pre-Mid · Sec B MPI",
  weightClass: "pill-cyan",
  sources: ["Lab 1 Manual", "1.c – 4.c"],
  summary:
    "Compare shared-memory threads (<strong>OpenMP</strong>) against distributed-memory processes/ranks (<strong>MPI</strong>), fix race conditions with <code>reduction</code>, master the four MPI collectives (especially <strong>Gather vs. Reduce</strong>), and calculate theoretical speedup ceilings with <strong>Amdahl's Law</strong>.",
  concepts: [
    {
      title: "Shared Memory (OpenMP) vs. Distributed Memory (MPI)",
      examSignal: true,
      html: `
        <div class="table-wrap"><table>
          <tr><th>Aspect</th><th>OpenMP (Threads)</th><th>MPI (Processes / Ranks)</th></tr>
          <tr><td>Memory Model</td><td><strong>Shared memory</strong> (all threads see same RAM)</td><td><strong>Distributed / private memory</strong> per rank</td></tr>
          <tr><td>Communication</td><td>Implicit (read/write shared variables)</td><td>Explicit message passing (<code>Send/Recv</code>, collectives)</td></tr>
          <tr><td>Main Danger</td><td><strong>Race conditions</strong> &amp; non-determinism</td><td>Communication overhead &amp; more code</td></tr>
          <tr><td>ID Lookup</td><td><code>omp_get_thread_num()</code></td><td><code>MPI_Comm_rank(MPI_COMM_WORLD, &amp;rank)</code></td></tr>
          <tr><td>Scale</td><td><strong>One machine</strong> only (multi-core)</td><td><strong>One machine OR many</strong> machines (cluster)</td></tr>
          <tr><td>Compile / Run</td><td><code>gcc -fopenmp f.c -o f</code><br/><code>OMP_NUM_THREADS=4 ./f</code></td><td><code>mpicc f.c -o f</code><br/><code>mpirun -n 4 ./f</code></td></tr>
        </table></div>
        <div class="callout callout-amber" style="margin-top:10px">
          <strong>Common Trap:</strong> "MPI means multiple machines" is <strong>inaccurate</strong>. MPI defines <em>separate memory per process + explicit messages</em>. Ranks can run on one laptop or across 100 cloud VMs.
        </div>
      `,
    },
    {
      title: "The 4 Main MPI Collectives (Gather vs. Reduce!)",
      examSignal: true,
      html: `
        <ul>
          <li><code>MPI_Bcast</code> (<strong>1 → All</strong>): Root sends the <em>same full copy</em> of data to every rank.</li>
          <li><code>MPI_Scatter</code> (<strong>1 → All, split</strong>): Root chops an array into equal <code>chunk = N / size</code> pieces and sends one unique piece to each rank.</li>
          <li><code>MPI_Gather</code> (<strong>All → 1, collect</strong>): Reverse of Scatter. Each rank sends its local value/chunk; root <strong>collects all individual data points side-by-side in order</strong> into an array.</li>
          <li><code>MPI_Reduce</code> (<strong>All → 1, combine</strong>): Each rank sends its local value; MPI <strong>combines them using an operator</strong> (e.g., <code>MPI_SUM</code>, <code>MPI_MAX</code>) into a <strong>single result</strong> at root.</li>
        </ul>
        <p><strong>Exam Distinction:</strong> <code>Gather</code> keeps <em>all N values</em> (e.g., <code>[3, 7, 11, 15]</code>). <code>Reduce(..., MPI_SUM, ...)</code> collapses them into <em>one aggregate</em> (<code>36</code>).</p>
        <pre><code>MPI_Init(&argc, &argv);
MPI_Comm_rank(MPI_COMM_WORLD, &rank);
MPI_Comm_size(MPI_COMM_WORLD, &size);
MPI_Scatter(data, chunk, MPI_INT, local, chunk, MPI_INT, 0, MPI_COMM_WORLD);
for (int i = 0; i < chunk; i++) local_sum += local[i];
MPI_Reduce(&local_sum, &total_sum, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD);
if (rank == 0) printf("Total sum = %d\n", total_sum);
MPI_Finalize();</code></pre>
      `,
    },
    {
      title: "OpenMP Calls, Race Conditions & Heap vs. Stack Bug",
      examSignal: true,
      html: `
        <ul>
          <li><code>#pragma omp parallel { ... }</code> — forks team of threads; block runs once <em>per thread</em> (non-deterministic print order).</li>
          <li><strong>Race condition (<code>2.c</code>):</strong> <code>sum += a[i]</code> is 3 CPU steps (<em>read → add → write</em>). Two threads read stale <code>sum</code> and overwrite each other → silently lost additions &amp; random wrong totals.</li>
          <li><strong>Fix (<code>3.c</code>):</strong> <code>#pragma omp parallel for reduction(+:sum)</code> gives each thread a <strong>private copy</strong> of <code>sum</code> initialized to <code>0</code>, then combines them once at the end (faster than locking every iteration with <code>#pragma omp critical</code>).</li>
          <li><strong>Timer call:</strong> Use <code>omp_get_wtime()</code> (wall-clock time), <em>not</em> <code>clock()</code> (CPU time sums across threads and misleads!).</li>
          <li><strong>Stack overflow bug (<code>1.c</code>/<code>3.c</code>):</strong> <code>double a[10000000]</code> = <strong>80 MB on the stack</strong> → instant segfault. Must use <code>malloc(N * sizeof(double))</code> on the <strong>heap</strong> and <code>free(a)</code>.</li>
        </ul>
      `,
    },
    {
      title: "Amdahl's Law & Why Speedup Plateaus",
      examSignal: true,
      html: `
        <p><strong>Formula:</strong> <code>S(N) = 1 / (s + (1 - s) / N)</code> where <code>s</code> is the strictly <strong>serial fraction</strong> and <code>N</code> is the number of cores/workers.</p>
        <p><strong>Hard Ceiling (N → ∞):</strong> <code>S_max = 1 / s</code></p>
        <ul>
          <li><strong>If 20% is serial (<code>s = 0.20</code>):</strong> max speedup is <code>1 / 0.20 = 5×</code> — even with 1,000,000 cores!</li>
          <li><strong>If 10% is serial (<code>s = 0.10</code>):</strong> max speedup is <code>10×</code>. With 4 cores: <code>1 / (0.1 + 0.9/4) = 3.08×</code>.</li>
          <li><strong>If 50% is serial (<code>s = 0.50</code>):</strong> max speedup is <code>2×</code>.</li>
        </ul>
        <p><strong>Other 2 reasons speedup doesn't double linearly (Lab 1 Sec 4):</strong></p>
        <ol>
          <li><strong>Synchronization/creation overhead</strong> (spawning threads/processes, passing messages).</li>
          <li><strong>Shared hardware limits</strong> (memory bus bandwidth saturation on a single machine).</li>
        </ol>
      `,
    },
  ],
  interactive: "lab1_amdahl_mpi",
  mcqs: [
    {
      id: "l1q1",
      difficulty: "Hard",
      tag: "Amdahl's Law",
      q: "A program spends 20% of its total runtime allocating and filling an array serially, and the remaining 80% is perfectly parallelizable. What is its speedup with 4 workers, and what is the theoretical maximum speedup as N → ∞?",
      options: [
        "3.20× with 4 workers; 5.0× maximum",
        "2.50× with 4 workers; 5.0× maximum",
        "2.50× with 4 workers; 4.0× maximum",
        "4.00× with 4 workers; 8.0× maximum",
      ],
      answer: 1,
      explanation:
        "S(4) = 1 / (0.20 + 0.80 / 4) = 1 / (0.20 + 0.20) = 1 / 0.40 = 2.50×. As N → ∞, (1−s)/N → 0, leaving S_max = 1 / 0.20 = 5.0×.",
      whyWrong: [
        "3.20× mistakenly forgets the serial part or miscalculates 0.20 + 0.20.",
        null,
        "4.0× corresponds to s = 0.25 (25% serial), not 20%.",
        "4.0× ignores serial fraction entirely (linear speedup).",
      ],
    },
    {
      id: "l1q2",
      difficulty: "Trap",
      tag: "MPI Collectives",
      q: "Four MPI ranks each compute a local array sum: Rank 0 = 3, Rank 1 = 7, Rank 2 = 11, Rank 3 = 15. What does root (rank 0) hold after MPI_Gather vs. MPI_Reduce(..., MPI_SUM, 0, ...)?",
      options: [
        "Gather: 36; Reduce: [3, 7, 11, 15]",
        "Gather: [3, 7, 11, 15]; Reduce: 36",
        "Gather: [36, 36, 36, 36]; Reduce: 36",
        "Both produce 36 on all ranks",
      ],
      answer: 1,
      explanation:
        "MPI_Gather collects every rank's value side-by-side in rank order into a receive buffer ([3, 7, 11, 15]). MPI_Reduce applies the associative operator MPI_SUM to produce one scalar (36) only on root (rank 0).",
      whyWrong: [
        "These definitions are swapped.",
        null,
        "Gather does not sum; and Reduce(..., root=0) only writes to rank 0 (Allreduce would give every rank 36).",
        "Neither writes to all ranks because root=0 is passed.",
      ],
    },
    {
      id: "l1q3",
      difficulty: "Scenario",
      tag: "OpenMP Debugging",
      q: "Your OpenMP program compiles cleanly with gcc -fopenmp, prints sum = 10000000 consistently with reduction(+:sum), yet crashes immediately with a Segmentation Fault when you switch from malloc to double a[10000000];. Why?",
      options: [
        "reduction(+:sum) only works with heap pointers",
        "OpenMP threads cannot access local variables at all",
        "10 million doubles (~80 MB) overflows the default OS thread stack",
        "omp_get_wtime() corrupts static arrays",
      ],
      answer: 2,
      explanation:
        "10,000,000 × 8 bytes = 80 MB. Local automatic arrays live on the call stack (typically ~8 MB limit on Linux), causing an instant stack overflow segfault. malloc allocates on the heap.",
      whyWrong: [
        "reduction operates on the scalar accumulator sum, regardless of how array a is allocated.",
        "Threads share address space and can read stack variables in main (if they fit on the stack).",
        null,
        "omp_get_wtime() only returns a double timestamp.",
      ],
    },
    {
      id: "l1q4",
      difficulty: "Trap",
      tag: "MPI Architecture",
      q: "Which statement accurately defines MPI in contrast to OpenMP?",
      options: [
        "MPI can only execute when ranks are placed on physically separate EC2 instances",
        "MPI eliminates race conditions on shared accumulators because each rank has private memory and communicates via explicit messages",
        "MPI requires #pragma omp critical around MPI_Reduce to avoid lost writes",
        "MPI automatically divides N elements evenly even when N % size != 0",
      ],
      answer: 1,
      explanation:
        "MPI's defining property is distributed (private) memory per process plus explicit message passing — whether on 1 machine or 100. Because ranks do not share local_sum in memory, no thread-level race condition occurs on local_sum.",
      whyWrong: [
        "Classic misconception explicitly corrected in Lab 1 Manual Sec 1: MPI runs on 1 machine or many.",
        null,
        "#pragma omp critical is OpenMP syntax and unnecessary because MPI ranks have isolated memory.",
        "MPI_Scatter assumes even chunks (N % size == 0); uneven sizes require MPI_Scatterv.",
      ],
    },
    {
      id: "l1q5",
      difficulty: "Hard",
      tag: "OpenMP Timing & Race Condition",
      q: "A student runs parallel_sum.c (with reduction(+:sum)) using clock() instead of omp_get_wtime() on 4 cores and sees the reported time is 3× LARGER than serial. Why?",
      options: [
        "reduction(+:sum) serializes every loop iteration like a mutex",
        "clock() sums CPU time across all active threads rather than measuring elapsed wall-clock time",
        "OMP_NUM_THREADS=4 forces memory-bus deadlocks",
        "malloc is slower under -fopenmp",
      ],
      answer: 1,
      explanation:
        "clock() reports total CPU time consumed across all threads combined (~4× wall time on 4 busy threads). omp_get_wtime() measures real elapsed wall-clock time.",
      whyWrong: [
        "reduction creates private per-thread accumulators and merges once at the end — no per-iteration lock.",
        null,
        "Memory contention can reduce scaling but does not explain clock() summing 4 threads' CPU ticks.",
        "malloc runs serially before the parallel loop.",
      ],
    },
    {
      id: "l1q6",
      difficulty: "Scenario",
      tag: "MPI Output Bug",
      q: "In Lab 1's distributed_sum.c, you remove the `if (rank == 0)` guard before `printf(\"Total sum = %d\\n\", total_sum);` and run `mpirun -n 4 ./distributed_sum`. What prints?",
      options: [
        "Only rank 0 prints 36",
        "All 4 ranks print 36 (four lines)",
        "Rank 0 prints 36 and ranks 1–3 print 0",
        "Program crashes with MPI_ERR_TRUNCATE",
      ],
      answer: 2,
      explanation:
        "In MPI_Reduce(..., root=0, ...), only rank 0 receives the reduced total into total_sum. On ranks 1–3, total_sum stays at its initialized value (0). All 4 ranks execute printf because every process runs the same program!",
      whyWrong: [
        "Without the if (rank == 0) guard, every rank runs printf.",
        "Tricky! Only root (rank 0) receives the reduced value; non-root ranks still hold total_sum = 0.",
        null,
        "No buffer truncation occurs; MPI_Reduce handles non-root send buffers cleanly.",
      ],
    },
  ],
  questions: [
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Explain why `sum += a[i]` produces a different wrong answer on every run under `#pragma omp parallel for`, and explain how `reduction(+:sum)` fixes it without a `critical` lock on every iteration.",
      terms: ["read-modify-write", "race condition", "lost update", "OS scheduling / non-determinism", "private copy per thread", "identity value (0)", "final combine step"],
      answerHtml: `
        <p>In C, <code>sum += a[i]</code> executes as three non-atomic CPU steps: <strong>read</strong> <code>sum</code>, <strong>add</strong> <code>a[i]</code>, and <strong>write</strong> back. Under <code>#pragma omp parallel for</code>, all threads share one memory location for <code>sum</code>. If Thread B reads <code>sum</code> before Thread A writes its update, Thread B overwrites Thread A's result (a <strong>race condition / lost update</strong>). Because OS thread scheduling is non-deterministic, different additions are lost on each run.</p>
        <p><code>reduction(+:sum)</code> eliminates sharing <em>during</em> the loop by creating a <strong>private copy of <code>sum</code> initialized to <code>0</code></strong> (the additive identity) for each thread. Threads update only their private copy with zero contention, and OpenMP combines all private copies once at the end of the parallel region using <code>+</code>.</p>
      `,
    },
    {
      type: "Short",
      marks: "Sec B · 5 marks",
      prompt: "Contrast `MPI_Bcast`, `MPI_Scatter`, `MPI_Gather`, and `MPI_Reduce`. Give one concrete scenario where `MPI_Gather` is required instead of `MPI_Reduce`.",
      terms: ["one-to-all", "chunk partitioning", "rank 0 (root)", "associative operator", "MPI_SUM", "array preservation"],
      answerHtml: `
        <ul>
          <li><code>MPI_Bcast</code>: Root sends an identical full copy of data to all ranks (1 → all).</li>
          <li><code>MPI_Scatter</code>: Root splits an array into equal chunks (<code>N / size</code>) and sends one distinct chunk to each rank.</li>
          <li><code>MPI_Gather</code>: Collects each rank's partial output into an ordered array on root without combining them mathematically.</li>
          <li><code>MPI_Reduce</code>: Combines each rank's value using an associative operator (e.g., <code>MPI_SUM</code>, <code>MPI_MAX</code>) into a single result on root.</li>
        </ul>
        <p><strong>When Gather is required:</strong> When every individual rank's result must be preserved — for example, computing per-pixel blurred rows across 4 ranks and reassembling the complete image array on rank 0 (cannot be collapsed into one number).</p>
      `,
    },
  ],
};
