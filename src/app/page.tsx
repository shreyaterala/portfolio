import Link from "next/link";
import { CSSProperties } from "react";
import { ProjectAPI } from "@/lib/data";
import { dateStamp } from "@/lib/format";
import { skillGroups } from "@/lib/skills";
import { Project } from "@/lib/types";
import ExperienceTimeline from "@/components/ExperienceTimeline";
import FilmStrip from "@/components/FilmStrip";
import ProjectsSection from "@/components/ProjectsSection";

// Hand-picked prints for the hero stack (chosen for photos over diagrams)
const HERO_PRINTS: { id: string; className: string; tilt: number }[] = [
    { id: "ur5", className: "left-[2%] top-[2%] w-[45%]", tilt: -6 },
    { id: "battlebot", className: "right-[2%] top-0 w-[44%]", tilt: 5 },
    { id: "haptic", className: "left-[6%] bottom-[1%] w-[44%]", tilt: 3 },
    { id: "epic", className: "right-0 bottom-0 w-[43%]", tilt: -4 },
];

const CONTACT_LINKS = [
    { label: "GitHub", href: "https://github.com/shreyaterala" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/shreya-terala/" },
    { label: "Email", href: "mailto:shreyaterala@outlook.com" },
];

export default async function Home() {
    const projects = await ProjectAPI.findAll();
    const byId = new Map(projects.map((p) => [p.id, p]));
    const heroPrints = HERO_PRINTS.filter((h) => byId.has(h.id)).map((h) => ({
        ...h,
        project: byId.get(h.id)!,
    }));

    return (
        <div className="w-full">
            {/* ─── Hero ─────────────────────────────────────────── */}
            <section className="relative overflow-hidden pt-28 md:pt-32 pb-20 md:pb-28">
                <div aria-hidden="true" className="sky absolute inset-0 pointer-events-none" />
                <div aria-hidden="true" className="stars absolute inset-0 pointer-events-none" />
                {/* Setting sun on the horizon */}
                <div
                    aria-hidden="true"
                    className="absolute -bottom-24 right-[8%] w-72 h-72 md:w-[26rem] md:h-[26rem] rounded-full bg-gradient-to-b from-sun via-accent to-dusk opacity-70 dark:opacity-55 pointer-events-none [mask-image:repeating-linear-gradient(to_bottom,#000_0_14px,transparent_14px_18px)]"
                />

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-14 lg:gap-10 items-center">
                    <div className="animate-rise-in">
                        <div className="flex items-center gap-2 mb-6">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                            <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
                                System: Online — Currently @ JHU Robotics
                            </span>
                        </div>
                        <h1 className="font-serif text-[4.75rem] sm:text-8xl md:text-[8.5rem] leading-[0.82] tracking-tight text-ink">
                            Shreya
                            <br />
                            <em className="bg-gradient-to-r from-accent via-dusk to-twilight bg-clip-text text-transparent pr-2">
                                Terala
                            </em>
                        </h1>
                        <p className="mt-8 max-w-xl text-xl md:text-2xl text-ink/80 leading-relaxed text-balance">
                            Building the bridge between{" "}
                            <span className="font-serif italic text-accent text-[1.15em]">rigid systems</span> and the{" "}
                            <span className="font-serif italic text-accent text-[1.15em]">human experience</span>.
                        </p>

                        <div className="mt-10 flex flex-wrap gap-3">
                            <a
                                href="#projects"
                                className="group inline-flex items-center gap-2 rounded-full bg-ink text-paper px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
                            >
                                View Projects
                                <span className="transition-transform group-hover:translate-x-0.5">→</span>
                            </a>
                            <a
                                href="/portfolio/assets/Resume.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-6 py-3 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                            >
                                Resume
                            </a>
                        </div>
                    </div>

                    {/* Selected work: polaroid stack */}
                    <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted mb-4 lg:text-right">
                            Selected Work
                        </p>
                        <div className="relative h-[440px] sm:h-[580px] lg:h-[620px] max-w-[560px] w-full mx-auto">
                            {heroPrints.map(({ id, className, tilt, project }, i) => (
                                <Polaroid
                                    key={id}
                                    project={project}
                                    tilt={tilt}
                                    className={className}
                                    delay={150 + i * 120}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <FilmStrip />

            <ProjectsSection projects={projects} />

            <ExperienceTimeline />

            {/* ─── About ───────────────────────────────────────── */}
            <section id="about" className="py-24 md:py-32 scroll-mt-16 border-t border-hairline">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-[auto_minmax(0,1fr)] gap-12 md:gap-20 items-start">
                    <figure className="photo-print p-3 pb-12 w-60 md:w-72 mx-auto md:mx-0 [transform:rotate(-3deg)] hover:[transform:rotate(0deg)] transition-transform duration-500 relative">
                        <img
                            src="/portfolio/assets/profile.jpg"
                            alt="Shreya Terala"
                            className="w-full aspect-[4/5] object-cover"
                        />
                        <figcaption className="absolute bottom-2.5 inset-x-0 text-center font-hand text-2xl text-ink/80">
                            Shreya Terala
                        </figcaption>
                    </figure>

                    <div>
                        <h2 className="font-serif text-5xl md:text-6xl leading-[0.95] text-ink">
                            About <em className="text-accent">Me</em>
                        </h2>
                        <div className="mt-8 space-y-5 text-lg text-ink/80 leading-relaxed max-w-2xl">
                            <p>
                                Hello! I&rsquo;m a Robotics and Mechanical Engineer passionate about designing technology that feels natural to use. I specialize in bridging the gap between complex electromechanical systems and human intuition, creating assistive technologies that are mechanically robust yet seamlessly integrated into everyday life.
                            </p>
                            <p>
                                I&rsquo;m currently pursuing my Master&rsquo;s in Robotics at Johns Hopkins University, building on my B.S. in Mechanical Engineering with a minor in Robotics from Georgia Institute of Technology. My academic foundation spans mechanical design, mechatronics, and robotics systems, skills I&rsquo;ve applied across diverse projects and real-world challenges.
                            </p>
                            <p>
                                Professionally, I&rsquo;ve developed hardware solutions at Amazon Robotics and Rockwell Automation, and conducted research on lower-limb exoskeletons at the EPIC Lab. Whether I&rsquo;m iterating on designs in the lab or exploring new perspectives outside of it, curiosity drives everything I do.
                            </p>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <a
                                href="#projects"
                                className="group inline-flex items-center gap-2 rounded-full bg-ink text-paper px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
                            >
                                View My Work
                                <span className="transition-transform group-hover:translate-x-0.5">→</span>
                            </a>
                            <a
                                href="#contact"
                                className="inline-flex items-center gap-2 rounded-full border border-ink/30 px-6 py-3 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors"
                            >
                                Connect with Me!
                            </a>
                        </div>

                        {/* Skills */}
                        <div id="skills" className="mt-16 scroll-mt-24">
                            <h3 className="font-serif text-4xl text-ink mb-8">Skills</h3>
                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-10 gap-y-8">
                                {skillGroups.map((group) => (
                                    <div key={group.axis}>
                                        <h4 className="font-serif text-2xl text-ink">{group.axis}</h4>
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                                            {group.blurb}
                                        </p>
                                        <p className="mt-2 text-sm text-muted leading-relaxed">
                                            {group.skills.map((s) => s.name).join(" · ")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── Contact / sunset footer ─────────────────────── */}
            <footer id="contact" className="relative overflow-hidden scroll-mt-16 pt-20 md:pt-24 bg-gradient-to-b from-paper via-dusk/20 to-sun/40 dark:via-twilight/20 dark:to-accent/25">
                <div aria-hidden="true" className="stars absolute inset-0 pointer-events-none" />
                <div
                    aria-hidden="true"
                    className="absolute left-1/2 -translate-x-1/2 -bottom-[17rem] w-[26rem] h-[26rem] md:-bottom-[20rem] md:w-[32rem] md:h-[32rem] rounded-full bg-gradient-to-b from-sun via-accent to-dusk opacity-80 dark:opacity-60 pointer-events-none [mask-image:repeating-linear-gradient(to_bottom,#000_0_16px,transparent_16px_21px)]"
                />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 text-center">
                    <div className="flex flex-wrap justify-center gap-x-10 gap-y-3 font-mono text-xs uppercase tracking-[0.25em] text-ink/80">
                        {CONTACT_LINKS.map((l) => (
                            <a
                                key={l.label}
                                href={l.href}
                                target={l.href.startsWith("http") ? "_blank" : undefined}
                                rel="noopener noreferrer"
                                className="hover:text-accent transition-colors"
                            >
                                {l.label}
                            </a>
                        ))}
                    </div>
                    <a
                        href="/portfolio/assets/Resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink text-paper px-7 py-3.5 text-sm font-medium hover:bg-accent transition-colors"
                    >
                        Download Resume
                    </a>
                    <p className="mt-12 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                        © 2026 Shreya Terala
                    </p>
                    <div aria-hidden="true" className="h-56 md:h-60" />
                </div>
            </footer>
        </div>
    );
}

function Polaroid({
    project,
    tilt,
    className,
    delay,
}: {
    project: Project;
    tilt: number;
    className: string;
    delay: number;
}) {
    const stamp = dateStamp(project);
    return (
        <Link
            href={`/project/${project.id}`}
            style={{ "--tilt": `${tilt}deg`, animationDelay: `${delay}ms` } as CSSProperties}
            className={`group absolute photo-print p-2.5 pb-11 sm:p-3 sm:pb-12 animate-rise-in [transform:rotate(var(--tilt))] hover:[transform:rotate(0deg)_scale(1.05)] hover:z-20 focus-visible:z-20 focus-visible:[transform:rotate(0deg)_scale(1.05)] transition-transform duration-500 ease-out outline-none ${className}`}
        >
            <div className="relative overflow-hidden bg-hairline/40">
                <img
                    src={project.image}
                    alt={project.title}
                    className="w-full aspect-square object-cover"
                />
                {stamp && <span className="date-stamp absolute right-2 bottom-1.5 text-[11px]">{stamp}</span>}
            </div>
            <span className="absolute bottom-2 sm:bottom-2.5 inset-x-0 text-center font-hand text-lg sm:text-2xl text-ink/80 group-hover:text-accent transition-colors truncate px-3">
                {project.title}
            </span>
        </Link>
    );
}
