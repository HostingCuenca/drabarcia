'use client';

// app/landing/VideoVSL.tsx
// Reproductor de Vimeo con controles propios:
// - Rendimiento: el reproductor de Vimeo (JS pesado + cookies de terceros) NO se descarga al abrir
//   la página. Se carga en la primera interacción (mover el mouse, tocar, hacer scroll o una tecla)
//   o al tocar el video. Mientras tanto se muestra una portada con la foto de la doctora.
// - Arranca solo (sin sonido) 3 segundos después de cargar la página (o apenas se carga el reproductor).
//   Los navegadores bloquean el autoplay CON sonido, por eso aparece el botón "Activar sonido".
// - Play / Pausa, barra de progreso, volumen, silenciar y pantalla completa.
// - Mientras se reproduce, los controles se ocultan; tocando el video se pausa y vuelven a aparecer.
// - Una capa transparente cubre el video para que nadie pueda hacer clic en
//   logos, títulos, "compartir" ni en videos relacionados de Vimeo (no salen de tu web).

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import posterImg from './assets/dra-denisse-barcia.jpg';
import type { ChangeEvent, CSSProperties } from 'react';
import s from './landing.module.css';

const VIDEO_ID = '1253602995';
const AUTOPLAY_DELAY_MS = 3000;

const PLAYER_SRC =
  `https://player.vimeo.com/video/${VIDEO_ID}?` +
  new URLSearchParams({
    autoplay: '0',
    muted: '1',
    controls: '0', // oculta la interfaz de Vimeo (usamos la nuestra)
    autopause: '0',
    title: '0',
    byline: '0',
    portrait: '0',
    badge: '0',
    vimeo_logo: '0',
    pip: '0',
    keyboard: '0',
    playsinline: '1',
    dnt: '1',
  }).toString();

/* ---------- Tipos mínimos de la API de Vimeo ---------- */
type VimeoEvent = 'play' | 'pause' | 'ended' | 'timeupdate' | 'bufferstart' | 'bufferend';

interface VimeoTimeData {
  seconds: number;
  duration: number;
  percent: number;
}

interface VimeoPlayer {
  on(event: 'timeupdate', cb: (data: VimeoTimeData) => void): void;
  on(event: Exclude<VimeoEvent, 'timeupdate'>, cb: () => void): void;
  off(event: VimeoEvent): void;
  ready(): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  setMuted(muted: boolean): Promise<boolean>;
  setVolume(volume: number): Promise<number>;
  setCurrentTime(seconds: number): Promise<number>;
  getDuration(): Promise<number>;
  getPaused(): Promise<boolean>;
  getEnded(): Promise<boolean>;
  getCurrentTime(): Promise<number>;
  requestFullscreen(): Promise<void>;
}

interface VimeoSdk {
  Player: new (element: HTMLIFrameElement) => VimeoPlayer;
}

type VimeoWindow = Window & {
  Vimeo?: VimeoSdk;
  __vimeoApiPromise?: Promise<VimeoSdk> | null;
};

type FsDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
};

type FsElement = HTMLElement & {
  webkitRequestFullscreen?: () => void;
};

function loadVimeoApi(): Promise<VimeoSdk> {
  if (typeof window === 'undefined') return Promise.reject(new Error('ssr'));
  const w = window as VimeoWindow;
  if (w.Vimeo && w.Vimeo.Player) return Promise.resolve(w.Vimeo);
  if (!w.__vimeoApiPromise) {
    w.__vimeoApiPromise = new Promise<VimeoSdk>((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = 'https://player.vimeo.com/api/player.js';
      tag.async = true;
      tag.onload = () => {
        if (w.Vimeo) resolve(w.Vimeo);
        else reject(new Error('La API de Vimeo no está disponible'));
      };
      tag.onerror = () => {
        w.__vimeoApiPromise = null;
        reject(new Error('No se pudo cargar la API de Vimeo'));
      };
      document.head.appendChild(tag);
    });
  }
  return w.__vimeoApiPromise;
}

function formatTime(sec: number): string {
  const t = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(t / 60);
  const ss = String(t % 60).padStart(2, '0');
  return `${m}:${ss}`;
}

