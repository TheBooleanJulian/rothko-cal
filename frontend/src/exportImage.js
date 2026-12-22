import { toPng, toJpeg, toSvg } from "html-to-image";

const EXPORTERS = { png: toPng, jpg: toJpeg, svg: toSvg };

export async function exportElement(el, format, filename) {
  const exporter = EXPORTERS[format];
  // The export frame is parked off-screen; the captured copy must not be, or the image comes out blank.
  const style = { position: "static", left: "0" };
  const { backgroundColor } = getComputedStyle(el);
  const dataUrl = await exporter(el, { backgroundColor, pixelRatio: 2, style });
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
