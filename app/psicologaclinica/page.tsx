// app/psicologaclinica/page.tsx
// URL pública: https://www.drabarcia.com/psicologaclinica

import type { Metadata } from 'next';
import { Lora, Plus_Jakarta_Sans } from 'next/font/google';
import Landing from './Landing';

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Dra. Denisse Barcia | Psicología Clínica Online — Adultos y Parejas',
  description:
    'Psicóloga online con más de 20 años de experiencia clínica. Terapia psicológica online individual y de pareja: un espacio seguro, confidencial y sin juicios para la ansiedad, el duelo, la autoestima y la relación de pareja. Sesiones de 60 minutos desde $80.',
  keywords: [
    '"Psicóloga online"',
    '"Psicólogo online"',
    'Terapia psicológica online',
    'Psicología clínica',
    'Terapia de pareja online',
    'Terapia individual online',
    'Psicóloga en Ecuador',
  ],
  alternates: { canonical: '/psicologaclinica' },
  openGraph: {
    title: 'Dra. Denisse Barcia | Psicóloga online — Psicología Clínica',
    description:
      'Terapia psicológica online individual ($80) y de pareja ($100). Sesiones de 60 minutos con más de 20 años de experiencia clínica.',
    url: '/psicologaclinica',
    locale: 'es_EC',
    type: 'website',
  },
};

// Datos estructurados para Google (no se ven en pantalla)
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Dra. Denisse Barcia — Psicología Clínica',
  description: 'Psicóloga online. Terapia psicológica online individual y de pareja.',
  url: 'https://www.drabarcia.com/psicologaclinica',
  telephone: '+593995321569',
  priceRange: '$80 - $100',
  areaServed: ['Ecuador', 'Latinoamérica'],
  keywords: '"Psicóloga online", "Psicólogo online", Terapia psicológica online, Terapia de pareja online',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '16:00',
    closes: '20:00',
  },
  founder: {
    '@type': 'Person',
    name: 'Denisse Barcia',
    jobTitle: 'Psicóloga clínica',
  },
};

export default function LandingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Landing fontClassName={`${lora.variable} ${jakarta.variable}`} />
    </>
  );
}
