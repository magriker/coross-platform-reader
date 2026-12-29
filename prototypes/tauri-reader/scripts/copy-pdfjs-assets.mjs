import { cpSync, mkdirSync } from "node:fs";

// PDF.jsの補助データを同梱し、オフラインでも描画できるようにします。
const source = new URL("../node_modules/pdfjs-dist/", import.meta.url);
const destination = new URL("../public/pdfjs/", import.meta.url);
mkdirSync(destination, { recursive: true });
for (const directory of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  cpSync(new URL(directory, source), new URL(directory, destination), { recursive: true });
}
cpSync(new URL("LICENSE", source), new URL("LICENSE", destination));
