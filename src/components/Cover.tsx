import { Project } from "@/lib/types";

interface CoverProps {
    project: Project;
    className?: string;
    /** Hide the "Developing" caption, e.g. for small thumbnails */
    compact?: boolean;
}

/**
 * A project's cover image. Projects without one yet render as a print that
 * is still developing: a hazy, slowly shifting wash instead of a photo.
 */
export default function Cover({ project, className = "", compact = false }: CoverProps) {
    if (project.image) {
        return <img src={project.image} alt={project.title} loading="lazy" className={className} />;
    }

    return (
        <div
            role="img"
            aria-label={`${project.title} (photo coming soon)`}
            className={`relative overflow-hidden aspect-[4/3] bg-[#3a2f2a] ${className}`}
        >
            <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_30%_35%,rgb(var(--color-sun)/0.55),transparent_70%),radial-gradient(55%_60%_at_75%_70%,rgb(var(--color-dusk)/0.5),transparent_70%),radial-gradient(40%_40%_at_70%_20%,rgb(var(--color-twilight)/0.45),transparent_70%)] blur-xl animate-[pulse_6s_ease-in-out_infinite]" />
            {!compact && (
                <span className="absolute inset-0 grid place-items-center font-mono text-[11px] uppercase tracking-[0.35em] text-white/80">
                    Developing…
                </span>
            )}
        </div>
    );
}
