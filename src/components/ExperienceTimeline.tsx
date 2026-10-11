import { experienceData, ExperienceItem } from "@/lib/experience";

const LOGOS: Record<string, string> = {
    jhu: "/portfolio/assets/logos/jhu.png",
    amazon: "/portfolio/assets/logos/amazon.png",
    gt: "/portfolio/assets/logos/gt.png",
    rockwell: "/portfolio/assets/logos/rockwell.png",
    siemens: "/portfolio/assets/logos/siemens.png",
};

export default function ExperienceTimeline() {
    return (
        <section id="experience" className="py-24 md:py-32 scroll-mt-16 border-t border-hairline">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-12 lg:gap-20">
                <div className="lg:sticky lg:top-28 self-start">
                    <h2 className="font-serif text-5xl md:text-6xl leading-[0.95] text-ink">
                        Experience
                    </h2>
                    <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
                        Click any work role for details
                    </p>
                </div>

                <ol className="relative">
                    {experienceData.map((item) => (
                        <li key={item.id} className="border-t border-hairline last:border-b">
                            <Stop item={item} />
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

function Stop({ item }: { item: ExperienceItem }) {
    const expandable = item.type === "work";

    const row = (
        <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:grid-cols-[8.5rem_2.75rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-5">
            <span className="hidden sm:block font-mono text-[11px] uppercase tracking-wider text-muted">
                {item.date}
            </span>
            <Logo item={item} />
            <div className="min-w-0">
                <h3 className="font-serif text-2xl leading-tight text-ink group-hover:text-accent transition-colors">
                    {item.institution}
                </h3>
                <p className="text-sm text-muted">{item.role}</p>
                <p className="sm:hidden font-mono text-[10px] uppercase tracking-wider text-muted/80 mt-1">
                    {item.date}
                </p>
            </div>
            <span className="flex items-center gap-3">
                {expandable && (
                    <span
                        aria-hidden="true"
                        className="w-8 h-8 rounded-full border border-hairline grid place-items-center text-muted group-hover:border-accent group-hover:text-accent transition-all group-open:rotate-45"
                    >
                        +
                    </span>
                )}
            </span>
        </div>
    );

    if (!expandable) return <div className="group">{row}</div>;

    return (
        <details className="group">
            <summary className="list-none cursor-pointer [&::-webkit-details-marker]:hidden outline-none focus-visible:ring-2 focus-visible:ring-accent rounded">
                {row}
            </summary>
            <div className="pb-6 sm:pl-[calc(8.5rem+2.75rem+2rem)] pl-[calc(2.75rem+1rem)]">
                {item.skills && item.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {item.skills.map((skill) => (
                            <span key={skill} className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-sun/15 text-ink/80">
                                {skill}
                            </span>
                        ))}
                    </div>
                )}
                {item.accomplishments && item.accomplishments.length > 0 ? (
                    <ul className="space-y-2">
                        {item.accomplishments.map((acc, i) => (
                            <li key={i} className="flex gap-3 text-sm text-ink/80 leading-relaxed">
                                <span className="text-accent text-[10px] mt-1">✦</span>
                                {acc}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted italic leading-relaxed">
                        Accomplishments will be added once the internship concludes.
                    </p>
                )}
            </div>
        </details>
    );
}

function Logo({ item }: { item: ExperienceItem }) {
    const src = LOGOS[item.id];
    return (
        <span className="w-11 h-11 rounded-full bg-white border border-hairline grid place-items-center overflow-hidden shrink-0">
            {src ? (
                <img src={src} alt="" className="w-7 h-7 object-contain" />
            ) : (
                <span className="font-serif text-lg text-[#211c2e]">{item.institution[0]}</span>
            )}
        </span>
    );
}
