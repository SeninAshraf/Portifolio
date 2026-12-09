import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLenis } from 'lenis/react';
import { ArrowUpRight, RotateCcw, SendHorizontal, Sparkles, X } from 'lucide-react';
import { answer, GREETING, SUGGESTIONS, type Answer } from '../../lib/assistant';
import { useMediaQuery } from '../../hooks/useMediaQuery';

interface Message extends Answer {
    id: number;
    from: 'bot' | 'user';
}

const STORE = 'assistant:chat';
const TEASED = 'assistant:teased';

const greeting = (): Message => ({ id: 0, from: 'bot', ...GREETING });

const load = (): Message[] => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORE) ?? 'null');
        if (Array.isArray(saved) && saved.length) return saved;
    } catch {
        /* ignore a corrupt session entry */
    }
    return [greeting()];
};

/* ---------- tiny renderer for the answer text: **bold**, paragraphs and "• " lists */

const inline = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} className="font-semibold text-ink">
                {part.slice(2, -2)}
            </strong>
        ) : (
            <Fragment key={i}>{part}</Fragment>
        ),
    );

const RichText = ({ text }: { text: string }) => {
    const blocks: ReactNode[] = [];
    text.split(/\n{2,}/).forEach((para, p) => {
        const lines = para.split('\n');
        let list: string[] = [];
        const flush = (key: string) => {
            if (!list.length) return;
            blocks.push(
                <ul key={key} className="space-y-1.5">
                    {list.map((item, i) => (
                        <li key={i} className="flex gap-2">
                            <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            <span>{inline(item)}</span>
                        </li>
                    ))}
                </ul>,
            );
            list = [];
        };
        lines.forEach((line, l) => {
            if (line.startsWith('• ')) list.push(line.slice(2));
            else {
                flush(`${p}-${l}-ul`);
                if (line.trim()) blocks.push(<p key={`${p}-${l}`}>{inline(line)}</p>);
            }
        });
        flush(`${p}-end-ul`);
    });
    return <div className="space-y-2.5">{blocks}</div>;
};

/* ---------- bits */

const Avatar = ({ size = 40 }: { size?: number }) => (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
        <img src="/senin-hero.jpg" alt="" className="h-full w-full rounded-full border-2 border-ink object-cover grayscale" />
        <span className="absolute -bottom-0.5 -right-0.5 grid h-[42%] w-[42%] place-items-center rounded-full border-2 border-ink bg-accent text-white">
            <Sparkles size={size * 0.2} strokeWidth={2.5} />
        </span>
    </span>
);

const Typing = () => (
    <div className="flex items-end gap-2" aria-label="Assistant is typing">
        <div className="flex gap-1 rounded-2xl rounded-bl-sm border-2 border-ink bg-card px-4 py-3 shadow-[3px_3px_0_rgb(var(--ink))]">
            {[0, 1, 2].map((i) => (
                <motion.span
                    key={i}
                    className="h-2 w-2 rounded-full bg-ink"
                    animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                />
            ))}
        </div>
    </div>
);

/* ---------- the widget */

