export type JobRow = [period: string, role: string, company: string];
export type SkillGroupRow = [title: string, caption: string, items: string[]];
export type ProjectRow = [title: string, image: string, tech: string[], url: string, label: string];
export type WallIcon = "email" | "whatsapp" | "github" | "linkedin" | "resume";
export type WallLinkRow = [label: string, href: string, icon: WallIcon];

export interface SceneData {
  hellos: string[];
  role: string;
  email: string;
  jobs: JobRow[];
  groups: SkillGroupRow[];
  projects: ProjectRow[];
  wall: string;
  wallLinks: WallLinkRow[];
}

export const SCENE_DATA_ID = "journey-data";

export function readSceneData(): SceneData {
  const element = document.getElementById(SCENE_DATA_ID);
  if (!element?.textContent) throw new Error("Missing journey data");
  return JSON.parse(element.textContent) as SceneData;
}

export interface SceneFonts {
  display: string;
  body: string;
  script: string;
}

export function readSceneFonts(root: HTMLElement): SceneFonts {
  const styles = getComputedStyle(root);
  const read = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
  return {
    display: read("--font-unbounded", "Unbounded"),
    body: read("--font-inter", "Inter"),
    script: read("--font-sacramento", "Sacramento"),
  };
}
