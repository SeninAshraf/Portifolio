/**
 * The portfolio assistant's "brain".
 *
 * It answers only from the same data files the page renders (src/data/*), so whatever
 * the site says, the assistant says — edit a section's data and the bot learns it too.
 * Everything runs in the browser: no API key, no server, nothing a visitor types leaves the page.
 */
import { facts, pillars } from '../data/about';
import { achievements } from '../data/achievements';
import { guardrails, skills as caseSkills, stack as caseStack, stages, story } from '../data/caseStudy';
import { EMAIL, socials } from '../data/contact';
import { timeline } from '../data/experience';
import { posts } from '../data/posts';
import { programs } from '../data/programs';
import { projects } from '../data/projects';
import { community, honors, skillCategories, technologyCount } from '../data/skills';
import { RESUME_PDF } from './resume';

export interface AnswerLink {
    label: string;
    href: string;
}

export interface Answer {
    /** Light markdown: **bold**, line breaks, and lines starting with "• " render as a list. */
    text: string;
    links?: AnswerLink[];
    /** Follow-up questions offered as chips. */
    next?: string[];
}

/* ------------------------------------------------------------------ helpers */

const normalise = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9+#.\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

const STOP = new Set(
    'a an the is are was were be been do does did you your yours he his him she her they them their senin ashraf me my i we our of to in on at for with and or about what whats which who whom how when where why can could would should will tell know any some has have had this that these those there it its please give show list more much many from by as into than then also'.split(
        ' ',
    ),
);

const tokens = (s: string) => normalise(s).split(' ').filter((w) => w && !STOP.has(w));

