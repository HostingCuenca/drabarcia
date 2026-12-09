'use client';

// app/landing/Landing.tsx
// Landing sin menú ni enlaces de salida: la única acción es escribir por WhatsApp.
// Todos los botones abren WhatsApp con el mensaje: 🌐 Hola Dra. Denisse vengo de su web y deseo más información

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode, TouchEvent as ReactTouchEvent } from 'react';
import Image from 'next/image';
import VideoVSL from './VideoVSL';
import fotoDra from './assets/dra-denisse-barcia.jpg'; // fotos de la landing en app/landing/assets/
import s from './landing.module.css';

/* =================== DATOS EDITABLES =================== */

const WHATSAPP = '593995321569';
const WHATSAPP_VISIBLE = '+593 99 532 1569';
const HORARIO = 'Lunes a viernes de 16h00 a 20h00';

type TipoPlan = 'individual' | 'pareja';

interface Plan {
  nombre: string;
  sesiones: number;
  dias: number;
  total: number;
  porSesion: number;
}

interface Testimonio {
  texto: string;
  autor: string;
  desde: number;
}

const PRECIO: Record<TipoPlan, number> = { individual: 80, pareja: 100 };

const PLANES: Record<TipoPlan, Plan[]> = {
  individual: [
    { nombre: 'Claridad y Enfoque', sesiones: 4, dias: 30, total: 300, porSesion: 75 },
    { nombre: 'Transformación Profunda', sesiones: 8, dias: 60, total: 584, porSesion: 73 },
    { nombre: 'Proceso Integral', sesiones: 12, dias: 90, total: 840, porSesion: 70 },
  ],
  pareja: [
    { nombre: 'Claridad y Enfoque', sesiones: 4, dias: 30, total: 380, porSesion: 95 },
    { nombre: 'Transformación Profunda', sesiones: 8, dias: 60, total: 740, porSesion: 92.5 },
    { nombre: 'Proceso Integral', sesiones: 12, dias: 90, total: 1080, porSesion: 90 },
  ],
};

const CONDICIONES = [
  'Los planes están disponibles a partir de la segunda sesión.',
  'Se requiere el pago anticipado del plan.',
  'Cada plan tiene una vigencia de 30, 60 o 90 días, según la opción elegida.',
  'No existen renovaciones automáticas.',
  'Para conservar tu sesión, cualquier cambio o cancelación debe comunicarse con al menos 48 horas de anticipación.',
];

// Testimonios completos publicados en drabarcia.com
const TESTIMONIOS: Testimonio[] = [
  { texto: 'Encontrar a la Dra. Barcia fue un antes y un después en mi vida. Su calidez y profesionalismo me ayudaron a entender mis emociones y a construir una mejor versión de mí misma.', autor: 'María R.', desde: 2022 },
  { texto: 'Mi relación de pareja estaba en un punto crítico. Con el acompañamiento de la Dra. Barcia aprendimos a comunicarnos de verdad. Hoy somos más fuertes.', autor: 'Andrea V.', desde: 2024 },
  { texto: 'Gracias a la terapia pude superar mi ansiedad y recuperar el control de mi vida. Cada sesión fue un paso hacia adelante. Eternamente agradecido.', autor: 'Jorge M.', desde: 2023 },
  { texto: 'El proceso de duelo fue muy difícil, pero tener a la Dra. Barcia como guía hizo toda la diferencia. Su empatía es genuina y se nota en cada sesión.', autor: 'Sofía G.', desde: 2023 },
  { texto: 'Las sesiones online fueron perfectas para mi ritmo de vida. Me sentí escuchado y comprendido desde el primer momento. Muy recomendable.', autor: 'Carlos L.', desde: 2023 },
  { texto: 'Después de años buscando ayuda profesional, por fin encontré un espacio donde me siento segura. La Dra. Barcia tiene un don para escuchar sin juzgar.', autor: 'Laura P.', desde: 2021 },
  { texto: 'Quería entender más sobre mi situación, porque siempre he tenido apego muy fuerte cuando he estado en pareja, la psicóloga me ayudó a entenderme a mi mismo y superar todos esos miedos al abandono.', autor: 'Patricio L.', desde: 2024 },
  { texto: 'Nunca pensé que hablar con alguien pudiera cambiar tanto mi perspectiva. Me ayudó a entender mis patrones y a soltar lo que no me pertenecía.', autor: 'Daniel F.', desde: 2022 },
  { texto: 'Empecé terapia con mucho escepticismo, pero desde la primera sesión sentí confianza. Hoy tengo herramientas que uso todos los días para mi bienestar.', autor: 'Roberto T.', desde: 2024 },
];

// Mensaje único de WhatsApp (el 🌐 activa el flujo del CRM)
const MENSAJE_WHATSAPP = '🌐 Hola Dra. Denisse vengo de su web y deseo más información';
const WHATSAPP_URL = `https://api.whatsapp.com/send?phone=${WHATSAPP}&text=${encodeURIComponent(MENSAJE_WHATSAPP)}`;

/* =================== UTILIDADES =================== */

