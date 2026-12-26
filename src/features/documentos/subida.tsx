"use client";

import { Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { confirmar, preparar } from "./acciones";
import { errorArchivo, tipoMime } from "./archivo";

type Envio = { id: string; archivo: File; progreso: number; error?: string };

/** `fetch` no informa del progreso de una subida; `XMLHttpRequest` sí. */
function enviar(url: string, archivo: File, alAvanzar: (porcentaje: number) => void) {
  return new Promise<void>((resolver, rechazar) => {
    const peticion = new XMLHttpRequest();
    peticion.open("PUT", url);
    peticion.setRequestHeader("content-type", tipoMime(archivo.name));
    peticion.upload.onprogress = ({ loaded, total }) => {
      if (total > 0) alAvanzar(Math.round((loaded / total) * 100));
    };
    peticion.onload = () =>
      peticion.status === 200 ? resolver() : rechazar(new Error(`Respuesta ${peticion.status}`));
    peticion.onerror = () => rechazar(new Error("Sin conexión"));
    peticion.send(archivo);
  });
}

export function Subida({ clienteId, expedienteId }: { clienteId: string; expedienteId?: string }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [envios, setEnvios] = useState<Envio[]>([]);
  const [encima, setEncima] = useState(false);
  const [aviso, setAviso] = useState("");
  const subiendo = envios.some((envio) => !envio.error);

  // Cerrar la pestaña cortaría la subida: el navegador pregunta antes.
  useEffect(() => {
    if (!subiendo) return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [subiendo]);

  function cambiar(id: string, cambios: Partial<Envio>) {
    setEnvios((lista) => lista.map((envio) => (envio.id === id ? { ...envio, ...cambios } : envio)));
  }

  function quitar(id: string) {
    setEnvios((lista) => lista.filter((envio) => envio.id !== id));
  }

  async function subir({ id, archivo }: Envio) {
    cambiar(id, { progreso: 0, error: undefined });
    try {
      const subida = await preparar({
        clienteId,
        expedienteId: expedienteId ?? null,
        nombre: archivo.name,
        tamano: archivo.size,
      });
      if (!subida.ok) return cambiar(id, { error: subida.error });
      await enviar(subida.url, archivo, (progreso) => cambiar(id, { progreso }));
      if (!(await confirmar(subida.id))) throw new Error("Sin confirmar");
      quitar(id);
      setAviso(`${archivo.name} ya está guardado.`);
    } catch {
      cambiar(id, { error: "La subida se ha cortado." });
    }
  }

  async function anadir(archivos: File[]) {
    const nuevos = archivos.map((archivo) => ({
      id: crypto.randomUUID(),
      archivo,
      progreso: 0,
      error: errorArchivo(archivo) ?? undefined,
    }));
    setAviso("");
    setEnvios((lista) => [...lista, ...nuevos]);
    // De uno en uno, para no saturar una conexión lenta.
    for (const envio of nuevos) if (!envio.error) await subir(envio);
  }

  return (
    <div>
      <div
        onDragOver={(evento) => {
          evento.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(evento) => {
          evento.preventDefault();
          setEncima(false);
          void anadir([...evento.dataTransfer.files]);
        }}
      >
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          className={cn(
            "flex w-full items-center justify-center gap-3 rounded-[0.25rem_1.375rem_0.25rem_0.25rem] border-2 border-dashed border-input px-5 py-6 text-lg outline-offset-3 focus-visible:outline-3",
            encima ? "bg-[#dfe8fb]" : "bg-white/60 hover:bg-white",
          )}
        >
          <Upload aria-hidden className="size-6 shrink-0" />
          <span className="pointer-coarse:hidden">
            Suelta aquí los archivos o{" "}
            <span className="underline underline-offset-4">búscalos</span> en tu equipo
          </span>
          <span className="hidden underline underline-offset-4 pointer-coarse:inline">
            Elegir archivos para subir
          </span>
        </button>
      </div>
      <input
        ref={entrada}
        type="file"
        multiple
        aria-label="Archivos"
        className="hidden"
        onChange={(evento) => {
          const archivos = [...(evento.target.files ?? [])];
          // Permite volver a elegir el mismo archivo.
          evento.target.value = "";
          void anadir(archivos);
        }}
      />
      <p className="mt-2 text-muted-foreground">Hasta 50 MB cada uno.</p>
      <p role="status" className="mt-2 font-medium wrap-anywhere empty:hidden">
        {aviso}
      </p>
      {envios.length > 0 && (
        <ul aria-label="Subidas" className="mt-4 grid gap-3">
          {envios.map((envio) => (
            <li key={envio.id} className="hoja rounded-2xl px-5 py-4">
              <p className="font-medium wrap-anywhere">{envio.archivo.name}</p>
              {envio.error ? (
                <div className="mt-1 flex flex-wrap items-center gap-x-5">
                  <p role="alert" className="font-semibold text-destructive">
                    {envio.error}
                  </p>
                  {!errorArchivo(envio.archivo) && (
                    <button
                      type="button"
                      onClick={() => void subir(envio)}
                      className="min-h-11 underline underline-offset-4"
                    >
                      Reintentar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => quitar(envio.id)}
                    className="min-h-11 underline underline-offset-4"
                  >
                    Quitar
                  </button>
                </div>
              ) : (
                <progress
                  value={envio.progreso}
                  max={100}
                  aria-label={`Subiendo ${envio.archivo.name}`}
                  className="mt-2 h-2 w-full accent-foreground"
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