/** Phrases match anywhere; short words must be whole words (so "hi" doesn't match "his"); longer ones match as stems. */
const has = (q: string, ...words: string[]) =>
    words.some((w) => {
        if (w.includes(' ')) return q.includes(w);
        const esc = w.replace(/[.+#]/g, '\\$&');
        return new RegExp(w.length <= 3 ? `\\b${esc}\\b` : `\\b${esc}`).test(q);
    });

const bullets = (items: string[]) => items.map((i) => `• ${i}`).join('\n');

const fact = (key: string) => facts.find(([k]) => k === key)?.[1] ?? '';

const current = timeline.filter((t) => t.current).sort((a, b) => Number(a.kind === 'Learning') - Number(b.kind === 'Learning'));
const job = timeline.find((t) => t.id === 'metadesign-engineer');
const internship = timeline.find((t) => t.id === 'metadesign-intern');
const learning = timeline.find((t) => t.id === 'agentic-ai');
const degree = timeline.find((t) => t.kind === 'Education');
const linkedin = socials.find((s) => s.label === 'LinkedIn')!;
const github = socials.find((s) => s.label === 'GitHub')!;

/** Every technology mentioned anywhere on the site, with where it shows up. */
const techIndex = (() => {
    const map = new Map<string, { label: string; where: Set<string> }>();
    const add = (tech: string, where: string) => {
        const key = normalise(tech);
        if (!map.has(key)) map.set(key, { label: tech, where: new Set() });
        map.get(key)!.where.add(where);
    };
    skillCategories.forEach((c) => c.skills.forEach((s) => add(s, `his ${c.title} stack`)));
    projects.forEach((p) => [p.language, ...(p.tags ?? [])].forEach((t) => t && add(t, `the ${p.name} project`)));
    caseStack.forEach((s) => add(s, 'the HR-question automation case study'));
    return map;
})();

const ALIASES: Record<string, string[]> = {
    react: ['react 19', 'react'],
    typescript: ['typescript', 'ts'],
    javascript: ['javascript (es6+)', 'javascript', 'js'],
    tailwind: ['tailwindcss'],
    yolo: ['yolov8', 'yolo'],
    opencv: ['opencv'],
    python: ['python'],
    fastapi: ['fastapi'],
    node: ['node.js'],
    sql: ['postgresql / sqlite'],
    postgres: ['postgresql / sqlite'],
    sqlite: ['postgresql / sqlite'],
    git: ['git / github versioning'],
    linux: ['linux & shell scripting'],
    pytorch: ['pytorch'],
    tensorflow: ['tensorflow'],
    sklearn: ['scikit learn'],
    'power automate': ['power automate desktop', 'power automate cloud flows'],
    sharepoint: ['sharepoint'],
    excel: ['excel'],
    rag: ['rag'],
    nlp: ['bilingual nlp'],
    'prompt engineering': ['prompt engineering'],
    'next.js': ['next.js'],
    nextjs: ['next.js'],
};

const findTech = (q: string) => {
    const hits: { name: string; where: string[] }[] = [];
    const seen = new Set<string>();
    const push = (key: string) => {
        const entry = techIndex.get(key);
        if (entry && !seen.has(key)) {
            seen.add(key);
            hits.push({ name: entry.label, where: [...entry.where] });
        }
    };
    for (const [alias, keys] of Object.entries(ALIASES)) if (has(q, alias)) keys.forEach((k) => push(normalise(k)));
    for (const key of techIndex.keys()) if (key.length > 3 && q.includes(key)) push(key);
    // Drop near-duplicates such as "React" next to "React 19"
    // and merge where they appear.
    return hits.filter((h, i) => {
        const n = normalise(h.name);
        const keeper = hits.find((o, j) => j !== i && normalise(o.name) !== n && normalise(o.name).startsWith(n.split(' ')[0]) && (j < i || normalise(o.name).length > n.length));
        if (keeper) keeper.where = [...new Set([...keeper.where, ...h.where])];
        return !keeper;
    });
};

const projectByName = (q: string) =>
    projects.find((p) => {
        const name = normalise(p.name.replace(/[-_]/g, ' '));
        const first = name.split(' ')[0];
        return q.includes(name) || (first.length > 4 && has(q, first)) || (p.name === 'GenArchAI' && has(q, 'genarch'));
    });

const projectAnswer = (p: (typeof projects)[number]): Answer => ({
    text: `**${p.name}** — ${p.tagline}.\n\n${p.description}\n\nBuilt with ${[p.language, ...(p.tags ?? [])].filter(Boolean).join(', ')}.`,
    links: [
        { label: 'View on GitHub', href: p.url },
        { label: 'See all projects', href: '#work' },
    ],
    next: ['What other projects has he built?', 'What is his tech stack?'],
});

/* ------------------------------------------------------------------ intents */

interface Intent {
    id: string;
    /** Phrases or word stems; any match counts. Longer phrases score higher. */
    match: string[];
    answer: (q: string) => Answer;
}

const intents: Intent[] = [
    {
        id: 'greeting',
        match: ['hi', 'hello', 'hey', 'hai', 'hola', 'good morning', 'good evening', 'yo', 'namaste', 'salam'],
        answer: () => ({
            text: "Hi! 👋 I'm Senin's portfolio assistant. Ask me anything about his work, skills, experience or how to reach him.",
            next: ['Who is Senin?', 'Where does he work?', 'Show his projects'],
        }),
    },
    {
        id: 'about',
        match: ['who is', 'who are', 'about him', 'about senin', 'introduce', 'summary', 'yourself', 'background', 'profile', 'tell me about'],
        answer: () => ({
            text: `**Senin Ashraf** is an AI & Data Science engineer from ${fact('Based in')}.\n\n${job ? `He's currently a ${job.title} at Metadesign Software Solutions, building an Android app for restaurant payments.` : ''} He works across computer vision, conversational AI and full-stack products, holds a ${fact('Degree')} (${fact('Grade')}), has two hackathon podium finishes and has mentored 100+ students.`,
            links: [{ label: 'Read the About section', href: '#about' }],
            next: ['What are his skills?', 'Where does he work?', 'How can I contact him?'],
        }),
    },
    {
        id: 'job',
        match: ['where does he work', 'work now', 'works at', 'work', 'working', 'job', 'employ', 'company', 'current', 'role', 'position', 'metadesign', 'doing now', 'occupation', 'designation'],
        answer: () => ({
            text: `Right now:\n${bullets(
                current.map((t) => `**${t.title}** — ${t.org}${t.kind === 'Learning' ? ' (learning)' : ''}. ${t.summary}`),
            )}${internship ? `\n\nBefore that he was a ${internship.title} at Metadesign (${internship.when.join(' – ')}).` : ''}`,
            links: [{ label: 'See the experience timeline', href: '#experience' }],
            next: ['What did he do in his internship?', 'What is he learning now?'],
        }),
    },
    {
        id: 'internship',
        match: ['intern', 'movie', 'booking system', 'past experience', 'previous'],
        answer: () => {
            const p = internship?.project;
            return {
                text: internship
                    ? `**${internship.title}**, ${internship.org} (${internship.when.join(' – ')}).\n\n${internship.summary}${
                          p ? `\n\nKey project — **${p.title}**:\n${bullets(p.points)}` : ''
                      }`
                    : 'Details of his internship are in the Experience section.',
                links: [{ label: 'Open Experience', href: '#experience' }],
                next: ['Where does he work now?', 'What are his skills?'],
            };
        },
    },
    {
        id: 'experience',
        match: ['experience', 'career', 'timeline', 'history', 'years', 'worked'],
        answer: () => ({
            text: `His journey, newest first:\n${bullets(timeline.map((t) => `**${t.title}** · ${t.org} (${t.when.filter(Boolean).join(' – ')})`))}`,
            links: [{ label: 'See the timeline', href: '#experience' }],
            next: ['What did he do in his internship?', 'What is he learning now?'],
        }),
    },
    {
        id: 'learning',
        match: ['learning', 'agentic', 'course', 'studying now', 'deeplearning', 'upskill'],
        answer: () => ({
            text: `He's learning **${learning?.title ?? 'Agentic AI'}** with ${learning?.org ?? 'DeepLearning.AI'}: ${learning?.summary ?? ''}\n\nHe has already applied it in a real project — an AI automation that drafts answers to employees' HR questions.`,
            links: [{ label: 'See the case study', href: '#automation' }],
            next: ['Explain the AI automation case study', 'What skills did he learn from it?'],
        }),
    },
    {
        id: 'education',
        match: ['education', 'degree', 'college', 'university', 'study', 'studied', 'b.tech', 'btech', 'cgpa', 'gpa', 'grade', 'marks', 'graduat', 'qualification', 'ktu', 'mesce'],
        answer: () => ({
            text: `**${degree?.title ?? fact('Degree')}** — ${degree?.org ?? fact('College')} (${degree?.when.join(' – ')}).\n\nGraduated with **${fact('Grade')}** from APJ Abdul Kalam Technological University. ${degree?.summary ?? ''}`,
            links: [{ label: 'See honors', href: '#achievements' }],
            next: ['What hackathons has he won?', 'What are his skills?'],
        }),
    },
    {
        id: 'case',
        match: ['case study', 'automation', 'power automate', 'hr', 'ticket', 'helpdesk', 'leave', 'wfh', 'work from home', 'rpa', 'human in the loop', 'comic'],
        answer: () => ({
            text: `**An AI that helps answer HR questions** — an agentic AI automation he built with Power Automate.\n\n${story
                .map((s) => `**${s.label}:** ${s.body}`)
                .join('\n\n')}\n\nHow it works:\n${bullets(stages.map((s) => `${s.name} — ${s.what}`))}\n\nSafety: ${guardrails.map((g) => g.title.toLowerCase()).join('; ')}.`,
            links: [{ label: 'Watch the comic', href: '#automation' }],
            next: ['What skills did he learn from it?', 'What tools did he use?'],
        }),
    },
    {
        id: 'case-skills',
        match: ['skills did he learn', 'learned from', 'learnt', 'gained', 'takeaway'],
        answer: () => ({
            text: `From the HR-question automation he gained:\n${bullets(caseSkills.map((s) => `**${s.skill}** — ${s.plain}`))}`,
            links: [{ label: 'Open the case study', href: '#automation' }],
            next: ['What tools did he use?', 'What is his tech stack?'],
        }),
    },
    {
        id: 'tools',
        match: ['tools did he use', 'built with', 'tools used'],
        answer: () => ({
            text: `The automation was built with ${caseStack.join(', ')}.`,
            links: [{ label: 'Open the case study', href: '#automation' }],
        }),
    },
    {
        id: 'skills',
        match: ['skill', 'stack', 'tech', 'technolog', 'language', 'framework', 'tool', 'expert', 'strength', 'good at', 'proficien', 'abilit'],
        answer: () => ({
            text: `${technologyCount}+ technologies across:\n${bullets(skillCategories.map((c) => `**${c.title}:** ${c.skills.join(', ')}`))}\n\nPlus agentic AI and process automation with Power Automate.`,
            links: [
                { label: 'See the stack', href: '#skills' },
                { label: 'Agentic AI case study', href: '#automation' },
            ],
            next: ['Does he know React?', 'Show his projects', 'What does he focus on?'],
        }),
    },
    {
        id: 'focus',
        match: ['focus', 'specializ', 'speciali', 'interest', 'expertise', 'area', 'domain', 'computer vision', 'nlp', 'machine learning', 'deep learning'],
        answer: () => ({
            text: `What he works on:\n${bullets(pillars.map((p) => `**${p.title}** — ${p.text}`))}`,
            links: [{ label: 'Read more', href: '#about' }],
            next: ['Show his projects', 'What are his skills?'],
        }),
    },
    {
        id: 'projects',
        match: ['project', 'portfolio', 'built', 'build', 'made', 'github repo', 'repositor', 'app', 'work samples', 'showcase'],
        answer: () => ({
            text: `${projects.length} open-source projects:\n${bullets(projects.map((p) => `**${p.name}** — ${p.tagline}`))}\n\nAsk me about any one of them for details.`,
            links: [
                { label: 'Browse projects', href: '#work' },
                { label: 'GitHub profile', href: github.href },
            ],
            next: ['Tell me about Mentora', 'Tell me about the attendance system'],
        }),
    },
    {
        id: 'achievements',
        match: ['achievement', 'award', 'hackathon', 'prize', 'won', 'win', 'honor', 'honour', 'competition', 'medal', 'kotech', 'matrix', 'accomplish'],
        answer: () => ({
            text: `Honors:\n${bullets(achievements.map((a) => `**${a.title}** — ${a.award} (${a.prize}). ${a.description}`))}`,
            links: [{ label: 'See honors', href: '#achievements' }],
            next: ['What workshops has he run?', 'Show his projects'],
        }),
    },
    {
        id: 'workshops',
        match: ['workshop', 'mentor', 'teach', 'session', 'arcane', 'prompt to code', 'beyond code', 'community', 'speaker', 'talk', 'event', 'students'],
        answer: () => ({
            text: `He has mentored **100+ students** through:\n${bullets(programs.map((p) => `**${p.title}** (${p.organization}, ${p.date}) — ${p.subtitle}`))}`,
            links: [{ label: 'See workshops', href: '#programs' }],
            next: ['What hackathons has he won?', 'Who is Senin?'],
        }),
    },
    {
        id: 'research',
        match: ['research', 'paper', 'publication', 'publish', 'linkedin post', 'posts', 'article'],
        answer: () => ({
            text: `Highlights he's shared on LinkedIn:\n${bullets(posts.map((p) => `**${p.title}** — ${p.content.replace(/[^\x20-\x7EÀ-ɏ₹]/g, '').trim()}`))}`,
            links: [
                { label: 'See the posts', href: '#linkedin-updates' },
                { label: 'LinkedIn profile', href: linkedin.href },
            ],
        }),
    },
    {
        id: 'contact',
        match: ['contact', 'email', 'mail', 'reach', 'connect', 'message him', 'get in touch', 'talk to him', 'phone', 'number', 'call', 'whatsapp', 'social', 'linkedin', 'github', 'instagram'],
        answer: (q) => ({
            text: `${has(q, 'phone', 'number', 'call', 'whatsapp') ? "His phone number isn't on the site — email is the quickest way to reach him.\n\n" : ''}📧 **${EMAIL}**\n${bullets(socials.map((s) => `${s.label}: ${s.handle}`))}`,
            links: [{ label: 'Send an email', href: `mailto:${EMAIL}` }, ...socials.map((s) => ({ label: s.label, href: s.href })), { label: 'Contact form', href: '#contact' }],
        }),
    },
    {
        id: 'hire',
        match: ['hire', 'hiring', 'available', 'availability', 'open to', 'opportunit', 'freelance', 'job offer', 'recruit', 'collaborat', 'relocat', 'remote'],
        answer: () => ({
            text: `Yes — Senin is **open to opportunities and collaborations**. He's currently a ${job?.title ?? 'Software Engineer'} at Metadesign and is happy to talk about AI, computer vision or full-stack roles.\n\nThe best way to start is an email to **${EMAIL}**.`,
            links: [
                { label: 'Email him', href: `mailto:${EMAIL}` },
                { label: 'Contact section', href: '#contact' },
            ],
            next: ['Can I see his résumé?', 'What are his skills?'],
        }),
    },
    {
        id: 'resume',
        match: ['resume', 'cv', 'curriculum'],
        answer: () =>
            RESUME_PDF
                ? { text: 'Here is his résumé.', links: [{ label: 'Open résumé', href: RESUME_PDF }] }
                : {
                      text: `He's updating his résumé right now. Email **${EMAIL}** and he'll send you the latest copy.`,
                      links: [{ label: 'Ask for the résumé', href: `mailto:${EMAIL}?subject=${encodeURIComponent('Résumé request')}` }],
                  },
    },
    {
        id: 'location',
        match: ['where is he', 'where does he live', 'location', 'live', 'based', 'city', 'country', 'kerala', 'india', 'place', 'hometown'],
        answer: () => ({
            text: `He's based in **${fact('Based in')}**. His current company, Metadesign Software Solutions, is in Pune, India.`,
            next: ['Is he open to opportunities?', 'How can I contact him?'],
        }),
    },
    {
        id: 'languages',
        match: ['malayalam', 'english', 'speak', 'spoken'],
        answer: () => ({
            text: 'He speaks **Malayalam and English** — and has built conversational AI (Mentora) that switches between the two.',
            next: ['Tell me about Mentora'],
        }),
    },
    {
        id: 'thanks',
        match: ['thank', 'thanks', 'thx', 'great', 'awesome', 'cool', 'nice', 'ok', 'okay', 'perfect'],
        answer: () => ({ text: 'Happy to help! Anything else you would like to know about Senin?', next: ['How can I contact him?', 'Show his projects'] }),
    },
    {
        id: 'bot',
        match: ['are you ai', 'are you a bot', 'are you real', 'who made you', 'how do you work', 'chatgpt'],
        answer: () => ({
            text: "I'm a small assistant built into this portfolio. I answer only from what's on this site, so my answers always match it. For anything else, Senin is one email away.",
            next: ['How can I contact him?'],
        }),
    },
];

/* ------------------------------------------------------------------ retrieval fallback */

interface Doc {
    title: string;
    body: string;
    href: string;
}

const docs: Doc[] = [
    ...timeline.map((t) => ({ title: `${t.title} — ${t.org}`, body: [t.summary, ...(t.project?.points ?? []), ...(t.stack ?? [])].join(' '), href: '#experience' })),
    ...projects.map((p) => ({ title: p.name, body: `${p.tagline}. ${p.description} ${(p.tags ?? []).join(' ')}`, href: '#work' })),
    ...achievements.map((a) => ({ title: a.title, body: `${a.award}, ${a.prize}. ${a.description}`, href: '#achievements' })),
    ...programs.map((p) => ({ title: p.title, body: `${p.subtitle}. ${p.description} ${p.keyTakeaways.join(' ')}`, href: '#programs' })),
    ...pillars.map((p) => ({ title: p.title, body: p.text, href: '#about' })),
    ...caseSkills.map((s) => ({ title: s.skill, body: s.plain, href: '#automation' })),
    ...story.map((s) => ({ title: s.label, body: s.body, href: '#automation' })),
    ...honors.map((h) => ({ title: h.title, body: `${h.meta} ${h.detail}`, href: '#skills' })),
    ...community.map((c) => ({ title: c.title, body: `${c.meta} ${c.detail}`, href: '#programs' })),
];

const sectionName: Record<string, string> = {
    '#experience': 'Experience',
    '#work': 'Projects',
    '#achievements': 'Honors',
    '#programs': 'Workshops',
    '#about': 'About',
    '#automation': 'Case study',
    '#skills': 'Track record',
};

const search = (q: string): Answer | null => {
    const words = tokens(q).filter((w) => w.length > 2);
    if (!words.length) return null;
    const scored = docs
        .map((d) => {
            const hay = normalise(`${d.title} ${d.title} ${d.body}`);
            const score = words.reduce((s, w) => s + (hay.includes(w) ? (w.length > 5 ? 2 : 1) : 0), 0);
            return { d, score };
        })
        .filter((x) => x.score >= Math.max(2, Math.ceil(words.length * 0.5)))
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);
    if (!scored.length) return null;
    return {
        text: `Here's what I found:\n\n${scored.map(({ d }) => `**${d.title}** — ${d.body}`).join('\n\n')}`,
        links: [...new Set(scored.map(({ d }) => d.href))].map((href) => ({ label: `Open ${sectionName[href] ?? 'section'}`, href })),
    };
};

/* ------------------------------------------------------------------ public API */

export const SUGGESTIONS = [
    'Who is Senin?',
    'Where does he work?',
    'What are his skills?',
    'Show his projects',
    'Explain the AI automation case study',
    'Is he open to opportunities?',
];

export const GREETING: Answer = {
    text: "Hi, I'm Senin's assistant 👋\nAsk me about his experience, skills, projects or how to get in touch — I answer straight from this site.",
    next: SUGGESTIONS.slice(0, 4),
};

export const answer = (input: string): Answer => {
    const q = normalise(input);
    if (!q) return GREETING;

    // 1. A specific project by name
    const project = projectByName(q);
    if (project) return projectAnswer(project);

    // 2. "Does he know X?" style questions about a technology
    const tech = findTech(q);
    const asksSkill = has(q, 'know', 'use', 'used', 'experience with', 'familiar', 'work with', 'worked with', 'good at', 'skilled', 'can he', 'does he');
    if (tech.length && (asksSkill || tokens(q).length <= 3)) {
        const names = tech.slice(0, 4).map((t) => `**${t.name}**`);
        const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
        const where = [...new Set(tech.flatMap((t) => t.where))].slice(0, 4);
        return {
            text: `Yes — ${list} ${names.length > 1 ? 'are' : 'is'} part of his toolkit. ${names.length > 1 ? 'They show' : 'It shows'} up in ${where.join(', ')}.`,
            links: [
                { label: 'See the stack', href: '#skills' },
                { label: 'See projects', href: '#work' },
            ],
            next: ['What are his skills?', 'Show his projects'],
        };
    }

    // 3. Best-scoring intent (longer, more specific phrases win)
    let best: { intent: Intent; score: number } | null = null;
    for (const intent of intents) {
        let score = 0;
        for (const m of intent.match) if (has(q, m)) score += m.includes(' ') ? 3 + m.split(' ').length : m.length > 4 ? 2 : 1;
        // Short greetings/thanks only count when the message is short
        if ((intent.id === 'greeting' || intent.id === 'thanks') && q.split(' ').length > 4) score = 0;
        if (score && (!best || score > best.score)) best = { intent, score };
    }
    if (best) return best.intent.answer(q);

    // 4. Search everything on the page
    const found = search(q);
    if (found) return found;

    return {
        text: `I couldn't find that on the site. Senin can answer it himself — drop him a line at **${EMAIL}**.`,
        links: [{ label: 'Email Senin', href: `mailto:${EMAIL}` }],
        next: SUGGESTIONS.slice(0, 3),
    };
};
