"use client";

import Link from "next/link";
import { CSSProperties, useEffect, useState } from "react";
import { MapCategory, MapSkill, skillMap, ToolUsage } from "@/lib/skillMap";

/* ─── Layout ──────────────────────────────────────────────────
 * Rings around a central hub, in pixels. Every tool gets an equal slot of
 * the circle; skills and categories sit at the middle of their slots.
 * Closing a branch keeps its slots, so nothing else moves. */
const SIZE = 1170;
const MID = SIZE / 2;
const HUB = 156;
const CAT = { r: 180, w: 132, h: 44 };
const SKILL = { r: 270, w: 126 };
const TOOL = { r: 432, w: 142 };
const SKILL_GAP = 0.45; // in tool slots
const CAT_GAP = 1.1;
const START = -90; // degrees; 12 o'clock

interface PlacedTool { id: string; name: string; angle: number }
interface PlacedSkill { id: string; skill: MapSkill; angle: number; tools: PlacedTool[] }
interface PlacedCategory { id: string; category: MapCategory; angle: number; from: number; to: number; skills: PlacedSkill[] }

const catId = (c: MapCategory) => c.name;
const skillId = (c: MapCategory, s: MapSkill) => `${c.name}/${s.name}`;
const ALL_CATS = skillMap.map(catId);

const placed: PlacedCategory[] = (() => {
    const slots = skillMap.reduce(
        (n, c) => n + CAT_GAP + SKILL_GAP * (c.skills.length - 1) + c.skills.reduce((m, s) => m + s.tools.length, 0),
        0
    );
    const step = 360 / slots;
    let at = START + (CAT_GAP / 2) * step;
    return skillMap.map((category) => {
        const from = at;
        const skills = category.skills.map((skill) => {
            const id = skillId(category, skill);
            const start = at;
            at += (skill.tools.length + SKILL_GAP) * step;
            return {
                id,
                skill,
                angle: start + (skill.tools.length / 2) * step,
                tools: skill.tools.map((t, i) => ({
                    id: `${id}/${t.name}`,
                    name: t.name,
                    angle: start + (i + 0.5) * step,
                })),
            };
        });
        const to = at - SKILL_GAP * step;
        at = to + CAT_GAP * step;
        return { id: catId(category), category, angle: (from + to) / 2, from, to, skills };
    });
})();

// Rounded so the server and every browser render identical markup
const round = (n: number) => Math.round(n * 100) / 100;
const cos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);
const px = (r: number, deg: number) => round(MID + r * cos(deg));
const py = (r: number, deg: number) => round(MID + r * sin(deg));
const pt = (r: number, deg: number) => `${px(r, deg)} ${py(r, deg)}`;

function curve(r1: number, a1: number, r2: number, a2: number) {
    const mid = (r1 + r2) / 2;
    return `M ${pt(r1, a1)} C ${pt(mid, a1)} ${pt(mid, a2)} ${pt(r2, a2)}`;
}

/** Radius at which a ray through the (horizontal) category pill leaves it. */
const catExit = (deg: number) =>
    CAT.r + Math.min(CAT.w / 2 / Math.abs(cos(deg)), CAT.h / 2 / Math.abs(sin(deg)));

/** Tinted wedge behind a branch, fanning out from the category. */
function territory({ from, to, angle }: PlacedCategory, outer: number) {
    const inner = SKILL.r - 6;
    const large = to - from > 180 ? 1 : 0;
    return `M ${pt(CAT.r, angle)} L ${pt(inner, from)} L ${pt(outer, from)} A ${outer} ${outer} 0 ${large} 1 ${pt(outer, to)} L ${pt(inner, to)} Z`;
}

/** A pill lying along its spoke, flipped on the left half so text stays upright. */
function spoke(ring: { r: number; w: number }, angle: number): CSSProperties {
    const r = ring.r + ring.w / 2;
    const turn = cos(angle) < 0 ? angle + 180 : angle;
    return {
        left: px(r, angle),
        top: py(r, angle),
        width: ring.w,
        transform: `translate(-50%, -50%) rotate(${round(turn)}deg)`,
    };
}

/** Details open from the tool's inner end, toward the middle of the map. */
function popover(angle: number): CSSProperties {
    const y = py(TOOL.r - 14, angle);
    return {
        left: px(TOOL.r - 14, angle),
        transform: "translateX(-50%)",
        ...(y < MID ? { top: y + 14 } : { bottom: round(SIZE - y + 14) }),
    };
}

const hueStyle = (hue: number) => ({ "--h": hue }) as CSSProperties;

