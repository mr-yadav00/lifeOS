import fs from "fs";
import path from "path";
import { createCanvas } from "canvas";

const sizes = [180, 192, 512];

const iconsDir = path.join(process.cwd(), "public", "icons");

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${size * 0.28}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("L", size / 2, size / 2);

  const buffer = canvas.toBuffer("image/png");

  fs.writeFileSync(
    path.join(iconsDir, `icon-${size}.png`),
    buffer
  );
}

console.log("✅ Icons generated.");