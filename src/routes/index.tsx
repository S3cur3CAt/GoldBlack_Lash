import { Link, createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'

import { StudioVisual } from '#/components/StudioVisual'
import { openReservationModal } from '#/components/ReservationModal'
import { Reveal } from '#/components/Reveal'
import {
  business,
  faqs,
  serviceCategories,
} from '#/data/site'

export const Route = createFileRoute('/')({
  component: Home,
  head: () => ({
    meta: [
      {
        title: `${business.name} — Enamórate de tu mirada`,
      },
      {
        name: 'description',
        content:
          'Extensiones de pestañas y cuidado facial con diseño personalizado. Descubre tu efecto ideal y disfruta de un momento para ti en GoldBlack Lash.',
      },
    ],
  }),
})

function Home() {
  return (
    <>
      <Hero />
      <ServicesPreview />
      <Experience />
      <FaqSection />
    </>
  )
}

const heroVideos = [
  { key: 'hero-video', file: 'hero-video.mp4' },
  { key: 'hero-video-2', file: 'hero-video-2.mp4' },
  { key: 'hero-video-3', file: 'hero-video-3.mp4' },
  { key: 'hero-video-4', file: 'hero-video-4.mp4' },
  { key: 'hero-video-5', file: 'hero-video-5.mp4' },
]

function Hero() {
  // activeSlot indica cuál de los 2 reproductores (0 o 1) está visible en primer plano
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0)
  // slotVideos mantiene el índice de vídeo actual para cada slot
  const [slotVideos, setSlotVideos] = useState<[number, number]>([0, 1])

  const videoRef0 = useRef<HTMLVideoElement>(null)
  const videoRef1 = useRef<HTMLVideoElement>(null)
  const heroRef = useRef<HTMLElement>(null)

  // Referencias para evitar desincronización y cierres obsoletos
  const currentVidIndexRef = useRef(0)
  const activeSlotRef = useRef<0 | 1>(0)
  const isTransitioningRef = useRef(false)

  activeSlotRef.current = activeSlot

  const startNextTransition = useCallback(() => {
    if (isTransitioningRef.current) return
    isTransitioningRef.current = true

    const currentSlot = activeSlotRef.current
    const nextSlot: 0 | 1 = currentSlot === 0 ? 1 : 0
    const nextVideoEl = nextSlot === 0 ? videoRef0.current : videoRef1.current
    const prevVideoEl = currentSlot === 0 ? videoRef0.current : videoRef1.current

    if (nextVideoEl) {
      try {
        nextVideoEl.currentTime = 0
      } catch {}
      nextVideoEl.play().catch(() => {})
    }

    // Cambiar al slot siguiente para que comience el crossfade suave en CSS
    setActiveSlot(nextSlot)

    // Al culminar la transición suave (900ms), pausar el vídeo anterior y preparar el siguiente
    setTimeout(() => {
      if (prevVideoEl) {
        prevVideoEl.pause()
      }

      currentVidIndexRef.current = (currentVidIndexRef.current + 1) % heroVideos.length
      const nextUpcomingIndex = (currentVidIndexRef.current + 1) % heroVideos.length

      setSlotVideos((prev) => {
        const nextSlots: [number, number] = [...prev]
        nextSlots[currentSlot] = nextUpcomingIndex
        return nextSlots
      })

      isTransitioningRef.current = false
    }, 900)
  }, [])

  // Iniciar la reproducción del primer vídeo al montar
  useEffect(() => {
    if (videoRef0.current) {
      videoRef0.current.play().catch(() => {})
    }
  }, [])

  // Pausar reproducción cuando la sección Hero sale del viewport para ahorrar recursos
  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const activeEl = activeSlotRef.current === 0 ? videoRef0.current : videoRef1.current
        if (entry.isIntersecting) {
          activeEl?.play().catch(() => {})
        } else {
          videoRef0.current?.pause()
          videoRef1.current?.pause()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(heroEl)
    return () => observer.disconnect()
  }, [])

  // Si el usuario regresa a la pestaña activa del navegador, reanudar
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        const activeEl = activeSlotRef.current === 0 ? videoRef0.current : videoRef1.current
        activeEl?.play().catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  const handleTimeUpdate = (slotIndex: 0 | 1) => {
    if (slotIndex !== activeSlotRef.current || isTransitioningRef.current) return
    const currentEl = slotIndex === 0 ? videoRef0.current : videoRef1.current
    if (!currentEl) return

    // 0.7 segundos antes de que el vídeo termine, inicia la transición continua sin huecos negros
    if (currentEl.duration > 0 && currentEl.currentTime >= currentEl.duration - 0.7) {
      startNextTransition()
    }
  }

  const handleEnded = (slotIndex: 0 | 1) => {
    if (slotIndex === activeSlotRef.current && !isTransitioningRef.current) {
      startNextTransition()
    }
  }

  const handleError = (slotIndex: 0 | 1) => {
    if (slotIndex === activeSlotRef.current) {
      startNextTransition()
    }
  }

  return (
    <section ref={heroRef} className="beauty-hero rounded-b-[3rem] md:rounded-b-[5rem]">
      {/* Sistema de doble decodificador sincronizado: reproducción continua y crossfade sin fotogramas negros */}
      <video
        ref={videoRef0}
        key={`slot-0-${slotVideos[0]}`}
        autoPlay
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onTimeUpdate={() => handleTimeUpdate(0)}
        onEnded={() => handleEnded(0)}
        onError={() => handleError(0)}
        className={`hero-video-bg ${activeSlot === 0 ? 'hero-video-active' : 'hero-video-inactive'}`}
      >
        <source src={`/${heroVideos[slotVideos[0]].file}`} type="video/mp4" />
        <source src={`/api/images/${heroVideos[slotVideos[0]].key}`} type="video/mp4" />
      </video>

      <video
        ref={videoRef1}
        key={`slot-1-${slotVideos[1]}`}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        onTimeUpdate={() => handleTimeUpdate(1)}
        onEnded={() => handleEnded(1)}
        onError={() => handleError(1)}
        className={`hero-video-bg ${activeSlot === 1 ? 'hero-video-active' : 'hero-video-inactive'}`}
      >
        <source src={`/${heroVideos[slotVideos[1]].file}`} type="video/mp4" />
        <source src={`/api/images/${heroVideos[slotVideos[1]].key}`} type="video/mp4" />
      </video>

      {/* Velo aurora para legibilidad y elegancia */}
      <div className="hero-video-overlay" aria-hidden="true" />

      <div className="wrap relative z-10 pt-9 pb-7 text-center sm:pt-12 sm:pb-8 md:pt-18 md:pb-12">
        <div className="reveal-in">
          <p className="eyebrow justify-center">
            {business.city} · Estudio de pestañas
          </p>

          <h1 className="hero-title mx-auto mt-6 max-w-5xl">
            Enamórate de
            <br />
            <em>tu mirada.</em>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-[#6b4a5a] font-medium text-[1.05rem] leading-relaxed drop-shadow-[0_2px_12px_rgba(255,255,255,0.9)]">
            Pestañas que realzan lo que te hace única. Un diseño a tu
            medida y un momento de cuidado solo para ti.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => openReservationModal()}
              className="button button-dark sm:w-auto cursor-pointer"
            >
              Reserva tu momento
              <span aria-hidden="true">↗</span>
            </button>

            <Link
              to="/servicios"
              className="button sm:w-auto"
            >
              Descubre tu efecto
            </Link>
          </div>
        </div>

        {/* Composición bento: pieza central + laterales desplazadas */}
        <div className="hero-bento reveal-in reveal-delay">
          <div className="hero-tile hero-tile-side hero-tile-side-left">
            <StudioVisual
              src="/galeria/pieza-01.jpg"
              alt="Detalle de un diseño de pestañas clásicas"
            />
          </div>

          <div className="hero-tile hero-tile-main">
            <StudioVisual
              src="/galeria/pieza-04.jpg"
              alt="Detalle de un diseño de pestañas híbridas"
              priority
            />
          </div>

          <div className="hero-tile hero-tile-side hero-tile-side-right">
            <StudioVisual
              src="/galeria/pieza-05.jpg"
              alt="Detalle de lifting natural con efecto apertura"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function ServicesPreview() {
  const featuredServices = serviceCategories.flatMap((cat) =>
    cat.services.map((srv) => ({ ...srv, categoryName: cat.name }))
  )

  // Composición bento: la primera y la última tarjeta ocupan doble columna.
  const spans = [
    'md:col-span-2',
    '',
    '',
    'md:col-span-2',
  ]

  return (
    <section className="section">
      <div className="wrap">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow justify-center">
            Encuentra tu favorito
          </p>

          <h2 className="section-title mt-5">
            Una mirada,
            <br />
            muchas formas de <span className="text-gold-gradient">brillar.</span>
          </h2>

          <p className="body-copy mx-auto mt-5 max-w-lg">
            Desde un acabado delicado hasta un volumen que no pasa
            desapercibido. Encontramos el efecto que mejor encaja contigo.
          </p>
        </Reveal>

        {/* Bento grid de servicios */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {featuredServices.slice(0, 4).map((service, index) => (
            <Reveal
              key={service.id}
              delay={index * 90}
              className={spans[index] ?? ''}
            >
              <div className="bento-card p-6 flex flex-col justify-between group h-full">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#db2777]/80 font-bold block mb-1">
                        {service.categoryName}
                      </span>
                      <h3 className="font-display text-2xl text-ink group-hover:text-[#db2777] transition-colors">
                        {service.name}
                      </h3>
                    </div>
                    <span className="shrink-0 font-display text-2xl font-semibold bg-[#fdf2f8] px-3.5 py-1 rounded-full border border-[#ec4899]/25">
                      <span className="text-gold-gradient">{service.price}</span>
                    </span>
                  </div>

                  <p className="text-sm text-muted mt-3 leading-relaxed">
                    {service.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs text-muted">
                    <svg className="w-4 h-4 text-[#ec4899]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span>Duración estimada: {service.duration}</span>
                  </div>

                  <ul className="mt-6 space-y-2 border-t border-[#ec4899]/15 pt-4">
                    {service.includes.map((inc) => (
                      <li key={inc} className="flex items-center gap-2.5 text-xs text-[#6b4a5a]">
                        <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-[#ec4899] to-[#fb923c]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <button
                    onClick={() => openReservationModal()}
                    className="w-full button button-light py-2.5 text-xs font-bold group-hover:bg-[#fce7f3] transition-colors"
                  >
                    Reservar este servicio
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 text-center">
          <Link to="/servicios" className="button button-accent shadow-glow">
            Ver catálogo completo
            <span aria-hidden="true" className="ml-1">↗</span>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

function Experience() {
  const details = [
    {
      title: 'Primero, te escucho',
      body:
        'Hablamos de tu estilo, de tu rutina y de cómo te gustaría verte.',
    },
    {
      title: 'Después, diseñamos',
      body:
        'Elegimos un efecto que tenga en cuenta tu ojo y tu pestaña natural.',
    },
    {
      title: 'Ahora, relájate',
      body:
        'Disfruta de tu momento mientras trabajamos con calma y atención.',
    },
  ]

  return (
    <section className="px-3 md:px-6">
      <div className="aurora-band rounded-[3rem] py-16 md:rounded-[4rem] md:py-20">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-md pb-9">
            <div className="overflow-hidden rounded-[2rem] border border-[#ec4899]/30 shadow-panel">
              <StudioVisual
                src="/galeria/pieza-05.jpg"
                alt="Detalle de volumen ruso"
                label=""
                className="rounded-none!"
              />
            </div>

            <div className="absolute right-2 bottom-0 left-2 rounded-[1.8rem] border border-[#ec4899]/25 bg-white/95 backdrop-blur-xl px-6 py-5 text-center shadow-soft sm:right-6 sm:left-6">
              <p className="font-display text-2xl italic text-rose">
                “Más que pestañas,
                <br />
                un momento para ti.”
              </p>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <p className="eyebrow">
              La experiencia GoldBlack
            </p>

            <h2 className="section-title mt-5">
              Aquí, el cuidado
              <br />
              empieza <span className="text-gold-gradient">contigo.</span>
            </h2>

            <p className="body-copy mt-6">
              No se trata solo de elegir una técnica. Se trata de sentirte
              cómoda, escuchada y feliz con tu mirada.
            </p>

            <ol className="relative mt-8 space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[1.15rem] before:w-px before:bg-[linear-gradient(180deg,transparent,rgba(212,175,55,0.55)_20%,rgba(229,193,88,0.55)_80%,transparent)]">
              {details.map((item, index) => (
                <li key={item.title} className="relative flex gap-4">
                  <span className="gold-node relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-lg text-rose">
                    {index + 1}
                  </span>

                  <div>
                    <h3 className="font-display text-xl">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-sm leading-7 text-muted">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <Link to="/sobre-mi" className="text-link mt-8">
              Conoce el estudio
              <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}


function FaqSection() {
  return (
    <section className="pb-16 md:pb-24">
      <div className="wrap">
        <div className="soft-panel grid gap-10 p-7 md:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow">
              Estamos para ayudarte
            </p>

            <h2 className="section-title mt-5">
              ¿Es tu
              <br />
              primera vez?
            </h2>

            <p className="body-copy mt-5">
              Es normal tener preguntas. Queremos que llegues a tu cita
              con tranquilidad y sepas qué esperar.
            </p>

            <Link
              to="/servicios"
              hash="faq"
              className="text-link mt-6"
            >
              Resolver todas mis dudas
              <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>

          <div className="space-y-3">
            {faqs.slice(0, 3).map((faq, index) => (
              <Reveal key={faq.q} delay={index * 90}>
                <details className="bento-card group rounded-[1.4rem] px-5 py-5">
                  <summary className="flex list-none items-center justify-between gap-5 text-sm font-semibold leading-6">
                    {faq.q}

                    <span
                      aria-hidden="true"
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full gold-node text-lg text-rose transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>

                  <p className="mt-4 text-sm leading-7 text-muted">
                    {faq.a}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
