"use client";

import { Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CampoBusqueda } from "./campo";

const ABRIR = "abrir-buscador";

export function BotonBuscar({
  claro = false,
  corto = false,
}: {
  claro?: boolean;
  corto?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(ABRIR))}
      aria-keyshortcuts="Control+K Meta+K"
      className={cn(
        "flex h-11 items-center gap-2.5 rounded-[0.875rem] border px-3 outline-offset-3 sm:px-4 focus-visible:outline-3",
        claro
          ? "border-input bg-white/70 hover:bg-white"
          : "border-white/30 bg-white/10 text-white outline-sidebar-ring hover:bg-white/20",
      )}
    >
      <Search aria-hidden className="size-5" />
      <span className={corto ? "sr-only" : "max-[26rem]:sr-only"}>Buscar</span>
      {!corto && (
        <kbd className="hidden font-sans text-sm opacity-80 md:pointer-fine:inline">Ctrl K</kbd>
      )}
    </button>
  );
}

/** Buscador general. Se abre con Ctrl+K o con `BotonBuscar` desde cualquier pantalla. */
export function VentanaBusqueda() {
  const ventana = useRef<HTMLDialogElement>(null);
  const [abierta, setAbierta] = useState(false);
  const cerrar = useCallback(() => ventana.current?.close(), []);

  useEffect(() => {
    function abrir() {
      if (ventana.current?.open) return;
      setAbierta(true);
      ventana.current?.showModal();
    }
    function alPulsar(evento: KeyboardEvent) {
      if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k") {
        evento.preventDefault();
        abrir();
      }
    }
    window.addEventListener(ABRIR, abrir);
    window.addEventListener("keydown", alPulsar);
    return () => {
      window.removeEventListener(ABRIR, abrir);
      window.removeEventListener("keydown", alPulsar);
    };
  }, []);

  return (
    <dialog
      ref={ventana}
      aria-label="Buscar"
      onClose={() => setAbierta(false)}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) cerrar();
      }}
      className="aparece hoja mx-auto mt-[8vh] max-h-[84vh] w-[min(42rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[1.625rem] text-foreground backdrop:bg-[#020816]/60 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-5 md:p-7">
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar"
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-xl hover:bg-secondary focus-visible:outline-3"
        >
          <X aria-hidden className="size-5" />
        </button>
        {abierta && (
          <CampoBusqueda etiqueta="¿Quién ha llamado? ¿Qué necesitas?" alAbrir={cerrar} autoFocus />
        )}
      </div>
    </dialog>
  );
}
