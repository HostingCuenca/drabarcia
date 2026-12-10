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
    'Un espacio terapéutico seguro, confidencial y sin juicios para sanar la ansiedad, atravesar un duelo o reconstruir tu relación de pareja con más de 20 años de experiencia clínica. Sesiones online de 60 minutos.',
  alternates: { canonical: '/psicologaclinica' },
  openGraph: {
    title: 'Dra. Denisse Barcia | Psicología Clínica Online',
    description:
      'Terapia individual ($80) y de pareja ($100), 100% online. Sesiones de 60 minutos con más de 20 años de experiencia clínica.',
    url: '/psicologaclinica',
    locale: 'es_EC',
    type: 'website',
  },
};

export default function LandingPage() {
  return <Landing fontClassName={`${lora.variable} ${jakarta.variable}`} />;
}