/** Floating assistant that answers questions about Senin from the site's own content. */
export const ChatAssistant = () => {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>(load);
    const [draft, setDraft] = useState('');
    const [typing, setTyping] = useState(false);
    const [teaser, setTeaser] = useState(false);
    const isPhone = !useMediaQuery('(min-width: 640px)');
    const reduce = useReducedMotion();
    const lenis = useLenis();
    const listRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const launcherRef = useRef<HTMLButtonElement>(null);
    const timer = useRef<number | undefined>(undefined);

    // Keep the conversation for the visit
    useEffect(() => {
        sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-40)));
    }, [messages]);

    // A one-time nudge a few seconds after arrival
    useEffect(() => {
        if (sessionStorage.getItem(TEASED)) return;
        const show = window.setTimeout(() => {
            sessionStorage.setItem(TEASED, '1');
            setTeaser(true);
        }, 4500);
        const hide = window.setTimeout(() => setTeaser(false), 14000);
        return () => {
            window.clearTimeout(show);
            window.clearTimeout(hide);
        };
    }, []);

    // Scroll to the newest message
    useLayoutEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
    }, [messages, typing, open, reduce]);

    const close = useCallback(() => {
        setOpen(false);
        launcherRef.current?.focus();
    }, []);

    // Escape to close; on phones the sheet is full screen, so hold the page still behind it
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
        window.addEventListener('keydown', onKey);
        if (!isPhone) inputRef.current?.focus({ preventScroll: true });
        let prev = '';
        if (isPhone) {
            lenis?.stop();
            prev = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        }
        return () => {
            window.removeEventListener('keydown', onKey);
            if (isPhone) {
                lenis?.start();
                document.body.style.overflow = prev;
            }
        };
    }, [open, isPhone, lenis, close]);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const ask = (text: string) => {
        const q = text.trim();
        if (!q || typing) return;
        setDraft('');
        setTeaser(false);
        setMessages((m) => [...m, { id: Date.now(), from: 'user', text: q }]);
        setTyping(true);
        const reply = answer(q);
        const delay = reduce ? 150 : Math.min(1200, 450 + reply.text.length * 1.2);
        timer.current = window.setTimeout(() => {
            setMessages((m) => [...m, { id: Date.now() + 1, from: 'bot', ...reply }]);
            setTyping(false);
        }, delay);
    };

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        ask(draft);
    };

    const reset = () => {
        window.clearTimeout(timer.current);
        setTyping(false);
        setMessages([greeting()]);
    };

    // Section links scroll the page; on phones the sheet steps aside first
    const followLink = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
        if (!href.startsWith('#')) return;
        e.preventDefault();
        const target = document.querySelector<HTMLElement>(href);
        if (!target) return;
        if (isPhone) setOpen(false);
        const go = () => (lenis ? lenis.scrollTo(target, { offset: -24 }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
        if (isPhone) window.setTimeout(go, 280);
        else go();
    };

    const last = messages[messages.length - 1];
    const chips = !typing && last?.from === 'bot' ? (last.next ?? (messages.length > 1 ? undefined : SUGGESTIONS)) : undefined;

    return (
        <>
            {/* Launcher */}
            <div className="fixed bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.25rem)] right-3 z-[55] flex items-end gap-3 sm:right-6 md:bottom-6">
                <AnimatePresence>
                    {teaser && !open && (
                        <motion.button
                            type="button"
                            onClick={() => {
                                setTeaser(false);
                                setOpen(true);
                            }}
                            initial={{ opacity: 0, y: 8, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                            className="relative mb-2 max-w-[13rem] rounded-2xl rounded-br-sm border-2 border-ink bg-card px-3.5 py-2.5 text-left text-[13.5px] leading-snug text-ink shadow-[3px_3px_0_rgb(var(--ink))]"
                        >
                            <span className="font-semibold">Hi! 👋</span> Ask me anything about Senin — skills, projects, how to hire him.
                        </motion.button>
                    )}
                </AnimatePresence>

                <motion.button
                    ref={launcherRef}
                    type="button"
                    onClick={() => (open ? close() : setOpen(true))}
                    aria-expanded={open}
                    aria-controls="assistant-panel"
                    aria-label={open ? 'Close the assistant' : 'Ask Senin’s assistant'}
                    whileHover={{ y: -3, rotate: -4 }}
                    whileTap={{ scale: 0.92 }}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.8 }}
                    className={`group relative grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-ink text-paper shadow-[4px_4px_0_rgb(var(--accent))] ${
                        open && isPhone ? 'hidden' : ''
                    }`}
                >
                    {!open && !reduce && (
                        <span aria-hidden className="absolute inset-0 animate-ping rounded-full border-2 border-accent opacity-40 [animation-duration:2.4s]" />
                    )}
                    <AnimatePresence mode="wait" initial={false}>
                        {open ? (
                            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                                <X size={22} />
                            </motion.span>
                        ) : (
                            <motion.span key="face" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                                <Avatar size={44} />
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-ink px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-paper opacity-0 transition-opacity group-hover:opacity-100 md:block">
                        {open ? 'Close' : 'Ask about me'}
                    </span>
                </motion.button>
            </div>

            {/* Panel */}
            <AnimatePresence>
                {open && (
                    <motion.section
                        id="assistant-panel"
                        role="dialog"
                        aria-modal={isPhone ? 'true' : undefined}
                        aria-label="Senin’s assistant"
                        initial={isPhone ? { y: '100%' } : { opacity: 0, y: 24, scale: 0.94 }}
                        animate={isPhone ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                        exit={isPhone ? { y: '100%' } : { opacity: 0, y: 24, scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        style={{ transformOrigin: 'bottom right' }}
                        className="fixed inset-0 z-[65] flex flex-col overflow-hidden bg-paper sm:inset-auto sm:bottom-[9.75rem] sm:right-6 sm:h-[min(640px,calc(100dvh-12rem))] md:h-[min(640px,calc(100dvh-11rem))] sm:w-[400px] sm:rounded-[22px] sm:border-2 sm:border-ink sm:shadow-[6px_6px_0_rgb(var(--ink))] md:bottom-24"
                    >
                        {/* Header */}
                        <header className="comic-halftone relative flex items-center gap-3 border-b-2 border-ink px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                            <Avatar size={44} />
                            <div className="min-w-0 flex-1">
                                <p className="font-serif text-[1.45rem] leading-none text-ink">Ask about Senin</p>
                                <p className="mt-1 flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                                    </span>
                                    Online · replies instantly
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={reset}
                                aria-label="Start a new chat"
                                title="New chat"
                                className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-card text-ink transition hover:-rotate-45 hover:bg-sunk"
                            >
                                <RotateCcw size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Close the assistant"
                                className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-ink text-paper transition hover:bg-accent hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </header>

                        {/* Messages */}
                        <div ref={listRef} data-lenis-prevent aria-live="polite" className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5">
                            {messages.map((m) => (
                                <motion.div
                                    key={m.id}
                                    initial={reduce ? false : { opacity: 0, y: 10, scale: 0.97 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                    className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    {m.from === 'user' ? (
                                        <p className="max-w-[82%] rounded-2xl rounded-br-sm border-2 border-ink bg-accent px-3.5 py-2.5 text-[14.5px] leading-snug text-white shadow-[3px_3px_0_rgb(var(--ink))]">
                                            {m.text}
                                        </p>
                                    ) : (
                                        <div className="max-w-[92%]">
                                            <div className="rounded-2xl rounded-bl-sm border-2 border-ink bg-card px-4 py-3 text-[14.5px] leading-relaxed text-body shadow-[3px_3px_0_rgb(var(--ink))]">
                                                <RichText text={m.text} />
                                            </div>
                                            {m.links && m.links.length > 0 && (
                                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                                    {m.links.map((l) => {
                                                        const external = !l.href.startsWith('#');
                                                        return (
                                                            <a
                                                                key={l.href + l.label}
                                                                href={l.href}
                                                                onClick={(e) => followLink(e, l.href)}
                                                                {...(external && !l.href.startsWith('mailto:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                                                                className="inline-flex items-center gap-1 rounded-full border border-ink/70 bg-paper px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-white"
                                                            >
                                                                {l.label}
                                                                <ArrowUpRight size={11} className={external ? '' : 'rotate-90'} />
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                            {typing && <Typing />}

                            {chips && (
                                <motion.div
                                    initial={reduce ? false : { opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.15 }}
                                    className="flex flex-wrap gap-1.5 pt-1"
                                >
                                    {chips.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => ask(s)}
                                            className="rounded-full border-2 border-dashed border-ink/40 bg-transparent px-3 py-1.5 text-left text-[13px] text-ink transition hover:-translate-y-0.5 hover:border-solid hover:border-ink hover:bg-card"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t-2 border-ink bg-card px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
                            <label htmlFor="assistant-input" className="sr-only">
                                Ask a question about Senin
                            </label>
                            <input
                                ref={inputRef}
                                id="assistant-input"
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                placeholder="Ask about skills, projects, experience…"
                                autoComplete="off"
                                enterKeyHint="send"
                                maxLength={300}
                                className="min-w-0 flex-1 rounded-full border-2 border-ink bg-paper px-4 py-2.5 text-[16px] text-ink placeholder:text-faint focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-[14.5px]"
                            />
                            <button
                                type="submit"
                                disabled={!draft.trim() || typing}
                                aria-label="Send"
                                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-accent text-white shadow-[2px_2px_0_rgb(var(--ink))] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:bg-sunk disabled:text-faint"
                            >
                                <SendHorizontal size={18} />
                            </button>
                        </form>
                    </motion.section>
                )}
            </AnimatePresence>
        </>
    );
};
