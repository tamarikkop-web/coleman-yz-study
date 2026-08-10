import type { ArchetypeId } from "@/types/survey";

type ArchetypeCardFile = {
  path: string;
  downloadName: string;
};

export const archetypeCardFiles: Record<ArchetypeId, ArchetypeCardFile> = {
  strategist: {
    path: "/images/archetypes/strategist.png",
    downloadName: "y-vs-z-strategist.png"
  },
  navigator: {
    path: "/images/archetypes/navigator.png",
    downloadName: "y-vs-z-navigator.png"
  },
  crisis_player: {
    path: "/images/archetypes/crisis-player.png",
    downloadName: "y-vs-z-crisis-player.png"
  },
  human_system: {
    path: "/images/archetypes/human-system.png",
    downloadName: "y-vs-z-human-system.png"
  },
  explorer: {
    path: "/images/archetypes/explorer.png",
    downloadName: "y-vs-z-explorer.png"
  }
};
