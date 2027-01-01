import JourneyChrome from "@/components/journey/JourneyChrome";
import JourneySections from "@/components/journey/JourneySections";
import JourneyStage from "@/components/journey/JourneyStage";
import { experiences, journey, projects, resumeUrl, socialLinks } from "@/lib/data";

export const dynamic = "force-static";

const iconKey = { email: "email", whatsapp: "whatsapp", github: "github", linkedin: "linkedin" } as const;

const wallOrder = ["email", "whatsapp", "github", "linkedin"] as const;

const sceneData = {
  hellos: journey.hellos,
  email: socialLinks.email,
  jobs: [...experiences].reverse().map((job) => [`${job.start} – ${job.end}`, job.role, job.company]),
  groups: journey.skills.groups.map((group) => [group.title, group.caption, group.items]),
  projects: projects.map((project) => [project.title, project.image ?? "", project.tech, project.liveUrl]),
  wall: journey.contact.wallTitle,
  wallLinks: [
    ...wallOrder.map((id) => {
      const link = journey.contact.links.find((item) => item.id === id);
      return [link?.label ?? id, link?.href ?? "", iconKey[id]];
    }),
    ["Resume", resumeUrl, "resume"],
  ],
};

export default function Home() {
  return (
    <>
      <script
        id="journey-data"
        type="application/json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sceneData).replace(/</g, "\\u003c") }}
      />
      <JourneyChrome />
      <JourneySections />
      <JourneyStage />
    </>
  );
}
