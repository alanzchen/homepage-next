const awards = require("./awards.json");

/**
 * @typedef {{id: string, title: string, time: string, venue?: string,
 * shortTitle?: string, shortVenue?: string, prize?: string, description?: string,
 * detail?: string, outcome?: string}} AwardRecord
 */

/** @type {Map<string, AwardRecord>} */
const awardsById = new Map();
for (const award of awards) {
  if (awardsById.has(award.id)) throw new Error(`Duplicate award ID: ${award.id}`);
  awardsById.set(award.id, award);
}

/** @param {string} id @returns {AwardRecord} */
function getAward(id) {
  const award = awardsById.get(id);
  if (!award) throw new Error(`Unknown award ID: ${id}`);
  return award;
}

/** @param {readonly string[] | null | undefined} ids @returns {AwardRecord[]} */
function resolveAwards(ids) {
  if (ids === null || ids === undefined) return [];
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate award reference in one list");
  return ids.map(getAward);
}

/** @param {AwardRecord} award */
function formatTalkAward(award) {
  return award.shortTitle ?? award.title;
}

/** @param {AwardRecord} award */
function formatResearchBadge(award) {
  const title = award.shortTitle ?? award.title;
  const venue = award.shortVenue ?? award.venue;
  return {
    title: award.prize ? `${title} (${award.prize})` : title,
    venue: venue ? `${venue} ${award.time}` : award.time,
  };
}

/** @param {AwardRecord} award */
function formatAwardHeading(award) {
  return [award.title, award.venue].filter(Boolean).join(", ");
}

/** @param {AwardRecord} award */
function formatResearchCvAward(award) {
  const heading = formatAwardHeading(award);
  const label = award.prize ? `${heading} (${award.prize})` : heading;
  return `${label}, ${award.time}`;
}

/** @param {AwardRecord} award */
function formatAwardNote(award) {
  return award.description ?? award.prize;
}

exports.getAward = getAward;
exports.resolveAwards = resolveAwards;
exports.formatTalkAward = formatTalkAward;
exports.formatResearchBadge = formatResearchBadge;
exports.formatAwardHeading = formatAwardHeading;
exports.formatResearchCvAward = formatResearchCvAward;
exports.formatAwardNote = formatAwardNote;
