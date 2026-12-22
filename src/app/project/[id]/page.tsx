import { ProjectAPI } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";
import parse, { DOMNode, domToReact } from "html-react-parser";
import "katex/dist/katex.min.css";
import Latex from "react-latex-next";
import AutoplayVideo from "@/components/AutoplayVideo";
import Cover from "@/components/Cover";
import { dateStamp, parseMeta } from "@/lib/format";

interface ProjectPageProps {
    params: {
        id: string;
    };
}

// Generate static params if you want static export
export async function generateStaticParams() {
    const projects = await ProjectAPI.findAll();
    return projects.map((project) => ({
        id: project.id,
    }));
}

export async function generateMetadata({ params }: ProjectPageProps) {
    const project = await ProjectAPI.findById(params.id);
    if (!project) return { title: "Project Not Found" };

    return {
        title: project.title,
        description: project.summary ?? project.meta,
    };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    const project = await ProjectAPI.findById(params.id);

    if (!project) {
        notFound();
    }

    const { dateRange, role, isOngoing } = parseMeta(project.meta);
    const stamp = dateStamp(project);

    // Neighbours in the same newest-first order as the home page sheet
    const all = await ProjectAPI.findAll();
    const idx = all.findIndex((p) => p.id === project.id);
    const prev = all[(idx - 1 + all.length) % all.length];
    const next = all[(idx + 1) % all.length];

    const parseOptions = {
        replace: (domNode: DOMNode) => {
            if (domNode.type === 'tag' && domNode.name === 'video') {
                return (
                    <AutoplayVideo {...domNode.attribs}>
                        {domToReact(domNode.children as DOMNode[], parseOptions)}
                    </AutoplayVideo>
                );
            }
            if (domNode.type === 'text') {
                // If text contains LaTeX delimiters, render with Latex component
                if (domNode.data && (domNode.data.includes('$') || domNode.data.includes('\\'))) {
                    return <Latex>{domNode.data}</Latex>;
                }
            }
        }
    };

    return (
        <div className="min-h-screen pb-10">
            {/* Header */}
            <header className="relative overflow-hidden pt-28 md:pt-36 pb-12">
                <div aria-hidden="true" className="sky absolute inset-0 pointer-events-none opacity-70" />
                <div aria-hidden="true" className="stars absolute inset-0 pointer-events-none" />
                <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
                    <Link
                        href="/#projects"
                        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-muted hover:text-accent transition-colors mb-10"
                    >
                        ← BACK
                    </Link>

                    <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent mb-4">
                        {project.category}
                    </p>
                    <h1 className="font-serif text-5xl md:text-7xl leading-[0.95] text-ink text-balance">
                        {project.title}
                    </h1>
                    {project.summary && (
                        <div className="mt-6 max-w-3xl">
                            <h3 className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted mb-2">Project Summary</h3>
                            <p className="text-lg md:text-xl text-ink/80 leading-relaxed">{project.summary}</p>
                        </div>
                    )}

                    <dl className="mt-10 grid sm:grid-cols-3 gap-6 border-t border-hairline pt-6">
                        <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted mb-1.5">Timeline</dt>
                            <dd className="text-ink">{dateRange}</dd>
                        </div>
                        <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted mb-1.5">Role &amp; Context</dt>
                            <dd className="text-ink">{role}</dd>
                            {project.myContribution && (
                                <dd className="mt-1.5 text-sm text-muted leading-relaxed">
                                    <span className="font-mono text-[9px] uppercase tracking-widest text-accent">My Role:</span>{" "}
                                    {project.myContribution}
                                </dd>
                            )}
                        </div>
                        <div>
                            <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted mb-1.5">Core Tech</dt>
                            <dd className="flex flex-wrap gap-1.5">
                                {project.technologies?.map((tech) => (
                                    <span key={tech} className="font-mono text-[10px] px-2 py-0.5 rounded-full border border-hairline text-ink/80">
                                        {tech}
                                    </span>
                                ))}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-8 flex flex-wrap items-center gap-5">
                    {project.githubUrl && (
                        <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-ink text-paper px-5 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                            </svg>
                            Source
                        </a>
                    )}
                    <span className="inline-flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{isOngoing ? "In Progress" : "Completed"}</span>
                    </span>
                    </div>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                {/* Cover print */}
                <figure className="photo-print p-3 pb-4 sm:p-4 sm:pb-5 [transform:rotate(-0.6deg)]">
                    <div className="relative bg-hairline/40">
                        <Cover project={project} className="w-full max-h-[620px] object-contain mx-auto" />
                        {stamp && <span className="date-stamp absolute right-4 bottom-3 text-base">{stamp}</span>}
                    </div>
                </figure>

                {/* Headline metrics */}
                {project.headlineMetrics && project.headlineMetrics.length > 0 && (
                    <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6">
                        {project.headlineMetrics.slice(0, 3).map((m) => (
                            <div key={m.label} className="border-t-2 border-accent pt-4">
                                <div className="font-serif text-5xl md:text-6xl leading-none bg-gradient-to-r from-accent to-dusk bg-clip-text text-transparent pb-1">
                                    {m.value}
                                </div>
                                <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted">
                                    {m.label}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Highlights */}
                {((project.features?.length ?? 0) > 0 || (project.takeaways?.length ?? 0) > 0) && (
                    <div className="mt-16 grid md:grid-cols-2 gap-10 md:gap-14">
                        {project.features && project.features.length > 0 && (
                            <HighlightList title="Key Features" items={project.features} />
                        )}
                        {project.takeaways && project.takeaways.length > 0 && (
                            <HighlightList title="Impact & Takeaways" items={project.takeaways} />
                        )}
                    </div>
                )}

                {/* Full write-up */}
                <article className="prose-ink mt-12 max-w-3xl mx-auto">
                    {parse(project.content, parseOptions)}
                </article>
            </div>

            {/* Prev / next */}
            <nav aria-label="More projects" className="max-w-5xl mx-auto px-4 sm:px-6 mt-24 pt-10 border-t border-hairline grid sm:grid-cols-2 gap-6">
                {[
                    { label: "← Previous", p: prev, align: "" },
                    { label: "Next →", p: next, align: "sm:flex-row-reverse sm:text-right" },
                ].map(({ label, p, align }) => (
                    <Link key={label} href={`/project/${p.id}`} className={`group flex items-center gap-4 ${align}`}>
                        <span className="photo-print p-1.5 shrink-0 [transform:rotate(-2deg)] group-hover:[transform:rotate(0deg)] transition-transform">
                            <Cover project={p} compact className="w-20 h-20 object-cover" />
                        </span>
                        <span>
                            <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-muted">{label}</span>
                            <span className="block font-serif text-2xl leading-tight text-ink group-hover:text-accent transition-colors">
                                {p.title}
                            </span>
                        </span>
                    </Link>
                ))}
            </nav>
            <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-12 flex justify-between items-center">
                <Link href="/#projects" className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted hover:text-accent transition-colors">
                    BACK
                </Link>
                <span className="font-mono text-[10px] text-muted/60">End of File</span>
            </div>
        </div>
    );
}

function HighlightList({ title, items }: { title: string; items: string[] }) {
    return (
        <div>
            <h2 className="font-serif text-3xl text-ink mb-5">{title}</h2>
            <ul className="space-y-3">
                {items.map((item, i) => (
                    <li key={i} className="flex gap-3 text-ink/80 leading-relaxed">
                        <span className="text-accent text-[10px] mt-1.5">✦</span>
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
