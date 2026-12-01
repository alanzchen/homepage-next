const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const matter = require("gray-matter");
const catalog = require("../shared/awards.json");
const profile = require("../shared/profile.json");
const talks = require("../shared/talks.json");
const {
  getAward, resolveAwards, formatTalkAward, formatResearchBadge,
  formatAwardHeading, formatAwardNote, formatResearchCvAward,
} = require("../shared/award-format");
const researchDir = path.join(__dirname, "../data/research");
const research = fs.readdirSync(researchDir).filter((file) => file.endsWith(".mdx"))
  .map((file) => matter(fs.readFileSync(path.join(researchDir, file), "utf8")).data);

test("all award IDs resolve once, without inline award data", () => {
  const seen = new Set();
  function verify(ids) {
    for (const a of resolveAwards(ids)) seen.add(a.id);
  }
  verify(profile.awardIds);
  verify(profile.featuredAwardIds);
  assert.ok(profile.featuredAwardIds.every((id) => profile.awardIds.includes(id)));
  assert.equal(profile.awards, undefined);
  for (const talk of talks) {
    assert.equal(talk.award, undefined);
    if (talk.awardId) verify([talk.awardId]);
  }
  for (const item of research) {
    assert.equal(item.awards, undefined);
    verify(item.awardIds);
  }
  assert.deepEqual([...seen].sort(), catalog.map((award) => award.id).sort());
  for (const { id, title, time, outcome } of catalog) {
    assert.match(id, /^[a-z\d-]+$/);
    assert.ok(title.trim() && time.trim());
    if (outcome) assert.ok(["nominee", "finalist", "runner-up", "winner"].includes(outcome));
  }
  assert.deepEqual(resolveAwards(null), []);
  assert.deepEqual(resolveAwards(undefined), []);
  assert.throws(() => getAward("unknown"), /Unknown award ID/);
});

test("the WeB nomination is attached only to the right talk and research item", () => {
  const id = "web-best-paper-2026";
  const matches = talks.filter((talk) => talk.awardId === id);
  assert.equal(matches.length, 1);
  assert.match(matches[0].conference, /\(WeB\)$/);
  assert.equal(matches[0].date, "Dec 12, 2026");
  const project = matter(fs.readFileSync(path.join(researchDir, "socratic-questioning.mdx"), "utf8")).data;
  assert.deepEqual(project.awardIds, [id, "cist-best-student-paper-2026"]);
  assert.ok(!profile.featuredAwardIds.includes(id));
  assert.ok(!profile.awardIds.includes(id));
});

test("talk, project and CV use different formats without changing the outcome", () => {
  const nominee = getAward("web-best-paper-2026");
  assert.equal(formatTalkAward(nominee), "Best Paper Nominee");
  assert.deepEqual(formatResearchBadge(nominee), { title: "Best Paper Nominee", venue: "WeB 2026" });
  assert.equal(formatAwardHeading(nominee), "Best Paper Nominee, Workshop on e-Business (WeB)");
  assert.equal(formatResearchCvAward(nominee), "Best Paper Nominee, Workshop on e-Business (WeB), 2026");
  const wits = getAward("wits-best-student-paper-2022");
  assert.equal(formatAwardNote(wits), "$1,000");
  assert.equal(formatResearchBadge(wits).title, "Best Student Paper Award ($1,000)");
});