// $1.080 · $92,50 · $80 (formato Ecuador)
function money(n: number): string {
  const [ent, dec] = n.toFixed(2).split('.');
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${conPuntos}${dec === '00' ? '' : `,${dec}`}`;
}


type TrackingWindow = Window & {
  fbq?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

function trackContact(label: string): void {
  if (typeof window === 'undefined') return;
  const w = window as TrackingWindow;
  if (typeof w.fbq === 'function') w.fbq('track', 'Contact', { content_name: label });
  if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event: 'whatsapp_click', cta: label });
}

function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function iniciales(nombre: string): string {
  return nombre.replace('.', '').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

// Retraso de entrada para animaciones escalonadas
const delay = (seconds: number): CSSProperties => ({ '--d': `${seconds}s` } as CSSProperties);

// Título que aparece palabra por palabra
function AnimatedWords({ text, startDelay = 0 }: { text: string; startDelay?: number }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={`${word}-${i}`} className={s.word} style={{ animationDelay: `${startDelay + i * 0.06}s` }}>
          {word}
          {i < text.split(' ').length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </>
  );
}

/* =================== ICONOS =================== */

const IconChat = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5z" />
    <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.6" />
  </svg>
);

const IconArrow = ({ dir = 'right' }: { dir?: 'left' | 'right' }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={dir === 'left' ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function Logo({ leafStroke = '#FAF8F5' }: { leafStroke?: string }) {
  return (
    <svg viewBox="0 0 365 76" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dra. Denisse Barcia Psicología Clínica">
      <path d="M12 12H33C49.5 12 60 21.5 60 36.5C60 51.5 49.5 61 33 61H12V58.2H17.5V14.8H12V12ZM24.5 14.8V58.2H32.2C44.5 58.2 51.8 49.8 51.8 36.5C51.8 23.2 44.5 14.8 32.2 14.8H24.5Z" fill="#B6846E" />
      <path d="M58.5 26.5C66.5 26.5 72.5 30.2 72.5 36.2C72.5 40.8 68.8 43.8 63.5 44.8C70.2 45.8 75 49.6 75 55.5C75 63.2 67.5 68 56.5 68C45.5 68 38.5 61.5 38.5 51.5C38.5 42.5 43.5 33.5 51.5 28.5C47.5 35.5 44.5 43.8 44.5 51.2C44.5 59.5 49.5 65.2 56.8 65.2C63.8 65.2 68.2 61.2 68.2 55.2C68.2 49.2 63.5 46.2 55.5 46.2H52.5V43.8H55.2C62.2 43.8 66.2 40.8 66.2 36.2C66.2 31.5 62.2 28.8 56.8 28.8L58.5 26.5Z" fill="#889882" />
      <path d="M51.2 28.2C42.5 33.2 38.2 42.5 38.8 51.5C46.5 47.8 51.5 38.5 51.2 28.2Z" fill="#889882" />
      <path d="M40.5 49.2C43.2 42.5 46.5 36.2 49.8 30.5" stroke={leafStroke} strokeWidth="1.3" strokeLinecap="round" />
      <line x1="90" y1="15" x2="90" y2="61" stroke="#D5DFD2" strokeWidth="1.2" />
      <text x="104" y="38" fill="#7D8E77" style={{ fontFamily: 'var(--font-lora), Georgia, serif' }} fontSize="23.5" fontWeight="500" letterSpacing="0.2">Dra. Denisse Barcia</text>
      <text x="105" y="59" fill="#B6846E" style={{ fontFamily: 'var(--font-jakarta), sans-serif' }} fontSize="14" fontWeight="400" letterSpacing="1.4">Psicología Clínica</text>
    </svg>
  );
}

const Check = () => <span className={s.checkIcon} aria-hidden="true">✓</span>;

/* =================== BOTONES =================== */

type WaVariant = 'primary' | 'sage' | 'outline' | 'light';

interface WaButtonProps {
  label: string;
  variant?: WaVariant;
  pulse?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
}

// Botón que abre WhatsApp con el mensaje 🌐 ya escrito
function WaButton({ label, variant = 'primary', pulse = false, small = false, className = '', children }: WaButtonProps) {
  const variants: Record<WaVariant, string> = { primary: s.btnPrimary, sage: s.btnSage, outline: s.btnOutline, light: s.btnLight };
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`${s.btn} ${s.btnFx} ${variants[variant]} ${pulse ? s.btnPulse : ''} ${small ? s.btnSmall : ''} ${className}`}
      onClick={() => trackContact(label)}
    >
      <span className={s.chatIcon}><IconChat /></span>
      <span>{children}</span>
      <span className={s.btnArrow} aria-hidden="true">→</span>
    </a>
  );
}

type ScrollVariant = 'primary' | 'sage' | 'outline';

// Botón interno (no sale de la página): baja a una sección
function ScrollButton({ to, variant = 'primary', children }: { to: string; variant?: ScrollVariant; children: ReactNode }) {
  const variants: Record<ScrollVariant, string> = { primary: s.btnPrimary, sage: s.btnSage, outline: s.btnOutline };
  return (
    <a
      href={`#${to}`}
      className={`${s.btn} ${s.btnFx} ${variants[variant]}`}
      onClick={(e: ReactMouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        scrollToId(to);
      }}
    >
      <span>{children}</span>
      <span className={s.btnArrow} aria-hidden="true">→</span>
    </a>
  );
}

/* =================== CONTADOR ANIMADO =================== */

