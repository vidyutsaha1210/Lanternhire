// The daily page check must refuse local and private addresses (checked on the real function text from background.js).
const assert = require("assert"), fs = require("fs");
const src = fs.readFileSync(__dirname + "/../extension/background.js", "utf8"); const m = /function publicHttps[\s\S]*?\n}\n/.exec(src); assert.ok(m, "publicHttps not found");
const f = new Function(m[0] + "; return publicHttps;")();
let fail = 0; const t = (n, ok) => { if (!ok) { fail++; console.log("FAIL", n); } };
["https://example.com/job/1", "http://jobs.example.co.uk/x", "https://8.8.8.8/x", "https://172.32.0.1/x", "https://[2001:db8::1]/x"].forEach((u) => t("allowed " + u, f(u) === true));
["http://localhost/x", "https://127.0.0.1/x", "https://10.1.2.3/x", "https://192.168.0.5/x", "https://172.16.0.1/x", "https://172.31.255.255/x", "https://169.254.169.254/latest", "https://0.0.0.0/", "https://100.64.0.1/", "https://[::1]/x", "https://[fd00::1]/x", "https://[fe80::1]/x", "https://printer/x", "https://router.local/x", "https://intranet.corp/x", "ftp://example.com/x", "file:///etc/passwd", "javascript:alert(1)", "not a url", "https://224.0.0.1/"].forEach((u) => t("refused " + u, f(u) === false));
["http://localhost./x","https://localhost../x","https://router.local./x","https://intranet.corp./x","https://10.0.0.1.nip.io/x","https://a.sslip.io/x","https://foo.intranet/x","https://printer.private/x","https://x.localdomain/x"].forEach((u) => t("blocked " + u, f(u) === false));
console.log(fail ? "FAILED" : "all pass"); process.exit(fail ? 1 : 0);
