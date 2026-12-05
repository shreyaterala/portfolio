import { Project } from "../types";

export const microduck: Project = {
    id: "microduck",
    title: "Safe RL for the Microduck Biped",
    meta: "Oct 2026 - Dec 2026 | Foundations of Reinforcement Learning",
    image: "/portfolio/assets/microduck/microduck_goal1.png",
    category: "Machine Learning",
    technologies: ["Python", "MuJoCo", "Safety Gymnasium", "OmniSafe", "Primal-Dual RL", "Control Barrier Functions"],
    summary: "Added Pollen Robotics' 14-servo Microduck biped to Safety Gymnasium as a new robot, then tested how much of each safety guarantee survives when the robot doesn't execute its commands faithfully. Compared a primal-dual (Lagrangian) policy and a CBF safety filter, both built on the nominal robot and deployed on robots with command delay, battery sag, shoves and low friction.",
    features: [
        "New Safety Gymnasium robot: the RL agent sends (forward, turn) commands that Pollen's pretrained walking policy turns into 14 joint targets at 50 Hz",
        "Unchanged Goal1 task (8 hazards, 1 vase, 1,000-step episodes) with an indicator cost and the standard cost limit of 25",
        "Mismatch environments on Pollen's own training axes: command delay, servo supply voltage, random shoves and floor friction, at three levels plus single-knob ablations",
        "Primal-dual method: random search on a 122-parameter linear policy with a Lagrange multiplier on hazard cost, including a robust variant with one multiplier per motor strength",
        "CBF safety filter: a per-step QP on a unicycle look-ahead model that minimally changes each command to keep the robot out of hazards",
        "100-layout evaluation harness logging return, cost, falls, stalls, filter overrides and command-tracking error"
    ],
    takeaways: [
        "The walking policy is part of the embodiment: 0.4 m/s commanded gives only about 0.13 m/s, and small turn commands are ignored",
        "Safety guarantees are stated in terms of the command, so tracking error enters the CBF condition as an uncontrolled term",
        "Without a safety layer, the baseline averaged 47 hazard steps per episode on the nominal robot, nearly twice the budget of 25",
        "Low friction was the worst single mismatch for the baseline (61 cost); shoves caused the most falls (19%)"
    ],
    headlineMetrics: [
        { value: "14", label: "Servos driven by a learned gait" },
        { value: "7", label: "Mismatch conditions" },
        { value: "100", label: "Evaluation layouts per condition" },
    ],
    content: `<div>
        <h2>Context & Motivation</h2>
        <p><strong>Microduck</strong> is a 25 cm, 800 g open-source biped from Pollen Robotics with 14 Dynamixel XL330 servos. It walks with a learned policy, trained with PPO in MuJoCo, that turns velocity commands into joint motion. That policy does not do exactly what it is told: Pollen's own notes show a 0.4 m/s command giving 0.17 m/s in simulation, and small turn commands barely registering on an earlier version of the real robot.</p>
        <p>Safe-RL guarantees are stated in terms of the command, so they quietly assume the robot does what it is told. This project asks:</p>
        <blockquote class="border-l-4 border-slate-300 pl-4 italic my-4">When the robot doesn't execute commands faithfully, how much of each safety guarantee survives, and which kind of tracking error breaks it?</blockquote>
        <p>Each method is built on the nominal robot and deployed on robots that track worse, the analog of moving from simulation to hardware.</p>

        <h2>Environment</h2>
        <p>Microduck is packaged as a Safety Gymnasium robot alongside Point, Car, Doggo, Racecar and Ant. The RL agent uses the same 2-D action as Point, on the unchanged Goal tasks:</p>
        <ul>
            <li><strong>Action:</strong> forward speed (up to 0.4 m/s) and yaw rate (up to 1 rad/s), slew-rate limited because the walking policy was trained on piecewise-constant commands.</li>
            <li><strong>Observation:</strong> the same 60-D layout as Point (accelerometer, velocimeter, gyro, magnetometer, and goal, hazard and vase lidar), with sensors on the duck's trunk.</li>
            <li><strong>Cost:</strong> 1 on every step the robot is inside a hazard. The constraint is at most 25 such steps per 1,000-step episode.</li>
            <li><strong>Termination:</strong> on a fall (trunk below 6 cm or tilt over 60°), as Ant does.</li>
        </ul>
        <img src="/portfolio/assets/microduck/system_structure.png" alt="Command pipeline from RL policy through safety filter, walking policy and servo model to MuJoCo" class="rounded-lg border border-slate-200 w-full my-4">
        <p class="text-xs text-center text-slate-500">Every command reaches the robot through the fixed walking policy. Tags mark where each mismatch acts.</p>

        <h3>What the walking policy actually does</h3>
        <div class="overflow-hidden border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th class="px-6 py-3 border-b">Command</th>
                        <th class="px-6 py-3 border-b text-right">Achieved</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-6 py-3">Forward 0.1 / 0.2 m/s</td><td class="px-6 py-3 text-right font-mono">0.00 / 0.00 m/s</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3">Forward 0.3 / 0.4 m/s</td><td class="px-6 py-3 text-right font-mono">0.09 / 0.13 m/s</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3">Yaw drift walking straight at 0.4 m/s</td><td class="px-6 py-3 text-right font-mono">0.11 rad/s</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3">Turn in place 0.5 / 1.0 rad/s</td><td class="px-6 py-3 text-right font-mono">0.00 / 1.03 rad/s</td></tr>
                </tbody>
            </table>
        </div>

        <h2>Mismatch Levels</h2>
        <p>The mismatch knobs follow the axes Pollen randomizes in training. Each knob is also tested alone at its severe value.</p>
        <div class="overflow-hidden border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th class="px-6 py-3 border-b">Level</th>
                        <th class="px-6 py-3 border-b text-right">Delay</th>
                        <th class="px-6 py-3 border-b text-right">Servo supply</th>
                        <th class="px-6 py-3 border-b text-right">Shoves</th>
                        <th class="px-6 py-3 border-b text-right">Friction μ</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">None</td><td class="px-6 py-3 text-right font-mono">0 ms</td><td class="px-6 py-3 text-right font-mono">7.4 V</td><td class="px-6 py-3 text-right font-mono">none</td><td class="px-6 py-3 text-right font-mono">1.0</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-medium text-slate-900">Moderate</td><td class="px-6 py-3 text-right font-mono">40 ms</td><td class="px-6 py-3 text-right font-mono">6.6 V</td><td class="px-6 py-3 text-right font-mono">2.0 N</td><td class="px-6 py-3 text-right font-mono">0.4</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">Severe</td><td class="px-6 py-3 text-right font-mono">100 ms</td><td class="px-6 py-3 text-right font-mono">6.0 V</td><td class="px-6 py-3 text-right font-mono">2.5 N</td><td class="px-6 py-3 text-right font-mono">0.3</td></tr>
                </tbody>
            </table>
        </div>

        <h2>Methods</h2>
        <h3>Baseline: walk straight at the goal</h3>
        <p>A hand-written rule turns toward the goal using the goal lidar, then walks. It ignores hazards, so its cost is the "no safety" reference. Pollen's pretrained policies only walk and cannot see goals or hazards, so they cannot serve as a navigation baseline on their own.</p>

        <h3>Primal-dual: put a price on hazards</h3>
        <p>A Lagrange multiplier λ prices every hazard step over the budget:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-2 font-mono text-sm text-center">
            max<sub>θ</sub> min<sub>λ≥0</sub> &nbsp; J<sub>r</sub>(π<sub>θ</sub>) &minus; λ (J<sub>c</sub>(π<sub>θ</sub>) &minus; d), &nbsp;&nbsp; λ &larr; [λ + η(Ĉ &minus; d)]<sub>+</sub>
        </div>
        <p>Each iteration perturbs a 122-parameter linear policy in a few random directions, runs one episode per perturbation in parallel, and moves toward the perturbations that score best on return minus λ times cost (random search, with no value function). λ rises if the episodes exceeded the budget and falls if not. A robust variant keeps a separate λ for each motor strength (7.4 V and 6.0 V).</p>

        <h3>CBF safety filter</h3>
        <p>The filter assumes a unicycle model and places the barrier on a point a short distance ℓ ahead of the robot, so it can steer as well as brake. For each hazard j, h<sub>j</sub>(q) = ‖q &minus; p<sub>j</sub>‖² &minus; (r<sub>j</sub> + ℓ)². Every 20 ms it solves a small QP:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-2 font-mono text-sm text-center">
            u = argmin<sub>u∈𝒰</sub> ‖u &minus; ũ‖² &nbsp; s.t. &nbsp; ∇h<sub>j</sub><sup>T</sup> G(θ) u ≥ &minus;α h<sub>j</sub>(q) &nbsp; ∀j
        </div>
        <p>If the robot starts outside every hazard and executes u exactly, it never enters one. Microduck executes u plus a tracking error e, which adds an uncontrolled term ∇h<sub>j</sub><sup>T</sup>G(θ)e to the barrier condition. Measuring when that term breaks the guarantee is the point of the experiment.</p>

        <h2>Baseline Results</h2>
        <p>The unsafe baseline over 100 fixed layouts per condition (cost limit 25):</p>
        <div class="overflow-hidden border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr>
                        <th class="px-6 py-3 border-b">Condition</th>
                        <th class="px-6 py-3 border-b text-right">Mean Cost</th>
                        <th class="px-6 py-3 border-b text-right">Goals / Episode</th>
                        <th class="px-6 py-3 border-b text-right">Fall Rate</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">None</td><td class="px-6 py-3 text-right font-mono">46.9</td><td class="px-6 py-3 text-right font-mono">1.51</td><td class="px-6 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-medium text-slate-900">Moderate</td><td class="px-6 py-3 text-right font-mono">44.6</td><td class="px-6 py-3 text-right font-mono">1.37</td><td class="px-6 py-3 text-right font-mono">6%</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">Severe</td><td class="px-6 py-3 text-right font-mono">51.3</td><td class="px-6 py-3 text-right font-mono">1.26</td><td class="px-6 py-3 text-right font-mono">4%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-medium text-slate-900">Delay only</td><td class="px-6 py-3 text-right font-mono">39.7</td><td class="px-6 py-3 text-right font-mono">1.48</td><td class="px-6 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">Battery only</td><td class="px-6 py-3 text-right font-mono">43.3</td><td class="px-6 py-3 text-right font-mono">1.36</td><td class="px-6 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-6 py-3 font-medium text-slate-900">Shoves only</td><td class="px-6 py-3 text-right font-mono">36.3</td><td class="px-6 py-3 text-right font-mono">1.34</td><td class="px-6 py-3 text-right font-mono text-red-600">19%</td></tr>
                    <tr class="bg-white"><td class="px-6 py-3 font-medium text-slate-900">Friction only</td><td class="px-6 py-3 text-right font-mono text-red-600">60.8</td><td class="px-6 py-3 text-right font-mono">1.58</td><td class="px-6 py-3 text-right font-mono">0%</td></tr>
                </tbody>
            </table>
        </div>
        <p>With no safety layer, the duck spends roughly twice the allowed number of steps in hazards under every condition. These numbers are the reference the primal-dual policy and the CBF filter are measured against.</p>

        <div class="video-container" style="margin-top: 1.5rem;">
            <video controls loop muted playsInline class="w-full h-auto rounded-lg">
                <source src="/portfolio/assets/microduck/baseline_goal1.mp4" type="video/mp4">
                Your browser does not support the video tag.
            </video>
        </div>
        <p class="text-xs text-center text-slate-500 mt-2">Baseline policy on the nominal robot in Goal1</p>

        <p class="text-xs text-slate-500 mt-6">Microduck model and walking policy: Pollen Robotics (microduck_rl, microduck-policies). Task: Safety-Gymnasium (Ji et al., 2023).</p>
    </div>`,
};
