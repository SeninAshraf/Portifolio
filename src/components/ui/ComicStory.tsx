import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Comic building blocks — ink outlines, hard shadows, paper colours    */
/* ------------------------------------------------------------------ */

const ink = 'border-2 border-ink';
const hardShadow = 'shadow-[3px_3px_0_rgb(var(--ink))]';

const Bubble = ({
    children,
    tail = 'left',
    className = '',
    delay = 0,
    tone = 'card',
}: {
    children: ReactNode;
    tail?: 'left' | 'right' | 'none';
    className?: string;
    delay?: number;
    tone?: 'card' | 'accent';
}) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.6, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 22, delay }}
        className={`relative rounded-2xl ${ink} px-3 py-2 text-[12px] font-medium leading-snug sm:text-[14px] ${
            tone === 'accent' ? 'bg-accent text-white' : 'bg-card text-ink'
        } ${className}`}
    >
        {children}
        {tail !== 'none' && (
            <span
                aria-hidden
                className={`absolute -bottom-[7px] h-3 w-3 rotate-45 border-b-2 border-r-2 border-ink ${tone === 'accent' ? 'bg-accent' : 'bg-card'} ${
                    tail === 'left' ? 'left-5' : 'right-5'
                }`}
            />
        )}
    </motion.div>
);

const Sfx = ({ children, className = '', delay = 0, rotate = -8 }: { children: ReactNode; className?: string; delay?: number; rotate?: number }) => (
    <motion.span
        aria-hidden
        initial={{ opacity: 0, scale: 2.2, rotate: rotate * 2 }}
        animate={{ opacity: 1, scale: 1, rotate }}
        transition={{ type: 'spring', stiffness: 500, damping: 18, delay }}
        className={`pointer-events-none absolute select-none font-serif text-[28px] italic leading-none text-accent [text-shadow:2px_2px_0_rgb(var(--ink))] sm:text-[44px] ${className}`}
    >
        {children}
    </motion.span>
);

