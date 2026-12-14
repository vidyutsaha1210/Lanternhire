// "Keep filling" sessions must not keep a copy of the saved details: they are read fresh at each fill (so edits and deletions apply at once).
const assert = require("assert"), fs = require("fs");
const src = fs.readFileSync(__dirname + "/../extension/background.js", "utf8");
const h = /m\.type === "fillSession"\) \{[\s\S]*?return true;\n  \}/.exec(src); assert.ok(h, "handler not found");
assert.ok(!/profile|answers/.test(h[0].replace(/\/\/.*$/gm, "")), "the session handler still reads or stores the saved details");
const u = /chrome\.tabs\.onUpdated\.addListener[\s\S]*?\n\}\);/.exec(src); assert.ok(u && /createStore[\s\S]*load\(\)[\s\S]*executeScript/.test(u[0]), "details must be loaded just before each fill");
assert.ok(/chrome\.tabs\.get\(tabId\)[\s\S]*executeScript[\s\S]*x\.origin\]/.test(u[0]), "origin must be re-checked and passed to the fill");
assert.ok(/\[\]\.concat\(onlyOrigin[\s\S]*?allow\.length && allow\.indexOf\(location\.origin\) < 0/.test(fs.readFileSync(__dirname + "/../extension/lib/autofill.js", "utf8")), "fill must refuse a page that left the approved site");
console.log("all pass");
