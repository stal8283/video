// Builds the single-file claude.ai version of the exam room:
// artifact/template.html + data/exam-moments.json + src/scripted-brain.js + artifact/app.js
// → artifact/salle-oral-tcf.html
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), "utf8");

const moments = JSON.stringify(JSON.parse(read("data/exam-moments.json"))).replace(/</g, "\\u003c");
const brain = read("src/scripted-brain.js").replace(/^export /gm, "");
const app = read("artifact/app.js");

const html = read("artifact/template.html")
  .replace("/*MOMENTS*/", () => `const MOMENTS = ${moments};`)
  .replace("/*BRAIN*/", () => brain)
  .replace("/*APP*/", () => app);

fs.writeFileSync(new URL("artifact/salle-oral-tcf.html", root), html);
console.log(`artifact/salle-oral-tcf.html — ${(html.length / 1024).toFixed(0)} KB`);
