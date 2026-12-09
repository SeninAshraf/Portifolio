export interface Program {
    title: string;
    subtitle: string;
    organization: string;
    date: string;
    audience: string;
    video?: string;
    fallbackVideo?: string;
    image?: string;
    fallbackImage?: string;
    description: string;
    keyTakeaways: string[];
}

export const programs: Program[] = [
    {
        title: "Prompt to Code Workshop",
        subtitle: "Hands-on Generative AI & Vibe Coding",
        organization: "ADTEC-MESCE",
        date: "2024",
        audience: "S3 & S5 B.Tech Students (100+ Attendees)",
        video: "/videos/prompt_to_code.mp4",
        fallbackVideo: "/arcane_challenge.mp4",
        description: `An interactive, hands-on workshop guiding junior engineering students into modern AI engineering, API integrations and no-code/low-code development workflows.`,
        keyTakeaways: [
            "Building portfolio applications with rapid prototyping & LLM prompt engineering",
            "Integrating secure API keys, REST endpoints and generative models",
            "Establishing strong developer foundations on GitHub, version control and LinkedIn"
        ]
    },
    {
        title: "ARCANE – Vibe Coding Challenge",
        subtitle: "Collaborative Innovation & Hack Experience",
        organization: "MESCE Tech Fest",
        date: "2024",
        audience: "Cross-Department Innovators",
        video: "/videos/arcane_challenge.mp4",
        fallbackVideo: "/arcane_challenge.mp4",
        description: `Spearheaded and hosted the ARCANE Coding Challenge, where students turned raw concepts into working prototypes against the clock — fostering collaboration, teamwork and creative engineering.`,
        keyTakeaways: [
            "Agile problem solving in competitive, fast-paced environments",
            "Cross-functional team mentoring on architecture and debugging",
            "Celebrating innovation, collaborative spirit and hands-on coding culture"
        ]
    },
    {
        title: "Beyond Code",
        subtitle: "A Theoretical Session on Software Product Development",
        organization: "ADTEC-MESCE",
        date: "2026",
        audience: "S3 & S5 B.Tech Students (100+ Attendees)",
        image: "/images/works/session.jpeg",
        fallbackImage: "/images/works/session.jpeg",
        description: `An interactive session introducing junior engineering students to modern AI engineering, API integration and no-code/low-code development workflows.`,
        keyTakeaways: [
            "AI-Powered Development: rapid prototyping and LLM prompt engineering",
            "AI & API Integration: secure APIs, REST endpoints and generative AI",
            "Developer Branding: GitHub projects, version control and LinkedIn presence"
        ]
    }
];