/* ---------- Iconos ---------- */
const IconPlay = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
);
const IconPause = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
);
const IconVolume = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3zm13.5 2a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" /></svg>
);
const IconMuted = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 10v4h4l5 4V6L7 10H3zm18.7-1.3-1.4-1.4L18 9.6l-2.3-2.3-1.4 1.4 2.3 2.3-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3z" /></svg>
);
const IconFullscreen = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4 9V4h5v2H6v3H4zm10-5h6v5h-2V6h-4V4zM4 15h2v3h3v2H4v-5zm14 3v-3h2v5h-5v-2h3z" /></svg>
);
const IconReplay = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" /></svg>
);

interface VideoVSLProps {
  onCtaClick?: () => void;
}

export default function VideoVSL({ onCtaClick }: VideoVSLProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<VimeoPlayer | null>(null);
  const userActedRef = useRef(false);
  const mountedAtRef = useRef(0);
  const startWithSoundRef = useRef(false);

  const [activated, setActivated] = useState(false); // ¿ya se cargó el reproductor de Vimeo?
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [autoMuted, setAutoMuted] = useState(true); // true hasta que la persona activa el sonido
  const [volume, setVolume] = useState(0.8);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const busyRef = useRef(false); // evita que dos clics seguidos se pisen
  const bufferingRef = useRef(false);

  /* Carga diferida: el reproductor se activa en la primera interacción de la persona */
  useEffect(() => {
    mountedAtRef.current = performance.now();
    const events = ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'keydown', 'wheel'] as const;
    const activate = () => {
      setActivated(true);
      events.forEach((ev) => window.removeEventListener(ev, activate));
    };
    events.forEach((ev) => window.addEventListener(ev, activate, { passive: true }));
    return () => events.forEach((ev) => window.removeEventListener(ev, activate));
  }, []);

  /* Inicializa Vimeo + autoplay (sin sonido) a los 3 s de cargar la página */
  useEffect(() => {
    if (!activated) return;
    const mountedAt = mountedAtRef.current;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let player: VimeoPlayer | undefined;

    loadVimeoApi()
      .then((Vimeo) => {
        if (cancelled || !iframeRef.current) return;
        const created = new Vimeo.Player(iframeRef.current);
        player = created;
        playerRef.current = created;

        created.on('play', () => { setPlaying(true); setEnded(false); });
        created.on('pause', () => setPlaying(false));
        created.on('ended', () => { setPlaying(false); setEnded(true); });
        created.on('bufferstart', () => { bufferingRef.current = true; setBuffering(true); });
        created.on('bufferend', () => { bufferingRef.current = false; setBuffering(false); });
        created.on('timeupdate', (d) => {
          setCurrent(d.seconds);
          if (d.duration) setDuration(d.duration);
        });

        return created.ready().then(() => {
          if (cancelled) return;
          setReady(true);
          created.getDuration().then(setDuration).catch(() => {});
          // Si la persona tocó la portada, el video arranca de inmediato y con sonido
          if (startWithSoundRef.current) {
            userActedRef.current = true;
            setAutoMuted(false);
            setMuted(false);
            created
              .setMuted(false)
              .then(() => created.setVolume(0.8))
              .then(() => created.play())
              .catch(() => {
                setMuted(true);
                setAutoMuted(true);
                created.setMuted(true).then(() => created.play()).catch(() => {});
              });
            return;
          }
          const wait = Math.max(0, AUTOPLAY_DELAY_MS - (performance.now() - mountedAt));
          timer = setTimeout(() => {
            if (userActedRef.current) return; // si ya tocó algo, respetamos su elección
            created.setMuted(true).then(() => created.play()).catch(() => {});
          }, wait);
        });
      })
      .catch(() => { if (!cancelled) setError(true); });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (player) {
        const p = player;
        (['play', 'pause', 'ended', 'timeupdate', 'bufferstart', 'bufferend'] as const).forEach((ev) => p.off(ev));
      }
    };
  }, [activated]);

  // Toque en la portada antes de que cargue el reproductor: carga y reproduce con sonido
  const [posterClicked, setPosterClicked] = useState(false);
  const handlePosterClick = () => {
    startWithSoundRef.current = true;
    setPosterClicked(true);
    setActivated(true);
  };

  /* Estado de pantalla completa */
  useEffect(() => {
    const onChange = () => {
      const doc = document as FsDocument;
      const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
      setIsFullscreen(fsEl === frameRef.current);
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  /* Activa el sonido y reinicia desde el principio (lo que se vio en silencio no se pierde) */
  // Ejecuta una acción del reproductor sin que otro clic la interrumpa
  const runExclusive = async (action: (p: VimeoPlayer) => Promise<void>) => {
    const p = playerRef.current;
    if (!p || busyRef.current) return;
    busyRef.current = true;
    userActedRef.current = true;
    try {
      await action(p);
    } catch {
      // sin acción: el estado real se vuelve a leer abajo
    } finally {
      try {
        const paused = await p.getPaused();
        setPlaying(!paused);
      } catch {}
      busyRef.current = false;
    }
  };

  // Activa el sonido. Si el video ya avanzó en silencio, vuelve al inicio para escucharlo completo.
  const enableSound = () =>
    runExclusive(async (p) => {
      const v = volume > 0 ? volume : 0.8;
      setAutoMuted(false);
      setMuted(false);
      setVolume(v);
      await p.setMuted(false);
      await p.setVolume(v);
      const t = await p.getCurrentTime();
      if (t > 1.5) await p.setCurrentTime(0);
      try {
        await p.play();
      } catch {
        // Si el navegador no deja reproducir con sonido, seguimos en silencio
        setMuted(true);
        setAutoMuted(true);
        await p.setMuted(true);
        await p.play();
      }
    });

  // Reproduce o pausa según el estado REAL del reproductor (no el último evento recibido)
  const togglePlay = () =>
    runExclusive(async (p) => {
      const isEnded = await p.getEnded();
      if (isEnded || ended) {
        await p.setCurrentTime(0);
        await p.play();
        return;
      }
      const paused = await p.getPaused();
      if (paused) await p.play();
      else if (bufferingRef.current) return; // está cargando: un clic aquí no debe pausarlo
      else await p.pause();
    });

  const handleMainClick = () => {
    if (autoMuted && !ended) enableSound();
    else togglePlay();
  };

  const handlePlayButton = () => {
    if (autoMuted && !ended) enableSound();
    else togglePlay();
  };

  const toggleMute = async () => {
    const p = playerRef.current;
    if (!p) return;
    userActedRef.current = true;
    if (muted) {
      const v = volume > 0 ? volume : 0.8;
      setMuted(false);
      setAutoMuted(false);
      setVolume(v);
      try { await p.setMuted(false); await p.setVolume(v); } catch {}
    } else {
      setMuted(true);
      try { await p.setMuted(true); } catch {}
    }
  };

  const handleVolume = async (e: ChangeEvent<HTMLInputElement>) => {
    const p = playerRef.current;
    const v = Number(e.target.value);
    userActedRef.current = true;
    setVolume(v);
    if (!p) return;
    try {
      if (v === 0) {
        setMuted(true);
        await p.setMuted(true);
      } else {
        if (muted) {
          setMuted(false);
          setAutoMuted(false);
          await p.setMuted(false);
        }
        await p.setVolume(v);
      }
    } catch {}
  };

  const handleSeek = (e: ChangeEvent<HTMLInputElement>) => {
    const p = playerRef.current;
    const t = Number(e.target.value);
    userActedRef.current = true;
    setCurrent(t);
    if (p) p.setCurrentTime(t).catch(() => {});
  };

  const toggleFullscreen = () => {
    const el = frameRef.current as FsElement | null;
    const doc = document as FsDocument;
    if (doc.fullscreenElement || doc.webkitFullscreenElement) {
      if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
      else doc.webkitExitFullscreen?.();
      return;
    }
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el?.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else playerRef.current?.requestFullscreen().catch(() => {}); // iPhone
  };

  const progressPct = duration ? (current / duration) * 100 : 0;
  const volumePct = (muted ? 0 : volume) * 100;

  return (
    <div className={s.vslWrapper}>
      <div ref={frameRef} className={`${s.videoFrame} ${isFullscreen ? s.videoFrameFs : ''}`}>
        {activated && (
          <iframe
            ref={iframeRef}
            src={PLAYER_SRC}
            title="Mensaje de la Dra. Denisse Barcia"
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            tabIndex={-1}
            className={s.videoIframe}
          />
        )}

        {/* Capa que bloquea los enlaces de Vimeo y controla play/pausa */}
        <button
          type="button"
          className={s.clickLayer}
          onClick={handleMainClick}
          aria-label={autoMuted ? 'Activar sonido del video' : playing ? 'Pausar video' : 'Reproducir video'}
          disabled={!ready}
        />

        {/* Portada liviana mientras el reproductor no está listo */}
        {!ready && !error && (
          <div className={s.poster}>
            <Image
              src={posterImg}
              alt=""
              fill
              priority
              sizes="(max-width: 860px) 100vw, 820px"
              style={{ objectFit: 'cover', objectPosition: '50% 12%' }}
            />
            <span className={s.posterShade} aria-hidden="true" />
            {posterClicked ? (
              <span className={s.spinner} aria-label="Cargando video" />
            ) : (
              <button type="button" className={s.posterPlay} onClick={handlePosterClick} aria-label="Reproducir el mensaje de la Dra. Denisse Barcia">
                <span className={s.bigPlayCircle}><IconPlay /></span>
                <span className={s.bigPlayText}>Ver mensaje (2 min)</span>
              </button>
            )}
          </div>
        )}

        {error && (
          <div className={s.videoState}>
            <p>No pudimos cargar el video. Por favor, recarga la página.</p>
          </div>
        )}

        {ready && !playing && !ended && (
          <button type="button" className={s.bigPlay} onClick={handlePlayButton} aria-label="Reproducir video con sonido">
            <span className={s.bigPlayCircle}><IconPlay /></span>
            <span className={s.bigPlayText}>Ver mensaje (2 min)</span>
          </button>
        )}

        {ready && buffering && !ended && (
          <div className={s.bufferSpin} aria-label="Cargando video">
            <span className={s.spinner} />
          </div>
        )}

        {ready && playing && autoMuted && (
          <button type="button" className={s.soundHint} onClick={enableSound}>
            <IconMuted />
            <span>
              <strong>Toca para activar el sonido</strong>
              <small>El video empezará desde el inicio</small>
            </span>
          </button>
        )}

        {ended && (
          <div className={s.endOverlay}>
            <p className={s.endTitle}>El primer paso hacia tu paz lo das tú</p>
            <div className={s.endActions}>
              <button type="button" className={`${s.btn} ${s.btnPrimary}`} onClick={onCtaClick}>
                Agendar mi primera sesión →
              </button>
              <button type="button" className={s.btnGhost} onClick={togglePlay}>
                <IconReplay /> Ver de nuevo
              </button>
            </div>
          </div>
        )}

        {/* Barra de controles: se oculta mientras el video se reproduce y vuelve al pausar */}
        {ready && (
          <div className={`${s.controls} ${playing ? s.controlsHidden : ''}`}>
            <button type="button" className={s.ctrlBtn} onClick={handlePlayButton} aria-label={playing ? 'Pausar' : 'Reproducir'}>
              {playing ? <IconPause /> : <IconPlay />}
            </button>

            <span className={s.time}>{formatTime(current)}</span>

            <input
              type="range"
              className={`${s.range} ${s.progress}`}
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(current, duration || 0)}
              onChange={handleSeek}
              aria-label="Progreso del video"
              style={{ '--pct': `${progressPct}%` } as CSSProperties}
            />

            <span className={s.time}>{formatTime(duration)}</span>

            <div className={s.volumeGroup}>
              <button type="button" className={s.ctrlBtn} onClick={toggleMute} aria-label={muted ? 'Activar sonido' : 'Silenciar'}>
                {muted || volume === 0 ? <IconMuted /> : <IconVolume />}
              </button>
              <input
                type="range"
                className={`${s.range} ${s.volume}`}
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={handleVolume}
                aria-label="Volumen"
                style={{ '--pct': `${volumePct}%` } as CSSProperties}
              />
            </div>

            <button type="button" className={s.ctrlBtn} onClick={toggleFullscreen} aria-label="Pantalla completa">
              <IconFullscreen />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
