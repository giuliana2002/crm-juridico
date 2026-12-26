export const CAMPO_CRISTAL =
  "h-14 w-full rounded-[0.875rem] border border-white/45 bg-white/8 px-4.5 text-lg text-white outline-offset-3 outline-sidebar-ring focus-visible:outline-3 aria-invalid:border-[#ffc9c2]";

export const ERROR_CRISTAL = "font-semibold text-[#ffc9c2] empty:hidden";

/** Campo de texto para las pantallas de acceso, sobre el panel de cristal. */
export function CampoCristal({
  id,
  etiqueta,
  error,
  ayuda,
  ...props
}: {
  id: string;
  etiqueta: string;
  error?: string;
  ayuda?: string;
} & React.ComponentProps<"input">) {
  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        {...props}
        id={id}
        name={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || ayuda ? `nota-${id}` : undefined}
        className={CAMPO_CRISTAL}
      />
      {(error || ayuda) && (
        <p id={`nota-${id}`} className={error ? ERROR_CRISTAL : "text-[#d8dfeb]"}>
          {error ?? ayuda}
        </p>
      )}
    </div>
  );
}