/* ─── Component ───────────────────────────────────────────── */
export default function SkillMindMap({ usage }: { usage: Record<string, ToolUsage> }) {
    const [closed, setClosed] = useState<Set<string>>(() => new Set());
    const [hovered, setHovered] = useState<string | null>(null);
    const [selected, setSelected] = useState<string | null>(null);

    useEffect(() => {
        if (!selected) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
        const onDown = (e: PointerEvent) => {
            if (!(e.target as Element).closest("[data-tool]")) setSelected(null);
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("pointerdown", onDown);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("pointerdown", onDown);
        };
    }, [selected]);

    const toggle = (id: string) => {
        setSelected(null);
        setClosed((prev) => {
            const next = new Set(prev);
            if (!next.delete(id)) next.add(id);
            return next;
        });
    };
    const allClosed = ALL_CATS.every((id) => closed.has(id));
    const toggleAll = () => {
        setSelected(null);
        setClosed(allClosed ? new Set() : new Set(ALL_CATS));
    };

    // A node is lit when it is on the path to, or beneath, the active node
    const active = selected ?? hovered;
    const lit = (id: string) => !active || id === active || active.startsWith(`${id}/`) || id.startsWith(`${active}/`);
    const fade = (id: string) => (lit(id) ? "" : "opacity-25");
    const hover = (id: string) => ({
        onMouseEnter: () => setHovered(id),
        onMouseLeave: () => setHovered(null),
        onFocus: () => setHovered(id),
        onBlur: () => setHovered(null),
    });

    return (
        <div className="skill-map">
            {/* Desktop: the mind map */}
            <div className="hidden xl:block">
                <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
                    <button
                        type="button"
                        onClick={toggleAll}
                        className="absolute right-0 top-0 rounded-full border border-ink/30 px-4 py-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                    >
                        {allClosed ? "Expand all" : "Collapse all"}
                    </button>
                    <svg
                        aria-hidden="true"
                        className="absolute inset-0 overflow-visible pointer-events-none"
                        width={SIZE}
                        height={SIZE}
                    >
                        {placed.map((cat) => {
                            const open = !closed.has(cat.id);
                            const anyTools = cat.skills.some((s) => !closed.has(s.id));
                            const outer = anyTools ? TOOL.r + TOOL.w - 4 : SKILL.r + SKILL.w - 4;
                            return (
                                <g key={cat.id} style={hueStyle(cat.category.hue)}>
                                    {open && (
                                        <g className={`transition-opacity duration-200 ${fade(cat.id)}`}>
                                            <path d={territory(cat, outer)} className="map-territory" />
                                        </g>
                                    )}
                                    <path
                                        d={`M ${pt(0, 0)} L ${pt(2 * CAT.r - catExit(cat.angle), cat.angle)}`}
                                        className={`map-edge map-edge-main ${fade(cat.id)}`}
                                    />
                                    {open &&
                                        cat.skills.map((s) => (
                                            <g key={s.id}>
                                                <path
                                                    d={curve(catExit(cat.angle), cat.angle, SKILL.r, s.angle)}
                                                    className={`map-edge ${fade(s.id)}`}
                                                />
                                                {!closed.has(s.id) &&
                                                    s.tools.map((t) => (
                                                        <path
                                                            key={t.id}
                                                            d={curve(SKILL.r + SKILL.w, s.angle, TOOL.r, t.angle)}
                                                            className={`map-edge ${fade(t.id)}`}
                                                        />
                                                    ))}
                                            </g>
                                        ))}
                                </g>
                            );
                        })}
                    </svg>

                    <button
                        type="button"
                        onClick={toggleAll}
                        aria-label={`Robotics: ${allClosed ? "expand" : "collapse"} all branches`}
                        className="map-hub absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full"
                        style={{ width: HUB, height: HUB }}
                    >
                        <span className="font-serif text-4xl leading-none">Robotics</span>
                    </button>

                    {placed.map((cat) => {
                        const open = !closed.has(cat.id);
                        return (
                            <div key={cat.id} style={hueStyle(cat.category.hue)}>
                                <button
                                    type="button"
                                    aria-expanded={open}
                                    onClick={() => toggle(cat.id)}
                                    {...hover(cat.id)}
                                    className={`map-node map-cat ${fade(cat.id)}`}
                                    style={{
                                        left: px(CAT.r, cat.angle),
                                        top: py(CAT.r, cat.angle),
                                        width: CAT.w,
                                        transform: "translate(-50%, -50%)",
                                    }}
                                >
                                    {cat.category.name}
                                    {!open && <Count n={cat.skills.length} />}
                                </button>
                                {open &&
                                    cat.skills.map((s) => {
                                        const skillOpen = !closed.has(s.id);
                                        return (
                                            <div key={s.id}>
                                                <button
                                                    type="button"
                                                    aria-expanded={skillOpen}
                                                    onClick={() => toggle(s.id)}
                                                    {...hover(s.id)}
                                                    className={`map-node map-skill ${fade(s.id)}`}
                                                    style={spoke(SKILL, s.angle)}
                                                >
                                                    {s.skill.name}
                                                    {!skillOpen && <Count n={s.tools.length} />}
                                                </button>
                                                {skillOpen &&
                                                    s.tools.map((t) => (
                                                        <div key={t.id} data-tool>
                                                            <button
                                                                type="button"
                                                                aria-expanded={selected === t.id}
                                                                onClick={() => setSelected(selected === t.id ? null : t.id)}
                                                                {...hover(t.id)}
                                                                className={`map-node map-tool ${fade(t.id)}`}
                                                                style={spoke(TOOL, t.angle)}
                                                            >
                                                                {t.name}
                                                            </button>
                                                            {selected === t.id && (
                                                                <div
                                                                    className="photo-print absolute z-20 w-72 rounded-lg p-4"
                                                                    style={popover(t.angle)}
                                                                >
                                                                    <Usage name={t.name} usage={usage[t.name]} />
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                        );
                                    })}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Phones and tablets: the same branches as an outline */}
            <MobileOutline usage={usage} selected={selected} onSelect={setSelected} />
        </div>
    );
}

function MobileOutline({
    usage,
    selected,
    onSelect,
}: {
    usage: Record<string, ToolUsage>;
    selected: string | null;
    onSelect: (id: string | null) => void;
}) {
    const [openCat, setOpenCat] = useState<string | null>(ALL_CATS[0]);

    return (
        <div className="xl:hidden">
            <div className="map-hub mx-auto grid h-36 w-36 place-items-center rounded-full">
                <span className="font-serif text-3xl leading-none">Robotics</span>
            </div>
            <ul className="mt-4">
                {skillMap.map((category) => {
                    const id = catId(category);
                    const open = openCat === id;
                    return (
                        <li key={id} style={hueStyle(category.hue)} className="flex flex-col items-center">
                            <span aria-hidden="true" className="map-stem h-6" />
                            <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => {
                                    onSelect(null);
                                    setOpenCat(open ? null : id);
                                }}
                                className="map-pill map-cat w-full max-w-sm min-h-[48px]"
                            >
                                {category.name}
                                {!open && <Count n={category.skills.length} />}
                            </button>
                            {open && (
                                <div className="map-panel mt-3 w-full max-w-xl space-y-5 rounded-2xl p-4">
                                    {category.skills.map((skill) => {
                                        const picked = skill.tools.find((t) => selected === `${skillId(category, skill)}/${t.name}`);
                                        return (
                                            <div key={skill.name} data-tool>
                                                <h4 className="font-medium text-ink">{skill.name}</h4>
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {skill.tools.map((t) => {
                                                        const tid = `${skillId(category, skill)}/${t.name}`;
                                                        return (
                                                            <button
                                                                key={tid}
                                                                type="button"
                                                                aria-expanded={selected === tid}
                                                                onClick={() => onSelect(selected === tid ? null : tid)}
                                                                className="map-pill map-tool min-h-[40px] px-4"
                                                            >
                                                                {t.name}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                                {picked && (
                                                    <div className="photo-print mt-3 rounded-lg p-4">
                                                        <Usage name={picked.name} usage={usage[picked.name]} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function Count({ n }: { n: number }) {
    return <span className="ml-1.5 opacity-70 tabular-nums">+{n}</span>;
}

function Usage({ name, usage }: { name: string; usage: ToolUsage }) {
    const { projects, at } = usage;
    return (
        <div className="text-left text-sm">
            <p className="font-serif text-2xl leading-tight text-ink">{name}</p>
            {projects.length > 0 && (
                <>
                    <p className="mt-2 text-muted">Projects</p>
                    <ul className="mt-1 space-y-1.5">
                        {projects.map((p) => (
                            <li key={p.id}>
                                <Link
                                    href={`/project/${p.id}`}
                                    className="text-ink underline decoration-accent/50 underline-offset-4 hover:text-accent"
                                >
                                    {p.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {at.length > 0 && (
                <>
                    <p className="mt-3 text-muted">Experience</p>
                    <p className="mt-1 text-ink">{at.join(", ")}</p>
                </>
            )}
            {projects.length === 0 && at.length === 0 && (
                <p className="mt-2 text-muted">Part of my toolkit, with no project write-up on this site yet.</p>
            )}
        </div>
    );
}
