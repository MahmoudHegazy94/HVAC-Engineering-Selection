
import fs from "fs";
import assert from "assert";
import { selectBest } from "../engine/selection-engine.js";

const catalog = JSON.parse(fs.readFileSync("./data/catalog.json","utf8"));
const rules = { inch_to_mm:25, sheet_clearance_mm:50, airflow_shortfall_cfm:5, vk_tolerance_fpm:50 };

let r = selectBest(catalog, 500, "private_office_treated", null, rules);
assert.equal(r.selected.listed_size, "15x15");
assert.equal(r.selected.cfm, 500);
assert.equal(r.selected.vk_fpm, 800);

r = selectBest(catalog, 700, "private_office_treated", null, rules);
assert.equal(r.selected.listed_size, "18x18");
assert.equal(r.selected.cfm, 720);
assert.equal(r.selected.vk_fpm, 800);

r = selectBest(catalog, 500, "private_office_treated", 600, rules);
assert.equal(r.selected.listed_size, "15x15");
assert.equal(r.targetNeckMm, 550);
assert.equal(r.selected.physical_neck_mm, 400);

console.log("PASS: 500 CFM -> 15x15 @ 800 FPM");
console.log("PASS: 700 CFM -> 18x18 @ 800 FPM");
console.log("PASS: Sheet 600 mm -> target maximum neck 550 mm");

\n// Vk tolerance rule: application 750 FPM allows up to 800 FPM, but not above.
r = selectBest(catalog, 500, "residences", null, rules);
assert.ok(r.selected.vk_fpm <= 800);

const strictCatalog = JSON.parse(JSON.stringify(catalog));
strictCatalog.performance = strictCatalog.performance.filter(p => p.vk_fpm > 800);
r = selectBest(strictCatalog, 500, "residences", null, rules);
assert.ok(!r.ok || r.selected.vk_fpm <= 800);

console.log("PASS: Vk 750 FPM application -> 800 FPM maximum allowed");
console.log("PASS: Vk above 800 FPM rejected for 750 FPM application");
