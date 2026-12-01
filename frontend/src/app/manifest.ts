import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'TutorHub Bangladesh — Verified Tutors & Tuition Operations',
    short_name: 'TutorHub',
    description:
      'Verified university tutors, Next-Day Memory session logs, cycle transparency, and zero-commission tuition matching in Bangladesh.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090D16',
    theme_color: '#10B981',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
