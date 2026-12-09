import { Award, Medal, Trophy } from 'lucide-react';

export const achievements = [
    {
        title: "Kotech Hackathon 2025",
        subtitle: "Kottakkal Municipality Innovation Challenge",
        award: "3rd Prize",
        prize: "₹10,000 cash prize",
        description: "A high-intensity municipal hackathon building civic and automation technology. The jury recognised our algorithmic efficiency and scalable architecture.",
        image: "/images/achievements/kottakkal_hackathon.jpg",
        icon: Trophy,
        year: "2025",
        tilt: -2.5,
        tape: 'amber' as const,
    },
    {
        title: "Matrix Hackathon",
        subtitle: "Dept. of Computer Science & Engineering, MESCE",
        award: "2nd Prize",
        prize: "Silver medal & merit certificate",
        description: "A 30-hour hackathon testing real-time problem solving, prototype engineering and rapid AI model deployment against top engineering teams.",
        image: "/images/achievements/matrix_hackathon.jpg",
        icon: Medal,
        year: "2024",
        tilt: 1.8,
        tape: 'slate' as const,
    },
    {
        title: "Academic Distinction",
        subtitle: "APJ Abdul Kalam Technological University",
        award: "First Class with Distinction",
        prize: "8.22 CGPA",
        description: "B.Tech in Artificial Intelligence & Data Science — deep theoretical grounding alongside hands-on systems engineering.",
        image: "/university.jpeg",
        icon: Award,
        year: "MESCE",
        tilt: -1.2,
        tape: 'accent' as const,
    }
];
