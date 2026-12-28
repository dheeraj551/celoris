import { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  ShieldCheck,
  Users,
  MessageCircle,
} from 'lucide-react';

export const metadata: Metadata = {
  title:
    '0% Commission Online Tutoring in India (2026): How Independent Trainers Keep 100% of Their Fees | Celoris',
  description:
    'Learn how independent Indian tutors and trainers teach Python, Excel, Video Editing, Graphic Design, and Digital Marketing online with 0% commission, organic student inquiries capped at 3 trainers, and flat ₹100/hr Live Classrooms.',
  keywords: [
    '0 percent commission online tutoring India',
    'keep 100 percent teaching fees India',
    'organic student inquiries for trainers India',
    'teach Python Excel online India 2026',
    'independent online tutor platform India',
    'live 1 on 1 teaching classroom India',
    'Celoris Teach',
  ],
  alternates: {
    canonical: 'https://celorisdesigns.com/blog/zero-commission-online-tutoring-india-2026',
  },
  openGraph: {
    title:
      '0% Commission Online Tutoring in India (2026): How Independent Trainers Keep 100% of Their Fees',
    description:
      'Zero commission cuts, strictly max 3 trainers per organic student inquiry, ₹0 to apply, and flat ₹100/hr HD Live Classroom credits only when booked.',
    url: 'https://celorisdesigns.com/blog/zero-commission-online-tutoring-india-2026',
    siteName: 'Celoris',
    locale: 'en_IN',
    images: [
      {
        url: 'https://celorisdesigns.com/teach.jpg',
        width: 1200,
        height: 675,
        alt: '0% Commission Online Tutoring in India 2026 Guide on Celoris',
      },
    ],
    type: 'article',
    publishedTime: '2026-12-28T09:15:00Z',
    authors: ['Celoris Educator Network Desk'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '0% Commission Online Tutoring in India (2026) — Keep 100% of Your Fees',
    description:
      'Apply free to organic student inquiries capped at 3 trainers. Pay only ₹100/hr for Live Classrooms once booked.',
    images: ['https://celorisdesigns.com/teach.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://celorisdesigns.com' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://celorisdesigns.com/blog' },
        {
          '@type': 'ListItem',
          position: 3,
          name: '0% Commission Online Tutoring in India (2026)',
          item: 'https://celorisdesigns.com/blog/zero-commission-online-tutoring-india-2026',
        },
      ],
    },
    {
      '@type': 'Article',
      headline:
        '0% Commission Online Tutoring in India (2026): How Independent Trainers Keep 100% of Their Fees',
      description:
        'A transparent guide for independent Indian trainers and tutors on claiming organic 1-on-1 student inquiries with 0% commission and strictly capped trainer slots.',
      image: 'https://celorisdesigns.com/teach.jpg',
      datePublished: '2026-12-28T09:15:00Z',
      dateModified: '2026-12-28T09:15:00Z',
      author: {
        '@type': 'Organization',
        name: 'Celoris Designs LLP',
        url: 'https://celorisdesigns.com',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Celoris Designs LLP',
        logo: { '@type': 'ImageObject', url: 'https://celorisdesigns.com/celoris-logo.png' },
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Which online tutoring platform in India charges 0% commission on teaching fees?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Celoris (celorisdesigns.com/teach) charges 0% commission on trainer fees — trainers set their own pricing and keep 100% of what students pay. Applying to organic student inquiries is ₹0, and trainers only pay a flat ₹100/hour infrastructure credit for the built-in Celoris Live Classroom after a student confirms a class.',
          },
        },
        {
          '@type': 'Question',
          name: 'How many trainers can apply to a single student inquiry on Celoris?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Every organic student inquiry on Celoris is strictly capped at 3 trainers (0/3 to 3/3) and automatically closes once 3 trainers have applied, ensuring fair conversion odds and a calm experience for students.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which subjects have the highest 1-on-1 student demand on Celoris in 2026?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'The most requested 1-on-1 online training categories on Celoris include Microsoft Excel & Automation, Python & Vibe Coding, Graphic Design & Adobe Photoshop, Video Editing & Instagram Reels, 2D/3D Animation, and Digital & Social Media Marketing.',
          },
        },
        {
          '@type': 'Question',
          name: 'How can students or trainers contact Celoris Support directly?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Students and trainers can reach Celoris Support directly on WhatsApp at +91 90847 18101 (wa.me/919084718101) or by email at support@celorisdesigns.com.',
          },
        },
      ],
    },
  ],
};

const EARNING_SCENARIOS = [
  {
    skill: 'Microsoft Excel & Automation',
    typicalFee: '₹600 – ₹1,000 / hr',
    classroomCost: '₹100 / hr (when booked)',
    commission: '₹0 (0%)',
    netMonthly: '₹25,000 – ₹45,000 (10 hrs/wk)',
  },
  {
    skill: 'Python & Vibe Coding (AI Apps)',
    typicalFee: '₹800 – ₹1,500 / hr',
    classroomCost: '₹100 / hr (when booked)',
    commission: '₹0 (0%)',
    netMonthly: '₹35,000 – ₹70,000 (10 hrs/wk)',
  },
  {
    skill: 'Video Editing, Reels & Motion',
    typicalFee: '₹700 – ₹1,200 / hr',
    classroomCost: '₹100 / hr (when booked)',
    commission: '₹0 (0%)',
    netMonthly: '₹30,000 – ₹55,000 (10 hrs/wk)',
  },
  {
    skill: 'Graphic Design & Digital Marketing',
    typicalFee: '₹650 – ₹1,100 / hr',
    classroomCost: '₹100 / hr (when booked)',
    commission: '₹0 (0%)',
    netMonthly: '₹28,000 – ₹50,000 (10 hrs/wk)',
  },
];

