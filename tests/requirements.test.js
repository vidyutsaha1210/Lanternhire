// Required / preferred / mentioned come only from the posting's own wording.
const assert = require("assert"), R = require("../extension/lib/requirements.js");
const job = { description: "About the role: you will gather requirements from users and use Git. Requirements: Python and SQL. Nice to have Kubernetes. Docker is a plus." };
const r = R.sort("I write Python and use Docker.", job), names = (k) => r[k].map((x) => x.term).sort();
assert.deepStrictEqual(names("required"), ["python", "sql"]);
assert.deepStrictEqual(names("preferred"), ["docker", "kubernetes"]);
assert.deepStrictEqual(names("mentioned"), ["git"]);
assert(r.required.find((x) => x.term === "python").found && !r.required.find((x) => x.term === "sql").found);
assert(r.preferred.find((x) => x.term === "docker").found);
assert.deepStrictEqual(R.sort("x", { description: "We use Python." }).required, [], "nothing is called required unless the posting says so");
console.log("OK requirements");
