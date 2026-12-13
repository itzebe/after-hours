import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

const docs = ["README.md", "DEMO_SCRIPT.md", "SUBMISSION.md"];
const header = `# After Hours — full context

Live: https://after-hours-ten-zeta.vercel.app
GitHub: https://github.com/itzebe/after-hours

`;
const body = docs
  .map((file) => `\n\n---\n\n# ${file}\n\n${readFileSync(file, "utf8")}`)
  .join("");

writeFileSync("public/llms-full.txt", header + body);
copyFileSync("llms.txt", "public/llms.txt");
console.log("Wrote public/llms.txt and public/llms-full.txt");
