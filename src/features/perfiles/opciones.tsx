import { cn } from "@/lib/utils";
import { COLOR_PRESENCIA, type Presencia } from "./presencia";

/** Botones de los que se elige uno. */
export function Opciones({
  nombre,
  titulo,
  ayuda,
  opciones,
  actual,
  conColor = false,
  muestras = false,
}: {
  nombre: string;
  titulo: string;
  ayuda?: string;
  opciones: Record<string, string>;
  actual: string | null;
  /** Con el punto del estado de cada persona. */
  conColor?: boolean;
  /** Con una muestra de cada fondo. */
  muestras?: boolean;
}) {
  return (
    <fieldset aria-describedby={ayuda ? `ayuda-${nombre}` : undefined}>
      <legend className={cn("font-titulo text-2xl font-medium", ayuda ? "mb-1" : "mb-3")}>
        {titulo}
      </legend>
      {ayuda && (
        <p id={`ayuda-${nombre}`} className="mb-3 text-muted-foreground">
          {ayuda}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {Object.entries(opciones).map(([valor, texto]) => (
          <label
            key={valor}
            className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-input bg-white px-5 text-lg outline-offset-3 transition-colors has-checked:border-foreground has-checked:bg-foreground has-checked:text-white has-focus-visible:outline-3"
          >
            <input
              type="radio"
              name={nombre}
              value={valor}
              defaultChecked={actual === valor}
              className="sr-only"
            />
            {conColor && (
              <span
                aria-hidden
                className={`size-3 rounded-full ring-2 ring-white ${COLOR_PRESENCIA[valor as Presencia]}`}
              />
            )}
            {muestras && (
              <span
                aria-hidden
                data-fondo={valor || undefined}
                className="muestra size-6 rounded-full ring-2 ring-white"
              />
            )}
            {texto}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
