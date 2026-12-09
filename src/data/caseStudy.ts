import { BookOpen, BrainCircuit, Cloud, Copy, Database, Lightbulb, MessageSquareText, Monitor, ShieldCheck, TriangleAlert, UserCheck, Workflow } from 'lucide-react';

/* The story in plain words, for readers who have never used a helpdesk */
export const story = [
    {
        Icon: MessageSquareText,
        label: 'The setting',
        body: 'Employees ask HR everyday questions, like “Can I work from home on Friday?” or “How many leave days do I have?”, through an online helpdesk. Each question is logged as a ticket that waits for a reply.',
    },
    {
        Icon: TriangleAlert,
        label: 'The issue & the problem',
        body: 'Questions arrived faster than the team could answer them, so unanswered tickets piled up. Most were the same few questions, typed out by hand every time: slow for employees and draining for the team.',
    },
    {
        Icon: Lightbulb,
        label: 'What I built',
        body: 'An agentic AI automation in Power Automate. Software bots collect the questions, an AI writes a draft reply to each one, a person checks and approves it, and the bots send it back and close the ticket.',
    },
];

/* What this project taught me, said so anyone can follow */
export const skills = [
    {
        Icon: BrainCircuit,
        skill: 'Agentic AI workflows',
        plain: 'Designing AI that carries out a whole multi-step job, from reading a request to sending the answer, not just replying to one prompt.',
    },
    {
        Icon: Workflow,
        skill: 'Process automation (RPA)',
        plain: 'Using Power Automate desktop bots and cloud flows to take over repetitive clicking, copying and typing.',
    },
    {
        Icon: MessageSquareText,
        skill: 'Prompt engineering',
        plain: 'Writing instructions that make the AI give accurate, polite and useful answers to real employee questions.',
    },
    {
        Icon: UserCheck,
        skill: 'Human-in-the-loop design',
        plain: 'Keeping a person in charge, so no AI-written reply reaches anyone until it has been checked and approved.',
    },
    {
        Icon: Database,
        skill: 'Data flow between systems',
        plain: 'Moving information between a helpdesk, SharePoint lists and Excel reliably, with no duplicates and nothing lost.',
    },
    {
        Icon: BookOpen,
        skill: 'Process documentation',
        plain: 'Writing a step-by-step guide (SOP), with checklists and troubleshooting, so others can run the system.',
    },
];

export type Kind = 'desktop' | 'cloud' | 'person';

export const kinds: Record<Kind, { label: string; Icon: typeof Cloud; tone: string }> = {
    desktop: { label: 'Desktop bot', Icon: Monitor, tone: 'text-emerald-700 dark:text-emerald-400' },
    cloud: { label: 'Cloud flow', Icon: Cloud, tone: 'text-sky-700 dark:text-sky-400' },
    person: { label: 'Person', Icon: UserCheck, tone: 'text-amber-700 dark:text-amber-400' },
};

export const stages: { name: string; kind: Kind; what: string }[] = [
    { name: 'Collect new questions', kind: 'desktop', what: 'A bot opens the helpdesk, finds every unanswered ticket and copies each question out.' },
    { name: 'Skip repeats', kind: 'cloud', what: 'Each question is added to one central list, once. Anything already there is skipped.' },
    { name: 'AI writes a draft', kind: 'cloud', what: 'An AI model reads each new question and drafts a reply, marked as waiting for review.' },
    { name: 'Line up for review', kind: 'cloud', what: 'New drafts move into a review sheet, so the checker sees everything in one place.' },
    { name: 'A person approves', kind: 'person', what: 'A reviewer reads each draft, corrects it if needed, and approves it.' },
    { name: 'Reply & close', kind: 'desktop', what: 'A bot posts each approved reply on the ticket, closes it, and marks it so it is never sent twice.' },
];

export const guardrails = [
    { Icon: UserCheck, title: 'A human approves every reply', body: 'The AI only drafts. Nothing is sent until a person has read it and said yes.' },
    { Icon: Copy, title: 'No duplicates', body: 'Every step checks whether a question is already being handled before adding it.' },
    { Icon: ShieldCheck, title: 'Never answered twice', body: 'Each sent reply is stamped, so the same ticket can never get a second answer.' },
];

export const stack = ['Power Automate Desktop', 'Power Automate cloud flows', 'AI prompts', 'SharePoint', 'Excel'];
