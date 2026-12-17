"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { BrandIcon } from "@/components/BrandIcon";
import { useBrand } from "@/context/StoreConfigContext";
import type { Category } from "@/data/products";
import { useCharges } from "@/lib/charges";
import { money } from "@/lib/format";
import { offersStore } from "@/lib/offers";

const INTERVAL = 6000;

/* Un color por oferta, en este orden: verde, amarillo, rojo y azul, todos con texto blanco.
   La foto es el fondo y el color sube en degradado desde la esquina inferior izquierda, donde va el texto. */
const shadow = "[text-shadow:0_1px_3px_rgb(0_0_0/0.35)]";
/* Los mismos cuatro colores en móvil y escritorio. */
const tones = [
  "bg-linear-to-tr from-[#15803d]/60 from-15% via-[#15803d]/30 via-50% to-transparent to-85%",
  "bg-linear-to-tr from-[#a16207]/60 from-15% via-[#a16207]/30 via-50% to-transparent to-85%",
  "bg-linear-to-tr from-[#a51d1d]/60 from-15% via-[#a51d1d]/30 via-50% to-transparent to-85%",
  "bg-linear-to-tr from-[#1d4ed8]/60 from-15% via-[#1d4ed8]/30 via-50% to-transparent to-85%",
];
const text = `text-white ${shadow}`;
const muted = "text-white/90";

/* Marca del súper en la esquina superior izquierda de cada oferta. Decorativa: el nombre ya está en la barra. */
function BrandMark() {
  const { name } = useBrand();
  return (
    <div aria-hidden className="flex items-center gap-2">
      <BrandIcon size="size-8" iconSize="size-4" box="rounded-xl bg-white/20 ring-1 ring-white/40" />
      <span className="font-display text-sm font-medium">{name}</span>
    </div>
  );
}

export function PromoBanner({ onShop }: { onShop: (category: Category) => void }) {
  const offers = offersStore.useValue();
  const { deliveryFee, freeDeliveryFrom } = useCharges();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const offer = offers[index];

  useEffect(() => {
    if (paused || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % offers.length), INTERVAL);
    return () => clearTimeout(timer);
  }, [index, paused, held, offers.length]);

  return (
    <div id="ofertas" className="mt-1">
    {/* Móvil: las cuatro primeras ofertas apiladas, con la foto de fondo y el color en degradado. */}
    <ul aria-label="Ofertas" className="flex flex-col gap-3 sm:hidden">
      {offers.slice(0, 4).map((o, i) => {
        const Heading = i === 0 ? "h1" : "h2";
        const t = tones[i % tones.length];
        return (
          <li key={o.category} className={`on-dark box relative isolate flex min-h-48 overflow-hidden rounded-3xl bg-ink ${text}`}>
            <Image src={o.image} unoptimized={!o.image.startsWith("/")} alt="" fill preload={i === 0} sizes="100vw" className="-z-10 object-cover" />
            <div aria-hidden className={`absolute inset-0 -z-10 ${t}`} />
            <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-20 bg-linear-to-b from-black/35 to-transparent" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4">
              <BrandMark />
              <div>
                <p className={`text-sm ${muted}`}>{o.category}</p>
                <Heading title={o.title} className={`mt-1 truncate text-base ${text}`}>{o.title}</Heading>
              </div>
              <button type="button" aria-label={`Ver ofertas de ${o.category}`} onClick={() => onShop(o.category)} className="press min-h-11 self-start rounded-2xl bg-white px-4 font-semibold text-ink">
                Ver ofertas
              </button>
            </div>
          </li>
        );
      })}
    </ul>
    <section
      aria-roledescription="carrusel"
      aria-labelledby="promo-titulo"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
      // Carrusel desde tablet: la foto de fondo y el color de la oferta en degradado desde abajo a la izquierda.
      className={`on-dark box relative isolate hidden overflow-hidden rounded-3xl bg-ink sm:flex sm:min-h-96 md:aspect-[3/1] ${text}`}
    >
      {offers.map((o, i) => (
        <Image
          key={o.category}
          src={o.image}
          unoptimized={!o.image.startsWith("/")}
          alt=""
          fill
          sizes="(min-width: 1440px) 1408px, 100vw"
          className={`-z-10 object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* Un degradado por color; se funden al cambiar de oferta. */}
      {tones.map((t, i) => (
        <div key={t} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-700 ${t} ${i === index % tones.length ? "opacity-100" : "opacity-0"}`} />
      ))}
      {/* Sombra arriba: mantiene legible la marca y el botón de pausa sobre cualquier foto. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-28 bg-linear-to-b from-black/35 to-transparent" />

      <div className="flex min-w-0 max-w-4xl flex-1 flex-col justify-between gap-4 p-8">
        <BrandMark />
        <div className="flex flex-col gap-4">
        {/* Título y texto en una sola línea cada uno; si no entran, se cortan con puntos suspensivos. */}
        <div className="min-w-0">
          <p className={`text-sm ${muted}`}>{offer.category}</p>
          <h1 id="promo-titulo" title={offer.title} className={`mt-1 truncate text-2xl lg:text-4xl ${text}`}>{offer.title}</h1>
          <p className={`mt-2 truncate ${muted}`}>
            {offer.text}
            {deliveryFee > 0 && freeDeliveryFrom > 0 && (
              <> Envío gratis desde <span className="whitespace-nowrap">{money(freeDeliveryFrom)}</span>.</>
            )}
          </p>
        </div>
        <button type="button" onClick={() => onShop(offer.category)} className="press min-h-12 self-start rounded-2xl bg-white px-6 font-semibold text-ink">
          Ver ofertas
        </button>
        </div>
      </div>

      <button type="button" aria-label={paused ? "Reanudar ofertas" : "Pausar ofertas"} onClick={() => setPaused(!paused)} className="absolute top-8 right-8 grid size-11 place-items-center rounded-full bg-black/45 text-white">
        {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
      </button>
    </section>
    </div>
  );
}
