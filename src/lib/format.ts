import { Project } from "./types";

/** Splits a project's "Start - End | Role" meta string into its parts. */
export function parseMeta(meta: string) {
    const [dateRange = "", role = ""] = meta.split("|").map((s) => s.trim());
    const end = dateRange.includes("-")
        ? dateRange.split("-")[1].trim()
        : dateRange;
    const isOngoing = /present/i.test(end);
    const endDate = isOngoing ? new Date() : new Date(end);
    return { dateRange, role, endDate, isOngoing };
}

/** Disposable-camera style date stamp, e.g. "'25 12". */
export function dateStamp(project: Project) {
    const { endDate, isOngoing } = parseMeta(project.meta);
    if (isOngoing || Number.isNaN(endDate.getTime())) return "";
    const yy = String(endDate.getFullYear()).slice(-2);
    const mm = String(endDate.getMonth() + 1).padStart(2, "0");
    return `'${yy} ${mm}`;
}

/** Two-digit frame number, like the edge print on a negative. */
export function frameNumber(index: number) {
    return String(index + 1).padStart(2, "0");
}