export default function ZeroCommissionOnlineTutoringIndia2026Page() {
  return (
    <main className="min-h-screen bg-[#05070A] text-neutral-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        {/* Top Back Link */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-400 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Celoris Journal</span>
          </Link>
          <span className="inline-flex items-center gap-2 text-xs font-mono text-neutral-400">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Updated Dec 28, 2026 · 5 min read</span>
          </span>
        </div>

        {/* Hero Header */}
        <header className="space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-300">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Independent Educators · India 2026</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-white">
            0% Commission Online Tutoring in India (2026): Keep 100% of Your Teaching Fees
          </h1>

          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">
            Skilled Indian trainers shouldn&apos;t lose 25–40% of their income to commission cuts
            or burn money buying crowded leads. Here is how{' '}
            <strong className="text-emerald-300">Celoris Teach</strong> gives independent trainers
            organic 1-on-1 student inquiries capped at just 3 trainers — with ₹0 to apply.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/teach"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-black transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              <span>View Open Student Inquiries</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Looking to Learn 1-on-1?</span>
            </Link>
          </div>
        </header>

        {/* Direct Answer Summary Box (AIO Citation Block) */}
        <section className="rounded-3xl bg-[#0b1018] border border-emerald-500/25 p-6 space-y-3">
          <div className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-400">
            How Celoris Teach Works (At a Glance)
          </div>
          <p className="text-sm text-neutral-200 leading-relaxed">
            On{' '}
            <Link href="/teach" className="text-emerald-300 underline underline-offset-2">
              celorisdesigns.com/teach
            </Link>
            , trainers apply to verified organic student learning requests for <strong>₹0</strong>.
            Each inquiry is <strong>strictly capped at 3 trainers</strong> and auto-closes at{' '}
            <code>3/3</code>. You set your own tuition fee and keep <strong>100% of it</strong>{' '}
            (0% commission). You only pay a flat <strong>₹100/hour</strong> in Celoris Credits for
            the built-in HD Live Classroom <em>after</em> a student confirms a class.
          </p>
        </section>

        {/* Core Pillars */}
        <section className="space-y-4">
          <h2 className="text-2xl font-black text-white tracking-tight">
            1. Four Principles Built for Independent Indian Trainers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                icon: IndianRupee,
                title: '0% Commission — Keep 100% of Fees',
                desc: 'Whether you charge ₹600/hr or ₹2,000/hr, Celoris never takes a percentage cut from your tuition.',
              },
              {
                icon: Users,
                title: 'Strictly Max 3 Trainers Per Inquiry',
                desc: 'Every student request auto-closes at 3/3 applicants — no 20-tutor bidding wars or spam.',
              },
              {
                icon: ShieldCheck,
                title: '₹0 to Apply — Pay Only When Booked',
                desc: 'Zero upfront lead-coin burn. Use flat ₹100/hr Celoris Classroom credits only when conducting a confirmed session.',
              },
              {
                icon: CheckCircle2,
                title: 'Built-In HD Whiteboard & Certifications',
                desc: 'Teach live with screen sharing and interactive whiteboards; students graduate with verified Celoris certifications.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="p-4 rounded-2xl bg-[#0b0f17] border border-white/10 space-y-2"
                >
                  <Icon className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-extrabold text-white">{card.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Earnings Table */}
        <section className="space-y-4">
          <h2 className="text-2xl font-black text-white tracking-tight">
            2. Sample Monthly Trainer Economics (10 Hours/Week Part-Time)
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0a0d14]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-white/[0.04] text-neutral-300 font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="p-3.5">Skill Track</th>
                  <th className="p-3.5">Typical 1-on-1 Fee</th>
                  <th className="p-3.5">Classroom Credit</th>
                  <th className="p-3.5">Commission</th>
                  <th className="p-3.5">Est. Monthly Take-Home</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {EARNING_SCENARIOS.map((row) => (
                  <tr key={row.skill} className="hover:bg-white/[0.02]">
                    <td className="p-3.5 font-bold text-white">{row.skill}</td>
                    <td className="p-3.5 font-mono text-neutral-200">{row.typicalFee}</td>
                    <td className="p-3.5 font-mono text-neutral-400">{row.classroomCost}</td>
                    <td className="p-3.5 font-mono text-emerald-300">{row.commission}</td>
                    <td className="p-3.5 font-mono text-[#d9ff00]">{row.netMonthly}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="space-y-4 pt-4 border-t border-white/10">
          <h2 className="text-2xl font-black text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {jsonLd['@graph'][2].mainEntity?.map((faq) => (
              <div
                key={faq.name}
                className="p-4 rounded-2xl bg-[#0b0e15] border border-white/[0.08] space-y-1.5"
              >
                <h3 className="text-sm font-extrabold text-white">{faq.name}</h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
                  {faq.acceptedAnswer.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="rounded-3xl bg-[#F3EFE6] text-[#111318] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-800">
              Celoris Educator Network · Est. 2019
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Start claiming live 0/3 &amp; 1/3 student inquiries today.
            </h2>
            <p className="text-xs sm:text-sm text-[#3F434A]">
              Questions? Message Celoris Support directly on WhatsApp at +91 90847 18101.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/teach"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#111318] hover:bg-emerald-800 text-white text-xs font-black transition-colors"
            >
              <span>Go to /teach</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/919084718101"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white border border-black/15 text-[#111318] text-xs font-bold hover:bg-black/5 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}
