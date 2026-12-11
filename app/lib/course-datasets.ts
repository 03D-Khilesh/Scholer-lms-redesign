export type Resource = {
  id: number;
  name: string;
  type: string;
  size: string;
};

export type Module = {
  id: number;
  title: string;
  description: string;
  status: "Published" | "Draft";
  resources: Resource[];
};

export const STARTER_MODULES: Module[] = [
  {
    id: 1,
    title: "Introduction to User Experience",
    status: "Published",
    description: "Understand UX fundamentals, design principles and user-centered thinking.",
    resources: [
      { id: 1, name: "Introduction to UX Research.pdf", type: "PDF", size: "2.4 MB" },
      { id: 2, name: "Understanding User Needs.pdf", type: "PDF", size: "1.8 MB" },
      { id: 3, name: "UX Fundamentals Lecture.mp4", type: "Video", size: "18 min" },
    ],
  },
  {
    id: 2,
    title: "Design Research & Discovery",
    status: "Published",
    description: "Learn user interviews, research methods and competitor analysis.",
    resources: [
      { id: 4, name: "Research Methods.pdf", type: "PDF", size: "3.1 MB" },
      { id: 5, name: "User Interview Guide.pdf", type: "PDF", size: "1.2 MB" },
    ],
  },
  {
    id: 3,
    title: "Wireframing & Prototyping",
    status: "Published",
    description: "Explore wireframes, interaction patterns and low-fidelity prototypes.",
    resources: [{ id: 6, name: "Wireframing Fundamentals.pdf", type: "PDF", size: "2.0 MB" }],
  },
  {
    id: 4,
    title: "Visual Design Systems",
    status: "Draft",
    description: "Typography, color systems, components and visual consistency.",
    resources: [],
  },
  {
    id: 5,
    title: "Usability Testing",
    status: "Published",
    description: "Evaluate designs through testing, feedback and iteration.",
    resources: [{ id: 7, name: "Usability Testing Guide.pdf", type: "PDF", size: "1.6 MB" }],
  },
];

const SEMESTER_SPECS: readonly {
  title: string;
  description: string;
  status: "Published" | "Draft";
  slug: string;
  count: number;
}[] = [
  { title: "Introduction to User Experience", description: "UX fundamentals, human-centered principles and design thinking lifecycle.", status: "Published", slug: "UX Foundations", count: 7 },
  { title: "Design Research & User Interviews", description: "Qualitative interviews, field observation and contextual inquiry.", status: "Published", slug: "User Research", count: 7 },
  { title: "Synthesis, Personas & Journey Mapping", description: "Affinity diagramming, behavioral personas and end-to-end journey maps.", status: "Published", slug: "Journey Mapping", count: 7 },
  { title: "Information Architecture & User Flows", description: "Card sorting, sitemaps, navigation hierarchy and task flows.", status: "Published", slug: "Info Architecture", count: 7 },
  { title: "Wireframing & Low-Fidelity Prototyping", description: "Rapid sketching, layout grids and clickable low-fidelity flows.", status: "Published", slug: "Wireframing", count: 7 },
  { title: "Interaction Design & Microinteractions", description: "Affordances, feedback loops, states and motion timing.", status: "Published", slug: "Interaction Design", count: 7 },
  { title: "Typography & Visual Hierarchy", description: "Type scales, pairing, spacing rhythm and scannable hierarchy.", status: "Published", slug: "Typography Systems", count: 7 },
  { title: "Color Systems & Contrast Accessibility", description: "Semantic color tokens, palettes and accessible contrast ratios.", status: "Published", slug: "Color Tokens", count: 7 },
  { title: "Design Systems & Component Libraries", description: "Atomic components, variants, tokens and governance docs.", status: "Published", slug: "Design Systems", count: 7 },
  { title: "Responsive & Adaptive Layouts", description: "Mobile-first breakpoints, fluid grids and cross-device ergonomics.", status: "Published", slug: "Responsive Grids", count: 7 },
  { title: "High-Fidelity Prototyping in Figma", description: "Interactive variables, smart animate and component prototyping.", status: "Published", slug: "Figma Prototyping", count: 7 },
  { title: "Usability Testing & Heuristic Evaluation", description: "Moderated test scripts, Nielsen heuristics and issue severity.", status: "Published", slug: "Usability Testing", count: 7 },
  { title: "Accessibility (WCAG 2.2) & Inclusive Design", description: "Keyboard navigation, ARIA semantics and assistive technology audits.", status: "Published", slug: "WCAG Accessibility", count: 6 },
  { title: "Design-to-Engineering Handoff", description: "Redlines, edge-case specs, states and engineering QA.", status: "Draft", slug: "Engineering Handoff", count: 6 },
  { title: "Product Analytics & Experimentation", description: "Funnel metrics, A/B testing hypotheses and post-launch iteration.", status: "Draft", slug: "Product Analytics", count: 6 },
  { title: "Capstone Portfolio & Case Study Review", description: "Storytelling, critique preparation and final semester presentation.", status: "Draft", slug: "Capstone Review", count: 6 },
];

const RESOURCE_TEMPLATES: readonly { suffix: string; ext: string; type: string; size: string }[] = [
  { suffix: "Lecture Slides", ext: "pptx", type: "PPTX", size: "4.2 MB" },
  { suffix: "Core Reading Guide", ext: "pdf", type: "PDF", size: "2.4 MB" },
  { suffix: "Studio Walkthrough", ext: "mp4", type: "Video", size: "22 min" },
  { suffix: "Workshop Exercise", ext: "docx", type: "DOCX", size: "1.5 MB" },
  { suffix: "Case Study Brief", ext: "pdf", type: "PDF", size: "3.1 MB" },
  { suffix: "Critique Checklist", ext: "pdf", type: "PDF", size: "1.1 MB" },
  { suffix: "Demo Recording", ext: "mp4", type: "Video", size: "16 min" },
];

export const LARGE_COURSE_MODULES: Module[] = SEMESTER_SPECS.map((spec, mIdx) => {
  const week = String(mIdx + 1).padStart(2, "0");
  return {
    id: mIdx + 1,
    title: `Week ${week} — ${spec.title}`,
    description: spec.description,
    status: spec.status,
    resources: Array.from({ length: spec.count }, (_, rIdx) => {
      const tpl = RESOURCE_TEMPLATES[rIdx];
      return {
        id: (mIdx + 1) * 100 + rIdx + 1,
        name: `W${week} ${spec.slug} · ${tpl.suffix}.${tpl.ext}`,
        type: tpl.type,
        size: tpl.size,
      };
    }),
  };
});
