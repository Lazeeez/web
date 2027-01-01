// Keep edition labels independent of benchmark revisions in the exhibit data.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const manifest = new URL("../src/data/releases.json", import.meta.url);
const current = JSON.parse(readFileSync(manifest, "utf8"));
const local = process.argv.includes("--local");
const check = process.argv.includes("--check");
const repos = { epzero: "Epzero", allfather: "Allfather", kairo: "kairo", cali: "cali" };
const next = {};
const stable = /^v(\d+\.\d+\.\d+)$/;
for (const [key, repo] of Object.entries(repos)) {
  const dir = fileURLToPath(new URL("../../" + repo, import.meta.url));
  const tag = local
    ? execFileSync("git", ["-C", dir, "tag", "--sort=-v:refname", "--list", "v*"], { encoding: "utf8" })
        .split(/\r?\n/).find(t => stable.test(t))
    : execFileSync("gh", ["api", "repos/Lazeeez/" + repo + "/releases/latest", "--jq", ".tag_name"],
        { encoding: "utf8" }).trim();
  const version = stable.exec(tag || "")?.[1];
  if (!version) throw Error("Missing stable release tag for " + repo);
  if (current[key] && version.localeCompare(current[key], "en", { numeric: true }) < 0)
    throw Error("Refusing to downgrade " + repo + " from " + current[key] + " to " + version);
  next[key] = version;
  console.log(repo, tag);
}
if (JSON.stringify(next) !== JSON.stringify(current)) {
  if (check) throw Error("Stale edition labels. Run npm run releases:sync and commit the manifest.");
  writeFileSync(manifest, JSON.stringify(next, null, 2) + "\n");
}
