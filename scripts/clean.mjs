import { rm } from "node:fs/promises";
import { resolve } from "node:path";

const targets = [".next", "out", "dist"];

async function clean() {
  await Promise.all(
    targets.map(async (target) => {
      const fullPath = resolve(process.cwd(), target);
      await rm(fullPath, { recursive: true, force: true });
      process.stdout.write(`removed ${target}\n`);
    })
  );
}

clean().catch((error) => {
  console.error("clean failed:", error);
  process.exit(1);
});
