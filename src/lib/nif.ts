const LETRAS = "TRWAGMYFPDXBNJZSQVHLCKE";
const LETRAS_CIF = "JABCDEFGHI";

export function normalizarNif(valor: string): string {
  return valor.replace(/[\s.-]/g, "").toUpperCase();
}

function controlCif(cifras: string): number {
  let suma = 0;
  for (let i = 0; i < cifras.length; i++) {
    const cifra = Number(cifras[i]);
    const doble = cifra * 2;
    suma += i % 2 === 0 ? Math.floor(doble / 10) + (doble % 10) : cifra;
  }
  return (10 - (suma % 10)) % 10;
}

export function validarNif(valor: string): boolean {
  const nif = normalizarNif(valor);

  if (/^[XYZ\d]\d{7}[A-Z]$/.test(nif)) {
    const numero = Number(nif.slice(0, -1).replace(/^[XYZ]/, (letra) => String("XYZ".indexOf(letra))));
    return LETRAS[numero % 23] === nif.at(-1);
  }

  const entidad = /^([ABCDEFGHJNPQRSUVW])(\d{7})([\dA-J])$/.exec(nif);
  if (!entidad) return false;
  const [, tipo, cifras, control] = entidad;
  const esperado = controlCif(cifras);
  const conLetra = control === LETRAS_CIF[esperado];
  const conCifra = control === String(esperado);
  if ("NPQRSW".includes(tipo)) return conLetra;
  if ("ABEH".includes(tipo)) return conCifra;
  return conLetra || conCifra;
}
