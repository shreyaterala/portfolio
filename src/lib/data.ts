import { haptic } from "./projects/haptic";
import { rubi } from "./projects/rubi";
import { sock } from "./projects/sock";
import { epic } from "./projects/epic";
import { battlebot } from "./projects/battlebot";
import { flight } from "./projects/flight";
import { malawi } from "./projects/malawi";
import { me2110 } from "./projects/me2110";
import { breath } from "./projects/breath";
import { cis } from "./projects/cis";
import { ur5 } from "./projects/ur5";
import { pid } from "./projects/pid";
import { safe_rl } from "./projects/safe_rl";
import { haptic_il } from "./projects/haptic_il";
import { quad_pendulum } from "./projects/quad_pendulum";
import { microduck } from "./projects/microduck";
import { adaptive_push } from "./projects/adaptive_push";
import { parseMeta } from "./format";
import { Project as ProjectType } from "./types";

export const projectsData: Record<string, ProjectType> = {
    haptic,
    rubi,
    sock,
    epic,
    battlebot,
    flight,
    malawi,
    me2110,
    breath,
    cis,
    ur5,
    pid,
    safe_rl,
    haptic_il,
    quad_pendulum,
    microduck,
    adaptive_push,
};

export const ProjectAPI = {
    findAll: async () => {
        const projects = Object.values(projectsData);
        console.log("Projects found inside findAll:", projects.length);

        // Newest end date first; ongoing ("Present") projects lead
        const endTime = (meta: string) => parseMeta(meta).endDate.getTime();
        return projects.sort((a, b) => endTime(b.meta) - endTime(a.meta));
    },
    findById: async (id: string) => projectsData[id]
};

export default projectsData;
