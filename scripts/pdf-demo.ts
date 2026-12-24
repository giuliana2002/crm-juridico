/** Crea un PDF de una página con texto. Basta para los documentos ficticios de la demo. */
export function crearPdf(titulo: string, parrafos: string[]): Buffer {
  const lineas = parrafos.flatMap((parrafo) => [...partir(parrafo, 78), ""]);
  const texto = [
    "BT /F2 18 Tf 64 770 Td",
    `(${escapar(titulo)}) Tj`,
    "/F1 11 Tf 0 -36 Td 16 TL",
    ...lineas.map((linea) => `(${escapar(linea)}) Tj T*`),
    "0 -16 Td (Documento ficticio, creado para probar la aplicaci\\363n.) Tj ET",
  ].join("\n");

  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(texto, "latin1")} >>\nstream\n${texto}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  ];

  let pdf = "%PDF-1.4\n";
  const posiciones = objetos.map((objeto, indice) => {
    const posicion = Buffer.byteLength(pdf, "latin1");
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
    return posicion;
  });
  const indice = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  pdf += posiciones.map((posicion) => `${String(posicion).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${indice}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

function escapar(texto: string): string {
  return texto.replace(/[\\()]/g, "\\$&");
}

function partir(texto: string, ancho: number): string[] {
  const lineas = [""];
  for (const palabra of texto.split(" ")) {
    const ultima = lineas[lineas.length - 1];
    if (ultima && ultima.length + palabra.length + 1 > ancho) lineas.push(palabra);
    else lineas[lineas.length - 1] = ultima ? `${ultima} ${palabra}` : palabra;
  }
  return lineas;
}
