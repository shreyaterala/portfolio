import { Project } from "../types";

export const quad_pendulum: Project = {
    id: "quad_pendulum",
    title: "Quadcopter with Inverted Pendulum Control",
    meta: "Oct 2026 - Dec 2026 | Controls & State Estimation",
    image: "/portfolio/assets/quad_pendulum/cover.png",
    category: "Robotics & Controls",
    technologies: ["MATLAB", "Simulink", "LQR", "Pole Placement", "Kalman Filter", "EKF"],
    githubUrl: "https://github.com/vibhakamath23/Quadcopter-Pendulum",
    summary: "Stabilized a quadcopter balancing an inverted pendulum and flew it through 8 waypoints, each hit to within 1 mm, as fast as possible. Compared eigenvalue placement and LQR under full-state feedback, a linear Kalman observer, and an Extended Kalman Filter, using only 6 measured states and saturated rotor speeds.",
    features: [
        "14-state nonlinear plant derived from Newton–Euler dynamics with pendulum reaction forces, linearized about hover",
        "Realistic constraints: 6 measured outputs, rotor speeds capped at 500 rad/s, discrete-time control at 100 Hz",
        "Eigenvalue placement on 4 decoupled subsystems (altitude, lateral, longitudinal + pendulum, yaw) to lower gain norm and remove cross-axis coupling",
        "Waypoint selector with a dmax reference clamp, 1 mm arrival tolerance, and a brute-force optimal waypoint ordering",
        "Extended Kalman Filter that re-linearizes every step, estimating all 14 states from only 6 measurements"
    ],
    takeaways: [
        "Hover-linearized Kalman observers drift at large tilt and pendulum swing, forcing a small dmax and 146–173 s missions",
        "Replacing the linear observer with an EKF let the aggressive full-state gains run at dmax = 1.3, cutting the output-feedback mission to 44.3 s",
        "A well-damped pendulum/attitude pole pair matters more than raw speed once estimation error enters the loop",
        "Without integral action, a plant-mass error leaves a steady altitude offset — the clearest next step for robustness"
    ],
    headlineMetrics: [
        { value: "44.3 s", label: "Best mission with EKF" },
        { value: "70%", label: "Faster than the linear observer" },
        { value: "14", label: "States estimated from 6 measurements" },
    ],
    myContribution: "Team of 2 — eigenvalue-placement controller, LQR tuning, waypoint logic & path ordering, EKF observer",
    content: `<div>
        <h2>Context & Motivation</h2>
        <p>The system is a quadcopter carrying an <strong>inverted pendulum</strong> mounted at its center of mass. The upright pendulum is an unstable equilibrium, so feedback has to stabilize the vehicle and the pendulum at the same time. Every tilt the drone uses to accelerate pushes the pendulum over.</p>
        <p>The mission:</p>
        <ul>
            <li>Start and finish at the origin, passing through 8 fixed waypoints in any order, as high as z = 10 m.</li>
            <li>A waypoint only counts once the drone is within <strong>1 mm</strong> of it.</li>
            <li>The goal is to complete the full sequence and return to the origin as fast as possible.</li>
        </ul>
        <p>The setup also includes the constraints a real vehicle would face:</p>
        <ul>
            <li><strong>Limited sensing:</strong> only position (x, y, z, as from GPS) and attitude (φ, θ, ψ) are measured. The other 8 states, including the pendulum, must be estimated.</li>
            <li><strong>Real actuators:</strong> the controller's thrust and torque commands are mapped to the four rotor speeds and saturated at |ω<sub>i</sub>| &lt; 500 rad/s (about 4,775 rpm).</li>
            <li><strong>Digital implementation:</strong> the controller and observer run in discrete time with a 10 ms sensor sample time, inside the full nonlinear Simulink plant.</li>
        </ul>

        <h2>Modeling</h2>
        <p>The plant was derived from first principles using Newton–Euler rigid-body dynamics:</p>
        <ul>
            <li><strong>Rotors:</strong> each rotor produces thrust f<sub>i</sub> = kω<sub>i</sub><sup>2</sup>. Roll and pitch torques come from thrust differences between opposite rotors, and yaw torque comes from rotor drag b·ω<sub>i</sub><sup>2</sup>.</li>
            <li><strong>Pendulum:</strong> a point mass on a massless 0.5 m rod, free to swing in the body x–z plane. Its rod tension acts back on the vehicle as a reaction force.</li>
            <li><strong>Coupled dynamics:</strong> the equations for ẍ, z̈ and α̈ depend on each other, so they are solved by inverting a 2×2 mass matrix. The full model has 14 states (below), driven by total thrust and three body torques.</li>
            <li><strong>Linearization:</strong> the model is linearized about hover with the pendulum upright, where thrust balances the combined weight (u<sub>T</sub> = (m + m<sub>p</sub>)g). It was checked against Simulink's <code>linearize</code>.</li>
        </ul>

        <div class="overflow-hidden border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th class="px-6 py-3 border-b">States</th>
                        <th class="px-6 py-3 border-b">Meaning</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-6 py-3 font-mono">1–3</td><td class="px-6 py-3">Position x, y, z</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-mono">4–6</td><td class="px-6 py-3">Velocity ẋ, ẏ, ż</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-mono">7–9</td><td class="px-6 py-3">Attitude φ, θ, ψ (roll, pitch, yaw)</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-mono">10–12</td><td class="px-6 py-3">Body rates p, q, r</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-mono">13–14</td><td class="px-6 py-3">Pendulum angle and rate α, α̇</td></tr>
                </tbody>
            </table>
        </div>

        <h2>System Architecture</h2>
        <div class="system-diagram">
            <div class="diagram-node">
                <strong>Waypoint Selector</strong>
                <span>dmax clamp</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">r</span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>State Feedback</strong>
                <span>u = K(r − x̂) + U</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">u</span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>Nonlinear Drone</strong>
                <span>+ pendulum, saturation</span>
            </div>
            <div class="diagram-arrow">
                <span class="arrow-label">y (6)</span>
                <div class="arrow-line"></div>
            </div>
            <div class="diagram-node">
                <strong>Observer</strong>
                <span>Kalman / EKF</span>
            </div>
        </div>

        <h2>Controller Design</h2>
        <h3>Eigenvalue Placement on Decoupled Subsystems</h3>
        <p>Linearized about hover, the 14-state model splits into four independent single-input subsystems. Placing poles per subsystem instead of on the full system removes cross-axis coupling and keeps the gain norm low:</p>
        <ul>
            <li><strong>Altitude:</strong> z, ż ← total thrust</li>
            <li><strong>Lateral:</strong> y, ẏ, φ, p ← roll torque</li>
            <li><strong>Longitudinal + pendulum:</strong> x, ẋ, θ, q, α, α̇ ← pitch torque</li>
            <li><strong>Yaw:</strong> ψ, r ← yaw torque</li>
        </ul>
        <p>Two pole sets were tuned: a fast set for full-state feedback, and a slower, better-damped set (a −7 ± 7i pair, ζ ≈ 0.71) for use with the linear observer, chosen from roughly 270 candidates simulated on the full nonlinear mission.</p>

        <h3>LQR</h3>
        <p>The LQR design weights position most heavily, then velocity, attitude, and the pendulum angle, with a heavier penalty on thrust than on the body torques. Weights were hand-tuned against mission time on the nonlinear model rather than against linear step responses.</p>

        <h3>Waypoint Logic</h3>
        <p>The reference handed to the controller is clamped to at most <code>dmax</code> metres from the drone's current estimated position. A larger <code>dmax</code> means a larger position error, more tilt and a faster cruise, but also larger pendulum swings. The drone advances to the next waypoint once it is within 1 mm. A brute-force search over every waypoint order picked the visiting sequence that minimized travel.</p>

        <h2>State Estimation</h2>
        <p>With an observer in the loop, only <strong>6 outputs</strong> (x, y, z, φ, θ, ψ) are measured. The remaining 8 states, including the pendulum, have to be estimated.</p>
        <h3>Linear Kalman Observer</h3>
        <p>A discrete observer at T<sub>s</sub> = 0.01 s, with its gain from <code>dlqe</code> plus loop-transfer recovery:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-4 font-mono text-sm text-center">
            x̂[k+1] = A<sub>d</sub> x̂[k] + B<sub>d</sub>(u − U) + L<sub>d</sub>(y − C x̂[k])
        </div>
        <p>Because its model is linearized at hover, the estimate drifts at large tilt or pendulum swing, so these configurations only stayed stable with a small <code>dmax</code>.</p>
        <h3>Extended Kalman Filter</h3>
        <p>The EKF, implemented as a MATLAB Function block, runs three steps every sample:</p>
        <ol>
            <li>Predict with the full nonlinear drone model and the previously applied input.</li>
            <li>Re-linearize around the current estimate to propagate the covariance.</li>
            <li>Correct with the 6 measurements.</li>
        </ol>
        <p>Because its model stays accurate during aggressive flight, the fast full-state gains could be reused directly with <code>dmax = 1.3</code>.</p>

        <h2>Results</h2>
        <p>Mission times for the full waypoint sequence, starting at rest at the origin:</p>
        <div class="overflow-hidden border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th class="px-6 py-3 border-b">Controller</th>
                        <th class="px-6 py-3 border-b">State Source</th>
                        <th class="px-6 py-3 border-b text-right">dmax</th>
                        <th class="px-6 py-3 border-b text-right">Mission Time</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white">
                        <td class="px-6 py-3 font-medium text-slate-900">Eigenvalue placement</td>
                        <td class="px-6 py-3">True state</td>
                        <td class="px-6 py-3 text-right font-mono">2</td>
                        <td class="px-6 py-3 text-right font-mono">35.5 s</td>
                    </tr>
                    <tr class="bg-slate-50/50">
                        <td class="px-6 py-3 font-medium text-slate-900">LQR</td>
                        <td class="px-6 py-3">True state</td>
                        <td class="px-6 py-3 text-right font-mono">2</td>
                        <td class="px-6 py-3 text-right font-mono">55.9 s</td>
                    </tr>
                    <tr class="bg-white">
                        <td class="px-6 py-3 font-medium text-slate-900">LQR</td>
                        <td class="px-6 py-3">Linear Kalman observer</td>
                        <td class="px-6 py-3 text-right font-mono">0.35</td>
                        <td class="px-6 py-3 text-right font-mono">146.4 s</td>
                    </tr>
                    <tr class="bg-slate-50/50">
                        <td class="px-6 py-3 font-medium text-slate-900">Eigenvalue placement (observer poles)</td>
                        <td class="px-6 py-3">Linear Kalman observer</td>
                        <td class="px-6 py-3 text-right font-mono">0.275</td>
                        <td class="px-6 py-3 text-right font-mono">172.9 s</td>
                    </tr>
                    <tr class="bg-white">
                        <td class="px-6 py-3 font-medium text-slate-900">Eigenvalue placement</td>
                        <td class="px-6 py-3">EKF</td>
                        <td class="px-6 py-3 text-right font-mono">1.3</td>
                        <td class="px-6 py-3 text-right font-mono text-blue-600 font-bold">44.3 s</td>
                    </tr>
                    <tr class="bg-slate-50/50">
                        <td class="px-6 py-3 font-medium text-slate-900">LQR</td>
                        <td class="px-6 py-3">EKF</td>
                        <td class="px-6 py-3 text-right font-mono">1.3</td>
                        <td class="px-6 py-3 text-right font-mono">59.1 s</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <p>Full-state feedback is the speed ceiling. With only 6 measurements, switching from the linear observer to the EKF cut the best mission time by 70%, from 146.4 s to 44.3 s, within 9 s of the full-state baseline. For both observers, a larger <code>dmax</code> than the one listed makes the loop diverge.</p>

        <div class="video-container" style="margin-top: 1.5rem;">
            <video controls loop muted playsInline class="w-full h-auto rounded-lg">
                <source src="/portfolio/assets/quad_pendulum/waypoint_mission.mp4" type="video/mp4">
                Your browser does not support the video tag.
            </video>
        </div>
        <p class="text-xs text-center text-slate-500 mt-2">3-D animation of the drone (with pendulum) flying the waypoint mission</p>

        <h2>Robustness & Limitations</h2>
        <ul>
            <li><strong>Parameter uncertainty:</strong> the controllers tolerate ±20% body-inertia error and ±10% pendulum-length error. The one slow case is the EKF controller with a pendulum 10% shorter than modeled, which still finishes but takes about 91 s.</li>
            <li><strong>Mass error:</strong> none of the controllers has integral action, so a plant-mass error leaves a steady altitude offset larger than the 1 mm arrival tolerance and the mission never completes. Adding integral states on position is the natural next step.</li>
        </ul>
    </div>`,
};
