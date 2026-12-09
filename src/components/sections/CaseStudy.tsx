import { motion } from 'framer-motion';
import {
    BookOpen,
    Bot,
    BrainCircuit,
    Check,
    Cloud,
    Copy,
    Database,
    Lightbulb,
    MessageSquareText,
    Monitor,
    ShieldCheck,
    TriangleAlert,
    UserCheck,
    Workflow,
} from 'lucide-react';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { ComicStory } from '../ui/ComicStory';

/* The story in plain words, for readers who have never used a helpdesk */
const story = [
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
const skills = [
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

type Kind = 'desktop' | 'cloud' | 'person';

const kinds: Record<Kind, { label: string; Icon: typeof Cloud; tone: string }> = {
    desktop: { label: 'Desktop bot', Icon: Monitor, tone: 'text-emerald-700 dark:text-emerald-400' },
    cloud: { label: 'Cloud flow', Icon: Cloud, tone: 'text-sky-700 dark:text-sky-400' },
    person: { label: 'Person', Icon: UserCheck, tone: 'text-amber-700 dark:text-amber-400' },
};

const stages: { name: string; kind: Kind; what: string }[] = [
    { name: 'Collect new questions', kind: 'desktop', what: 'A bot opens the helpdesk, finds every unanswered ticket and copies each question out.' },
    { name: 'Skip repeats', kind: 'cloud', what: 'Each question is added to one central list, once. Anything already there is skipped.' },
    { name: 'AI writes a draft', kind: 'cloud', what: 'An AI model reads each new question and drafts a reply, marked as waiting for review.' },
    { name: 'Line up for review', kind: 'cloud', what: 'New drafts move into a review sheet, so the checker sees everything in one place.' },
    { name: 'A person approves', kind: 'person', what: 'A reviewer reads each draft, corrects it if needed, and approves it.' },
    { name: 'Reply & close', kind: 'desktop', what: 'A bot posts each approved reply on the ticket, closes it, and marks it so it is never sent twice.' },
];

const guardrails = [
    { Icon: UserCheck, title: 'A human approves every reply', body: 'The AI only drafts. Nothing is sent until a person has read it and said yes.' },
    { Icon: Copy, title: 'No duplicates', body: 'Every step checks whether a question is already being handled before adding it.' },
    { Icon: ShieldCheck, title: 'Never answered twice', body: 'Each sent reply is stamped, so the same ticket can never get a second answer.' },
];

const stack = ['Power Automate Desktop', 'Power Automate cloud flows', 'AI prompts', 'SharePoint', 'Excel'];

export const CaseStudy = () => (
    <Section
        id="automation"
        index="03"
        label="Case study · Agentic AI"
        title="An AI that helps"
        emphasis="answer HR questions"
        intro="An agentic AI automation I built with Power Automate: it reads employees’ questions about leave and working from home, drafts the answers, and sends them once a person has approved them."
    >
        <div className="mx-auto max-w-wide">
            {/* The story as an animated comic */}
            <Reveal>
                <div className="mx-auto max-w-[56rem]">
                    <ComicStory />
                    <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                        Fig. 02 — The story in eight panels · illustrative, with sample questions
                    </p>
                </div>
            </Reveal>

            {/* In plain words */}
            <div className="mt-20">
                <Reveal>
                    <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                        In plain <em className="italic">words</em>
                    </h3>
                </Reveal>
                <div className="mt-8 grid gap-4 md:grid-cols-3">
                    {story.map(({ Icon, label, body }, i) => (
                        <Reveal key={label} delay={i * 0.07}>
                            <div className={`h-full rounded-xl border p-5 shadow-paper ${i === 2 ? 'border-accent/50 bg-card' : 'border-line bg-card'}`}>
                                <p className="label flex items-center gap-2 text-accent">
                                    <Icon size={14} /> {label}
                                </p>
                                <p className="mt-3 text-[15px] leading-relaxed text-body">{body}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
                <Reveal className="mt-6">
                    <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
                        {[
                            ['5', 'Automated flows'],
                            ['6', 'Steps per question'],
                            ['1', 'Human check'],
                        ].map(([n, l]) => (
                            <div key={l} className="px-2 py-4 text-center">
                                <dt className="sr-only">{l}</dt>
                                <dd className="font-serif text-4xl leading-none text-ink">{n}</dd>
                                <dd className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{l}</dd>
                            </div>
                        ))}
                    </dl>
                </Reveal>
            </div>

            {/* Skills learned */}
            <div className="mt-20">
                <Reveal className="flex flex-wrap items-end justify-between gap-3">
                    <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                        What I <em className="italic">learned</em>
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Skills from this project</p>
                </Reveal>
                <ul className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                    {skills.map(({ Icon, skill, plain }, i) => (
                        <motion.li
                            key={skill}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                            className="flex gap-4"
                        >
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-card text-accent shadow-[2px_2px_0_rgb(var(--ink))]">
                                <Icon size={17} />
                            </span>
                            <div>
                                <p className="text-[16px] font-semibold tracking-tight text-ink">{skill}</p>
                                <p className="mt-1 text-[15px] leading-relaxed text-muted">{plain}</p>
                            </div>
                        </motion.li>
                    ))}
                </ul>
            </div>

            {/* Step by step */}
            <div className="mt-20">
                <Reveal className="flex flex-wrap items-end justify-between gap-3">
                    <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                        Step by <em className="italic">step</em>
                    </h3>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">What happens to each question</p>
                </Reveal>
                <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {stages.map((s, i) => {
                        const k = kinds[s.kind];
                        return (
                            <motion.li
                                key={s.name}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-40px' }}
                                transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                                className={`flex flex-col rounded-xl border bg-card p-5 shadow-paper ${s.kind === 'person' ? 'border-amber-500/60' : 'border-line'}`}
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-serif text-4xl leading-none text-faint">{String(i + 1).padStart(2, '0')}</span>
                                    <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] ${k.tone}`}>
                                        <k.Icon size={12} /> {k.label}
                                    </span>
                                </div>
                                <p className="mt-4 text-[17px] font-semibold tracking-tight text-ink">{s.name}</p>
                                <p className="mt-1.5 text-[15px] leading-relaxed text-body">{s.what}</p>
                            </motion.li>
                        );
                    })}
                </ol>
            </div>

            {/* Guardrails + stack */}
            <div className="mt-20">
                <Reveal>
                    <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                        Built to be <em className="italic">safe</em>
                    </h3>
                </Reveal>
                <div className="mt-8 grid gap-8 md:grid-cols-3">
                    {guardrails.map(({ Icon, title, body }, i) => (
                        <Reveal key={title} delay={i * 0.06}>
                            <div className="flex gap-4 md:flex-col md:gap-3">
                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-card text-emerald-700 shadow-paper dark:text-emerald-400">
                                    <Icon size={17} />
                                </span>
                                <div>
                                    <p className="flex items-center gap-1.5 text-[16px] font-semibold tracking-tight text-ink">
                                        {title} <Check size={14} className="text-emerald-600" />
                                    </p>
                                    <p className="mt-1 text-[15px] leading-relaxed text-muted">{body}</p>
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
                <Reveal className="mt-12 flex flex-wrap items-center gap-2">
                    <p className="label mr-2 flex items-center gap-2">
                        <Bot size={13} /> Built with
                    </p>
                    {stack.map((t) => (
                        <span key={t} className="chip">
                            {t}
                        </span>
                    ))}
                </Reveal>
            </div>
        </div>
    </Section>
);
