'use client';

// app/landing/Landing.tsx
// Landing sin menú ni enlaces de salida: la única acción posible es escribir por WhatsApp.
// Todo enlace a WhatsApp lleva 🌐 delante (en el botón y al inicio del mensaje)
// para activar el flujo del CRM.

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Image from 'next/image';
import VideoVSL from './VideoVSL';
import s from './landing.module.css';

/* =================== DATOS EDITABLES =================== */

const WHATSAPP = '593995321569';
const WHATSAPP_VISIBLE = '+593 99 532 1569';
const CRM_ICON = '🌐';
const HORARIO = 'Lunes a viernes de 16h00 a 20h00';
const FOTO_DRA = '/assets/dra-barcia-psicologa-clinica.jpg'; // misma foto que usa drabarcia.com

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
  { texto: 'Las sesiones online fueron perfectas para mi ritmo de vida. Me sentí escuchado y comprendido desde el primer momento. Muy recomendable.', autor: 'Carlos L.', desde: 2023 },
  { texto: 'El proceso de duelo fue muy difícil, pero tener a la Dra. Barcia como guía hizo toda la diferencia. Su empatía es genuina y se nota en cada sesión.', autor: 'Sofía G.', desde: 2023 },
  { texto: 'Después de años buscando ayuda profesional, por fin encontré un espacio donde me siento segura. La Dra. Barcia tiene un don para escuchar sin juzgar.', autor: 'Laura P.', desde: 2021 },
  { texto: 'Quería entender más sobre mi situación, porque siempre he tenido apego muy fuerte cuando he estado en pareja, la psicóloga me ayudó a entenderme a mi mismo y superar todos esos miedos al abandono.', autor: 'Patricio L.', desde: 2024 },
  { texto: 'Nunca pensé que hablar con alguien pudiera cambiar tanto mi perspectiva. Me ayudó a entender mis patrones y a soltar lo que no me pertenecía.', autor: 'Daniel F.', desde: 2022 },
  { texto: 'Empecé terapia con mucho escepticismo, pero desde la primera sesión sentí confianza. Hoy tengo herramientas que uso todos los días para mi bienestar.', autor: 'Roberto T.', desde: 2024 },
];

const MSG_GENERAL = 'Hola Dra. Denisse, vi su página y deseo agendar una primera sesión.';

/* =================== UTILIDADES =================== */

// $1.080 · $92,50 · $80 (formato Ecuador)
function money(n: number): string {
  const [ent, dec] = n.toFixed(2).split('.');
  const conPuntos = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${conPuntos}${dec === '00' ? '' : `,${dec}`}`;
}

// Todo mensaje a WhatsApp empieza con 🌐 (activador del CRM)
function wa(mensaje: string): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${CRM_ICON} ${mensaje}`)}`;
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

/* =================== COMPONENTES =================== */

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

// Botón de WhatsApp: 🌐 siempre delante + efectos (brillo, pulso, elevación)
type WaVariant = 'primary' | 'sage' | 'outline' | 'light';

interface WaButtonProps {
  mensaje: string;
  label: string;
  variant?: WaVariant;
  pulse?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
}

function WaButton({ mensaje, label, variant = 'primary', pulse = false, small = false, className = '', children }: WaButtonProps) {
  const variants: Record<WaVariant, string> = { primary: s.btnPrimary, sage: s.btnSage, outline: s.btnOutline, light: s.btnLight };
  const variantClass = variants[variant];
  return (
    <a
      href={wa(mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      className={`${s.btn} ${s.btnFx} ${variantClass} ${pulse ? s.btnPulse : ''} ${small ? s.btnSmall : ''} ${className}`}
      onClick={() => trackContact(label)}
    >
      <span className={s.waIcon} aria-hidden="true">{CRM_ICON}</span>
      <span>{children}</span>
      <span className={s.btnArrow} aria-hidden="true">→</span>
    </a>
  );
}

// Botón interno (no sale de la página): baja a una sección
type ScrollVariant = 'primary' | 'sage' | 'outline';

interface ScrollButtonProps {
  to: string;
  variant?: ScrollVariant;
  pulse?: boolean;
  children: ReactNode;
}

function ScrollButton({ to, variant = 'primary', pulse = false, children }: ScrollButtonProps) {
  const variants: Record<ScrollVariant, string> = { primary: s.btnPrimary, sage: s.btnSage, outline: s.btnOutline };
  const variantClass = variants[variant];
  return (
    <a
      href={`#${to}`}
      className={`${s.btn} ${s.btnFx} ${variantClass} ${pulse ? s.btnPulse : ''}`}
      onClick={(e) => { e.preventDefault(); scrollToId(to); }}
    >
      <span>{children}</span>
      <span className={s.btnArrow} aria-hidden="true">→</span>
    </a>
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
    a: `Toca cualquier botón ${CRM_ICON} de esta página: se abrirá WhatsApp con tu mensaje listo. Ahí coordinamos tu horario disponible (${HORARIO.toLowerCase()}) y la forma de pago.`,
  },
];

