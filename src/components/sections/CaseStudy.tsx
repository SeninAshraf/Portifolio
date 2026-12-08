import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bot, Check, Cloud, Copy, Monitor, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { Tape } from '../ui/Tape';
import { ComicStory } from '../ui/ComicStory';

type Kind = 'desktop' | 'cloud' | 'person';

const kinds: Record<Kind, { label: string; Icon: typeof Cloud; tone: string }> = {
    desktop: { label: 'Desktop flow', Icon: Monitor, tone: 'text-emerald-700 dark:text-emerald-400' },
    cloud: { label: 'Cloud flow', Icon: Cloud, tone: 'text-sky-700 dark:text-sky-400' },
    person: { label: 'Person', Icon: UserCheck, tone: 'text-amber-700 dark:text-amber-400' },
};

interface Stage {
    name: string;
    kind: Kind;
    what: string;
    /** What the example ticket looks like once this stage has run */
    status: string;
}

const stages: Stage[] = [
    {
        name: 'Ticket intake',
        kind: 'desktop',
        what: 'Opens the helpdesk dashboard, filters to open tickets and stages each ticket number and query in a file.',
        status: 'Collected',
    },
    {
        name: 'De-duplicate',
        kind: 'cloud',
        what: 'Adds each new query to one central list once, and skips anything already there.',
        status: 'Queued',
    },
    {
        name: 'AI drafting',
        kind: 'cloud',
        what: 'Sends every query that has no answer yet to an AI prompt and saves the drafted reply as pending.',
        status: 'Drafted',
    },
    {
        name: 'Review queue',
        kind: 'cloud',
        what: 'Moves new drafts into a review sheet, skipping any that are already waiting there.',
        status: 'In review',
    },
    {
        name: 'Human review',
        kind: 'person',
        what: 'A reviewer reads each draft, corrects it if needed, approves it and picks the status the ticket should get.',
        status: 'Approved',
    },
    {
        name: 'Post & close',
        kind: 'desktop',
        what: 'Posts each approved reply back to the ticket, updates its status and marks the row so it never posts twice.',
        status: 'Resolved',
    },
];

const guardrails = [
    { Icon: UserCheck, title: 'Nothing posts without a person’s approval', body: 'A reply is only marked ready once a reviewer has read the final answer.' },
    { Icon: Copy, title: 'Duplicates are skipped at every stage', body: 'Each flow checks the list or sheet before adding anything, matched on ticket number.' },
    { Icon: ShieldCheck, title: 'Every posted reply is stamped', body: 'Once a reply is posted its row is marked, so the same ticket is never answered twice.' },
];

const stack = ['Power Automate Desktop', 'Power Automate cloud flows', 'AI prompts', 'SharePoint lists', 'Excel'];

