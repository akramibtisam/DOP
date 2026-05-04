const fs = require("fs");
const path = require("path");

const MODULES = {
  ArticlesViewer: "src/components/ArticlesViewer",
  ArticleEditor:  "src/components/ArticleEditor",
  UserAuth:       "src/components/Pages/Login",
  ProfilePage:    "src/components/Pages/ProfilePage",
};

function countImportsInFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const imports = content.match(/^import .+ from .+/gm) || [];
    return imports.length;
  } catch { return 0; }
}

function getFilesInDir(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) files.push(...getFilesInDir(full));
    else if (f.name.endsWith(".ts") || f.name.endsWith(".tsx")) files.push(full);
  }
  return files;
}

const results = {};

for (const [name, dir] of Object.entries(MODULES)) {
  const files = getFilesInDir(dir);
  
  if (files.length === 0) {
    console.log(`\n${name}: No files found in ${dir}`);
    results[name] = { error: "no files found" };
    continue;
  }

  const importCounts = files.map(f => ({
    file: path.basename(f),
    imports: countImportsInFile(f),
  }));

  const totalImports = importCounts.reduce((a, b) => a + b.imports, 0);
  const cbo = (totalImports / files.length).toFixed(1);

  console.log(`\n${name}:`);
  console.log(`  Files: ${files.length}`);
  importCounts.forEach(f => console.log(`  ${f.file}: ${f.imports} imports`));
  console.log(`  CBO (mean imports per file): ${cbo}`);

  results[name] = {
    files: files.length,
    import_counts: importCounts,
    CBO_mean: cbo,
  };
}

fs.mkdirSync("measurements/after", { recursive: true });
fs.writeFileSync(
  "measurements/after/cbo_results.json",
  JSON.stringify(results, null, 2)
);

console.log("\n✓ Saved to measurements/after/cbo_results.json");
console.log("\n=== SUMMARY ===");
for (const [name, data] of Object.entries(results)) {
  if (!data.error) console.log(`  ${name}: CBO = ${data.CBO_mean}`);
}