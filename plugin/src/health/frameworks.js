// Main frameworks, detected from manifest files against a fixed list.
// Only names from this list can ever be reported: no other dependency name
// and no version leaves this module.
import fs from "node:fs";
import path from "node:path";

const KNOWN = {
  // JavaScript / TypeScript
  react: "React", next: "Next.js", vue: "Vue", nuxt: "Nuxt", "@angular/core": "Angular", svelte: "Svelte",
  express: "Express", fastify: "Fastify", "@nestjs/core": "NestJS", koa: "Koa", electron: "Electron",
  "react-native": "React Native", "@remix-run/react": "Remix", astro: "Astro",
  // Python
  django: "Django", flask: "Flask", fastapi: "FastAPI", sqlalchemy: "SQLAlchemy", celery: "Celery",
  pandas: "pandas", pytorch: "PyTorch", torch: "PyTorch", tensorflow: "TensorFlow",
  // Java / Kotlin
  "spring-boot": "Spring Boot", "spring-core": "Spring", quarkus: "Quarkus", micronaut: "Micronaut", ktor: "Ktor",
  // Ruby / PHP
  rails: "Ruby on Rails", sinatra: "Sinatra", "laravel/framework": "Laravel", "symfony/symfony": "Symfony",
  // Go
  "github.com/gin-gonic/gin": "Gin", "github.com/labstack/echo": "Echo", "github.com/gofiber/fiber": "Fiber",
  // .NET
  "Microsoft.AspNetCore": "ASP.NET Core", "Microsoft.EntityFrameworkCore": "Entity Framework Core",
};

function hit(found, name) {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(KNOWN)) {
    if (lower === k.toLowerCase() || lower.startsWith(k.toLowerCase() + "/") || (k.includes(".") && lower.startsWith(k.toLowerCase()))) found.add(v);
  }
}

export function detectFrameworks(repo, tracked) {
  const found = new Set();
  const manifests = tracked.filter((p) => p.split("/").length <= 3 && !p.includes("node_modules/"));
  for (const rel of manifests) {
    const base = path.posix.basename(rel);
    let text;
    const read = () => (text ??= fs.readFileSync(path.join(repo, rel), "utf8"));
    try {
      if (base === "package.json") {
        const j = JSON.parse(read());
        for (const k of Object.keys({ ...j.dependencies, ...j.devDependencies, ...j.peerDependencies })) hit(found, k);
      } else if (base === "requirements.txt" || base === "pyproject.toml" || base === "Pipfile" || base === "setup.py") {
        for (const m of read().matchAll(/^[\s"']*([A-Za-z0-9_.-]+)/gm)) hit(found, m[1]);
      } else if (base === "go.mod") {
        for (const m of read().matchAll(/^\s*(?:require\s+)?([a-z0-9.\-/]+)\s+v/gm)) hit(found, m[1]);
      } else if (base === "pom.xml" || base.startsWith("build.gradle")) {
        for (const m of read().matchAll(/(spring-boot|spring-core|quarkus|micronaut|ktor)/g)) hit(found, m[1]);
      } else if (base === "Gemfile") {
        for (const m of read().matchAll(/gem\s+["']([^"']+)/g)) hit(found, m[1]);
      } else if (base === "composer.json") {
        const j = JSON.parse(read());
        for (const k of Object.keys({ ...j.require })) hit(found, k);
      } else if (base.endsWith(".csproj")) {
        for (const m of read().matchAll(/Include="([^"]+)"/g)) hit(found, m[1]);
      }
    } catch { /* unreadable manifest: skip */ }
  }
  return [...found].sort();
}

export const KNOWN_FRAMEWORK_NAMES = new Set(Object.values(KNOWN));
