export interface TimelineItem {
    id: string;
    when: [string, string];
    kind: string;
    current?: boolean;
    title: string;
    org: string;
    link?: string;
    summary: string;
    project?: {
        title: string;
        description: string;
        points: string[];
        focus: string[];
    };
    stack?: string[];
}

export const timeline: TimelineItem[] = [
    {
        id: 'agentic-ai',
        when: ['Now', ''],
        kind: 'Learning',
        current: true,
        title: 'Agentic AI',
        org: 'DeepLearning.AI',
        summary:
            'Building autonomous, multi-step AI agents with reflection, tool use, planning and multi-agent workflows.',
    },
    {
        id: 'metadesign-engineer',
        when: ['Nov', '2026'],
        kind: 'Permanent',
        current: true,
        title: 'Software Engineer',
        org: 'Metadesign Software Solutions Pvt Ltd · Pune, India',
        summary: 'Building an Android-based application that handles restaurant payment services, as a permanent Software Engineer continuing at Metadesign after my internship.',
    },
    {
        id: 'metadesign-intern',
        when: ['Jun 26', 'Oct 26'],
        kind: 'Internship',
        title: 'Software Engineer Intern',
        org: 'Metadesign Software Solutions Pvt Ltd · Pune, India',
        summary:
            'End-to-end software engineering on production-grade systems, applying modular design patterns and structured architecture from schema to API.',
        project: {
            title: 'Movie Booking System',
            description: 'Built a movie booking system on a structured, layered architecture:',
            points: [
                'Layered design separating presentation, business-domain logic and data persistence',
                'Transactional seat reservation that prevents race conditions and double-booking',
                'Structured REST API contracts with standardised request validation and error handling',
                'Optimised schema for cinema halls, show schedules, real-time seat matrices and booking ledgers',
            ],
            focus: ['Structured Architecture', 'Backend Engineering', 'Database Schema', 'REST APIs', 'State Management'],
        },
        stack: ['Software Architecture', 'Clean Code', 'System Design', 'Relational Databases', 'Full-Stack Development'],
    },
    {
        id: 'btech',
        when: ['2022', '2026'],
        kind: 'Education',
        title: 'B.Tech in AI & Data Science',
        org: 'MES College of Engineering, Kuttippuram',
        summary: 'Specialising in artificial intelligence, neural networks, computer vision, data analysis and software engineering.',
    },
];
