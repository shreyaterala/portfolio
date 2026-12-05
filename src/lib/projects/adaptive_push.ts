import { Project } from "../types";

export const adaptive_push: Project = {
    id: "adaptive_push",
    title: "Adaptive Robotic Pushing with Unknown Mass & Friction",
    meta: "Oct 2026 - Present | Optimal Controls for Space Systems",
    image: "/portfolio/assets/adaptive_push/cover.png",
    category: "Robotics & Controls",
    technologies: ["Python", "MuJoCo", "MPC", "Kalman Filter", "Recursive Least Squares", "SO-101", "LeRobot"],
    summary: "An SO-101 arm has to push an object a set distance before a deadline without knowing the object's mass or friction. The approach is model-based: an explicit physics model, online estimation of the unknown parameters from a force sensor and a camera, and receding-horizon MPC that replans as the estimates improve.",
    features: [
        "Point-mass sliding model reparametrized as [1/m, μg] so the dynamics are linear in the unknown parameters",
        "Time-optimal reference planner (trapezoid profile, or LP bisection on the final time in 2-D) with a deadline feasibility check",
        "Constrained MPC solved as a QP each step: push-only force limits, speed limits and force-rate limits",
        "Release rule using a conservative friction estimate, since the pusher can push but never pull the object back",
        "Online mass and friction estimation with a constant-acceleration Kalman filter and recursive least squares, gated to sliding-contact samples",
        "Low-level admittance control and damped least-squares resolved-rate IK for the position-controlled SO-101 servos"
    ],
    takeaways: [
        "Pushing at constant velocity only identifies the product μm; mass needs acceleration (or an impulse) to become observable",
        "A stiff position-controlled pusher hides the parameters from the motion, so they must be read from the measured force",
        "Overestimating friction makes the object overshoot, so the release decision uses a lower confidence bound on μ"
    ],
    myContribution: "Team of 3",
    content: `<div>
        <h2>Context & Motivation</h2>
        <p>Robots often have to push objects whose mass and surface friction they don't know in advance. This project studies time-optimal pushing under that uncertainty: an <strong>SO-101 arm</strong> pushes an object across a flat surface over a prescribed distance and within a prescribed time. A webcam tracks the object and a force sensor on the end effector measures contact force.</p>
        <p>It is inspired by Xing et al.'s variational neural dynamics, which infers hidden parameters such as payload mass with a learned latent code. This project tackles the same hidden-parameter problem with an optimal-control approach instead: an explicit physics model, online estimation of the unknowns, and receding-horizon MPC.</p>

        <h2>Model</h2>
        <p>Along the push direction, while the object slides, m p̈ = F &minus; μmg with F ≥ 0. Rewriting it with φ = [1/m, μg] makes the discrete dynamics linear in the unknown parameters:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-4 font-mono text-sm text-center">
            x<sub>k+1</sub> = A x<sub>k</sub> + b (φ<sub>1</sub> F<sub>k</sub> &minus; φ<sub>2</sub>), &nbsp;&nbsp; x = [p, v]
        </div>
        <p>In 2-D the friction direction is fixed to the reference velocity and the pusher–object contact uses a linearized friction cone, so every subproblem stays a QP.</p>

        <h2>System Architecture</h2>
        <div class="system-diagram">
            <div class="diagram-node">
                <strong>Camera + Force</strong>
                <span>KF, low-pass</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">x̂, F̄</span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>Estimator</strong>
                <span>m̂, μ̂, Σ</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">θ̂</span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>Planner + MPC</strong>
                <span>10–20 Hz QP</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">F<sub>des</sub></span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>Low Level</strong>
                <span>admittance + IK</span>
            </div>
        </div>

        <h2>Controller Design</h2>
        <h3>Time-optimal reference</h3>
        <p>The fastest push accelerates at F<sub>max</sub>/m̂ &minus; μ̂g, cruises at v<sub>max</sub>, then coasts to a stop on friction alone at μ̂g. The resulting trapezoid (or triangle, for short distances) gives the minimum time T*, and the task is feasible only if T* is within the deadline. The reference is replanned whenever the parameter estimate moves.</p>
        <h3>Constrained MPC</h3>
        <p>Each high-level step solves a QP over a short horizon that tracks the reference and the feedforward force, subject to the model, 0 ≤ F ≤ F<sub>max</sub>, 0 ≤ v ≤ v<sub>max</sub> and a force-rate limit, with a DARE terminal cost. A time-varying LQR on the same model serves as a lighter-weight variant.</p>
        <h3>Release logic</h3>
        <p>The object can only stop through friction, so the arm releases once p̂ + v̂²/(2μ<sub>lo</sub>g) ≥ D, where μ<sub>lo</sub> is a lower confidence bound on friction. Releasing early is safe because the arm can always push again; it can never pull back.</p>

        <h2>Parameter Estimation</h2>
        <p>The force balance F<sub>k</sub> = m a<sub>k</sub> + (μm) g is linear in θ = [m, μm], so recursive least squares with forgetting estimates both online. A Kalman filter on a constant-acceleration model supplies velocity and acceleration from the 30 Hz camera, and only sliding-contact samples are used. Mass becomes identifiable only when the acceleration varies, which the acceleration phase of the time-optimal profile provides. An alternative two-stage pipeline strikes the object first, recovering friction from the free-slide trajectory and mass from the measured impulse.</p>

        <h2>Evaluation Plan</h2>
        <p>The controller is developed in MuJoCo, first with a point-mass pusher and then with the SO-101 model, with mass and friction randomized per episode. It is compared against:</p>
        <ul>
            <li><strong>Oracle MPC</strong> with the true parameters (upper bound)</li>
            <li><strong>Non-adaptive LQR/MPC</strong> with nominal parameters</li>
            <li><strong>PID</strong> on object position (no model)</li>
        </ul>
        <p>Metrics: time to goal, final error and overshoot, deadline success rate, parameter estimation error over time, convergence time, and MPC solve time.</p>
    </div>`,
};
