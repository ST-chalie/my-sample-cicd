export default {
  paths: ["features/**/*.feature"],
  import: [
    "./tsx-register.mjs",
    "src/support/world.ts",
    "src/support/hooks.ts",
    "src/step-definitions/**/*.ts",
  ],
  format: [
    "progress",
    "html:reports/cucumber-report.html",
    "json:reports/cucumber-report.json",
  ],
  parallel: 1,
};
