import JourneyChrome from "@/components/journey/JourneyChrome";
import JourneySections from "@/components/journey/JourneySections";
import JourneyStage from "@/components/journey/JourneyStage";
import { experiences, journey, projects, resumeUrl, socialLinks } from "@/lib/data";
import { SCENE_DATA_ID, type JobRow, type ProjectRow, type SceneData, type SkillGroupRow, type WallLinkRow } from "@/lib/journey/sceneData";

export const dynamic = "force-static";

const iconKey = { email: "email", whatsapp: "whatsapp", github: "github", linkedin: "linkedin" } as const;

const wallOrder = ["email", "whatsapp", "github", "linkedin"] as const;

const sceneData: SceneData = {
  hellos: journey.hellos,
  role: journey.hero.role,
  email: socialLinks.email,
  jobs: [...experiences].reverse().map((job): JobRow => [`${job.start} – ${job.end}`, job.role, job.company]),
  groups: journey.skills.groups.map((group): SkillGroupRow => [group.title, group.caption, group.items]),
  projects: projects.map((project): ProjectRow => [
    project.title,
    project.image ?? "",
    project.tech,
    project.liveUrl ?? "",
    project.liveUrl ? "View Live Site  \u2197" : (project.statusShort ?? ""),
  ]),
  wall: journey.contact.wallTitle,
  wallLinks: [
    ...wallOrder.map((id) => {
      const link = journey.contact.links.find((item) => item.id === id);
      const row: WallLinkRow = [link?.label ?? id, link?.href ?? "", iconKey[id]];
      return row;
    }),
    ["Resume", resumeUrl, "resume"] satisfies WallLinkRow,
  ],
};

export default function Home() {
  return (
    <>
      <script
        id={SCENE_DATA_ID}
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sceneData).replace(/</g, "\\u003c") }}
      />
      <JourneyChrome />
      <JourneySections />
      <JourneyStage />
    </>
  );
}
