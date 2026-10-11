import { skillGroups } from "@/lib/skills";

/** A scrolling strip of negative, printed with the tools I work in. */
export default function FilmStrip() {
    const skills = skillGroups.flatMap((g) => g.skills.map((s) => s.name));
    const loop = [...skills, ...skills];

    return (
        <div className="relative bg-ink text-paper py-2 overflow-hidden select-none" aria-label="Tools and skills">
            <div className="sprockets opacity-90" />
            <div className="flex w-max animate-marquee hover:[animation-play-state:paused] py-3">
                {loop.map((skill, i) => (
                    <span
                        key={i}
                        aria-hidden={i >= skills.length}
                        className="flex items-center gap-6 pr-6 font-mono text-xs uppercase tracking-[0.2em] whitespace-nowrap"
                    >
                        {skill}
                        <span className="text-sun">✦</span>
                    </span>
                ))}
            </div>
            <div className="sprockets opacity-90" />
        </div>
    );
}
