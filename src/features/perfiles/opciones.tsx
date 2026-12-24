import { COLOR_PRESENCIA, type Presencia } from "./presencia";

/** Botones de los que se elige uno. */
export function Opciones({
  nombre,
  titulo,
  opciones,
  actual,
  conColor = false,
}: {
  nombre: string;
  titulo: string;
  opciones: Record<string, string>;
  actual: string | null;
  conColor?: boolean;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-titulo text-2xl font-medium">{titulo}</legend>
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
            {texto}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
