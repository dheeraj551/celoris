import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin/', '/api/'],
            },
            {
                userAgent: [
                    'GPTBot',
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    'Google-Extended',
                    'Anthropic-ai',
                    'Claude-Web',
                    'ClaudeBot',
                    'Claude-SearchBot',
                    'Claude-User',
                    'PerplexityBot',
                    'cohere-ai'
                ],
                allow: [
                    '/',
                    '/blog/',
                    '/courses/',
                    '/learn/',
                    '/teach/',
                    '/teach',
                    '/classrooms',
                    '/prompt-box',
                    '/video-studio',
                    '/image-studio',
                    '/ai-tools/',
                    '/free-image-editor',
                    '/open-psd-online',
                    '/cloud',
                    '/photolite',
                    '/job-center',
                    '/free-courses-with-certificate',
                    '/llms.txt',
                    '/llms-full.txt'
                ],
                disallow: ['/admin/', '/api/'],
            }
        ],
        sitemap: 'https://celorisdesigns.com/sitemap.xml',
    }
}
