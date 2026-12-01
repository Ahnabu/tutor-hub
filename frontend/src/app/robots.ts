import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://tutorhub.com.bd').replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/marketplace',
          '/teachers',
          '/teachers/*',
          '/llms.txt',
          '/llms-full.txt',
        ],
        disallow: [
          '/guardian',
          '/guardian/*',
          '/teacher',
          '/teacher/*',
          '/admin',
          '/admin/*',
          '/profile',
          '/profile/*',
          '/login',
          '/register',
          '/verify-email',
          '/forgot-password',
          '/reset-password',
          '/reset-password/*',
          '/claim-guardian',
          '/claim-guardian/*',
          '/marketplace/create',
          '/api/*',
        ],
      },
      {
        // Friendly permissions for AI search agents and LLMs
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-Web',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
          'cohere-ai',
        ],
        allow: [
          '/',
          '/marketplace',
          '/teachers',
          '/teachers/*',
          '/llms.txt',
          '/llms-full.txt',
        ],
        disallow: [
          '/guardian/*',
          '/teacher/*',
          '/admin/*',
          '/profile/*',
          '/api/*',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