function Counter({ to, prefix = '', suffix = '', duration = 1600 }: { to: number; prefix?: string; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to); // en el servidor se muestra el número final

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    setValue(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setValue(Math.round(eased * to));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

/* =================== TESTIMONIOS =================== */

const AUTOPLAY_MS = 7000;

function TestimonialsShowcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const total = TESTIMONIOS.length;

  const go = (next: number) => setIndex(((next % total) + total) % total);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % total), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [index, paused, total]);

  const onTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
    touchX.current = null;
  };

  const t = TESTIMONIOS[index];

  return (
    <div className={s.showcase}>
      <div
        className={s.featured}
        data-spot=""
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        aria-roledescription="carrusel"
        aria-label="Testimonios de pacientes"
      >
        <span className={s.featuredMark} aria-hidden="true">“</span>

        <div key={index} className={s.featuredSlide} aria-live="polite">
          <blockquote className={s.featuredQuote}>{t.texto}</blockquote>
          <div className={s.featuredAuthor}>
            <span className={s.avatarLg} aria-hidden="true">{iniciales(t.autor)}</span>
            <span>
              <strong>{t.autor}</strong>
              <small>Paciente desde {t.desde}</small>
            </span>
          </div>
        </div>

        <div className={s.featuredNav}>
          <button type="button" className={s.navBtn} onClick={() => go(index - 1)} aria-label="Testimonio anterior">
            <IconArrow dir="left" />
          </button>
          <span className={s.counter}>
            <strong>{String(index + 1).padStart(2, '0')}</strong> / {String(total).padStart(2, '0')}
          </span>
          <button type="button" className={s.navBtn} onClick={() => go(index + 1)} aria-label="Siguiente testimonio">
            <IconArrow />
          </button>
        </div>

        <div className={s.featuredProgress} aria-hidden="true">
          <span key={index} className={`${s.featuredProgressBar} ${paused ? s.progressPaused : ''}`} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />
        </div>
      </div>

      <div className={s.avatarRail} role="tablist" aria-label="Elegir testimonio">
        {TESTIMONIOS.map((item, i) => (
          <button
            key={item.autor}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Testimonio de ${item.autor}`}
            className={`${s.railBtn} ${i === index ? s.railActive : ''}`}
            onClick={() => go(i)}
          >
            {iniciales(item.autor)}
          </button>
        ))}
      </div>

      {/* Cinta en movimiento con todos los testimonios */}
      <div className={s.marquee} aria-hidden="true">
        <div className={s.marqueeTrack}>
          {[...TESTIMONIOS, ...TESTIMONIOS].map((item, i) => (
            <div key={`${item.autor}-${i}`} className={s.marqueeCard}>
              <p>“{item.texto}”</p>
              <span>
                <b>{item.autor}</b> · Paciente desde {item.desde}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =================== FAQ =================== */

const FAQS: { q: string; a: string }[] = [
  {
    q: '¿La terapia online tiene la misma efectividad que la presencial?',
    a: 'Sí. La evidencia clínica muestra que la terapia en línea ofrece resultados comparables a la consulta presencial, con la ventaja de conectarte desde la comodidad, privacidad y seguridad de tu hogar, sin perder tiempo en traslados. Mantengo el mismo encuadre clínico, calidad y confidencialidad en cada sesión.',
  },
  {
    q: '¿Qué ocurre exactamente en la primera sesión?',
    a: 'Es un espacio de escucha y comprensión de 60 minutos. Conversaremos sobre lo que estás viviendo hoy, aclararemos tus dudas y trazaremos juntos una ruta clara de trabajo adaptada a tu ritmo. No necesitas preparar un discurso; yo te guío paso a paso.',
  },
  {
    q: '¿Cuánto dura cada sesión y cuánto cuesta?',
    a: `Todas las sesiones duran 60 minutos y son online. La terapia individual tiene un valor de ${money(PRECIO.individual)} USD y la terapia de pareja ${money(PRECIO.pareja)} USD por sesión.`,
  },
  {
    q: '¿Cuántas sesiones voy a necesitar?',
    a: 'Cada persona y cada pareja tiene su propio tiempo. Desde las primeras sesiones comenzarás a sentir mayor claridad y alivio, y juntos iremos evaluando tu avance con total honestidad y transparencia.',
  },
  {
    q: '¿Tienen planes de varias sesiones?',
    a: 'Sí. A partir de la segunda sesión puedes elegir un plan de 4, 8 o 12 sesiones (vigencia de 30, 60 o 90 días) con un valor por sesión menor. Se pagan por adelantado y no se renuevan automáticamente.',
  },
  {
    q: '¿Qué pasa si necesito cambiar o cancelar una sesión?',
    a: 'Para conservar tu sesión, cualquier cambio o cancelación debe comunicarse con al menos 48 horas de anticipación.',
  },
  {
    q: '¿Atienden a personas fuera de Ecuador?',
    a: 'Sí. Al ser 100% online puedo acompañarte desde donde estés, en Ecuador o en el exterior. En pagos internacionales pueden aplicar cargos por transacción.',
  },
  {
    q: '¿Cómo reservo mi horario?',
    a: `Toca cualquier botón de WhatsApp de esta página: se abrirá la conversación con tu mensaje listo. Ahí coordinamos tu horario disponible (${HORARIO.toLowerCase()}) y la forma de pago.`,
  },
];

/* =================== PÁGINA =================== */

export default function Landing({ fontClassName = '' }: { fontClassName?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [faqOpen, setFaqOpen] = useState(0);
  const [tipoPlan, setTipoPlan] = useState<TipoPlan>('individual');
  const [fotoOk, setFotoOk] = useState(true);
  const [showSticky, setShowSticky] = useState(false);
  const [revealReady, setRevealReady] = useState(false);

  // Aparición de elementos al hacer scroll (si JS falla, el contenido igual se ve)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    setRevealReady(true);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add(s.revealed);
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    // Las listas escalonadas reciben su índice para entrar en cascada
    root.querySelectorAll<HTMLElement>(`.${s.stagger}`).forEach((list) => {
      Array.from(list.children).forEach((child, i) => (child as HTMLElement).style.setProperty('--i', String(i)));
    });
    root.querySelectorAll(`.${s.reveal}, .${s.stagger}, .${s.lineDraw}`).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Barra de progreso de lectura, botón fijo de WhatsApp y parallax suave
  useEffect(() => {
    let raf = 0;
    const parallaxEls = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-parallax]') ?? []);
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const pct = max > 0 ? window.scrollY / max : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${pct})`;
      setShowSticky(window.scrollY > 700);
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const speed = Number(el.dataset.parallax) || 0;
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        const y = Math.max(-70, Math.min(70, offset));
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Luz que sigue al cursor (data-spot) e inclinación 3D sutil (data-tilt)
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target as Element;
    const card = target.closest<HTMLElement>('[data-spot]');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
    const tilt = target.closest<HTMLElement>('[data-tilt]');
    if (tilt) {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty('--ry', `${(px * 5).toFixed(2)}deg`);
      tilt.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`);
    }
  };

  const onPointerOut = (e: ReactPointerEvent<HTMLDivElement>) => {
    const tilt = (e.target as Element).closest<HTMLElement>('[data-tilt]');
    if (!tilt) return;
    const next = e.relatedTarget as Node | null;
    if (next && tilt.contains(next)) return;
    tilt.style.setProperty('--rx', '0deg');
    tilt.style.setProperty('--ry', '0deg');
  };

  const R = s.reveal;

  return (
    <div
      ref={rootRef}
      data-landing-root=""
      className={`${s.page} ${revealReady ? s.revealOn : ''} ${fontClassName}`}
      onPointerMove={onPointerMove}
      onPointerOut={onPointerOut}
    >
      {/* Protección: si el layout general del sitio tuviera menú o pie, se ocultan en esta página */}
      <style>{`body:has([data-landing-root]) :is(nav, header, footer):not([data-landing-root] *){display:none!important}`}</style>

      <div className={s.scrollProgress} aria-hidden="true">
        <div ref={progressRef} className={s.scrollProgressBar} />
      </div>

      {/* ================= HEADER (sin menú) ================= */}
      <header className={s.header}>
        <div className={`${s.container} ${s.headerInner}`}>
          <a
            href="#inicio"
            className={s.brandLogo}
            aria-label="Ir al inicio"
            onClick={(e: ReactMouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <Logo />
          </a>
          <div className={s.headerRight}>
            <div className={s.trustPill}>
              <span className={s.trustDot} />
              <span>Atención 100% Online • Confidencialidad Clínica</span>
            </div>
            <WaButton label="Header" small className={s.headerCta}>
              Agendar
            </WaButton>
          </div>
        </div>
      </header>

      <main>
        {/* ================= 1. HERO + VSL ================= */}
        <section id="inicio" className={`${s.section} ${s.hero}`}>
          <div className={s.orbs} aria-hidden="true" data-parallax="0.12">
            <span className={`${s.orb} ${s.orb1}`} />
            <span className={`${s.orb} ${s.orb2}`} />
            <span className={`${s.orb} ${s.orb3}`} />
          </div>
          <svg className={`${s.leaf} ${s.leafA}`} viewBox="0 0 40 60" aria-hidden="true"><path d="M20 2C6 18 4 40 20 58 36 40 34 18 20 2Z" /><path d="M20 8v48" /></svg>
          <svg className={`${s.leaf} ${s.leafB}`} viewBox="0 0 40 60" aria-hidden="true"><path d="M20 2C6 18 4 40 20 58 36 40 34 18 20 2Z" /><path d="M20 8v48" /></svg>

          <div className={s.container}>
            <span className={`${s.eyebrow} ${s.fadeUp}`}>Psicología Clínica Humanista e Integrativa • Atención Online</span>

            <h1 className={s.heroTitle} aria-label="No tienes que seguir cargando en silencio con lo que hoy te roba la paz.">
              <span aria-hidden="true">
                <AnimatedWords text="No tienes que seguir cargando en silencio con lo que hoy te roba la paz." startDelay={0.1} />
              </span>
            </h1>

            <p className={`${s.heroSub} ${s.fadeUp}`} style={{ animationDelay: '0.75s' }}>
              Un espacio terapéutico seguro, confidencial y sin juicios para sanar la ansiedad, atravesar un duelo o reconstruir tu relación de pareja con el acompañamiento de más de 20 años de experiencia clínica.
            </p>

            <div className={s.riseIn} style={{ animationDelay: '0.9s' }}>
              <VideoVSL onCtaClick={() => scrollToId('modalidades')} />
            </div>

            <p className={`${s.videoCaption} ${s.fadeUp}`} style={{ animationDelay: '1.15s' }}>
              🔊 El video inicia sin sonido: toca <strong>“Activar sonido”</strong> para escucharlo. Son solo 2 minutos que pueden cambiar cómo te sientes.
            </p>

            <div className={`${s.heroCtaGroup} ${s.fadeUp}`} style={{ animationDelay: '1.3s' }}>
              <WaButton label="Hero" pulse>
                Agendar mi primera sesión
              </WaButton>
              <span className={s.ctaMicrocopy}>
                Individual {money(PRECIO.individual)} • Pareja {money(PRECIO.pareja)} • Sesiones de 60 min • {HORARIO}
              </span>
            </div>

            <div className={`${s.trustStrip} ${s.stagger}`}>
              <div data-spot="">
                <strong><Counter to={20} prefix="+" /> años</strong>
                <span>de experiencia clínica</span>
              </div>
              <div data-spot="">
                <strong><Counter to={100} suffix="%" /> online</strong>
                <span>desde Ecuador o el exterior</span>
              </div>
              <div data-spot="">
                <strong><Counter to={60} /> minutos</strong>
                <span>de atención exclusiva</span>
              </div>
              <div data-spot="">
                <strong>Confidencial</strong>
                <span>y libre de juicios</span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2. ESPEJO EMOCIONAL ================= */}
        <section className={`${s.section} ${s.bgWhite}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <h2>Por fuera cumples con todo, pero por dentro sientes que ya no puedes más</h2>
              <p>Muchas personas postergamos pedir ayuda porque nos enseñaron a “ser fuertes” y resolver todo por nuestra cuenta. Si te identificas con alguna de estas situaciones, este espacio es para ti:</p>
            </div>

            <div className={s.grid2}>
              <div className={`${s.painCard} ${R} ${s.fromLeft}`} data-spot="" data-tilt="">
                <span className={s.tag}>Terapia Individual</span>
                <h3>Cuando sientes que tu mundo interno pesa demasiado</h3>
                <ul className={`${s.checkList} ${s.stagger}`}>
                  <li><Check /><span>Te despiertas con un nudo en el pecho o pensamientos acelerados que no te dejan descansar.</span></li>
                  <li><Check /><span>Atraviesas un <strong>duelo, ruptura o pérdida</strong> y sientes que tu entorno espera que “ya lo superes”.</span></li>
                  <li><Check /><span>Cargaste durante años con las necesidades de todos, pero hoy sientes un vacío o agotamiento emocional.</span></li>
                  <li><Check /><span>Tu autoestima se ha ido apagando y te cuesta poner límites sin sentir culpa.</span></li>
                </ul>
              </div>

              <div className={`${s.painCard} ${R} ${s.fromRight}`} style={delay(0.1)} data-spot="" data-tilt="">
                <span className={s.tag}>Terapia de Pareja</span>
                <h3>Cuando la relación duele más de lo que acompaña</h3>
                <ul className={`${s.checkList} ${s.stagger}`}>
                  <li><Check /><span>Las conversaciones terminan siempre en discusiones, silencios incómodos o reproches.</span></li>
                  <li><Check /><span>Están atravesando una crisis, una transición importante o una pérdida de confianza y no saben cómo volver a conectar.</span></li>
                  <li><Check /><span>Se quieren, pero sienten que hablan idiomas distintos y se están hiriendo sin querer.</span></li>
                  <li><Check /><span>Necesitan un espacio neutral y profesional para tomar decisiones con claridad y respeto.</span></li>
                </ul>
              </div>
            </div>

            <div className={`${s.inlineCta} ${R}`}>
              <p>Si te viste reflejado en alguna de estas líneas, no tienes que esperar a “estar peor” para pedir ayuda.</p>
              <WaButton label="Espejo emocional" variant="sage">
                Quiero dar el primer paso
              </WaButton>
            </div>
          </div>
        </section>

        {/* ================= 3. REENCUADRE DE VALOR ================= */}
        <section className={`${s.section} ${s.bgCream}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <h2>¿Por qué un proceso terapéutico real transforma tu vida (donde los consejos rápidos fallan)?</h2>
            </div>

            <div className={`${s.valueIntro} ${R}`}>
              <p>Hoy existen plataformas masivas donde cada semana te atiende una persona distinta con respuestas de manual. Pero las heridas emocionales profundas y las crisis de pareja no se resuelven con soluciones en serie.</p>
              <p>Ir a terapia no es “pagar una hora para desahogarte”. Es invertir en un <strong>criterio clínico sólido</strong> que te ayuda a ver los puntos ciegos que hoy te mantienen estancado, entender la raíz de lo que te duele y darte herramientas concretas para que recuperes el control de tu vida.</p>
            </div>

            <div className={`${s.comparisonBox} ${R} ${s.zoomIn}`}>
              <table className={s.comparisonTable}>
                <thead>
                  <tr>
                    <th>Enfoque superficial / Intentar solo</th>
                    <th>Proceso Clínico con Dra. Denisse Barcia</th>
                  </tr>
                </thead>
                <tbody className={s.stagger}>
                  <tr>
                    <td><span className={s.xMark}>✕</span> Consejos genéricos de internet que alivian solo por un par de días.</td>
                    <td><span className={s.okMark}>✓</span> <strong>Enfoque humanista e integrativo</strong> adaptado a tu historia única.</td>
                  </tr>
                  <tr>
                    <td><span className={s.xMark}>✕</span> Rotación de terapeutas o sesiones apresuradas de 30–40 minutos.</td>
                    <td><span className={s.okMark}>✓</span> <strong>60 minutos completos</strong> de atención exclusiva y continuidad clínica.</td>
                  </tr>
                  <tr>
                    <td><span className={s.xMark}>✕</span> Sentirte juzgado o etiquetado bajo un diagnóstico frío.</td>
                    <td><span className={s.okMark}>✓</span> <strong>Contención genuina y sin juicios</strong>, respetando tu propio ritmo emocional.</td>
                  </tr>
                  <tr>
                    <td><span className={s.xMark}>✕</span> Dependencia indefinida sin notar cambios reales en tu día a día.</td>
                    <td><span className={s.okMark}>✓</span> <strong>Autonomía emocional:</strong> herramientas prácticas para toda la vida.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ================= 4. METODOLOGÍA ================= */}
        <section className={`${s.section} ${s.bgSage}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <h2>Un camino claro y personalizado hacia tu bienestar emocional</h2>
              <p>El acompañamiento profesional lo pongo yo, pero la verdadera magia de tu transformación la construyes tú paso a paso.</p>
            </div>

            <div className={`${s.grid3} ${s.phases} ${s.lineDraw}`}>
              {[
                ['Contención y Claridad', 'Desde la primera sesión cuentas con un espacio confidencial donde puedes soltar la armadura con total libertad. Ordenamos lo que hoy sientes abrumador para que salgas con alivio y dirección.'],
                ['Comprensión Profunda', 'Identificamos los patrones emocionales, heridas o dinámicas de pareja que hoy te frenan. Integramos distintas herramientas terapéuticas ajustadas a lo que tú realmente necesitas.'],
                ['Autonomía Emocional', 'Mi objetivo no es que dependas de la terapia para siempre, sino ayudarte a despertar tus propios recursos internos para poner límites sanos y sostener relaciones equilibradas.'],
              ].map(([titulo, texto], i) => (
                <div key={titulo} className={`${s.phaseCard} ${R}`} style={delay(i * 0.14)} data-spot="" data-tilt="">
                  <div className={s.phaseNum}>{i + 1}</div>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 5. PERFIL PROFESIONAL ================= */}
        <section className={`${s.section} ${s.bgWhite} ${s.bioSection}`}>
          <div className={s.container}>
            <div className={s.bioGrid}>
              <div className={`${s.bioVisual} ${R} ${s.fromLeft}`} data-parallax="-0.05">
                <span className={s.bioRing} aria-hidden="true" />
                <span className={s.bioBlobBg} aria-hidden="true" />
                <div className={s.bioPhotoFrame}>
                  {fotoOk ? (
                    <Image
                      src={fotoDra}
                      placeholder="blur"
                      alt="Dra. Denisse Barcia, psicóloga clínica, en su espacio de atención online"
                      fill
                      sizes="(max-width: 860px) 90vw, 460px"
                      style={{ objectFit: 'cover', objectPosition: '50% 25%' }}
                      onError={() => setFotoOk(false)}
                    />
                  ) : (
                    <div className={s.photoFallback}>
                      <p className={s.serif}>Dra. Denisse Barcia</p>
                      <span>Psicóloga Clínica</span>
                    </div>
                  )}
                </div>
                <div className={`${s.floatBadge} ${s.floatBadgeA}`}>
                  <strong>+20</strong>
                  <span>años de experiencia clínica</span>
                </div>
                <div className={`${s.floatBadge} ${s.floatBadgeB}`}>
                  <span className={s.liveDot} aria-hidden="true" />
                  <span>Atención 100% online</span>
                </div>
              </div>

              <div className={`${s.bioContent} ${R} ${s.fromRight}`} style={delay(0.12)}>
                <span className={s.eyebrow}>Quién te acompaña</span>
                <h2>Dra. Denisse Barcia</h2>
                <p className={s.bioRole}>Psicóloga clínica · Adultos y parejas</p>

                <p>Cuento con <strong>más de 20 años de experiencia clínica</strong> acompañando a adultos y parejas en procesos de ansiedad, duelo, autoestima y crisis de relación.</p>

                <p>Trabajo desde un <strong>enfoque humanista e integrativo</strong>: cada proceso se adapta a tu historia, a tu ritmo y a lo que realmente necesitas, en un espacio cálido, confidencial y libre de juicios.</p>

                <p>Atiendo exclusivamente en modalidad online, con el mismo encuadre y la misma calidad clínica en cada sesión, para acompañarte desde donde estés, en Ecuador o en el exterior.</p>

                <ul className={`${s.focusChips} ${s.stagger}`}>
                  {['Ansiedad y estrés', 'Duelos y pérdidas', 'Autoestima y límites', 'Terapia de pareja', 'Gestión emocional', 'Transiciones de vida'].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>

                <div className={`${s.credentialsBar} ${s.stagger}`}>
                  <div className={s.credItem}><strong>+20 Años</strong><span>De trayectoria clínica</span></div>
                  <div className={s.credItem}><strong>Humanista</strong><span>Enfoque integrativo y personalizado</span></div>
                  <div className={s.credItem}><strong>100% Online</strong><span>Privacidad desde tu hogar</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 6. MODALIDADES ================= */}
        <section id="modalidades" className={`${s.section} ${s.bgCream}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <span className={s.eyebrow}>Tu primera sesión</span>
              <h2>Elige el espacio terapéutico que necesitas hoy</h2>
              <p>Cada sesión es un encuentro clínico completo de <strong>60 minutos</strong>, online, diseñado exclusivamente para ti o para tu relación, sin prisas y con atención personalizada.</p>
            </div>

            <div className={s.grid2}>
              <div className={`${s.pricingCard} ${R} ${s.fromLeft}`} data-spot="" data-tilt="">
                <div>
                  <span className={s.pricingBadge}>Modalidad 1 a 1</span>
                  <h3>Terapia Individual</h3>
                  <p className={s.pricingFor}>Un espacio para comprender lo que sientes y trabajar en aquello que está afectando tu bienestar emocional.</p>

                  <div className={s.priceRow}>
                    <span className={s.priceAmount}>{money(PRECIO.individual)}</span>
                    <span className={s.priceCurrency}>USD / sesión de 60 min · online</span>
                  </div>

                  <p className={s.listTitle}>Podemos abordar:</p>
                  <ul className={`${s.checkList} ${s.stagger}`}>
                    <li><Check /><span>Ansiedad y estrés.</span></li>
                    <li><Check /><span>Autoestima y límites.</span></li>
                    <li><Check /><span>Duelos y pérdidas.</span></li>
                    <li><Check /><span>Gestión emocional.</span></li>
                    <li><Check /><span>Cambios y transiciones de vida.</span></li>
                  </ul>
                </div>

                <WaButton label="Terapia Individual" pulse>
                  Reservar Terapia Individual
                </WaButton>
              </div>

              <div className={`${s.pricingCard} ${s.featuredCard} ${R} ${s.fromRight}`} style={delay(0.1)} data-spot="" data-tilt="">
                <div>
                  <span className={s.pricingBadge}>Modalidad Conjunta</span>
                  <h3>Terapia de Pareja</h3>
                  <p className={s.pricingFor}>Un espacio para escucharse, comprender lo que está sucediendo en su relación y explorar nuevas formas de vincularse.</p>

                  <div className={s.priceRow}>
                    <span className={s.priceAmount}>{money(PRECIO.pareja)}</span>
                    <span className={s.priceCurrency}>USD / sesión de 60 min · online</span>
                  </div>

                  <p className={s.listTitle}>Podemos trabajar en:</p>
                  <ul className={`${s.checkList} ${s.stagger}`}>
                    <li><Check /><span>Comunicación.</span></li>
                    <li><Check /><span>Resolución de conflictos.</span></li>
                    <li><Check /><span>Distanciamiento emocional.</span></li>
                    <li><Check /><span>Confianza y vínculo afectivo.</span></li>
                    <li><Check /><span>Duelos y cambios en la relación.</span></li>
                  </ul>
                </div>

                <WaButton label="Terapia de Pareja" variant="sage" pulse>
                  Reservar Terapia de Pareja
                </WaButton>
              </div>
            </div>

            <div className={`${s.scheduleBanner} ${R}`}>
              📅 <strong>Horarios de atención:</strong> Lunes a viernes de <strong>16h00 a 20h00</strong> (Hora Ecuador / LATAM).<br />
              <em>Cupos semanales limitados para garantizar una atención dedicada y rigurosa a cada paciente.</em>
            </div>
          </div>
        </section>

        {/* ================= 7. CÓMO AGENDAR ================= */}
        <section className={`${s.section} ${s.bgWhite}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <h2>Agendar te toma menos de 2 minutos</h2>
              <p>Sin formularios largos ni llamadas incómodas.</p>
            </div>
            <div className={`${s.steps} ${s.lineDraw}`}>
              {[
                ['💬', 'Escríbeme por WhatsApp', 'Toca cualquier botón de esta página y se abrirá WhatsApp con tu mensaje listo.'],
                ['📅', 'Elige tu horario', 'Coordinamos el día y la hora que mejor te funcionen, de lunes a viernes entre 16h00 y 20h00.'],
                ['💻', 'Conéctate desde casa', 'Recibes el enlace de tu videollamada privada y empezamos tu sesión de 60 minutos.'],
              ].map(([icono, titulo, texto], i) => (
                <div key={titulo} className={`${s.step} ${R}`} style={delay(i * 0.14)} data-spot="" data-tilt="">
                  <span className={s.stepIcon} aria-hidden="true">{icono}</span>
                  <span className={s.stepNum}>Paso {i + 1}</span>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 8. PLANES ================= */}
        <section id="planes" className={`${s.section} ${s.bgWarm}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <span className={s.eyebrow}>Desde tu segunda sesión</span>
              <h2>Planes de acompañamiento para dar continuidad a tu proceso</h2>
              <p>Si deseas sostener tu proceso terapéutico en el tiempo, puedes elegir un plan con un valor por sesión más bajo. Todas las sesiones son online y de 60 minutos.</p>
            </div>

            <div className={s.tabs} role="tablist" aria-label="Tipo de plan">
              <span className={`${s.tabSlider} ${tipoPlan === 'pareja' ? s.tabSliderRight : ''}`} aria-hidden="true" />
              {(
                [
                  ['individual', 'Individual'],
                  ['pareja', 'Pareja'],
                ] as const
              ).map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tipoPlan === key} className={`${s.tab} ${tipoPlan === key ? s.tabActive : ''}`} onClick={() => setTipoPlan(key)}>
                  {label}
                </button>
              ))}
            </div>

            <div className={s.grid3} key={tipoPlan}>
              {PLANES[tipoPlan].map((plan, i) => {
                const ahorro = plan.sesiones * PRECIO[tipoPlan] - plan.total;
                const esMejorValor = i === PLANES[tipoPlan].length - 1;
                const etiqueta = tipoPlan === 'individual' ? 'Individual' : 'de Pareja';
                return (
                  <div key={plan.nombre} className={`${s.planCard} ${s.planEnter} ${esMejorValor ? s.planBest : ''}`} style={{ animationDelay: `${i * 0.1}s` }} data-spot="" data-tilt="">
                    {esMejorValor && <span className={s.planRibbon}>Menor valor por sesión</span>}
                    <h3>{plan.nombre}</h3>
                    <p className={s.planMeta}>{plan.sesiones} sesiones · {plan.dias} días</p>
                    <p className={s.planTotal}>{money(plan.total)} <span>USD</span></p>
                    <p className={s.planPer}>{money(plan.porSesion)} por sesión</p>
                    {ahorro > 0 && <p className={s.planSave}>Ahorras {money(ahorro)} frente a sesiones sueltas</p>}
                    <WaButton
                      label={`Plan ${plan.nombre} ${etiqueta}`}
                      variant={esMejorValor ? 'primary' : 'outline'}
                      small
                    >
                      Quiero este plan
                    </WaButton>
                  </div>
                );
              })}
            </div>

            <div className={`${s.conditionsBox} ${R}`}>
              <h3>Información importante antes de iniciar tu proceso</h3>
              <ul className={`${s.checkList} ${s.stagger}`}>
                {CONDICIONES.map((c) => (
                  <li key={c}><Check /><span>{c}</span></li>
                ))}
              </ul>
              <p className={s.conditionsNote}>En pagos internacionales pueden aplicar cargos por transacción.</p>
            </div>
          </div>
        </section>

        {/* ================= 9. TESTIMONIOS ================= */}
        <section className={`${s.section} ${s.testimonialsSection}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <span className={s.eyebrow}>Lo que dicen mis pacientes</span>
              <h2>Lo que sucede cuando te das el permiso de pedir ayuda</h2>
            </div>

            <div className={`${R} ${s.zoomIn}`}>
              <TestimonialsShowcase />
            </div>

            <div className={`${s.inlineCta} ${R}`}>
              <p>Tu historia también puede cambiar a partir de una conversación.</p>
              <WaButton label="Testimonios" pulse>
                Quiero agendar mi sesión
              </WaButton>
            </div>
          </div>
        </section>

        {/* ================= 10. FAQ ================= */}
        <section className={`${s.section} ${s.bgCream}`}>
          <div className={s.containerNarrow}>
            <div className={`${s.sectionHeader} ${R}`}>
              <h2>Resolvemos tus dudas antes de dar el primer paso</h2>
            </div>

            <div className={s.faqList}>
              {FAQS.map((f, i) => {
                const open = faqOpen === i;
                return (
                  <div key={f.q} className={`${s.faqItem} ${open ? s.faqActive : ''}`}>
                    <button type="button" className={s.faqQuestion} aria-expanded={open} onClick={() => setFaqOpen(open ? -1 : i)}>
                      <span>{f.q}</span>
                      <span className={s.faqIcon} aria-hidden="true">+</span>
                    </button>
                    <div className={s.faqAnswer}>
                      <div className={s.faqAnswerInner}>{f.a}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 11. CIERRE ================= */}
        <section className={`${s.section} ${s.closing}`}>
          <div className={s.orbs} aria-hidden="true" data-parallax="0.12">
            <span className={`${s.orb} ${s.orb2}`} />
            <span className={`${s.orb} ${s.orb3}`} />
          </div>
          <div className={`${s.container} ${R}`}>
            <h2>El acompañamiento lo pongo yo; el primer paso hacia tu paz lo das tú</h2>
            <p>Hoy tienes dos caminos: cerrar esta página y seguir intentando sostener todo en silencio esperando que el tiempo lo resuelva solo… o regalarte un espacio seguro, profesional y humano para empezar a sanar de verdad.</p>
            <div className={s.closingCtas}>
              <WaButton label="Cierre" pulse>
                Agendar mi sesión por WhatsApp
              </WaButton>
              <ScrollButton to="modalidades" variant="outline">
                Ver modalidades y precios
              </ScrollButton>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER (sin enlaces de salida) ================= */}
      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.footerLogo}>
            <Logo leafStroke="#FFFFFF" />
          </div>
          <p>Atención Psicológica 100% Online • {HORARIO}</p>
          <p className={s.footerWa}>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackContact('Footer')}>
              WhatsApp: {WHATSAPP_VISIBLE}
            </a>
          </p>
          <p>Confidencialidad y Ética Profesional • © {new Date().getFullYear()} Dra. Denisse Barcia. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* ================= BOTÓN FIJO DE WHATSAPP ================= */}
      <div className={`${s.stickyCta} ${showSticky ? s.stickyVisible : ''}`}>
        <WaButton label="CTA fijo" pulse className={s.stickyBtn}>
          Agenda tu sesión por WhatsApp
        </WaButton>
      </div>
    </div>
  );
}
