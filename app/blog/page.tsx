import { createServerClient } from "@/lib/supabase-server"
import { BlogHeader } from "@/components/blog/BlogHeader"
import { BlogPostsGrid } from "@/components/blog/BlogPostsGrid"

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author_name: string;
  published_at: string;
  category: string;
  reading_time: number;
  featured_image_url?: string;
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }> | { page?: string }
}) {
  const resolvedParams = await searchParams;
  const currentPage = parseInt(resolvedParams.page || '1', 10);
  const postsPerPage = 6;
  const supabase = (await createServerClient()) as any;

  const STATIC_POSTS: BlogPost[] = [
    {
      id: 'verified-remote-video-editing-graphic-design-jobs-india-2026',
      title: "How to Get Verified Remote Video Editing & Graphic Design Jobs in India (2026 Guide)",
      slug: 'verified-remote-video-editing-graphic-design-jobs-india-2026',
      excerpt: "Real 2026 INR freelance and retainer rate benchmarks for Indian video editors, Reels creators, and graphic designers — plus how proctored skill badges and instant Interview Codes (CEL-INT-XXXX) skip 300-applicant queues.",
      featured_image_url: "/blog-video-editor-india-2026.png",
      author_name: 'Celoris Career & Talent Research Desk',
      category: 'Remote Careers • 2026 Guide',
      reading_time: 6,
      published_at: '2026-12-28T09:00:00Z',
    },
    {
      id: 'zero-commission-online-tutoring-india-2026',
      title: "0% Commission Online Tutoring in India (2026): How Independent Trainers Keep 100% of Their Fees",
      slug: 'zero-commission-online-tutoring-india-2026',
      excerpt: "How independent Indian tutors teach Python, Excel, Video Editing, Graphic Design, and Digital Marketing online with 0% commission, organic student inquiries strictly capped at 3 trainers, and flat ₹100/hr Live Classrooms.",
      featured_image_url: "/teach.jpg",
      author_name: 'Celoris Educator Network Desk',
      category: 'Online Teaching • 2026 Guide',
      reading_time: 5,
      published_at: '2026-12-28T09:15:00Z',
    },
    {
      id: 'enterprise-ai-agent-orchestration-secure-rag-aws-2026',
      title: "Architecting Enterprise AI Agent Orchestration and Secure RAG on AWS: Sub-20s Latency, 90%+ Accuracy & Zero-Trust Guardrails",
      slug: 'enterprise-ai-agent-orchestration-secure-rag-aws-2026',
      excerpt: "Production engineering deep-dive on AWS serverless AI agent orchestration, Hybrid RAG with Reciprocal Rank Fusion (k=60) + Cross-Encoder reranking, prefill/decode latency budgeting, tool-loop Bedrock Guardrails, and zero-trust KMS encryption.",
      featured_image_url: "/agentic-ai-systems-cover.png",
      author_name: 'Celoris AI Architecture & Cloud Lab',
      category: 'AI Architecture • AWS 2026',
      reading_time: 18,
      published_at: '2026-11-14T18:15:00Z',
    },
    {
      id: 'digital-media-video-production-trends-2026',
      title: "The 2026 Post-Production Economy: Compensation Benchmarks, Timeline AI Integration & Motion Literacy",
      slug: 'digital-media-video-production-trends-2026',
      excerpt: "Data-backed 2026 report on video editor vs. motion graphics salaries (+51.8% premium), freelance retainer math, the collapse of Sora vs. Veo 3.1/Kling 3.0, 91% AI production cost reduction, and kinetic typography retention benchmarks.",
      featured_image_url: "/blog-video-editor-india-2026.png",
      author_name: 'Celoris Video & Economic Research Lab',
      category: 'Post-Production • 2026 Report',
      reading_time: 16,
      published_at: '2026-11-13T16:00:00Z',
    },
    {
      id: 'free-portfolio-hosting-students-india-2026',
      title: "Student Portfolio & Full-Stack Hosting Architecture in India (2026 Guide) — Zero Credit Card & Sub-15ms Edge",
      slug: 'free-portfolio-hosting-students-india-2026',
      excerpt: "The complete technical manual for B.Tech, BCA, MCA, and self-taught developers in India. How to deploy production portfolios, Next.js full-stack capstone apps, and WordPress instances with zero billing risk, sub-15ms Indian edge routing, MongoDB Atlas, Supabase, and no credit card required.",
      featured_image_url: "/free-portfolio-hosting-students-india-2026.jpg",
      author_name: 'Celoris Cloud & Academic Outreach Group',
      category: 'Cloud Hosting • Student Guide 2026',
      reading_time: 14,
      published_at: '2026-10-19T08:00:00Z',
    },
    {
      id: 'how-to-open-and-edit-psd-files-online-without-photoshop-2026',
      title: "How to Open and Edit PSD Files Online Without Photoshop (2026 Guide) — Full Layers, WASM & Zero Software",
      slug: 'how-to-open-and-edit-psd-files-online-without-photoshop-2026',
      excerpt: "The definitive 2026 architectural guide and tutorial on opening, exploring, and editing Adobe Photoshop .PSD and .PSB files directly in your web browser with layers, blend modes, vector masks, and zero software installation.",
      featured_image_url: "/open-psd-online-guide-2026.jpg",
      author_name: 'Creative Software & Visual Computing Lab',
      category: 'Creative Software • 2026 Guide',
      reading_time: 14,
      published_at: '2026-10-17T14:00:00Z',
    },
    {
      id: 'best-free-image-editing-software-pc-web-2026',
      title: "Best Free Image Editing Software for PC & Web (2026 Guide) — PSD Layers, Offline Mode & No Watermark",
      slug: 'best-free-image-editing-software-pc-web-2026',
      excerpt: "Benchmark comparison of the top free photo editing software in 2026. Discover full multi-layer PSD editing, zero watermarks, no subscriptions, and native 64-bit offline performance with PhotoLite.",
      featured_image_url: "/best-free-image-editing-software-pc-web-2026.png",
      author_name: 'Creative Software & Visual Computing Lab',
      category: 'Creative Software • 2026 Guide',
      reading_time: 11,
      published_at: '2026-10-16T18:00:00Z',
    },
    {
      id: 'free-wordpress-hosting-india-2026',
      title: "Free WordPress Hosting in India (2026 Guide) — 3 GB NVMe, Free SSL, No Ads & Zero Credit Card",
      slug: 'free-wordpress-hosting-india-2026',
      excerpt: "Deploy high-speed WordPress instances on 3 GB NVMe containers with Let's Encrypt TLS 1.3, custom subdomains, pre-installed Astra & Mow Magazine themes, and 60-second provisioning without credit cards or banner ads.",
      featured_image_url: "/free-wordpress-hosting-india-2026.png",
      author_name: 'Celoris Cloud & Infrastructure Lab',
      category: 'Cloud Hosting • WordPress 2026',
      reading_time: 9,
      published_at: '2026-10-15T09:00:00Z',
    },
    {
      id: 'premiere-pro-ai-efficiency-guide-2026',
      title: "The AI Post-Production Blueprint: Quantifying Efficiency, Workflows, and Enterprise ROI in Adobe Premiere Pro",
      slug: 'premiere-pro-ai-efficiency-guide-2026',
      excerpt: "Enterprise benchmark data reveals how native AI in Adobe Premiere Pro—Text-Based Editing, Generative Extend via Firefly, Essential Sound, Lumetri Color Match, and Auto Reframe—slashes assembly time by up to 70%, shifting editors to scalable value-based retainers.",
      featured_image_url: "/premiere-pro-ai-efficiency-guide-2026.jpg",
      author_name: 'Celoris Video & AI Editorial Lab',
      category: 'AI Video • Post-Production',
      reading_time: 15,
      published_at: '2026-10-08T09:00:00Z',
    },
    {
      id: 'the-real-economics-of-online-education-2026',
      title: "The Real Economics of Online Education in 2026: Why Creators Are Fleeing Legacy Platforms for Zero-Commission Ecosystems",
      slug: 'the-real-economics-of-online-education-2026',
      excerpt: "An investigative, data-driven analysis of platform take-rates, hidden deductions (Udemy 37%, Preply unpaid trials, UrbanPro coin traps), the cohort completion revolution, and the exact mathematical break-even points for independent educators.",
      featured_image_url: "/the-real-economics-of-online-education-2026.jpg",
      author_name: 'Celoris Creator & Economic Research Lab',
      category: 'Creator Economy • Industry Report',
      reading_time: 14,
      published_at: '2026-10-07T09:30:00Z',
    },
    {
      id: 'zero-keyframes-motion-swap-puppet-rigging-2026',
      title: "Zero Keyframes: How Creators Are Using Motion-Swap & Puppet Rigging to Produce Viral Animated Shorts",
      slug: 'zero-keyframes-motion-swap-puppet-rigging-2026',
      excerpt: "Traditional 2D frame-by-frame animation is too slow for daily YouTube Shorts and Reels. Discover how modern creators combine puppet rigging (Cartoon Animator 4) and neural video-to-motion transfer (Motion Swap Studio) to generate viral animated skits with zero manual keyframing.",
      featured_image_url: "/zero-keyframes-motion-swap-puppet-rigging-2026.jpg",
      author_name: 'Celoris Creative & Motion Lab',
      category: 'AI Video • 2D Animation',
      reading_time: 12,
      published_at: '2026-10-05T09:30:00Z',
    },
    {
      id: 'gemini-4-argon-pro-fairwind-guide-2026',
      title: "I Pay for Gemini Pro, So Where Is Gemini 4 Argon? Inside Google's Gated Fairwind Rollout",
      slug: 'gemini-4-argon-pro-fairwind-guide-2026',
      excerpt: "Why millions of paying Google AI Pro subscribers can't find Gemini 4 Argon in their model dropdown—and the 1-million-token compute economics, dual-use cyber risks, and the exclusive Fairwind Program keeping it locked.",
      featured_image_url: "/gemini-4-argon-pro-fairwind-guide-2026.png",
      author_name: 'Celoris Frontier AI & Engineering Lab',
      category: 'Frontier AI • Systems',
      reading_time: 10,
      published_at: '2026-10-04T07:30:00Z',
    },
    {
      id: 'virtual-production-game-engines-ai-2026',
      title: "Virtual Production on a Budget: How Indian Creators Use Game Engines & AI for Cinematic Web Series (2026 Guide)",
      slug: 'virtual-production-game-engines-ai-2026',
      excerpt: "The ₹10 Lakh indie film barrier is dead. Learn how Indian directors combine real-time game engines (GTA V / FiveM & Unreal Engine 5), neural voice synthesis, and virtual cameras to produce episodic drama under ₹20,000 per episode.",
      featured_image_url: "/virtual-production-game-engines-ai-2026.jpg",
      author_name: 'Celoris Creative & Digital Cinema Lab',
      category: 'Virtual Production • Machinima',
      reading_time: 14,
      published_at: '2026-10-04T07:00:00Z',
    },
    {
      id: 'how-to-earn-50k-month-ai-video-creator-india-2026',
      title: "How to Earn ₹30,000–₹50,000/Month as an AI Video Creator in India (2026 Blueprint: Tools, Rates, and Retainers)",
      slug: 'how-to-earn-50k-month-ai-video-creator-india-2026',
      excerpt: "Traditional video editing rates are collapsing. Master generative AI tools (Runway, Pika, Midjourney), pricing per reel (₹700–₹1,500), monthly agency retainers, and the 48-hour commercial workflow.",
      featured_image_url: "/how-to-earn-50k-month-ai-video-creator-india-2026.jpg",
      author_name: 'Celoris Creative Career Lab',
      category: 'AI Video & Freelancing',
      reading_time: 11,
      published_at: '2026-10-03T07:00:00Z',
    },
    {
      id: 'meta-advantage-plus-vs-manual-2026-guide',
      title: "Meta Advantage+ vs Manual Campaigns (2026 Strategy Guide): Benchmarks, Budgets, and the Hybrid Playbook",
      slug: 'meta-advantage-plus-vs-manual-2026-guide',
      excerpt: "In 2026, Meta’s AI Advantage+ campaigns generate 22% higher ROAS and lower CPA. Discover when manual campaigns still win, India ad costs (CPM ₹60-₹250, CPL ₹80-₹350), and the 3-stage Hybrid Playbook.",
      featured_image_url: "/meta-advantage-plus-vs-manual-campaigns-2026.jpg",
      author_name: 'Celoris Performance Marketing Lab',
      category: 'Paid Media • Meta Advertising',
      reading_time: 14,
      published_at: '2026-10-02T10:00:00Z',
    },
    {
      id: 'monetize-instagram-reels-youtube-shorts-india-2026',
      title: "How to Monetize Instagram Reels & YouTube Shorts in India (2026–2027)",
      slug: 'monetize-instagram-reels-youtube-shorts-india-2026',
      excerpt: "Master short-form video monetization, comment-to-DM automation, creator platform fees, and ASCI/GST compliance in India to reach ₹50,000+ monthly revenue.",
      featured_image_url: "/how-to-monetize-instagram-reels-youtube-shorts-india.jpg",
      author_name: 'Celoris Creator Lab',
      category: 'Creator Economy • Monetization',
      reading_time: 16,
      published_at: '2026-10-01T10:00:00Z',
    },
    {
      id: 'excel-copilot-modes-2026',
      title: "From Chaos to Control: How Microsoft Excel's New Copilot Modes Are Redefining Spreadsheet Productivity",
      slug: 'excel-copilot-modes-2026',
      excerpt: "Microsoft has rebuilt Copilot in Excel into three modes — Chat, Edit, and Plan — plus a fully autonomous Agent Mode. Here's what changed, the research behind why planning beats acting, and how to master it with the Celoris course.",
      featured_image_url: "/Master Copilot in Microsoft Excel.png",
      author_name: 'Celoris Team',
      category: 'AI & Excel Tools',
      reading_time: 8,
      published_at: '2026-09-05T10:00:00Z',
    },
    {
      id: 'fish-audio-s2-1-pro-voice-ai',
      title: "Fish Audio S2.1 Pro: The Free TTS Model That's Changing the Voice AI Game",
      slug: 'fish-audio-s2-1-pro-voice-ai',
      excerpt: "Fish Audio's new S2.1 Pro voice model delivers ~70ms latency, 83-language support, and zero-shot voice cloning — and it's free on Celo AI until September 18th.",
      featured_image_url: "/Fish Audio S2.1 Pro The Free TTS Model That's Changing the Voice AI Game.png",
      author_name: 'Celoris Team',
      category: 'AI & Voice Tech',
      reading_time: 5,
      published_at: '2026-09-02T10:00:00Z',
    },
    {
      id: 'deepseek-harness-ai-trend-2026',
      title: 'DeepSeek Harness Kya Hai? Wo AI Trend Jo Har Coder Ko Pata Hona Chahiye (2026)',
      slug: 'deepseek-harness-ai-trend-2026',
      excerpt: 'DeepSeek Harness ne AI coding agents ki duniya badal di hai. Janiye kya hai Agent = Model + Harness aur kyun ye MIT-licensed framework developers ke liye game-changer hai.',
      featured_image_url: '/DeepSeek Harness Kya Hai Wo AI Trend Jo Har Coder Ko Pata Hona Chahiye (2026).png',
      author_name: 'Celoris Team',
      category: 'AI & Agents',
      reading_time: 6,
      published_at: '2026-09-01T10:00:00Z',
    },
    {
      id: 'best-wordpress-course-noida',
      title: "Best WordPress Course in Noida (2026) — Complete Guide",
      slug: 'best-wordpress-course-noida',
      excerpt: "Looking for the best WordPress course in Noida? Complete guide covering fees, curriculum, WooCommerce, freelance scope, and how to choose the right trainer.",
      featured_image_url: '/wordpress_noida.png',
      author_name: 'Celoris Team',
      category: 'WordPress • Noida • Web Skills',
      reading_time: 8,
      published_at: '2026-06-17T12:00:00Z',
    },
    {
      id: 'ai-engineer-vs-generative-ai-engineer',
      title: "AI Engineer vs Generative AI Engineer: What's the Real Difference?",
      slug: 'ai-engineer-vs-generative-ai-engineer',
      excerpt: "Two of the most in-demand tech roles today share a name — but almost nothing else. Here's a clear, honest breakdown of what each actually does, what tools they use, and which career path is right for you.",
      featured_image_url: '/any_ai.png',
      author_name: 'Celoris Learning',
      category: 'Career & Skill Development',
      reading_time: 10,
      published_at: '2026-06-07T12:00:00Z',
    },
    {
      id: 'best-video-editing-course-noida',
      title: "Best Video Editing Course in Noida (2026) — Complete Guide",
      slug: 'best-video-editing-course-noida',
      excerpt: "Looking for the best video editing course in Noida? This guide covers software, fees, career paths, and how to choose the right trainer. Free demo available.",
      featured_image_url: '/vid_edit_noida.png',
      author_name: 'Celoris Team',
      category: 'Video Editing • Noida • Creative Career',
      reading_time: 8,
      published_at: '2026-06-05T12:00:00Z',
    },
    {
      id: 'best-social-media-marketing-course-noida',
      title: "Best Social Media Marketing Course in Noida (2026) — Complete Guide",
      slug: 'best-social-media-marketing-course-noida',
      excerpt: "Looking for the best social media marketing course in Noida? This guide covers platforms, fees, scope, and how to choose the right training. Free demo available.",
      featured_image_url: '/digimarck.png',
      author_name: 'Celoris Team',
      category: 'Social Media • Noida • Career Guide',
      reading_time: 8,
      published_at: '2026-05-26T12:00:00Z',
    },
    {
      id: 'best-graphic-designing-course-noida',
      title: "Best Graphic Designing Course in Noida (2026) — Complete Guide",
      slug: 'best-graphic-designing-course-noida',
      excerpt: "Looking for the best graphic designing course in Noida? This guide covers top options, software, fees, portfolio tips, and career scope. Free demo available.",
      featured_image_url: '/photoshop_noida.png',
      author_name: 'Celoris Team',
      category: 'Graphic Design • Noida • Creative Career',
      reading_time: 9,
      published_at: '2026-05-24T12:00:00Z',
    },
    {
      id: 'best-python-training-noida',
      title: "Best Python Training in Noida (2026) — Complete Guide",
      slug: 'best-python-training-noida',
      excerpt: "Looking for the best Python training in Noida? This guide covers top courses, fees, curriculum, AI/ML scope, and career paths. Free demo available.",
      featured_image_url: '/python_noida.png',
      author_name: 'Celoris Team',
      category: 'Python • Noida • AI Career',
      reading_time: 9,
      published_at: '2026-05-20T12:00:00Z',
    },
    {
      id: 'adobe-photoshop-ai-guide-2025',
      title: "Adobe Photoshop with AI: The Complete Guide for Designers in 2025",
      slug: 'adobe-photoshop-ai-guide-2025',
      excerpt: "Master Firefly, Generative Fill, and Neural Filters in Photoshop CC. Learn how AI is changing the design workflow in 2025.",
      featured_image_url: '/photoshop-ai-hero.png',
      author_name: 'Celoris Expert Trainer',
      category: 'Design • AI Tools • Photoshop',
      reading_time: 8,
      published_at: '2026-05-15T12:00:00Z',
    },
    {
      id: 'build-local-ai-with-ollama-supabase-python',
      title: "Build a Local AI That Remembers You — Project Series Class 01",
      slug: 'build-local-ai-with-ollama-supabase-python',
      excerpt: "Learn how to build a private, local AI assistant using Ollama, Supabase, and Python. Runs 100% on your machine with long-term memory.",
      featured_image_url: '/Build a Local AI That.png',
      author_name: 'Celoris Team',
      category: 'Project Series • Local AI • Python',
      reading_time: 12,
      published_at: '2026-05-10T12:00:00Z',
    },
    {
      id: 'best-photoshop-training-noida',
      title: "Best Adobe Photoshop Training in Noida (2026) — Complete Guide",
      slug: 'best-photoshop-training-noida',
      excerpt: "Looking for the best Photoshop training in Noida? This guide covers top courses, fees, curriculum, and career scope. Free demo available. Book today!",
      featured_image_url: '/photoshop_noida.png',
      author_name: 'Celoris Team',
      category: 'Photoshop • Noida • Design Career',
      reading_time: 8,
      published_at: '2026-05-07T12:00:00Z',
    },
    {
      id: 'best-web-development-course-noida',
      title: "Best Web Development Course in Noida (2026) — Complete Guide",
      slug: 'best-web-development-course-noida',
      excerpt: "Looking for the best web development course in Noida? This guide covers top options, fees, curriculum, jobs, and how to choose the right trainer. Free demo available.",
      featured_image_url: '/webdev_noida.png',
      author_name: 'Celoris Team',
      category: 'Web Development • Career Guide',
      reading_time: 9,
      published_at: '2026-05-04T12:00:00Z',
    },
    {
      id: 'best-digital-marketing-course-noida',
      title: "Best Digital Marketing Course in Noida (2026) — Complete Guide",
      slug: 'best-digital-marketing-course-noida',
      excerpt: "Looking for the best digital marketing course in Noida? This guide covers top institutes, fees, modules, and career scope. Free demo available. Book now!",
      featured_image_url: '/digimarck.png',
      author_name: 'Celoris Team',
      category: 'Digital Marketing • Career Guide',
      reading_time: 8,
      published_at: '2026-05-01T12:00:00Z',
    },
    {
      id: 'best-microsoft-excel-training-noida',
      title: "Best Microsoft Excel Training in Noida (2026) — Complete Guide",
      slug: 'best-microsoft-excel-training-noida',
      excerpt: "Looking for the best Microsoft Excel training in Noida? This guide covers top courses, fees, curriculum, and how to choose the right trainer in 2026. Includes free demo offer.",
      featured_image_url: '/excel-noida.png',
      author_name: 'Celoris Team',
      category: 'Excel Training • Career Skills',
      reading_time: 8,
      published_at: '2026-04-30T12:00:00Z',
    },
    {
      id: 'how-to-go-viral-youtube-shorts-2026',
      title: "How to Go Viral on YouTube Shorts in 2026 – Complete Guide",
      slug: 'how-to-go-viral-youtube-shorts-2026',
      excerpt: "YouTube Shorts crossed 70 billion daily views in 2025, and in 2026 it's bigger than ever. Learn the structure, hooks, and algorithm secrets to go viral.",
      featured_image_url: '/goviral.png',
      author_name: 'Celoris Editorial',
      category: 'Content Creation',
      reading_time: 10,
      published_at: '2026-04-25T12:00:00Z',
    },
    {
      id: 'top-10-free-ai-video-editing-tools-india-2026',
      title: "Top 10 Free AI Video Editing Tools India 2026 — Edit Like a Pro Without Spending a Rupee",
      slug: 'top-10-free-ai-video-editing-tools-india-2026',
      excerpt: "AI has made professional-quality content accessible to everyone. Here are the top 10 free AI video editing tools Indian creators are actually using in 2026.",
      featured_image_url: '/topvideoedit.jpg',
      author_name: 'Celoris Editorial',
      category: 'Technology • AI Tools',
      reading_time: 8,
      published_at: '2026-04-24T12:00:00Z',
    },
    {
      id: 'video-editing-trends-2026-premiere-pro-tips',
      title: "Top 5 Video Editing Trends in 2026 (+ Premiere Pro Tips to Stay Ahead)",
      slug: 'video-editing-trends-2026-premiere-pro-tips',
      excerpt: "AI, vertical video, and cinematic grading are reshaping post-production. Stay ahead with these 5 trends and actionable Premiere Pro tips for 2026.",
      featured_image_url: '/videoediting.png',
      author_name: 'Celoris Editorial',
      category: 'Technology • Video Editing',
      reading_time: 10,
      published_at: '2026-04-21T12:00:00Z',
    },
    {
      id: 'the-english-sound-system',
      title: "The English Sound System — Lesson 1.1: Foundations of Pronunciation",
      slug: 'the-english-sound-system',
      excerpt: "English has 44 sounds but only 26 letters. Understand the foundation of English pronunciation, starting with the 5 vowels and the Magic-E rule.",
      featured_image_url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=800',
      author_name: 'Celoris Editorial',
      category: 'Spoken English • Pronunciation',
      reading_time: 8,
      published_at: '2026-04-14T12:00:00Z',
    },
    {
      id: 'how-to-start-a-dropshipping-business-in-2026',
      title: "How to Start a Dropshipping Business in 2026: A Complete Step-by-Step Guide",
      slug: 'how-to-start-a-dropshipping-business-in-2026',
      excerpt: "Launch your e-commerce journey in 2026 without a warehouse or inventory. Everything from picking a niche to driving traffic and scaling to your first lakh.",
      featured_image_url: '/blog-dropshipping-guide-2026.png',
      author_name: 'Celoris Editorial',
      category: 'Business • E-Commerce',
      reading_time: 15,
      published_at: '2026-04-08T12:00:00Z',
    },
    {
      id: 'how-to-use-canva-for-the-first-time-beginner-guide',
      title: "CANVA MASTERY SERIES — MODULE 1: How to Use Canva for the First Time",
      slug: 'how-to-use-canva-for-the-first-time-beginner-guide',
      excerpt: "Everything you need to know to navigate Canva confidently — from the dashboard to your very first design. Complete beginner's guide.",
      featured_image_url: '/blog-canva-beginner-guide.png',
      author_name: 'Celoris Editorial',
      category: 'Design • Canva',
      reading_time: 8,
      published_at: '2026-04-04T12:00:00Z',
    },
    {
      id: 'alok-kumar-digital-marketing-journey',
      title: "From Zero to Campaign Hero: How Alok Kumar's 12-Year Digital Marketing Journey Can Transform Your Career",
      slug: 'alok-kumar-digital-marketing-journey',
      excerpt: "Meet Alok Kumar, a digital marketing veteran with 12 years of experience and 500+ students trained. Learn how his expertise can help you master Google Ads, SEO, and Meta Ads.",
      featured_image_url: '/alok-kumar-digital-marketing-spotlight.png',
      author_name: 'Celoris Editorial Team',
      category: 'Trainer Spotlight',
      reading_time: 8,
      published_at: '2026-04-03T12:00:00Z',
    },
    {
      id: 'yoga-for-beginners-complete-guide',
      title: "Yoga for beginners: your complete guide to starting a practice that actually sticks",
      slug: 'yoga-for-beginners-complete-guide',
      excerpt: "Everything you need to confidently roll out your mat for the first time — from essential poses to building a home routine.",
      featured_image_url: '/blog-yoga-beginners-guide.png',
      author_name: 'Kushum Singh',
      category: 'Wellness · Yoga',
      reading_time: 8,
      published_at: '2026-04-02T12:00:00Z',
    },
    {
      id: 'excel-formulas-every-working-professional-must-know-2026',
      title: "Excel Formulas Every Working Professional Must Know in 2026",
      slug: 'excel-formulas-every-working-professional-must-know-2026',
      excerpt: "From Basic Lookups to Dynamic Arrays — Practical Excel for India's Workforce. Master VLOOKUP, XLOOKUP, Pivot Tables and more.",
      featured_image_url: '/blog-excel-formulas-2026.png',
      author_name: 'Celoris Team',
      category: 'Excel Training',
      reading_time: 15,
      published_at: '2026-03-29T12:00:00Z',
    },
    {
      id: 'metatrader-5-python-ai-trading-automation',
      title: "MetaTrader 5 + Python: The Ultimate Guide to AI Trading Automation",
      slug: 'metatrader-5-python-ai-trading-automation',
      excerpt: "How to automate Forex, Stocks, and Crypto trading using MT5 and Python AI models — The ultimate guide for Indian traders in 2026.",
      featured_image_url: '/blog-mt5-python.png',
      author_name: 'Celoris',
      category: 'Trading & Tech',
      reading_time: 12,
      published_at: '2026-03-23T12:00:00Z',
    },
    {
      id: 'how-to-start-teaching-online-in-india',
      title: "How to Start Teaching Online in India: The Complete Guide for New Trainers",
      slug: 'how-to-start-teaching-online-in-india',
      excerpt: "Thinking of teaching online in India? Learn how Celoris helps new trainers grow without per-lead charges, coin systems, or platform restrictions. Free to join.",
      featured_image_url: '/blog-how-to-start-teaching-online-in-india.png',
      author_name: 'Celoris',
      category: 'Trainer Guide',
      reading_time: 7,
      published_at: '2026-03-22T12:00:00Z',
    },
    {
      id: 'online-teaching-jobs-india-2025-26',
      title: "Online Teaching Jobs in India: How to Earn from Home by Teaching What You Know",
      slug: 'online-teaching-jobs-india-2025-26',
      excerpt: "Discover everything you need to know about online teaching in India: who is hiring, how much you can earn, and how platforms like Celoris make it easy to start today.",
      featured_image_url: '/blog-online-teaching-india-2025.png',
      author_name: 'Celoris',
      category: 'Career Guide',
      reading_time: 15,
      published_at: '2026-03-12T12:00:00Z',
    },
    {
      id: 'bollywood-zumba-dance-course-for-beginners-dheeraj-kushwaha',
      title: "Dance Your Way — Bollywood & Zumba for Complete Beginners",
      slug: 'bollywood-zumba-dance-course-for-beginners-dheeraj-kushwaha',
      excerpt: "Have you always wanted to dance like your favourite Bollywood stars but never knew where to start? Join Dheeraj Kushwaha in this 6-week Bollywood & Zumba transformation.",
      featured_image_url: '/blog-bollywood-dance.png',
      author_name: 'Celoris',
      category: 'Dance & Fitness',
      reading_time: 10,
      published_at: '2026-03-11T12:00:00Z',
    },
    {
      id: 'kya-ai-replace-kar-dega-digital-marketers-ko',
      title: "Kya AI Replace Kar Dega Digital Marketers Ko?",
      slug: 'kya-ai-replace-kar-dega-digital-marketers-ko',
      excerpt: "The Real Answer — Bina Bakwaas Ke. Find out if AI will honestly replace digital marketers and how to future-proof your career in 2026.",
      featured_image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
      author_name: 'Celoris',
      category: 'Digital Marketing',
      reading_time: 8,
      published_at: '2026-03-10T12:00:00Z',
    },
    {
      id: 'building-real-time-voice-ai-livekit',
      title: "Building Real-Time Voice AI with LiveKit: The Complete Guide",
      slug: 'building-real-time-voice-ai-livekit',
      excerpt: "How to build production-grade voice agents using LiveKit Agents, Whisper, and LLMs — from WebRTC basics to deployment.",
      featured_image_url: '/livekit-ai-agents-cover.png',
      author_name: 'Celoris',
      category: 'Deep Dive • Voice AI',
      reading_time: 15,
      published_at: '2026-03-08T12:00:00Z',
    },
    {
      id: 'online-teaching-jobs-delhi-2026',
      title: "Online Teaching Jobs in Delhi: How to Start Teaching Dance, Excel & Content Creation Online in 2026",
      slug: 'online-teaching-jobs-delhi-2026',
      excerpt: "Looking for online teaching jobs in Delhi? Discover how to start teaching dance, Excel, and content creation online in 2026 with a sustainable income.",
      featured_image_url: '/blog-online-teaching-delhi-2026.png',
      author_name: 'Celoris',
      category: 'Education',
      reading_time: 10,
      published_at: '2026-03-07T12:00:00Z',
    },
    {
      id: 'learn-guitar-online-india-2026-beginners-guide',
      title: "Learn Guitar Online India 2026: The Complete Beginner's Guide",
      slug: 'learn-guitar-online-india-2026-beginners-guide',
      excerpt: "2026 is genuinely one of the best times to learn guitar online in India. This guide covers everything you need to know: which guitar to buy, how online classes work, and which platforms are worth your time.",
      featured_image_url: '/blog-guitar-online-2026.png',
      author_name: 'Celoris',
      category: 'Lifestyle',
      reading_time: 8,
      published_at: '2026-03-06T12:00:00Z',
    },
    {
      id: 'online-dance-classes-india-2026-find-the-best-dance-classes-near-you',
      title: 'Online Dance Classes India 2026 — Find the Best Dance Classes Near You',
      slug: 'online-dance-classes-india-2026-find-the-best-dance-classes-near-you',
      excerpt: "Want to learn dance but can't find good classes near you? Here's why thousands of Indians are switching to online dance classes in 2026 — and how to find the best one.",
      featured_image_url: '/blog-dance-classes-2026.png',
      author_name: 'Celoris',
      category: 'Lifestyle',
      reading_time: 10,
      published_at: '2026-03-04T19:00:00Z',
    },
    {
      id: 'free-excel-course-online-india-2026',
      title: 'Free Excel Course Online India 2026 — Zero to Job Ready',
      slug: 'free-excel-course-online-india-2026',
      excerpt: "Looking for a free Excel course online in India 2026? Learn Excel from beginner to advanced with a verified trainer — 229 reviews, 682 students trained.",
      featured_image_url: '/blog-excel-course-india-2026.png',
      author_name: 'Celoris',
      category: 'Education',
      reading_time: 12,
      published_at: '2026-03-03T12:00:00Z',
    },
    {
      id: 'best-free-online-video-editor-india-2026',
      title: 'Best Free Online Video Editor India 2026 — No Watermark, No Download',
      slug: 'best-free-online-video-editor-india-2026',
      excerpt: "Looking for the best free online video editor in India 2026? Edit videos without downloading software — no watermark, no fees.",
      featured_image_url: '/blog-video-editor-india-2026.png',
      author_name: 'Celoris',
      category: 'Technology',
      reading_time: 8,
      published_at: '2026-03-02T12:00:00Z',
    },
    {
      id: 'create-professional-videos-free',
      title: 'How to Create Professional Videos Without Expensive Software in 2025',
      slug: 'create-professional-videos-free',
      excerpt: "The complete guide for Indian students, creators and small businesses who refuse to pay ₹3,500/month for Adobe.",
      featured_image_url: '/blog-create-videos-free.png',
      author_name: 'Celoris',
      category: 'Tutorials',
      reading_time: 5,
      published_at: '2026-02-24T12:00:00Z',
    },
    {
      id: 'best-free-video-editor-india',
      title: 'Best Free Video Editing and AI Tools for Indian Creators in 2025',
      slug: 'best-free-video-editor-india',
      excerpt: "If you're an Indian creator, student or small business owner looking for a free video editor in India — this list is for you.",
      featured_image_url: '/blog-video-editor-india.png',
      author_name: 'Celoris',
      category: 'Technology',
      reading_time: 4,
      published_at: '2026-02-23T12:00:00Z',
    },
    {
      id: 'deepseek-v3-2',
      title: 'DeepSeek-V3.2: The Latest AI Model Reshaping the Industry',
      slug: 'deepseek-v3-2',
      excerpt: "Discover DeepSeek-V3.2, the latest breakthrough in AI technology. Learn about its advanced features, improved efficiency, and how it's challenging industry leaders.",
      featured_image_url: '/deepseek-v3-2.png',
      author_name: 'Celoris',
      category: 'AI Research',
      reading_time: 3,
      published_at: '2025-12-07T12:00:00Z',
    }
  ];

  let fetchedPosts: BlogPost[] = [];
  try {
    const { data: dbPosts } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, featured_image_url, author_name, category, reading_time, published_at')
      .eq('status', 'published')
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    fetchedPosts = dbPosts || [];
  } catch (error) {
    console.error('Error loading blog posts:', error);
  }

  // Merge static posts with fetched posts, avoiding duplicates
  let allPosts = [...fetchedPosts];
  STATIC_POSTS.forEach(staticPost => {
    if (!allPosts.some(p => p.slug === staticPost.slug)) {
      allPosts.unshift(staticPost);
    }
  });

  // Sort by date descending
  allPosts.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

  // Page 1 shows a large "featured" hero post plus a postsPerPage-sized grid
  // beneath it (see BlogPostsGrid: posts[0] becomes the hero, the rest fill
  // the grid), so it needs one extra post pulled in to avoid an empty slot.
  const totalPosts = allPosts.length;
  const firstPageCount = postsPerPage + 1;
  const totalPages = totalPosts <= firstPageCount
    ? 1
    : 1 + Math.ceil((totalPosts - firstPageCount) / postsPerPage);
  const paginatedPosts = currentPage <= 1
    ? allPosts.slice(0, firstPageCount)
    : allPosts.slice(
        firstPageCount + (currentPage - 2) * postsPerPage,
        firstPageCount + (currentPage - 1) * postsPerPage
      );

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://celorisdesigns.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": "https://celorisdesigns.com/blog"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-slate-200 relative overflow-hidden">
      {/* Warm Ambient Studio Lighting */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-amber-500/[0.04] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[500px] h-[500px] bg-rose-500/[0.03] rounded-full blur-[140px] pointer-events-none" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="container py-16 relative z-10">
        <BlogHeader />

        <div className="max-w-6xl mx-auto">
          <BlogPostsGrid posts={paginatedPosts} currentPage={currentPage} totalPages={totalPages} />
        </div>
      </div>
    </div>
  )
}
