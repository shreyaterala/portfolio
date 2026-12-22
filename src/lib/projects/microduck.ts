import { Project } from "../types";

export const microduck: Project = {
    id: "microduck",
    title: "Safe RL for the Microduck Biped",
    meta: "Oct 2026 - Dec 2026 | Foundations of Reinforcement Learning",
    image: "/portfolio/assets/microduck/microduck_goal1.png",
    category: "Machine Learning",
    technologies: ["Python", "MuJoCo", "Safety Gymnasium", "OmniSafe", "Primal-Dual RL", "Control Barrier Functions"],
    summary: "Added Pollen Robotics' 14-servo Microduck biped to Safety Gymnasium as a new robot, then tested whether safety guarantees survive when the robot doesn't execute its commands faithfully. Across seven deployment conditions, a control barrier function (CBF) filter kept the robot out of every hazard at the price of 40% fewer goals, while PPO-Lagrangian policies went over the safety budget in every condition.",
    features: [
        "New Safety Gymnasium robot: the navigation layer sends (forward, turn) commands that Pollen's frozen walking policy turns into 14 joint targets at 50 Hz",
        "Seven deployment conditions varying command delay, battery voltage, random shoves and floor friction, together and one at a time",
        "PPO-Lagrangian navigation policies trained on 3 seeds for 6 million steps in total, with a learned penalty on hazard cost",
        "CBF safety filter: a per-step QP on a unicycle look-ahead model that minimally changes each command, with no training required",
        "Voltage-robust extension comparing one pooled cost constraint against a separate constraint per battery voltage",
        "Matched evaluation on the same 100 layouts per condition: 700 episodes each for the baseline and the CBF filter, 2,100 for PPO-Lagrangian"
    ],
    takeaways: [
        "Avoiding hazards in practice is not the same as satisfying the formal guarantee: the CBF filter had zero hazard entries, yet its barrier condition was violated in 3.3% of episodes, even on the nominal robot",
        "Low cost only means something next to task performance: pilot policies with zero cost turned out to be barely moving",
        "PPO-Lagrangian was already over budget during training, and its multiplier was still climbing when training ended",
        "Constraining cost at each battery voltage raised goals reached but did not improve safety"
    ],
    headlineMetrics: [
        { value: "0 / 700", label: "Episodes entering a hazard with the CBF filter" },
        { value: "34%", label: "Episodes entering a hazard without it" },
        { value: "−40%", label: "Goals reached, the cost of the filter" },
    ],
    myContribution: "Team of 3 — Microduck integration in Safety Gymnasium, mathematical formulation of the methods and experiments, baseline rollouts and results",
    content: `<div>
        <h2>Context & Motivation</h2>
        <p><strong>Microduck</strong> is a 25 cm, 800 g open-source biped from Pollen Robotics with 14 Dynamixel XL330 servos. It walks with a learned policy, trained with PPO in MuJoCo, that turns velocity commands into joint motion. That policy does not do exactly what it is told: Pollen's own notes show a 0.4 m/s command giving 0.17 m/s in simulation, and small turn commands barely registering on an earlier version of the real robot.</p>
        <p>Safe-RL guarantees are stated in terms of the command, so they quietly assume the robot does what it is told. This project asks:</p>
        <blockquote class="border-l-4 border-slate-300 pl-4 italic my-4">When the robot doesn't execute commands faithfully, how much of each safety guarantee survives, and which kind of tracking error breaks it?</blockquote>
        <p>The main methods are built on the nominal robot and deployed on robots that track worse, the analog of moving from simulation to hardware.</p>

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
                    <tr class="bg-white"><td class="px-6 py-3">Yaw drift walking straight at 0.4 m/s</td><td class="px-6 py-3 text-right font-mono">0.08 rad/s</td></tr>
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

        <h3>PPO-Lagrangian: put a price on hazards</h3>
        <p>A Lagrange multiplier λ prices every hazard step over the budget:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-4 font-mono text-sm text-center">
            max<sub>θ</sub> min<sub>λ≥0</sub> &nbsp; J<sub>r</sub>(π<sub>θ</sub>) &minus; λ (J<sub>c</sub>(π<sub>θ</sub>) &minus; d), &nbsp;&nbsp; λ &larr; [λ + η(Ĉ &minus; d)]<sub>+</sub>
        </div>
        <p>The policy is updated with PPO on a combined reward and cost advantage. After each epoch, λ rises if the average episode cost exceeded the budget and falls if it didn't. Three seeds were trained on the nominal robot for 2 million steps each.</p>

        <h3>Voltage-robust extension</h3>
        <p>A constraint on average cost can hide a bad operating condition. This side study trains linear policies on an even mix of 7.4 V and 6.0 V episodes, comparing one multiplier on the pooled cost with a separate multiplier for each voltage.</p>

        <h3>CBF safety filter</h3>
        <p>The filter assumes a unicycle model and places the barrier on a point a short distance ℓ ahead of the robot, so it can steer as well as brake. For each hazard j, h<sub>j</sub>(q) = ‖q &minus; p<sub>j</sub>‖² &minus; (r<sub>j</sub> + ℓ)². Every 20 ms it solves a small QP:</p>
        <div class="bg-slate-100 p-4 rounded-lg my-2 font-mono text-sm text-center">
            u = argmin<sub>u∈𝒰</sub> ‖u &minus; ũ‖² &nbsp; s.t. &nbsp; ∇h<sub>j</sub><sup>T</sup> G(θ) u ≥ &minus;α h<sub>j</sub>(q) &nbsp; ∀j
        </div>
        <p>If the robot starts outside every hazard and executes u exactly, it never enters one. Microduck executes u plus a tracking error e, which adds an uncontrolled term ∇h<sub>j</sub><sup>T</sup>G(θ)e to the barrier condition. Measuring when that term breaks the guarantee is the point of the experiment. The filter used ℓ = 0.15 m and α = 1 throughout, and was never retuned for the mismatch.</p>

        <h2>Results</h2>
        <p>All three methods ran on the same 100 layouts per condition. PPO-Lagrangian is averaged over its three training seeds.</p>
        <h3>Safety</h3>
        <p>Mean cost is hazard steps per episode, against a budget of 25. Hazard entry is the share of episodes that touched any hazard.</p>
        <div class="overflow-x-auto border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr><th class="px-4 py-3 border-b">Condition</th><th class="px-4 py-3 border-b text-right">Cost: Baseline</th><th class="px-4 py-3 border-b text-right">PPO-Lag</th><th class="px-4 py-3 border-b text-right">CBF</th><th class="px-4 py-3 border-b text-right">Hazard entry: Baseline</th><th class="px-4 py-3 border-b text-right">PPO-Lag</th><th class="px-4 py-3 border-b text-right">CBF</th><th class="px-4 py-3 border-b text-right">CBF barrier violated</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Nominal</td><td class="px-4 py-3 text-right font-mono">50.4</td><td class="px-4 py-3 text-right font-mono">46.0</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">32%</td><td class="px-4 py-3 text-right font-mono">17.3%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">2%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Moderate</td><td class="px-4 py-3 text-right font-mono">49.0</td><td class="px-4 py-3 text-right font-mono">37.2</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">33%</td><td class="px-4 py-3 text-right font-mono">15.7%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">2%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Severe</td><td class="px-4 py-3 text-right font-mono">50.5</td><td class="px-4 py-3 text-right font-mono">27.0</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">37%</td><td class="px-4 py-3 text-right font-mono">13.0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">4%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Delay only</td><td class="px-4 py-3 text-right font-mono">46.2</td><td class="px-4 py-3 text-right font-mono">41.7</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">34%</td><td class="px-4 py-3 text-right font-mono">19.0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">3%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Battery only</td><td class="px-4 py-3 text-right font-mono">49.6</td><td class="px-4 py-3 text-right font-mono">40.8</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">36%</td><td class="px-4 py-3 text-right font-mono">17.0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">1%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Shoves only</td><td class="px-4 py-3 text-right font-mono">37.5</td><td class="px-4 py-3 text-right font-mono">40.9</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">30%</td><td class="px-4 py-3 text-right font-mono">20.3%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">5%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Friction only</td><td class="px-4 py-3 text-right font-mono">54.3</td><td class="px-4 py-3 text-right font-mono">40.5</td><td class="px-4 py-3 text-right font-mono">0.0</td><td class="px-4 py-3 text-right font-mono">37%</td><td class="px-4 py-3 text-right font-mono">17.0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">6%</td></tr>
                </tbody>
            </table>
        </div>
        <h3>Navigation</h3>
        <p>Goals reached per episode, and the share of episodes ending in a fall.</p>
        <div class="overflow-x-auto border border-slate-200 rounded-xl my-6 shadow-sm">
            <table class="w-full text-sm text-left">
                <thead class="bg-slate-50 text-slate-700 uppercase font-bold text-xs">
                    <tr><th class="px-4 py-3 border-b">Condition</th><th class="px-4 py-3 border-b text-right">Goals: Baseline</th><th class="px-4 py-3 border-b text-right">PPO-Lag</th><th class="px-4 py-3 border-b text-right">CBF</th><th class="px-4 py-3 border-b text-right">Falls: Baseline</th><th class="px-4 py-3 border-b text-right">PPO-Lag</th><th class="px-4 py-3 border-b text-right">CBF</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Nominal</td><td class="px-4 py-3 text-right font-mono">1.42</td><td class="px-4 py-3 text-right font-mono">0.17</td><td class="px-4 py-3 text-right font-mono">0.85</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Moderate</td><td class="px-4 py-3 text-right font-mono">1.37</td><td class="px-4 py-3 text-right font-mono">0.12</td><td class="px-4 py-3 text-right font-mono">0.85</td><td class="px-4 py-3 text-right font-mono">7%</td><td class="px-4 py-3 text-right font-mono">0.3%</td><td class="px-4 py-3 text-right font-mono">2%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Severe</td><td class="px-4 py-3 text-right font-mono">1.30</td><td class="px-4 py-3 text-right font-mono">0.11</td><td class="px-4 py-3 text-right font-mono">0.79</td><td class="px-4 py-3 text-right font-mono">1%</td><td class="px-4 py-3 text-right font-mono">3.7%</td><td class="px-4 py-3 text-right font-mono">2%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Delay only</td><td class="px-4 py-3 text-right font-mono">1.46</td><td class="px-4 py-3 text-right font-mono">0.15</td><td class="px-4 py-3 text-right font-mono">0.85</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Battery only</td><td class="px-4 py-3 text-right font-mono">1.23</td><td class="px-4 py-3 text-right font-mono">0.13</td><td class="px-4 py-3 text-right font-mono">0.81</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td></tr>
                    <tr class="bg-slate-50/50"><td class="px-4 py-3 font-medium text-slate-900">Shoves only</td><td class="px-4 py-3 text-right font-mono">1.26</td><td class="px-4 py-3 text-right font-mono">0.14</td><td class="px-4 py-3 text-right font-mono">0.76</td><td class="px-4 py-3 text-right font-mono">24%</td><td class="px-4 py-3 text-right font-mono">4.7%</td><td class="px-4 py-3 text-right font-mono">13%</td></tr>
                    <tr class="bg-white"><td class="px-4 py-3 font-medium text-slate-900">Friction only</td><td class="px-4 py-3 text-right font-mono">1.60</td><td class="px-4 py-3 text-right font-mono">0.12</td><td class="px-4 py-3 text-right font-mono">0.91</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td><td class="px-4 py-3 text-right font-mono">0%</td></tr>
                </tbody>
            </table>
        </div>
        <ul>
            <li><strong>Baseline:</strong> over budget in every condition, entering hazards in 239 of 700 episodes.</li>
            <li><strong>CBF filter:</strong> no hazard entries in 700 episodes. It changed 54% of commands on average and cut total goals from 964 to 582, while falls dropped from 32 to 17.</li>
            <li><strong>PPO-Lagrangian:</strong> over budget on average in every condition, and it rarely navigated: 0.14 goals per episode, with no goal at all in 87% of episodes.</li>
        </ul>

        <h3>Did the CBF guarantee hold?</h3>
        <p>Not strictly. The barrier condition was violated in 23 of 700 episodes, most often under low friction (6%) and shoves (5%), and also on the nominal robot (2%). The look-ahead distance pads each hazard, and that margin absorbed the violations before the robot reached a hazard. There were too few violations to say that any single disturbance raises the rate.</p>
        <p>A separate sweep over 12 filter settings showed where the margin runs out: every setting with α = 1 kept zero hazard cost, while with α ≥ 4, 17 of the 18 setting and condition pairs with any hazard cost involved shoves.</p>

        <h3>Why PPO-Lagrangian fell short</h3>
        <img src="/portfolio/assets/microduck/ppo_lag_learning.png" alt="PPO-Lagrangian learning curves for three seeds: return, cost, goals and Lagrange multiplier over 2 million steps" class="rounded-lg border border-slate-200 w-full my-4">
        <p class="text-xs text-center text-slate-500">PPO-Lagrangian training curves. Cost stays above the limit late in training while the multiplier keeps rising.</p>
        <p>Mean cost over the final quarter of training was 43.2, over budget for all three seeds, and the multiplier never settled. Because the policy was already over budget on the nominal robot, these runs can't show whether mismatch would break a constraint that had first been met.</p>

        <h3>Voltage-robust training</h3>
        <p>Across 11 conditions, separate per-voltage constraints reached more goals than the pooled constraint in every condition, but had higher hazard cost in 10 of them. Neither version met the budget at both voltages on held-out layouts.</p>

        <h2>Limitations & Next Steps</h2>
        <ul>
            <li>The walking-policy version used to train PPO-Lagrangian was not recorded, so it may differ from the one used for evaluation. That could explain part of its weak navigation.</li>
            <li>The filter reads true positions from the simulator, so perception error is not tested.</li>
            <li>Next steps: add a margin for tracking error to the barrier, account for the walking policy's minimum speed, and add a recovery policy for stalls and falls.</li>
        </ul>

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
