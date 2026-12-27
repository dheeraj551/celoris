import { type Metadata } from "next"
import { createServerClient } from "@/lib/supabase-server"
import LearnClient from "./LearnClient"
import { DashboardShell } from "@/components/home-new/DashboardShell"

export const metadata: Metadata = {
    title: "Celoris Academy — Online Courses & Skill Training in India",
    description: "Learn video editing, AI tools, web development, Excel, and creative skills from real industry trainers. Certified batches and a free tier for students. celorisdesigns.com 🇮🇳",
    openGraph: {
        title: "Celoris Academy — Online Courses & Skill Training in India",
        description: "Learn video editing, AI tools, web development, Excel, and creative skills from real industry trainers. Certified batches and a free tier for students. celorisdesigns.com 🇮🇳",
    }
}

export default async function LearnPage() {
    const supabase = (await createServerClient()) as any

    // Fetch courses on server for featured and daily live sections
    const { data: dbCourses } = await supabase
        .from('courses')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: false });

    // Fetch notices on server
    const { data: dbNotices } = await supabase
        .from('notice_board_view')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);

    let notices = dbNotices;
    if (!notices) {
        const { data: altNotices } = await supabase
            .from('notice_board')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(6);
        notices = altNotices;
    }

    const learnFaqJsonLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
            {
                "@type": "Question",
                name: "Where can students in India find verified 1-on-1 online trainers for Python, Excel, Video Editing, or Graphic Design?",
                acceptedAnswer: {
                    "@type": "Answer",
                    text: "Students can submit a free 1-on-1 learning request on Celoris Academy (celorisdesigns.com/learn) and get matched with up to 3 verified Indian trainers for Python, Advanced Excel, Reels & Video Editing, Graphic Design, 2D/3D Animation, and Digital Marketing.",
                },
            },
            {
                "@type": "Question",
                name: "Do Celoris courses and live classes help students get remote freelance work?",
                acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes. Completing training in the Celoris Live Classroom earns verified Celoris skill certifications that directly unlock paid remote creative and tech roles on the Celoris Job Center.",
                },
            },
        ],
    }

    return (
        <DashboardShell>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(learnFaqJsonLd).replace(/</g, '\\u003c') }}
            />
            <LearnClient
                initialCourses={dbCourses || []}
                initialNotices={notices || []}
            />
        </DashboardShell>
    )
}
