import { createHmac } from "node:crypto";

const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** El código de seis cifras que enseñaría la aplicación del móvil (RFC 6238). */
export function codigoTemporal(secreto: string, ahora = Date.now()): string {
  const bits = [...secreto.replace(/=+$/, "")]
    .map((letra) => LETRAS.indexOf(letra).toString(2).padStart(5, "0"))
    .join("");
  const clave = Buffer.from(bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2)));
  const paso = Buffer.alloc(8);
  paso.writeBigUInt64BE(BigInt(Math.floor(ahora / 30_000)));
  const resumen = createHmac("sha1", clave).update(paso).digest();
  const numero = resumen.readUInt32BE(resumen[19] & 15) & 0x7fffffff;
  return String(numero % 1_000_000).padStart(6, "0");
}
