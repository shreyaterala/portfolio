import { Project } from "../types";

export const adaptive_push: Project = {
    id: "adaptive_push",
    title: "Adaptive Robotic Pushing with Unknown Mass & Friction",
    meta: "Oct 2026 - Dec 2026 | Optimal Controls for Space Systems",
    image: "/portfolio/assets/adaptive_push/sim_scene.png",
    category: "Robotics & Controls",
    technologies: ["Python", "MuJoCo", "CasADi", "MPC", "LQR", "EKF", "PID Control", "SO-101", "LeRobot"],
    summary: "A simulated low-cost SO-101 arm pushes a cube between two obstacles to a goal near the table edge without knowing the cube's mass or friction. It estimates both online while a high-level controller plans the push. Compared nonlinear MPC, time-varying LQR and a non-adaptive PID baseline in MuJoCo across 12 cubes; both adaptive controllers tracked the path more accurately than PID on every path type.",
    features: [
        "Hierarchical control: a high-level controller plans the pushing force, and a shared resolved-rate controller turns it into SO-101 joint targets at 30 Hz",
        "Nonlinear MPC (CasADi + IPOPT) that enforces push-only force, heading-rate, speed and contact-cone limits",
        "Finite-horizon LTV-LQR on the same model as a cheaper alternative, with limits applied by clipping",
        "Online mass and friction estimation by regularized least squares on the cube's momentum balance",
        "Speed-modulated reference that makes mass and friction separately observable during the push",
        "Extended Kalman Filter on noisy position (3 mm) and force (0.15 N) measurements, matched to the webcam and servos of the real arm",
        "Benchmark over 12 cubes: wood, steel, rubber and ice at 2, 3 and 4 cm"
    ],
    takeaways: [
        "Pushing at constant speed only reveals the product of mass and friction; separating them takes acceleration",
        "No controller won everywhere: NMPC was best on straight lines, while LTV-LQR tracked curves more accurately and computed faster",
        "Tracking the path is easier than stopping on target: even the best controller finished within 10 mm in only half of the straight-line trials",
        "The friction force converged reliably, but the mass estimate was easily corrupted by force noise on light cubes"
    ],
    headlineMetrics: [
        { value: "4.7 mm", label: "NMPC path error on straight lines" },
        { value: "63%", label: "Lower path error than PID on curves (LTV-LQR)" },
        { value: "12", label: "Cube variants tested" },
    ],
    myContribution: "Team of 3 — simulation environment design, resolved-rate controller, control architecture, controller formulation, evaluation and benchmarking code",
    content: `<div>
        <h2>Context & Motivation</h2>
        <p>Pushing lets a robot move objects that are too heavy, bulky or obstructed to pick up. Without a grasp, though, the motion depends on the object's mass and surface friction, which are usually unknown before contact.</p>
        <p>In this project an <strong>SO-101 arm</strong>, simulated in MuJoCo, pushes a cube between two obstacles to a goal 2 cm short of the table edge. It learns the cube's mass and friction as it pushes. The question was how much modeling and control complexity the task really needs, so three controllers share the same estimator and low-level control.</p>

        <div class="video-container" style="margin-top: 1.5rem;">
            <video controls loop muted playsInline class="w-full h-auto rounded-lg">
                <source src="/portfolio/assets/adaptive_push/nmpc_steel_cube.mp4" type="video/mp4">
                Your browser does not support the video tag.
            </video>
        </div>
        <p class="text-xs text-center text-slate-500 mt-2">Nonlinear MPC pushing a steel cube in MuJoCo</p>

        <h2>System Architecture</h2>
        <img src="/portfolio/assets/adaptive_push/architecture.png" alt="Closed-loop architecture: reference trajectory, high-level controller, resolved-rate controller, MuJoCo, sensor noise, EKF and parameter estimation" class="rounded-lg border border-slate-200 w-full my-4">
        <p class="text-xs text-center text-slate-500">The EKF estimates the cube's state, the online estimator updates mass and friction, and the high-level controller replans at 30 Hz.</p>

        <h2>Model</h2>
        <p>The cube is a point mass sliding under Coulomb friction. The input is the pushing force per unit mass, a, along a heading θ that can turn at a limited rate ω:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-4 font-mono text-sm text-center">
            ṗ = v, &nbsp;&nbsp; v̇ = a e<sub>θ</sub> &minus; μg v / √(‖v‖² + ε²), &nbsp;&nbsp; θ̇ = ω
        </div>
        <p>Scaling by mass keeps the tuning consistent across cubes whose masses differ by two orders of magnitude. Friction is numerically stiff near rest, so the velocity update uses implicit Euler to stay stable.</p>

        <h2>Controllers</h2>
        <h3>Nonlinear MPC</h3>
        <p>Solves a constrained tracking problem over a two-step horizon (0.13 s) with CasADi and IPOPT. It enforces the pushing limits directly: the jaw can push but never pull, the heading can only turn so fast, and the push must stay within 40° of the path direction.</p>
        <h3>LTV-LQR</h3>
        <p>Linearizes the same model along the reference and computes time-varying gains with a Riccati recursion. It is faster to compute, but the limits are only applied afterward by clipping.</p>
        <h3>PID baseline</h3>
        <p>Computes force from tracking error with fixed gains. It uses no cube model and ignores the mass and friction estimates.</p>
        <h3>Shared low-level control</h3>
        <p>A resolved-rate controller converts the planned force and velocity into joint targets with damped least-squares inverse kinematics. An admittance term regulates contact force, and the gripper pad is kept flush against the cube.</p>

        <h2>Online Parameter Estimation</h2>
        <p>Over each short sliding segment, the change in momentum equals the push impulse minus the friction impulse. That is linear in the mass m and the friction product c = μm:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-4 font-mono text-sm text-center">
            m (v<sub>end</sub> &minus; v<sub>start</sub>) = Δt Σ F<sub>k</sub> &minus; c g Δt Σ v̂<sub>k</sub>, &nbsp;&nbsp; c = μm
        </div>
        <p>Regularized least squares refits both whenever the prediction error grows too large. At constant speed the mass term vanishes, so the reference speeds up and slows down early in the push to make mass observable.</p>

        <h2>Results</h2>
        <p>Every controller ran on 12 cubes along straight and curved paths. A success means finishing within 10 mm of the goal without falling. Counts are out of the trials that could be executed: the arm's workspace limits ruled out 12 of the 36 randomized Bézier trials.</p>
        <div class="overflow-x-auto border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr><th class="px-4 py-3 border-b">Path</th><th class="px-4 py-3 border-b">Controller</th><th class="px-4 py-3 border-b text-right">Path error (mm)</th><th class="px-4 py-3 border-b text-right">Goal error (mm)</th><th class="px-4 py-3 border-b text-right">Successes</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Base curve</td><td class="px-4 py-3 font-medium text-slate-900">PID</td><td class="px-4 py-3 text-right font-mono">29.72</td><td class="px-4 py-3 text-right font-mono">71.81</td><td class="px-4 py-3 text-right font-mono">0 / 12</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">LTV-LQR</td><td class="px-4 py-3 text-right font-mono">10.34</td><td class="px-4 py-3 text-right font-mono">19.22</td><td class="px-4 py-3 text-right font-mono">2 / 12</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">NMPC</td><td class="px-4 py-3 text-right font-mono">16.11</td><td class="px-4 py-3 text-right font-mono">49.94</td><td class="px-4 py-3 text-right font-mono">2 / 12</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Bézier curves</td><td class="px-4 py-3 font-medium text-slate-900">PID</td><td class="px-4 py-3 text-right font-mono">24.21</td><td class="px-4 py-3 text-right font-mono">59.74</td><td class="px-4 py-3 text-right font-mono">4 / 24</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">LTV-LQR</td><td class="px-4 py-3 text-right font-mono">8.83</td><td class="px-4 py-3 text-right font-mono">30.49</td><td class="px-4 py-3 text-right font-mono">3 / 24</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">NMPC</td><td class="px-4 py-3 text-right font-mono">10.72</td><td class="px-4 py-3 text-right font-mono">36.94</td><td class="px-4 py-3 text-right font-mono">5 / 24</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Straight lines</td><td class="px-4 py-3 font-medium text-slate-900">PID</td><td class="px-4 py-3 text-right font-mono">8.50</td><td class="px-4 py-3 text-right font-mono">19.76</td><td class="px-4 py-3 text-right font-mono">16 / 36</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">LTV-LQR</td><td class="px-4 py-3 text-right font-mono">5.85</td><td class="px-4 py-3 text-right font-mono">18.23</td><td class="px-4 py-3 text-right font-mono">17 / 36</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900"></td><td class="px-4 py-3 font-medium text-slate-900">NMPC</td><td class="px-4 py-3 text-right font-mono">4.73</td><td class="px-4 py-3 text-right font-mono">15.66</td><td class="px-4 py-3 text-right font-mono">18 / 36</td></tr>
                </tbody>
            </table>
        </div>
        <ul>
            <li><strong>Adaptive control paid off:</strong> NMPC and LTV-LQR beat PID on mean path and goal error for all three path types.</li>
            <li><strong>Straight lines:</strong> NMPC had the lowest errors and the most successes.</li>
            <li><strong>Curves:</strong> LTV-LQR tracked more accurately, while NMPC had the most Bézier successes. With a two-step horizon, NMPC had little ability to anticipate turns.</li>
        </ul>
        <img src="/portfolio/assets/adaptive_push/steel_trajectories.png" alt="PID, LQR and MPC trajectories against references for a 3 cm steel cube on Bezier and straight-line paths" class="rounded-lg border border-slate-200 w-full my-4">
        <p class="text-xs text-center text-slate-500">Trajectories for the 3 cm steel cube on Bézier and straight-line paths, seeds 1 to 3</p>

        <h3>By material</h3>
        <ul>
            <li><strong>Steel</strong> was the most successful, with LTV-LQR reaching the goal in 11 of 15 trials.</li>
            <li><strong>Wood</strong> favored NMPC: 4.6 mm path error and 9 of 15 successes.</li>
            <li><strong>Rubber</strong> tracked well (5–9 mm) but often stopped short of the goal, possibly from stick-slip and stalling.</li>
            <li><strong>Ice</strong> was the hardest: low friction made it overshoot, with goal errors of 40 mm or more.</li>
        </ul>

        <h2>Limitations & Next Steps</h2>
        <ul>
            <li><strong>Mass is hard to isolate:</strong> it is only observable while accelerating, and force noise easily corrupts it on light cubes. Bounding the estimates and starting with a brief impulse should help.</li>
            <li><strong>No rotation in the model:</strong> slight pad misalignment in turns can twist the cube off the path.</li>
            <li><strong>Simulation only:</strong> the next step is the physical SO-101 arm with an overhead webcam and a force sensor on the gripper.</li>
        </ul>
    </div>`,
};
