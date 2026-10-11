"use client";

import { CSSProperties, useState } from "react";
import Link from "next/link";
import { Project } from "@/lib/types";
import { dateStamp, frameNumber, parseMeta } from "@/lib/format";
import Cover from "./Cover";

const CATEGORIES = [
    "All",
    "Robotics & Controls",
    "Machine Learning",
    "Haptics & Assistive Tech",
    "Mechatronics & Design",
] as const;

// Small, deterministic tilts so the sheet looks hand-laid rather than gridded
const TILTS = [-0.8, 0.6, -0.3, 0.9, -0.6, 0.4, -0.9, 0.3];

interface ProjectsSectionProps {
    projects: Project[];
}

/** Round-robin into columns so the newest work stays on the top row. */
function distribute<T>(items: T[], n: number): T[][] {
    const cols: T[][] = Array.from({ length: n }, () => []);
    items.forEach((item, i) => cols[i % n].push(item));
    return cols;
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
    const [active, setActive] = useState<string>("All");

    const frames = projects.map((project, index) => ({ project, index }));
    const visible =
        active === "All"
            ? frames
            : frames.filter((f) => f.project.category === active);

    const renderPrint = ({ project, index }: { project: Project; index: number }) => (
        <ProjectPrint key={project.id} project={project} index={index} />
    );

    return (
        <section id="projects" className="relative py-24 md:py-32 scroll-mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <h2 className="font-serif text-5xl md:text-7xl leading-[0.95] text-ink">
                        Projects
                    </h2>
                    <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
                        Index 2020 — 2026
                    </span>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-2 mb-12" role="group" aria-label="Filter projects">
                    {CATEGORIES.map((category) => {
                        const count =
                            category === "All"
                                ? projects.length
                                : projects.filter((p) => p.category === category).length;
                        const isActive = active === category;
                        return (
                            <button
                                key={category}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => setActive(category)}
                                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 ${
                                    isActive
                                        ? "bg-ink text-paper border-ink"
                                        : "border-hairline text-muted hover:border-accent hover:text-accent"
                                }`}
                            >
                                {category}
                                <span
                                    className={`font-mono text-[10px] ${
                                        isActive ? "text-sun" : "text-muted/70"
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Mobile: single column */}
                <div className="md:hidden flex flex-col gap-10">
                    {visible.map(renderPrint)}
                </div>
                {/* Tablet: two staggered columns */}
                <div className="hidden md:grid lg:hidden grid-cols-2 gap-8 items-start">
                    {distribute(visible, 2).map((col, i) => (
                        <div key={i} className={`flex flex-col gap-10 ${i === 1 ? "pt-12" : ""}`}>
                            {col.map(renderPrint)}
                        </div>
                    ))}
                </div>
                {/* Desktop: three staggered columns */}
                <div className="hidden lg:grid grid-cols-3 gap-10 items-start">
                    {distribute(visible, 3).map((col, i) => (
                        <div key={i} className={`flex flex-col gap-12 ${i === 1 ? "pt-16" : ""}`}>
                            {col.map(renderPrint)}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

function ProjectPrint({ project, index }: { project: Project; index: number }) {
    const stamp = dateStamp(project);
    const { dateRange, isOngoing } = parseMeta(project.meta);
    const tilt = TILTS[index % TILTS.length];

    return (
        <Link
            href={`/project/${project.id}`}
            style={{ "--tilt": `${tilt}deg` } as CSSProperties}
            className="group block photo-print rounded-[3px] p-3 pb-5 animate-rise-in [transform:rotate(var(--tilt))] hover:[transform:rotate(0deg)_translateY(-6px)] focus-visible:[transform:rotate(0deg)_translateY(-6px)] transition-transform duration-500 ease-out outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
            <div className="relative overflow-hidden bg-hairline/40">
                <Cover
                    project={project}
                    className="block w-full h-auto min-h-[160px] max-h-[440px] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                {isOngoing && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        In progress
                    </span>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="absolute left-3 bottom-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                    View Project →
                </span>
                {stamp && (
                    <span className="date-stamp absolute right-3 bottom-2.5 text-[13px]">{stamp}</span>
                )}
            </div>

            <div className="px-1">
                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    <span>No. {frameNumber(index)}</span>
                    <span className="truncate ml-3">{dateRange}</span>
                </div>

                <h3 className="mt-1.5 font-serif text-[1.65rem] leading-[1.1] text-ink group-hover:text-accent transition-colors">
                    {project.title}
                </h3>

                <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies?.slice(0, 3).map((tech) => (
                        <span
                            key={tech}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-hairline text-muted"
                        >
                            {tech}
                        </span>
                    ))}
                </div>
            </div>
        </Link>
    );
}
