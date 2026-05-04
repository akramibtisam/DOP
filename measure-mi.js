const fs = require("fs");
const path = require("path");

// Maintainability Index formula:
// MI = 171 - 5.2 * ln(aveV) - 0.23 * aveV(g) - 16.2 * ln(aveLOC)
// Simplified version using LOC, comment ratio, and complexity estimate

const MODULES = {
  ArticlesViewer: "src/components/ArticlesViewer",
  ArticleEditor:  "src/components/ArticleEditor",
  UserAuth:       "src/components/Pages/Login",
  ProfilePage:    "src/components/Pages/ProfilePage",
};

function analyseFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");

  const totalLines = lines.length;
  const codeLines = lines.filter(l => {
    const t = l.trim();
    return t.length > 0 && !t.startsWith("//") && !t.startsWith("*") && !t.startsWith("/*");
  }).length;

  const commentLines = lines.filter(l => {
    const t = l.trim();
    return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*");
  }).length;

  // Count branching keywords as complexity proxy
  const branches = (content.match(/\b(if|else|for|while|switch|catch|&&|\|\||\?)\b/g) || []).length;
  const functions = (content.match(/\b(function|=>|async)\b/g) || []).length;
  const cc = functions > 0 ? Math.max(1, (branches / functions).toFixed(1)) : 1;

  // Halstead volume proxy: unique operators + operands estimate
  const operators = (content.match(/[+\-*\/=<>!&|?:]+/g) || []).length;
  const operands  = (content.match(/\b[a-zA-Z_]\w*\b/g) || []).length;
  const volume = (operators + operands) * Math.log2(Math.max(2, operators + operands));

  // MI formula (Microsoft variant, clamped 0-100)
  const aveLOC = Math.max(1, codeLines);
  const aveV   = Math.max(1, volume / Math.max(1, functions));
  const aveCC  = Math.max(1, parseFloat(cc));

  let mi = 171
    - 5.2  * Math.log(aveV)
    - 0.23 * aveCC
    - 16.2 * Math.log(aveLOC);

  mi = Math.max(0, Math.min(100, mi));

  return {
    file: path.basename(filePath),
    totalLines,
    codeLines,
    commentLines,
    cc: parseFloat(cc),
    mi: parseFloat(mi.toFixed(1)),
  };
}

function getFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) files.push(...getFiles(full));
    else if (f.name.endsWith(".ts") || f.name.endsWith(".tsx")) files.push(full);
  }
  return files;
}

const results = {};

for (const [name, dir] of Object.entries(MODULES)) {
  const files = getFiles(dir);

  if (files.length === 0) {
    console.log(`\n${name}: No files found`);
    results[name] = { error: "no files found" };
    continue;
  }

  const fileStats = files.map(analyseFile);
  const meanMI = (fileStats.reduce((a, b) => a + b.mi, 0) / fileStats.length).toFixed(1);
  const meanCC = (fileStats.reduce((a, b) => a + b.cc, 0) / fileStats.length).toFixed(1);

  console.log(`\n${name}:`);
  fileStats.forEach(f =>
    console.log(`  ${f.file}: LOC=${f.codeLines}  CC=${f.cc}  MI=${f.mi}`)
  );
  console.log(`  --> Mean MI = ${meanMI}  |  Mean CC = ${meanCC}`);

  results[name] = {
    files: fileStats,
    MI_mean: parseFloat(meanMI),
    CC_mean: parseFloat(meanCC),
  };
}

fs.mkdirSync("measurements/after", { recursive: true });
fs.writeFileSync(
  "measurements/after/mi_results.json",
  JSON.stringify(results, null, 2)
);

console.log("\n✓ Saved to measurements/after/mi_results.json");
console.log("\n=== SUMMARY ===");
for (const [name, data] of Object.entries(results)) {
  if (!data.error) console.log(`  ${name}: MI = ${data.MI_mean}`);
}