/* =================== PÁGINA =================== */

export default function Landing({ fontClassName = '' }: { fontClassName?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [faqOpen, setFaqOpen] = useState(0);
  const [tipoPlan, setTipoPlan] = useState<TipoPlan>('individual');
  const [fotoOk, setFotoOk] = useState(true);
  const [showSticky, setShowSticky] = useState(false);
  const [revealReady, setRevealReady] = useState(false);

  // Animaciones al hacer scroll (si JS falla, el contenido igual se ve)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
    root.querySelectorAll(`.${s.reveal}`).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Barra fija de WhatsApp: aparece al pasar el video
  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 700);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const R = s.reveal; // atajo

  return (
    <div ref={rootRef} data-landing-root="" className={`${s.page} ${revealReady ? s.revealOn : ''} ${fontClassName}`}>
      {/* Protección: si el layout general del sitio tuviera menú o pie, se ocultan en esta página */}
      <style>{`body:has([data-landing-root]) :is(nav, header, footer):not([data-landing-root] *){display:none!important}`}</style>

      {/* ================= HEADER (sin menú) ================= */}
      <header className={s.header}>
        <div className={`${s.container} ${s.headerInner}`}>
          <a href="#inicio" className={s.brandLogo} aria-label="Ir al inicio" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <Logo />
          </a>
          <div className={s.headerRight}>
            <div className={s.trustPill}>
              <span className={s.trustDot} />
              <span>Atención 100% Online • Confidencialidad Clínica</span>
            </div>
            <WaButton mensaje={MSG_GENERAL} label="Header" small className={s.headerCta}>Agendar</WaButton>
          </div>
        </div>
      </header>

      <main>
        {/* ================= 1. HERO + VSL ================= */}
        <section id="inicio" className={`${s.section} ${s.hero}`}>
          <div className={s.heroGlow} aria-hidden="true" />
          <div className={s.container}>
            <span className={`${s.eyebrow} ${s.fadeUp}`}>Psicología Clínica Humanista e Integrativa • Atención Online</span>

            <h1 className={s.fadeUp} style={{ animationDelay: '0.08s' }}>
              No tienes que seguir cargando en silencio con lo que hoy <em className={s.accent}>te roba la paz.</em>
            </h1>

            <p className={`${s.heroSub} ${s.fadeUp}`} style={{ animationDelay: '0.16s' }}>
              Un espacio terapéutico seguro, confidencial y sin juicios para sanar la ansiedad, atravesar un duelo o
              reconstruir tu relación de pareja con el acompañamiento de <strong>más de 20 años de experiencia clínica</strong>.
            </p>

            <div className={s.fadeUp} style={{ animationDelay: '0.24s' }}>
              <VideoVSL onCtaClick={() => scrollToId('modalidades')} />
            </div>

            <p className={s.videoCaption}>
              🔊 El video inicia sin sonido: toca <strong>“Activar sonido”</strong> para escucharlo. Son 4 minutos que pueden cambiar cómo te sientes.
            </p>

            <div className={s.heroCtaGroup}>
              <WaButton mensaje={MSG_GENERAL} label="Hero" pulse>Agendar mi primera sesión</WaButton>
              <span className={s.ctaMicrocopy}>
                Individual {money(PRECIO.individual)} • Pareja {money(PRECIO.pareja)} • Sesiones de 60 min • {HORARIO}
              </span>
            </div>

            <div className={s.trustStrip}>
              <div><strong>+20 años</strong><span>de experiencia clínica</span></div>
              <div><strong>100% online</strong><span>desde Ecuador o el exterior</span></div>
              <div><strong>60 minutos</strong><span>de atención exclusiva</span></div>
              <div><strong>Confidencial</strong><span>y libre de juicios</span></div>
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
              <div className={`${s.painCard} ${R}`}>
                <span className={s.tag}>Terapia Individual</span>
                <h3>Cuando sientes que tu mundo interno pesa demasiado</h3>
                <ul className={s.checkList}>
                  <li><Check /><span>Te despiertas con un nudo en el pecho o pensamientos acelerados que no te dejan descansar.</span></li>
                  <li><Check /><span>Atraviesas un <strong>duelo, ruptura o pérdida</strong> y sientes que tu entorno espera que “ya lo superes”.</span></li>
                  <li><Check /><span>Cargaste durante años con las necesidades de todos, pero hoy sientes un vacío o agotamiento emocional.</span></li>
                  <li><Check /><span>Tu autoestima se ha ido apagando y te cuesta poner límites sin sentir culpa.</span></li>
                </ul>
              </div>

              <div className={`${s.painCard} ${R}`} style={{ transitionDelay: '0.1s' }}>
                <span className={s.tag}>Terapia de Pareja</span>
                <h3>Cuando la relación duele más de lo que acompaña</h3>
                <ul className={s.checkList}>
                  <li><Check /><span>Las conversaciones terminan siempre en discusiones, silencios incómodos o reproches.</span></li>
                  <li><Check /><span>Están atravesando una crisis, una transición importante o una pérdida de confianza y no saben cómo volver a conectar.</span></li>
                  <li><Check /><span>Se quieren, pero sienten que hablan idiomas distintos y se están hiriendo sin querer.</span></li>
                  <li><Check /><span>Necesitan un espacio neutral y profesional para tomar decisiones con claridad y respeto.</span></li>
                </ul>
              </div>
            </div>

            <div className={`${s.inlineCta} ${R}`}>
              <p>Si te viste reflejado en alguna de estas líneas, no tienes que esperar a “estar peor” para pedir ayuda.</p>
              <WaButton mensaje="Hola Dra. Denisse, me identifiqué con lo que leí en su página y quisiera agendar una primera sesión." label="Espejo emocional" variant="sage">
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

            <div className={`${s.comparisonBox} ${R}`}>
              <table className={s.comparisonTable}>
                <thead>
                  <tr>
                    <th>Enfoque superficial / Intentar solo</th>
                    <th>Proceso Clínico con Dra. Denisse Barcia</th>
                  </tr>
                </thead>
                <tbody>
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

            <div className={s.grid3}>
              {[
                ['Contención y Claridad', 'Desde la primera sesión cuentas con un espacio confidencial donde puedes soltar la armadura con total libertad. Ordenamos lo que hoy sientes abrumador para que salgas con alivio y dirección.'],
                ['Comprensión Profunda', 'Identificamos los patrones emocionales, heridas o dinámicas de pareja que hoy te frenan. Integramos distintas herramientas terapéuticas ajustadas a lo que tú realmente necesitas.'],
                ['Autonomía Emocional', 'Mi objetivo no es que dependas de la terapia para siempre, sino ayudarte a despertar tus propios recursos internos para poner límites sanos y sostener relaciones equilibradas.'],
              ].map(([titulo, texto], i) => (
                <div key={titulo} className={`${s.phaseCard} ${R}`} style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className={s.phaseNum}>{i + 1}</div>
                  <h3>{titulo}</h3>
                  <p>{texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 5. BIO ================= */}
        <section className={`${s.section} ${s.bgWhite}`}>
          <div className={s.container}>
            <div className={s.bioGrid}>
              <div className={`${s.bioPhotoWrap} ${R}`}>
                <div className={s.bioPhotoFrame}>
                  {fotoOk ? (
                    <Image
                      src={FOTO_DRA}
                      alt="Dra. Denisse Barcia - Psicóloga Clínica"
                      fill
                      sizes="(max-width: 860px) 420px, 460px"
                      style={{ objectFit: 'cover' }}
                      onError={() => setFotoOk(false)}
                    />
                  ) : (
                    <div className={s.photoFallback}>
                      <p className={s.serif}>Dra. Denisse Barcia</p>
                      <span>Psicóloga Clínica</span>
                    </div>
                  )}
                </div>
                <div className={s.photoBadge}>
                  <strong>+20</strong>
                  <span>años acompañando procesos</span>
                </div>
              </div>

              <div className={`${s.bioContent} ${R}`}>
                <span className={s.eyebrow}>Quién te acompaña</span>
                <h2>Hola, soy Denisse Barcia. Psicóloga clínica con más de 20 años de experiencia</h2>

                <p>Mi vocación no nació en un aula universitaria; nació en casa. Desde niña vi a mi padre —con su uniforme de piloto— estudiando con disciplina su segunda carrera: Psicología Educativa. Mi hermana gemela y yo éramos sus “conejitos de indias” para practicar los test psicológicos. Ahí nació mi profundo interés por comprender al ser humano.</p>

                <p>La vida da giros inesperados: fui madre a los 20 años, remé contra corriente y a los 27 me gradué para iniciar mi camino profesional. Poco tiempo después atravesé un divorcio muy conflictivo. Y aunque ya era psicóloga, entendí algo que ningún libro enseña: <strong>los títulos no te eximen de los golpes de la vida</strong>. A mí también me tocó buscar apoyo profesional y reconstruirme.</p>

                <p>Esa vivencia marcó para siempre mi manera de ejercer. Porque la verdadera empatía no nace solo de la teoría, sino de haber transitado la tormenta y haber sabido salir de ella.</p>

                <p>Hoy atiendo 100% en línea para que puedas conectarte desde la intimidad de tu hogar —donde a veces incluso mis gatos nos acompañan aportando calidez al espacio— con la certeza de que tus sentimientos jamás serán invalidados.</p>

                <div className={s.credentialsBar}>
                  <div className={s.credItem}><strong>+20 Años</strong><span>De trayectoria clínica comprobada</span></div>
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
              <div className={`${s.pricingCard} ${R}`}>
                <div>
                  <span className={s.pricingBadge}>Modalidad 1 a 1</span>
                  <h3>Terapia Individual</h3>
                  <p className={s.pricingFor}>Un espacio para comprender lo que sientes y trabajar en aquello que está afectando tu bienestar emocional.</p>

                  <div className={s.priceRow}>
                    <span className={s.priceAmount}>{money(PRECIO.individual)}</span>
                    <span className={s.priceCurrency}>USD / sesión de 60 min · online</span>
                  </div>

                  <p className={s.listTitle}>Podemos abordar:</p>
                  <ul className={s.checkList}>
                    <li><Check /><span>Ansiedad y estrés.</span></li>
                    <li><Check /><span>Autoestima y límites.</span></li>
                    <li><Check /><span>Duelos y pérdidas.</span></li>
                    <li><Check /><span>Gestión emocional.</span></li>
                    <li><Check /><span>Cambios y transiciones de vida.</span></li>
                  </ul>
                </div>

                <WaButton
                  mensaje={`Hola Dra. Denisse, vi su video y deseo agendar una primera sesión de Terapia Individual (${money(PRECIO.individual)}).`}
                  label="Terapia Individual"
                  pulse
                >
                  Reservar Terapia Individual
                </WaButton>
              </div>

              <div className={`${s.pricingCard} ${s.featured} ${R}`} style={{ transitionDelay: '0.1s' }}>
                <div>
                  <span className={s.pricingBadge}>Modalidad Conjunta</span>
                  <h3>Terapia de Pareja</h3>
                  <p className={s.pricingFor}>Un espacio para escucharse, comprender lo que está sucediendo en su relación y explorar nuevas formas de vincularse.</p>

                  <div className={s.priceRow}>
                    <span className={s.priceAmount}>{money(PRECIO.pareja)}</span>
                    <span className={s.priceCurrency}>USD / sesión de 60 min · online</span>
                  </div>

                  <p className={s.listTitle}>Podemos trabajar en:</p>
                  <ul className={s.checkList}>
                    <li><Check /><span>Comunicación.</span></li>
                    <li><Check /><span>Resolución de conflictos.</span></li>
                    <li><Check /><span>Distanciamiento emocional.</span></li>
                    <li><Check /><span>Confianza y vínculo afectivo.</span></li>
                    <li><Check /><span>Duelos y cambios en la relación.</span></li>
                  </ul>
                </div>

                <WaButton
                  mensaje={`Hola Dra. Denisse, vimos su video y deseamos agendar una primera sesión de Terapia de Pareja (${money(PRECIO.pareja)}).`}
                  label="Terapia de Pareja"
                  variant="sage"
                  pulse
                >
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
            <div className={s.steps}>
              {[
                [`${CRM_ICON}`, 'Escríbeme por WhatsApp', 'Toca cualquier botón de esta página y se abrirá WhatsApp con tu mensaje listo.'],
                ['📅', 'Elige tu horario', 'Coordinamos el día y la hora que mejor te funcionen, de lunes a viernes entre 16h00 y 20h00.'],
                ['💻', 'Conéctate desde casa', 'Recibes el enlace de tu videollamada privada y empezamos tu sesión de 60 minutos.'],
              ].map(([icono, titulo, texto], i) => (
                <div key={titulo} className={`${s.step} ${R}`} style={{ transitionDelay: `${i * 0.1}s` }}>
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
              {(
                [
                  ['individual', 'Individual'],
                  ['pareja', 'Pareja'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tipoPlan === key}
                  className={`${s.tab} ${tipoPlan === key ? s.tabActive : ''}`}
                  onClick={() => setTipoPlan(key)}
                >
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
                  <div key={plan.nombre} className={`${s.planCard} ${s.planEnter} ${esMejorValor ? s.planBest : ''}`} style={{ animationDelay: `${i * 0.08}s` }}>
                    {esMejorValor && <span className={s.planRibbon}>Menor valor por sesión</span>}
                    <h3>{plan.nombre}</h3>
                    <p className={s.planMeta}>{plan.sesiones} sesiones · {plan.dias} días</p>
                    <p className={s.planTotal}>{money(plan.total)} <span>USD</span></p>
                    <p className={s.planPer}>{money(plan.porSesion)} por sesión</p>
                    {ahorro > 0 && <p className={s.planSave}>Ahorras {money(ahorro)} frente a sesiones sueltas</p>}
                    <WaButton
                      mensaje={`Hola Dra. Denisse, ya tuve mi primera sesión y deseo información del plan ${plan.nombre} ${etiqueta} (${plan.sesiones} sesiones, ${money(plan.total)}).`}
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
              <ul className={s.checkList}>
                {CONDICIONES.map((c) => (
                  <li key={c}><Check /><span>{c}</span></li>
                ))}
              </ul>
              <p className={s.conditionsNote}>En pagos internacionales pueden aplicar cargos por transacción.</p>
            </div>
          </div>
        </section>

        {/* ================= 9. TESTIMONIOS ================= */}
        <section className={`${s.section} ${s.bgWhite}`}>
          <div className={s.container}>
            <div className={`${s.sectionHeader} ${R}`}>
              <span className={s.eyebrow}>Lo que dicen mis pacientes</span>
              <h2>Lo que sucede cuando te das el permiso de pedir ayuda</h2>
            </div>

            <div className={s.testimonialsGrid}>
              {TESTIMONIOS.map((t, i) => (
                <figure key={t.autor} className={`${s.quoteCard} ${R}`} style={{ transitionDelay: `${(i % 3) * 0.08}s` }}>
                  <div className={s.quoteMark} aria-hidden="true">“</div>
                  <blockquote>{t.texto}</blockquote>
                  <figcaption className={s.quoteFooter}>
                    <span className={s.avatar} aria-hidden="true">{iniciales(t.autor)}</span>
                    <span>
                      <strong>{t.autor}</strong>
                      <small>Paciente desde {t.desde}</small>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className={`${s.inlineCta} ${R}`}>
              <p>Tu historia también puede cambiar a partir de una conversación.</p>
              <WaButton mensaje="Hola Dra. Denisse, leí los testimonios de sus pacientes y quisiera agendar una primera sesión." label="Testimonios" pulse>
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
          <div className={`${s.container} ${R}`}>
            <h2>El acompañamiento lo pongo yo; el primer paso hacia tu paz lo das tú</h2>
            <p>Hoy tienes dos caminos: cerrar esta página y seguir intentando sostener todo en silencio esperando que el tiempo lo resuelva solo… o regalarte un espacio seguro, profesional y humano para empezar a sanar de verdad.</p>
            <div className={s.closingCtas}>
              <WaButton mensaje={MSG_GENERAL} label="Cierre" pulse>Agendar mi sesión por WhatsApp</WaButton>
              <ScrollButton to="modalidades" variant="outline">Ver modalidades y precios</ScrollButton>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER (sin enlaces de salida) ================= */}
      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.footerLogo}><Logo leafStroke="#FFFFFF" /></div>
          <p>Atención Psicológica 100% Online • {HORARIO}</p>
          <p className={s.footerWa}>
            <a href={wa(MSG_GENERAL)} target="_blank" rel="noopener noreferrer" onClick={() => trackContact('Footer')}>
              {CRM_ICON} WhatsApp: {WHATSAPP_VISIBLE}
            </a>
          </p>
          <p>Confidencialidad y Ética Profesional • © {new Date().getFullYear()} Dra. Denisse Barcia. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* ================= CTA FIJO DE WHATSAPP ================= */}
      <div className={`${s.stickyCta} ${showSticky ? s.stickyVisible : ''}`} aria-hidden={!showSticky}>
        <WaButton mensaje={MSG_GENERAL} label="CTA fijo" pulse className={s.stickyBtn}>
          Agenda tu sesión por WhatsApp
        </WaButton>
      </div>
    </div>
  );
}
