/**
 * Reduce una imagen en el navegador. De paso quita los datos ocultos, como el lugar de la foto.
 * La foto se recorta en cuadrado; el logotipo se conserva entero y con su transparencia.
 */
export async function reducirImagen(archivo: File, tipo: "foto" | "logotipo"): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const lienzo = document.createElement("canvas");
  const dibujo = lienzo.getContext("2d")!;
  if (tipo === "foto") {
    const lado = Math.min(imagen.width, imagen.height);
    lienzo.width = lienzo.height = 512;
    dibujo.fillStyle = "#ffffff";
    dibujo.fillRect(0, 0, 512, 512);
    const [x, y] = [(imagen.width - lado) / 2, (imagen.height - lado) / 2];
    dibujo.drawImage(imagen, x, y, lado, lado, 0, 0, 512, 512);
  } else {
    const escala = Math.min(1, 320 / Math.max(imagen.width, imagen.height));
    lienzo.width = Math.max(1, Math.round(imagen.width * escala));
    lienzo.height = Math.max(1, Math.round(imagen.height * escala));
    dibujo.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  }
  imagen.close();
  return new Promise((resolver, fallar) =>
    lienzo.toBlob(
      (reducida) => (reducida ? resolver(reducida) : fallar(new Error())),
      tipo === "foto" ? "image/jpeg" : "image/png",
      0.85,
    ),
  );
}
