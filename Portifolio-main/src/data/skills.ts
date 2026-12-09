export const skillCategories = [
    {
        title: "AI, Vision & ML",
        skills: ["Python", "OpenCV", "TensorFlow", "PyTorch", "YOLOv8", "Facial Biometrics (LBPH)", "Scikit-Learn", "Prompt Engineering"]
    },
    {
        title: "Frontend & Full-Stack",
        skills: ["React 19", "TypeScript", "JavaScript (ES6+)", "TailwindCSS", "Next.js", "HTML5 & Semantic Web", "Responsive Architecture"]
    },
    {
        title: "Backend, APIs & Data",
        skills: ["FastAPI", "Node.js", "REST APIs", "PostgreSQL / SQLite", "Git / GitHub Versioning", "Linux & Shell Scripting"]
    },
    {
        title: "Engineering Principles",
        skills: ["Data Structures & Algorithms", "Computer Vision Pipelines", "System Architecture", "Performance Optimization", "Clean Code"]
    }
];

export const technologyCount = skillCategories.reduce((n, c) => n + c.skills.length, 0);

export const honors = [
    { title: 'Matrix Hackathon', meta: 'MESCE · 2024', detail: '2nd prize — 30-hour hackathon' },
    { title: 'Kotech Hackathon', meta: 'Kottakkal · 2025', detail: '3rd prize — ₹10,000 cash award' },
    { title: 'B.Tech, AI & DS', meta: 'KTU', detail: '8.22 CGPA, First Class with Distinction' },
];

export const community = [
    { title: 'Prompt to Code', meta: 'ADTEC · 2024', detail: 'Hands-on generative AI workshop, 100+ attendees' },
    { title: 'ARCANE', meta: 'Tech Fest · 2024', detail: 'Hosted the vibe-coding challenge' },
    { title: 'Beyond Code', meta: 'ADTEC · 2026', detail: 'Session on software product development' },
];
