import { Project } from "../types";

export const haptic_il: Project = {
    id: "haptic_il",
    title: "Haptic-Based Imitation Learning for Surgical Applications",
    meta: "Feb 2026 - Present | Academic Project",
    image: "",
    category: "Machine Learning",
    technologies: ["Python", "PyTorch", "ACT", "dVRK", "ROS", "Haptics"],
    summary: "Evaluating the effect of integrating haptic feedback and force information into the imitation learning pipeline improves the performance and generalizability of autonomous surgical policies",
    githubUrl: "https://github.com/shreyaterala/CIS2_Haptics_Enhanced_Imitation_Learning",
    content: `<div>
        <h2>Overview</h2>
        <p>This project builds a full imitation learning pipeline for surgical tasks on the da Vinci Research Kit (dVRK), from bilateral teleoperation and demonstration collection through Action Chunking with Transformers (ACT) training to autonomous policy deployment.</p>

        <h2>Approach</h2>
        <p>Policies are trained across several haptics configurations so their effect can be compared directly:</p>
        <ul>
            <li><strong>Baseline:</strong> ACT on the real dVRK using joint positions and camera images only</li>
            <li><strong>Cartesian force:</strong> 3-DOF force (Fx, Fy, Fz) from an ATI NetFT sensor appended to the policy state</li>
            <li><strong>Joint-space force:</strong> 6-DOF wrench information added to the policy state</li>
            <li><strong>Simulation:</strong> ACT in the AMBF surgical simulator for developing and testing policy architectures before moving to hardware</li>
        </ul>
        <p>Demonstrations are collected through bilateral teleoperation of the dVRK, with optional neural-network-based force estimation so the operator feels force feedback while recording.</p>

        <h2>Status</h2>
        <p>This project is in progress. Results will be added here as evaluation completes.</p>
    </div>`,
};
