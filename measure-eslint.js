const { ESLint } = require("eslint");
const fs = require("fs");

const MODULES = {
  ArticlesViewer: "src/components/ArticlesViewer",
  ArticleEditor:  "src/components/ArticleEditor",
  UserAuth:       "src/components/Pages/Login",
  ProfilePage:    "src/components/Pages/ProfilePage",
};

(async () => {
  const eslint = new ESLint({
    overrideConfig: {
      parser: "@typescript-eslint/parser",
      parserOptions: { ecmaVersion: 2020, sourceType: "module" },
      plugins: ["@typescript-eslint"],
      rules: {
        "complexity": ["warn", 1],
      },
    },
    useEslintrc: false,
    extensions: [".ts", ".tsx"],
  });

  const results = {};

  for (const [name, dir] of Object.entries(MODULES)) {
    try {
      const lintResults = await eslint.lintFiles([dir]);
      const ccValues = [];

      for (const r of lintResults) {
        for (const m of r.messages) {
          if (m.ruleId === "complexity") {
            const match = m.message.match(/complexity of (\d+)/);
            if (match) ccValues.push(parseInt(match[1]));
          }
        }
      }

      const mean = arr =>
        arr.length
          ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1)
          : "0";

      results[name] = {
        CC_mean: mean(ccValues),
        CC_values: ccValues,
        files_checked: lintResults.length,
      };

      console.log(`\n${name}:`);
      console.log(`  Files checked: ${lintResults.length}`);
      console.log(`  CC values found: ${ccValues.join(", ") || "none (all functions CC=1)"}`);
      console.log(`  CC mean: ${mean(ccValues)}`);

    } catch (err) {
      console.log(`\n${name}: ERROR — ${err.message}`);
      results[name] = { error: err.message };
    }
  }

  // Save to file
  fs.mkdirSync("measurements/after", { recursive: true });
  fs.writeFileSync(
    "measurements/after/eslint_cc_results.json",
    JSON.stringify(results, null, 2)
  );

  console.log("\n✓ Saved to measurements/after/eslint_cc_results.json");
  console.log("\n=== SUMMARY ===");
  for (const [name, data] of Object.entries(results)) {
    if (!data.error) {
      console.log(`  ${name}: CC mean = ${data.CC_mean}`);
    }
  }
})();