/** An illustrative ticket that moves through the pipeline, in step with the stage cards. */
const TicketDemo = ({ step }: { step: number }) => {
    const drafted = step >= 2;
    const approved = step >= 4;
    const done = step >= 5;

    return (
        <div className="relative">
            <Tape className="-top-3 left-8 -rotate-3" tone="accent" />
            <Tape className="-top-3 right-8 rotate-2" tone="slate" />
            <div className="paper bg-dots overflow-hidden !rounded-md p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Example ticket · #1045</p>
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={stages[step].status}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.25 }}
                            className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${
                                done ? 'bg-emerald-600 text-white' : approved ? 'bg-amber-500 text-white' : 'bg-sunk text-muted'
                            }`}
                        >
                            {stages[step].status}
                        </motion.span>
                    </AnimatePresence>
                </div>

                <div className="mt-4 rounded-lg border border-line bg-card p-4 shadow-paper">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">Query</p>
                    <p className="mt-1 text-[15px] text-ink">How do I apply to work from home?</p>
                </div>

                <div className="ml-6 h-4 w-px bg-line" aria-hidden />

                <div
                    className={`rounded-lg border p-4 transition-colors duration-500 ${
                        drafted ? 'border-accent/40 bg-card shadow-paper' : 'border-dashed border-line bg-transparent'
                    }`}
                >
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                        <Sparkles size={11} className={drafted ? 'text-accent' : ''} /> AI reply
                        {approved && (
                            <span className="ml-auto inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                <Check size={11} /> Approved
                            </span>
                        )}
                    </p>
                    <AnimatePresence mode="wait" initial={false}>
                        {drafted ? (
                            <motion.p key="reply" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-1 text-[15px] text-ink">
                                Raise a work-from-home request from the Requests page, and your manager will approve it.
                            </motion.p>
                        ) : (
                            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-2 space-y-1.5" aria-hidden>
                                <span className="block h-2 w-4/5 rounded-full bg-sunk" />
                                <span className="block h-2 w-3/5 rounded-full bg-sunk" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Six-segment progress, one per stage */}
                <div className="mt-6 grid grid-cols-6 gap-1.5" aria-hidden>
                    {stages.map((s, i) => (
                        <span key={s.name} className="h-1.5 overflow-hidden rounded-full bg-sunk">
                            <motion.span
                                className="block h-full rounded-full bg-accent"
                                initial={false}
                                animate={{ width: i <= step ? '100%' : '0%' }}
                                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            />
                        </span>
                    ))}
                </div>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Stage {step + 1} of 6 · <span className="text-ink">{stages[step].name}</span>
                </p>
            </div>
            <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Fig. 03 — One sample ticket, stage by stage</p>
        </div>
    );
};

export const CaseStudy = () => {
    const reduce = useReducedMotion();
    const [step, setStep] = useState(reduce ? stages.length - 1 : 0);
    const [paused, setPaused] = useState(false);

    // Walk the example ticket through the stages unless the visitor is choosing one, or prefers less motion
    useEffect(() => {
        if (reduce || paused) return;
        const id = window.setInterval(() => setStep((s) => (s + 1) % stages.length), 2600);
        return () => window.clearInterval(id);
    }, [reduce, paused]);

    return (
        <Section
            id="automation"
            index="03"
            label="Case study"
            title="Tickets in,"
            emphasis="answers out"
            intro="An AI ticket-reply automation built with Power Automate: a chain of flows drafts replies to open support tickets, and nothing is posted until a person approves it."
        >
            <div className="mx-auto max-w-wide">
                {/* The story as an animated comic */}
                <Reveal className="mb-20">
                    <div className="mx-auto max-w-[56rem]">
                        <ComicStory />
                        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
                            Fig. 02 — The story in seven panels · illustrative, with sample questions
                        </p>
                    </div>
                </Reveal>

                <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
                    <Reveal>
                        <TicketDemo step={step} />
                    </Reveal>

                    <Reveal delay={0.08} className="space-y-7">
                        <div>
                            <p className="label mb-2 text-accent">The problem</p>
                            <p className="text-[16px] leading-relaxed">
                                Support tickets arrived faster than they could be answered by hand. Each one meant opening it, reading it, typing a
                                reply and updating its status, and the same common answers were retyped again and again, so the backlog kept growing.
                            </p>
                        </div>
                        <div>
                            <p className="label mb-2 text-accent">The fix</p>
                            <p className="text-[16px] leading-relaxed">
                                Five flows, two in Power Automate Desktop and three in the cloud, that collect open tickets, draft answers with an AI
                                prompt, hold them for one human check, and post the approved replies back.
                            </p>
                        </div>
                        <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
                            {[
                                ['5', 'Flows'],
                                ['6', 'Stages'],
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

                {/* The six stages; hovering or tapping one shows it on the example ticket */}
                <div className="mt-20">
                    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
                        <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                            How it <em className="italic">works</em>
                        </h3>
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Tap a stage to see it on the ticket</p>
                    </Reveal>

                    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" onMouseLeave={() => setPaused(false)}>
                        {stages.map((s, i) => {
                            const k = kinds[s.kind];
                            const active = step === i;
                            return (
                                <motion.li
                                    key={s.name}
                                    initial={{ opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-40px' }}
                                    transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStep(i);
                                            setPaused(true);
                                        }}
                                        onMouseEnter={() => {
                                            setStep(i);
                                            setPaused(true);
                                        }}
                                        aria-pressed={active}
                                        className={`relative flex h-full w-full flex-col rounded-xl border bg-card p-5 text-left transition-all duration-300 hover:-translate-y-0.5 ${
                                            active ? 'border-accent shadow-lift ring-1 ring-accent/40' : 'border-line shadow-paper'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className={`font-serif text-4xl leading-none transition-colors ${active ? 'text-accent' : 'text-faint'}`}>
                                                {String(i + 1).padStart(2, '0')}
                                            </span>
                                            <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] ${k.tone}`}>
                                                <k.Icon size={12} /> {k.label}
                                            </span>
                                        </div>
                                        <p className="mt-4 text-[17px] font-semibold tracking-tight text-ink">{s.name}</p>
                                        <p className="mt-1.5 text-[15px] leading-relaxed text-body">{s.what}</p>
                                    </button>
                                </motion.li>
                            );
                        })}
                    </ol>
                </div>

                {/* Guardrails + stack */}
                <div className="mt-20">
                    <Reveal>
                        <h3 className="font-serif text-3xl leading-none sm:text-4xl">
                            Built-in <em className="italic">guardrails</em>
                        </h3>
                    </Reveal>
                    <div className="mt-8 grid gap-8 md:grid-cols-3">
                        {guardrails.map(({ Icon, title, body }, i) => (
                            <Reveal key={title} delay={i * 0.06}>
                                <div className="flex gap-4 md:flex-col md:gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-card text-accent shadow-paper">
                                        <Icon size={17} />
                                    </span>
                                    <div>
                                        <p className="text-[16px] font-semibold tracking-tight text-ink">{title}</p>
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
};
