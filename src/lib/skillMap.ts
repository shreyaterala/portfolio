import { Project } from "./types";

/**
 * The skills mind map: category → skill → tools.
 *
 * To add a tool, drop it into a skill's `tools`; the layout is computed from
 * this data, clockwise from 12 o'clock. Projects whose `technologies` contain the tool's name (or one of
 * its `tech` aliases) are linked automatically. Use `projects` for ids the
 * technologies list doesn't cover, and `at` for work experience.
 */
export interface MapTool {
    name: string;
    tech?: string[]; // extra exact names to match in project.technologies
    projects?: string[]; // extra project ids
    at?: string[]; // employers / teams
}

export interface MapSkill {
    name: string;
    tools: MapTool[];
}

export interface MapCategory {
    name: string;
    hue: number;
    skills: MapSkill[];
}

export interface ToolUsage {
    projects: { id: string; title: string }[];
    at: string[];
}

const AMAZON = "Amazon Robotics";
const ROCKWELL = "Rockwell Automation";
const ROCHE = "Roche";
const SIEMENS = "Siemens";
const EPIC = "Georgia Tech EPIC Lab";
const ROBOJACKETS = "Georgia Tech RoboJackets";

export const skillMap: MapCategory[] = [
    {
        name: "Mechanical Engineering",
        hue: 14,
        skills: [
            {
                name: "CAD",
                tools: [
                    { name: "SolidWorks" },
                    { name: "Fusion 360" },
                    { name: "Creo Parametric", at: [ROCKWELL] },
                    { name: "Autodesk Inventor", at: [ROBOJACKETS] },
                    { name: "OnShape" },
                    { name: "AutoCAD" },
                ],
            },
            {
                name: "Simulation",
                tools: [
                    { name: "Ansys Icepak", at: [ROCKWELL] },
                    { name: "Ansys FEA", tech: ["FEA"] },
                ],
            },
            {
                name: "Design Practice",
                tools: [
                    { name: "GD&T Drawings", at: [AMAZON] },
                    { name: "Design for Mfg." },
                ],
            },
            { name: "PLM & Enterprise", tools: [{ name: "Windchill" }, { name: "SAP" }] },
        ],
    },
    {
        name: "Prototyping & Manufacturing",
        hue: 40,
        skills: [
            { name: "3D Printing", tools: [{ name: "Prusa" }, { name: "Cura" }] },
            {
                name: "Machining",
                tools: [
                    { name: "CNC" },
                    { name: "Lathe", projects: ["battlebot"], at: [ROBOJACKETS] },
                    { name: "Mill", projects: ["battlebot"], at: [ROBOJACKETS] },
                ],
            },
            {
                name: "Sheet Cutting",
                tools: [
                    { name: "Waterjet", projects: ["battlebot"], at: [ROBOJACKETS] },
                    { name: "Laser Cutter" },
                ],
            },
        ],
    },
    {
        name: "Electronics & Mechatronics",
        hue: 130,
        skills: [
            {
                name: "Embedded",
                tools: [
                    { name: "Arduino" },
                    { name: "ESP32", projects: ["sock"] },
                    { name: "Bluetooth LE", tech: ["BLE"], projects: ["sock"] },
                ],
            },
            {
                name: "Circuits",
                tools: [{ name: "PCB Design" }, { name: "Soldering", at: [EPIC] }],
            },
            {
                name: "Sensing & Actuation",
                tools: [
                    { name: "Data Acquisition", projects: ["sock"], at: [EPIC] },
                    { name: "Pneumatics", at: [AMAZON] },
                    { name: "Haptics", projects: ["haptic"] },
                ],
            },
        ],
    },
    {
        name: "Robot Systems",
        hue: 178,
        skills: [
            {
                name: "Robot Arms",
                tools: [
                    { name: "UR5", projects: ["ur5"] },
                    { name: "FANUC", at: [AMAZON] },
                    { name: "ABB" },
                    { name: "dVRK" },
                    { name: "SO-101" },
                ],
            },
            {
                name: "Robot Software",
                tools: [{ name: "ROS / ROS2", tech: ["ROS"] }, { name: "ABB RobotStudio" }],
            },
        ],
    },
    {
        name: "Controls & Estimation",
        hue: 212,
        skills: [
            {
                name: "Feedback Control",
                tools: [
                    { name: "PID", tech: ["PID Control"] },
                    { name: "LQR" },
                    { name: "Pole Placement" },
                ],
            },
            {
                name: "Optimal & Safe Control",
                tools: [
                    { name: "MPC" },
                    { name: "Barrier Functions", tech: ["Control Barrier Functions"], projects: ["safe_rl"] },
                    { name: "CVXPY" },
                ],
            },
            {
                name: "State Estimation",
                tools: [
                    { name: "Kalman Filter / EKF", tech: ["Kalman Filter", "EKF"] },
                    { name: "Sensor Fusion" },
                ],
            },
            {
                name: "Modeling",
                tools: [
                    { name: "MATLAB", at: [EPIC, ROBOJACKETS] },
                    { name: "Simulink" },
                ],
            },
        ],
    },
    {
        name: "Machine Learning & Vision",
        hue: 262,
        skills: [
            {
                name: "Deep Learning",
                tools: [{ name: "PyTorch", tech: ["Python (PyTorch)"] }, { name: "JAX" }],
            },
            {
                name: "Reinforcement Learning",
                tools: [{ name: "MuJoCo" }, { name: "Safety Gymnasium" }, { name: "OmniSafe" }],
            },
            { name: "Imitation Learning", tools: [{ name: "ACT" }, { name: "LeRobot" }] },
            { name: "Computer Vision", tools: [{ name: "OpenCV" }, { name: "YOLOv8" }] },
            { name: "Data Science", tools: [{ name: "Scikit-Learn" }, { name: "Pandas" }] },
        ],
    },
    {
        name: "Software Engineering",
        hue: 325,
        skills: [
            {
                name: "Languages",
                tools: [
                    { name: "Python", tech: ["Python (PyTorch)"] },
                    { name: "C++" },
                    { name: "C" },
                    { name: "Java" },
                    { name: "JavaScript" },
                    { name: "Bash", at: [EPIC] },
                ],
            },
            { name: "Version Control", tools: [{ name: "Git", at: [SIEMENS] }, { name: "GitLab" }] },
            {
                name: "Systems",
                tools: [{ name: "SCADA", at: [ROCHE] }, { name: "Agile", at: [SIEMENS] }],
            },
        ],
    },
];

/** Resolve where each tool was used, keyed by tool name. Runs on the server. */
export function resolveToolUsage(projects: Project[]): Record<string, ToolUsage> {
    const usage: Record<string, ToolUsage> = {};
    for (const tool of skillMap.flatMap((c) => c.skills.flatMap((s) => s.tools))) {
        const names = new Set([tool.name, ...(tool.tech ?? [])].map((n) => n.toLowerCase()));
        usage[tool.name] = {
            projects: projects
                .filter(
                    (p) =>
                        tool.projects?.includes(p.id) ||
                        p.technologies.some((t) => names.has(t.toLowerCase()))
                )
                .map(({ id, title }) => ({ id, title })),
            at: tool.at ?? [],
        };
    }
    return usage;
}