const Ticket = ({
    text,
    tag,
    delay = 0,
    status,
    className = '',
}: {
    text: string;
    tag: string;
    delay?: number;
    status?: { label: string; tone: 'muted' | 'amber' | 'green' };
    className?: string;
}) => (
    <motion.div
        initial={{ opacity: 0, y: -40, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20, delay }}
        className={`flex items-center gap-2 rounded-md ${ink} bg-card px-2 py-1.5 ${hardShadow} ${className}`}
    >
        <span className="shrink-0 rounded-sm bg-kraft/40 px-1 font-mono text-[8px] uppercase tracking-[0.1em] text-ink sm:text-[9px]">{tag}</span>
        <span className="min-w-0 flex-1 truncate text-[11px] text-ink sm:text-[13px]">{text}</span>
        {status && (
            <motion.span
                key={status.label}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] sm:text-[9px] ${
                    status.tone === 'green' ? 'bg-emerald-600 text-white' : status.tone === 'amber' ? 'bg-amber-500 text-white' : 'bg-sunk text-muted'
                }`}
            >
                {status.label}
            </motion.span>
        )}
    </motion.div>
);

/** A simple comic character drawn in ink: the support agent or the reviewer. */
const shirts = { accent: 'rgb(var(--accent))', kraft: 'rgb(var(--kraft))', sky: '#5aa9e6' };

const Character = ({
    mood,
    hair = 'short',
    shirt = 'accent',
    className = '',
}: {
    mood: 'stressed' | 'tired' | 'happy' | 'focused' | 'curious';
    hair?: 'short' | 'bun' | 'long';
    shirt?: keyof typeof shirts;
    className?: string;
}) => (
    <svg viewBox="0 0 100 110" className={className} aria-hidden>
        {/* body */}
        <path d="M18 108c2-22 15-32 32-32s30 10 32 32" fill={shirts[shirt]} stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round" />
        <path d="M42 78l8 10 8-10" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinejoin="round" />
        {/* head */}
        <circle cx="50" cy="44" r="24" fill="rgb(var(--card))" stroke="rgb(var(--ink))" strokeWidth="3" />
        {/* hair */}
        {hair === 'short' ? (
            <path d="M26 42c0-16 11-24 24-24s25 8 24 22c-8-8-20-10-30-6-6 2-12 4-18 8z" fill="rgb(var(--ink))" />
        ) : hair === 'long' ? (
            <path d="M24 66c-4-30 6-48 26-48s30 18 26 48c-3-12-4-22-8-28-8 4-24 4-36 0-4 6-5 16-8 28z" fill="rgb(var(--ink))" />
        ) : (
            <>
                <circle cx="50" cy="16" r="9" fill="rgb(var(--ink))" />
                <path d="M26 44c0-17 11-24 24-24s24 7 24 24c-6-10-16-14-24-14s-18 4-24 14z" fill="rgb(var(--ink))" />
            </>
        )}
        {/* eyes */}
        {mood === 'happy' ? (
            <>
                <path d="M38 47q4-5 8 0" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />
                <path d="M54 47q4-5 8 0" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />
            </>
        ) : mood === 'tired' ? (
            <>
                <path d="M37 47h9M54 47h9" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />
            </>
        ) : (
            <>
                <circle cx="42" cy="46" r="3" fill="rgb(var(--ink))" />
                <circle cx="58" cy="46" r="3" fill="rgb(var(--ink))" />
            </>
        )}
        {/* mouth */}
        {mood === 'happy' && <path d="M41 56q9 9 18 0" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />}
 {mood === 'curious' && <path d="M44 58q6 4 12 0" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />}
        {mood === 'focused' && <path d="M43 58h14" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />}
        {(mood === 'stressed' || mood === 'tired') && <path d="M42 60q8-6 16 0" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" />}
        {/* sweat drop */}
        {mood === 'stressed' && <path d="M74 30q5 8 0 11q-5-3 0-11z" fill="#5aa9e6" stroke="rgb(var(--ink))" strokeWidth="2" />}
    </svg>
);

/** The AI drafting step, as a friendly ink robot. */
const Robot = () => (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        <line x1="50" y1="8" x2="50" y2="20" stroke="rgb(var(--ink))" strokeWidth="3" />
        <circle cx="50" cy="7" r="5" fill="rgb(var(--accent))" stroke="rgb(var(--ink))" strokeWidth="2.5" />
        <rect x="18" y="20" width="64" height="48" rx="12" fill="rgb(var(--card))" stroke="rgb(var(--ink))" strokeWidth="3" />
        <rect x="28" y="32" width="44" height="22" rx="8" fill="rgb(var(--ink))" />
        <circle cx="40" cy="43" r="4" fill="#5aa9e6" />
        <circle cx="60" cy="43" r="4" fill="#5aa9e6" />
        <rect x="8" y="36" width="10" height="16" rx="4" fill="rgb(var(--kraft))" stroke="rgb(var(--ink))" strokeWidth="2.5" />
        <rect x="82" y="36" width="10" height="16" rx="4" fill="rgb(var(--kraft))" stroke="rgb(var(--ink))" strokeWidth="2.5" />
        <path d="M30 96c0-14 8-22 20-22s20 8 20 22" fill="rgb(var(--accent))" stroke="rgb(var(--ink))" strokeWidth="3" />
    </svg>
);

const Senin = ({ className = '' }: { className?: string }) => (
    <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: -3 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        className={`overflow-hidden rounded-full ${ink} bg-card ${hardShadow} ${className}`}
    >
        <img src="/senin-hero.jpg" alt="" className="h-full w-full object-cover object-top grayscale" />
    </motion.div>
);

const Words = ({ text, delay = 0, step = 0.07 }: { text: string; delay?: number; step?: number }) => (
    <>
        {text.split(' ').map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: delay + i * step, duration: 0.1 }}>
                {w}{' '}
            </motion.span>
        ))}
    </>
);

/* ------------------------------------------------------------------ */
/* The scenes                                                           */
/* ------------------------------------------------------------------ */

interface Scene {
    title: string;
    caption: string;
    duration: number;
    render: () => ReactNode;
}

const queue = [
    { tag: 'WFH', text: 'How do I apply for work from home?' },
    { tag: 'Leave', text: 'My leave balance isn’t updated' },
    { tag: 'Leave', text: 'Can I carry forward unused leave?' },
    { tag: 'Sick', text: 'How do I apply for sick leave?' },
    { tag: 'WFH', text: 'Is WFH allowed on Fridays?' },
    { tag: 'Holiday', text: 'Where is next year’s holiday list?' },
];

const scenes: Scene[] = [
    {
        title: 'The setting',
        caption: 'Employees send HR questions (work from home, leave, payslips) to an online helpdesk. Each question becomes a “ticket” that waits for someone to reply.',
        duration: 6000,
        render: () => (
            <div className="flex h-full flex-col justify-center gap-4 sm:gap-6">
                <div className="grid grid-cols-3 items-end gap-2 sm:gap-6">
                    {[
                        { q: 'Can I work from home on Friday?', mood: 'curious' as const, hair: 'short' as const, shirt: 'sky' as const },
                        { q: 'How many leave days do I have left?', mood: 'curious' as const, hair: 'long' as const, shirt: 'kraft' as const },
                        { q: 'Where’s my payslip?', mood: 'curious' as const, hair: 'bun' as const, shirt: 'accent' as const },
                    ].map((p, i) => (
                        <div key={p.q} className="flex flex-col items-center gap-2">
                            <Bubble delay={0.4 + i * 0.6} className="!px-2 text-center !text-[10px] min-[460px]:!text-[12px] sm:!px-3 sm:!text-[14px]">
                                {p.q}
                            </Bubble>
                            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.6 }}>
                                <Character mood={p.mood} hair={p.hair} shirt={p.shirt} className="h-16 w-16 sm:h-28 sm:w-28" />
                            </motion.div>
                        </div>
                    ))}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.6 }}
                    className="flex flex-wrap items-center justify-center gap-2 sm:gap-3"
                >
                    <span className="font-serif text-[15px] italic text-ink sm:text-[20px]">each question becomes a</span>
                    <motion.span
                        initial={{ rotate: -8, scale: 0.6 }}
                        animate={{ rotate: -3, scale: 1 }}
                        transition={{ delay: 3, type: 'spring', stiffness: 400, damping: 14 }}
                        className={`rounded-md ${ink} bg-kraft/60 px-2 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink ${hardShadow} sm:text-[13px]`}
                    >
                        Ticket #1045
                    </motion.span>
                </motion.div>
            </div>
        ),
    },
    {
        title: 'The issue',
        caption: 'The issue: questions arrived faster than the HR team could answer them, so the pile of unanswered tickets kept growing.',
        duration: 5200,
        render: () => (
            <div className="flex h-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                <div className="relative flex shrink-0 items-end justify-center sm:w-[34%]">
                    <Character mood="stressed" className="h-24 w-24 sm:h-40 sm:w-40" />
                    <Sfx className="-top-1 right-2 sm:-top-6 sm:right-0" delay={0.6}>
                        Ping!
                    </Sfx>
                    <Sfx className="left-0 top-6 !text-[20px] sm:left-2 sm:top-10 sm:!text-[30px]" delay={1.4} rotate={10}>
                        Ping!
                    </Sfx>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
                    {queue.map((q, i) => (
                        <Ticket key={q.text} {...q} delay={0.2 + i * 0.35} status={{ label: 'Open', tone: 'muted' }} />
                    ))}
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }} className="mt-1 flex items-center gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">Backlog</span>
                        <span className={`h-2.5 flex-1 overflow-hidden rounded-full ${ink} bg-card`}>
                            <motion.span className="block h-full bg-accent" initial={{ width: '10%' }} animate={{ width: '92%' }} transition={{ delay: 2.6, duration: 2, ease: 'easeIn' }} />
                        </span>
                    </motion.div>
                </div>
            </div>
        ),
    },
    {
        title: 'The problem',
        caption: 'The problem: most were the same few questions, answered by hand every single time. Slow for employees, draining for the team.',
        duration: 5200,
        render: () => (
            <div className="relative flex h-full flex-col justify-center gap-3 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4">
                    <Bubble delay={0.1} className="self-start">How do I apply for WFH?</Bubble>
                    <Bubble delay={0.7} className="ml-6 self-start">How do I apply for WFH??</Bubble>
                    <Bubble delay={1.3} className="ml-2 self-start">WFH tomorrow — how do I apply?</Bubble>
                    <motion.span
                        aria-hidden
                        initial={{ opacity: 0, scale: 2, rotate: -12 }}
                        animate={{ opacity: 1, scale: 1, rotate: -4 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 3.2 }}
                        className="ml-4 self-start font-serif text-[20px] italic leading-none text-accent [text-shadow:2px_2px_0_rgb(var(--ink))] sm:text-[30px]"
                    >
                        Still waiting…
                    </motion.span>
                </div>
                <div className="relative flex shrink-0 flex-col items-center sm:w-[38%]">
                    <Bubble delay={2} tail="right" tone="accent" className="mb-3 max-w-[15rem] self-center">
                        <Words text="Raise a WFH request from the Requests page…" delay={2.2} />
                    </Bubble>
                    <Character mood="tired" className="h-20 w-20 sm:h-36 sm:w-36" />
                    <Sfx className="-right-1 bottom-2 sm:right-2" delay={3.6} rotate={8}>
                        Sigh…
                    </Sfx>

                </div>
            </div>
        ),
    },
    {
        title: 'My idea',
        caption: 'My idea: build AI agents with Power Automate to do the repetitive work, while a person stays in control of every reply.',
        duration: 5200,
        render: () => (
            <div className="flex h-full flex-col items-center justify-center gap-4 sm:flex-row sm:gap-10">
                <div className="flex flex-col items-center gap-3">
                    <Bubble delay={0.5} tail="left" className="max-w-[17rem] text-center">
                        <Words text="What if AI drafts the answers, and a person just checks them?" delay={0.6} step={0.06} />
                    </Bubble>
                    <Senin className="h-20 w-20 sm:h-32 sm:w-32" />
                </div>
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {['Collect', 'Sort', 'Draft', 'Check', 'Reply'].map((f, i) => (
                        <motion.div
                            key={f}
                            initial={{ opacity: 0, y: 20, rotate: -10 }}
                            animate={{ opacity: 1, y: 0, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 1.8 + i * 0.22 }}
                            className="flex flex-col items-center gap-1"
                        >
                            <span className={`grid h-10 w-10 place-items-center rounded-full ${ink} bg-card ${hardShadow} sm:h-14 sm:w-14`}>
                                <motion.svg
                                    viewBox="0 0 24 24"
                                    className="h-5 w-5 text-accent sm:h-7 sm:w-7"
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 4, ease: 'linear', delay: 1.8 + i * 0.22 }}
                                >
                                    <path
                                        fill="currentColor"
                                        d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.3 7.3 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.3 7.3 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"
                                    />
                                </motion.svg>
                            </span>
                            <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-ink sm:text-[10px]">{f}</span>
                        </motion.div>
                    ))}
                </div>
            </div>
        ),
    },
    {
        title: 'Step 1 · Collect',
        caption: 'Step 1 · Collect: a software bot gathers every new question into one list, and skips any it has already seen.',
        duration: 5200,
        render: () => (
            <div className="flex h-full flex-col justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-2 sm:pr-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">Helpdesk</p>
                    {queue.slice(0, 4).map((q, i) => (
                        <motion.div key={q.text} initial={{ x: 0, opacity: 1 }} animate={{ x: [0, 0, 8], opacity: [1, 1, 0.35] }} transition={{ delay: 0.4 + i * 0.4, duration: 0.8 }} className={i === 3 ? 'hidden min-[460px]:block' : ''}>
                            <Ticket {...q} />
                        </motion.div>
                    ))}
                </div>
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }} className="hidden shrink-0 font-serif text-4xl text-accent sm:block">
                    →
                </motion.div>
                <div className={`relative min-w-0 flex-1 rounded-lg ${ink} bg-sunk p-2 sm:p-3`}>
                    <p className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink sm:text-[10px]">Central list</p>
                    <div className="flex flex-col gap-1.5">
                        {queue.slice(0, 4).map((q, i) => (
                            <Ticket key={q.text} {...q} delay={0.9 + i * 0.4} className={i === 3 ? 'hidden min-[460px]:flex' : ''} />
                        ))}
                    </div>
                    <motion.div
                        initial={{ x: 60, opacity: 0, rotate: 0 }}
                        animate={{ x: [60, 0, 40], opacity: [0, 1, 0], rotate: [0, 0, 18] }}
                        transition={{ delay: 2.8, duration: 1.4, times: [0, 0.4, 1] }}
                        className="absolute -right-2 top-1/2 w-44"
                    >
                        <Ticket tag="WFH" text="How do I apply for work from home?" className="!border-accent" />
                    </motion.div>
                    <Sfx className="-right-1 -top-4 sm:-top-6" delay={3.2} rotate={10}>
                        Skip!
                    </Sfx>
                </div>
            </div>
        ),
    },
    {
        title: 'Step 2 · AI drafts',
        caption: 'Step 2 · Draft: an AI model reads each question and writes a clear, polite reply, which waits for review.',
        duration: 5600,
        render: () => (
            <div className="flex h-full flex-col justify-center gap-3 sm:gap-4">
                <Ticket tag="Leave" text="Can I carry forward unused leave?" className="max-w-md" status={{ label: 'Open', tone: 'muted' }} />
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className={`relative ml-4 max-w-xl rounded-xl ${ink} bg-card p-3 ${hardShadow} sm:ml-10 sm:p-4`}
                >
                    <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-accent sm:text-[10px]">
                        <motion.span animate={{ rotate: [0, 20, -10, 0], scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>
                            <Sparkles size={12} />
                        </motion.span>
                        AI draft
                    </p>
                    <p className="text-[12px] leading-relaxed text-ink sm:text-[15px]">
                        <Words text="Yes. Unused leave carries forward at year end, up to the limit in your leave policy. You’ll see it in your balance in January." delay={1} step={0.09} />
                    </p>
                    <motion.span
                        initial={{ opacity: 0, scale: 0.4 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 3.8, type: 'spring' }}
                        className="absolute -bottom-3 right-3 rounded-full border-2 border-ink bg-amber-400 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#1a1a1a] sm:text-[10px]"
                    >
                        Pending review
                    </motion.span>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: [0, -6, 0] }}
                    transition={{ opacity: { delay: 0.2 }, y: { repeat: Infinity, duration: 1.6, ease: 'easeInOut' } }}
                    className="absolute bottom-0 right-1 h-16 w-16 sm:right-6 sm:top-4 sm:h-28 sm:w-28"
                >
                    <Robot />
                </motion.div>
                <Sfx className="right-16 top-0 sm:right-36 sm:top-2" delay={0.8} rotate={-6}>
                    Whirr!
                </Sfx>
            </div>
        ),
    },
    {
        title: 'Step 3 · Human check',
        caption: 'Step 3 · Check: a person reviews every AI draft, fixes it if needed, and approves it. Nothing is sent without that yes.',
        duration: 5600,
        render: () => (
            <div className="flex h-full flex-col justify-center gap-3 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex shrink-0 justify-center sm:w-[28%]">
                    <Character mood="focused" hair="bun" className="h-20 w-20 sm:h-36 sm:w-36" />
                </div>
                <div className="relative mb-12 min-w-0 sm:mb-0 sm:flex-1">
                    <div className={`rounded-xl ${ink} bg-card p-3 ${hardShadow} sm:p-4`}>
                        <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">Sick leave · draft</p>
                        <p className="mt-1 text-[12px] leading-relaxed text-ink sm:text-[15px]">
                            Apply for sick leave from the Leave page{' '}
                            <span className="relative inline-block">
                                <span className="text-muted">within a week</span>
                                <motion.span
                                    className="absolute left-0 top-1/2 h-[2px] bg-accent"
                                    initial={{ width: 0 }}
                                    animate={{ width: '100%' }}
                                    transition={{ delay: 1, duration: 0.4 }}
                                />
                            </span>{' '}
                            <motion.span
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 1.6 }}
                                className="font-serif text-[15px] italic text-accent sm:text-[19px]"
                            >
                                on the day you’re back
                            </motion.span>
                            , and attach a note if it’s more than two days.
                        </p>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, scale: 3, rotate: 0 }}
                        animate={{ opacity: 1, scale: 1, rotate: -12 }}
                        transition={{ delay: 2.6, type: 'spring', stiffness: 520, damping: 16 }}
                        className="absolute -bottom-8 right-2 rounded-md border-[3px] bg-card/80 border-emerald-600 px-2 py-1 font-mono text-[14px] font-medium uppercase tracking-[0.14em] text-emerald-600 sm:-bottom-7 sm:text-[20px]"
                    >
                        Approved
                    </motion.div>
                    <Sfx className="-bottom-9 left-2 sm:-bottom-11" delay={2.7} rotate={6}>
                        Stamp!
                    </Sfx>
                </div>
            </div>
        ),
    },
    {
        title: 'Step 4 · Reply',
        caption: 'Step 4 · Reply: approved answers go back to employees automatically, each ticket is closed, and none is ever answered twice.',
        duration: 6400,
        render: () => (
            <div className="flex h-full flex-col justify-center gap-3 sm:flex-row sm:items-center sm:gap-6">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
                    {queue.slice(0, 5).map((q, i) => (
                        <ResolvingTicket key={q.text} {...q} at={0.4 + i * 0.45} />
                    ))}
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-1 flex items-center gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:text-[10px]">Backlog</span>
                        <span className={`h-2.5 flex-1 overflow-hidden rounded-full ${ink} bg-card`}>
                            <motion.span className="block h-full bg-emerald-600" initial={{ width: '92%' }} animate={{ width: '8%' }} transition={{ delay: 0.6, duration: 2.6, ease: 'easeOut' }} />
                        </span>
                    </motion.div>
                </div>
                <div className="relative flex shrink-0 flex-col items-center gap-2 sm:w-[32%]">
                    <Bubble delay={3.2} tail="left" className="text-center">
                        Open tickets in, approved answers out.
                    </Bubble>
                    <Character mood="happy" className="h-20 w-20 sm:h-36 sm:w-36" />
                    <Sfx className="bottom-2 left-0 sm:bottom-4 sm:-left-4" delay={3} rotate={-10}>
                        Done!
                    </Sfx>
                </div>
            </div>
        ),
    },
];

const ResolvingTicket = ({ tag, text, at }: { tag: string; text: string; at: number }) => {
    const [resolved, setResolved] = useState(false);
    useEffect(() => {
        const id = window.setTimeout(() => setResolved(true), at * 1000);
        return () => window.clearTimeout(id);
    }, [at]);
    return <Ticket tag={tag} text={text} status={resolved ? { label: 'Resolved', tone: 'green' } : { label: 'Approved', tone: 'amber' }} />;
};

/* ------------------------------------------------------------------ */
/* The player                                                           */
/* ------------------------------------------------------------------ */

export const ComicStory = () => {
    const reduce = useReducedMotion();
    const root = useRef<HTMLDivElement>(null);
    const inView = useInView(root, { amount: 0.45 });
    const [scene, setScene] = useState(0);
    // The visitor's intent; the story only actually runs while it is on screen
    const [wantPlay, setPlaying] = useState(!reduce);
    const playing = wantPlay && inView;
    const [ended, setEnded] = useState(false);
    const [run, setRun] = useState(0); // bumps to replay a scene's animation
    const elapsed = useMotionValue(0);
    const fill = useTransform(elapsed, (e) => `${Math.min(100, (e / scenes[scene].duration) * 100)}%`);

    const go = useCallback(
        (i: number) => {
            elapsed.set(0);
            setEnded(false);
            setScene(i);
            setRun((r) => r + 1);
        },
        [elapsed],
    );

    useEffect(() => {
        if (!playing) return;
        let raf = 0;
        let last = performance.now();
        const tick = (now: number) => {
            const next = elapsed.get() + (now - last);
            last = now;
            if (next >= scenes[scene].duration) {
                if (scene < scenes.length - 1) {
                    go(scene + 1);
                } else {
                    elapsed.set(scenes[scene].duration);
                    setPlaying(false);
                    setEnded(true);
                }
                return;
            }
            elapsed.set(next);
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [playing, scene, elapsed, go]);

    const toggle = () => {
        if (ended) {
            go(0);
            setPlaying(true);
            return;
        }
        setPlaying(!playing);
    };

    const current = scenes[scene];

    return (
        <div ref={root} className="relative">
            <div className={`overflow-hidden rounded-xl ${ink} bg-paper shadow-[6px_6px_0_rgb(var(--ink))]`}>
                {/* Story progress: one segment per panel */}
                <div className="flex gap-1 border-b-2 border-ink bg-card px-3 py-2.5 sm:px-4">
                    {scenes.map((s, i) => (
                        <button
                            key={s.title}
                            type="button"
                            onClick={() => {
                                go(i);
                                setPlaying(true);
                            }}
                            aria-label={`Panel ${i + 1}: ${s.title}`}
                            className="group flex-1 py-1.5"
                        >
                            <span className="block h-1.5 overflow-hidden rounded-full bg-sunk ring-1 ring-line transition group-hover:ring-ink/40">
                                {i < scene ? (
                                    <span className="block h-full w-full bg-accent" />
                                ) : i === scene ? (
                                    <motion.span className="block h-full bg-accent" style={{ width: reduce && !playing ? '100%' : fill }} />
                                ) : null}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Stage */}
                <div className="comic-halftone relative aspect-[4/5] overflow-hidden min-[460px]:aspect-[4/3] md:aspect-[16/9]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${scene}-${run}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 flex flex-col p-4 sm:p-7"
                        >
                            {/* Panel title, as a comic caption box */}
                            <div className="mb-3 flex items-start justify-between gap-3 sm:mb-5">
                                <span className={`rounded-sm ${ink} bg-kraft/60 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-ink sm:text-[11px]`}>
                                    Panel {scene + 1} · {current.title}
                                </span>
                            </div>
                            <div className="relative min-h-0 flex-1">{current.render()}</div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Caption + controls */}
                <div className="flex flex-col gap-3 border-t-2 border-ink bg-card px-3 py-3 sm:flex-row sm:items-center sm:gap-5 sm:px-5 sm:py-4">
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={scene}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.25 }}
                            className="min-h-[2.8em] flex-1 text-[14px] leading-snug text-ink sm:text-[15px]"
                            aria-live="polite"
                        >
                            {current.caption}
                        </motion.p>
                    </AnimatePresence>
                    <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:hidden">
                            {scene + 1} / {scenes.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button type="button" onClick={() => go(Math.max(0, scene - 1))} disabled={scene === 0} className="btn-ghost h-9 w-9 !p-0 disabled:opacity-40" aria-label="Previous panel">
                                <ChevronLeft size={16} />
                            </button>
                            <button type="button" onClick={toggle} className="btn-ink h-10 w-10 !p-0" aria-label={ended ? 'Replay the story' : playing ? 'Pause' : 'Play'}>
                                {ended ? <RotateCcw size={16} /> : playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} className="ml-0.5" fill="currentColor" />}
                            </button>
                            <button
                                type="button"
                                onClick={() => go(Math.min(scenes.length - 1, scene + 1))}
                                disabled={scene === scenes.length - 1}
                                className="btn-ghost h-9 w-9 !p-0 disabled:opacity-40"
                                aria-label="Next panel"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
