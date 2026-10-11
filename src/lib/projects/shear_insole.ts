import { Project } from "../types";

export const shear_insole: Project = {
    id: "shear_insole",
    title: "Scaling Elastomeric-Overlay Shear Sensing to a Foot Insole",
    meta: "Oct 2026 - Present | Graduate Research",
    image: "",
    category: "Haptics & Assistive Tech",
    technologies: ["FEA", "PCB Design", "Signal Processing", "Wearable Tech", "Rapid Prototyping"],
    summary: "Scaling a lab-developed shear force sensor from a fingertip to a full foot insole to deliver calibrated, spatially resolved shear and normal force across the sole during gait.",
    content: `<div>
        <h2>Background & Motivation</h2>
        <p>Shear, the tangential force that stretches the skin, is needed to estimate 3D contact forces and detect slip, and at the foot it governs braking and push-off during gait. Current insoles don't measure it directly: they rely on an external IMU or derive shear from normal force sensors, giving an indirect estimate with no spatial detail across the sole.</p>
        <p>The lab previously developed a scalable shear sensor for fingertip exploration, in which a silicone overlay on an interdigitated electrode array encodes shear without additional sensors. Scaling it to the foot is more than a resize: an insole spans many times the fingertip's sensing area and must withstand forces greater than body weight with every step.</p>

        <h2>Objectives</h2>
        <ul>
            <li>Scale the electrode array, silicone pillar overlay, and readout scheme to a size 8 insole</li>
            <li>Find the sensor's saturation limits under foot-scale loads and redesign the overlay or sensing layer if needed</li>
            <li>Make it a drop-in replacement for the existing insole sensor, using the same connector on the insole main PCB</li>
            <li>Fabricate working prototypes across at least two design revisions</li>
            <li>Calibrate against ground truth and compare accuracy with the current IMU/normal-force estimate</li>
        </ul>

        <h2>Approach</h2>
        <h3>Sensor design</h3>
        <p>The sensor stacks an interdigitated electrode array, a Velostat piezoresistive layer, a silicone layer, and a structured silicone pillar array, with each pillar aligned over a 2×2 sub-grid of sensing elements. When shear deflects a pillar, it shifts pressure unevenly across its sub-grid, encoding shear in an otherwise normal-only sensor.</p>
        <h3>Saturation analysis</h3>
        <p>Plantar loads are far larger than fingertip forces, so saturation is the main scaling risk, both in the Velostat layer and in pillars bottoming out. FEA of heel-strike and push-off loads will guide pillar geometry, material hardness, and overlay thickness, and will be checked against bench measurements.</p>
        <h3>Calibration</h3>
        <p>Building on the fingertip sensor's robot-arm calibration protocol, regional loading of the heel, midfoot, and forefoot will be compared against a force reference to fit a model converting sensor output to newtons, followed by walking trials against the current IMU-based insole.</p>

        <h2>Status</h2>
        <p>This project is in progress, running from October through December 2026. Results will be added here as prototyping and characterization complete.</p>
    </div>`,
};
