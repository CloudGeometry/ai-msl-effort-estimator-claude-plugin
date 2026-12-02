// Size per file and languages, from scc when present, else a plain line count.
import { runTool } from "../run.js";
import { countLines } from "./files.js";

export function sizeWithScc(repo, cmd, codeSet) {
  const out = runTool(cmd, ["--by-file", "--format", "json", "--no-cocomo", "."], { cwd: repo });
  const files = new Map();
  const languages = {};
  for (const lang of JSON.parse(out || "[]")) {
    for (const f of lang.Files || []) {
      const rel = f.Location.replace(/\\/g, "/").replace(/^\.\//, "");
      if (!codeSet.has(rel) || f.Generated || f.Minified) continue;
      files.set(rel, { loc: f.Code, language: lang.Name });
      languages[lang.Name] = (languages[lang.Name] || 0) + f.Code;
    }
  }
  return { files, languages };
}

const EXT_LANG = {
  ".py": "Python", ".ts": "TypeScript", ".tsx": "TypeScript", ".js": "JavaScript", ".jsx": "JavaScript",
  ".go": "Go", ".java": "Java", ".cs": "C#", ".rb": "Ruby", ".php": "PHP", ".c": "C", ".h": "C",
  ".cc": "C++", ".cpp": "C++", ".hpp": "C++", ".scala": "Scala", ".kt": "Kotlin", ".rs": "Rust",
  ".sql": "SQL", ".swift": "Swift", ".m": "Objective-C", ".mm": "Objective-C", ".vue": "Vue", ".svelte": "Svelte",
};

export function sizeWithoutScc(repo, codeList) {
  const files = new Map();
  const languages = {};
  for (const rel of codeList) {
    const ext = rel.slice(rel.lastIndexOf(".")).toLowerCase();
    const loc = countLines(repo, rel);
    const language = EXT_LANG[ext] || "Other";
    files.set(rel, { loc, language });
    languages[language] = (languages[language] || 0) + loc;
  }
  return { files, languages };
}
