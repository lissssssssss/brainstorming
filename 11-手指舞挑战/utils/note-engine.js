/**
 * Note Engine - generates and manages falling notes
 */

const LANES = 4; // 4 lanes: left, down, up, right
const LANE_ARROWS = ['←', '↓', '↑', '→'];
const LANE_DIRECTIONS = ['left', 'down', 'up', 'right'];

/**
 * Generate notes for the entire song
 * @param {number} bpm - beats per minute
 * @param {number} duration - song duration in ms (default 60000)
 * @returns {Array} array of note objects
 */
function generateNotes(bpm, duration) {
  const notes = [];
  const beatInterval = 60000 / bpm; // ms per beat
  const totalBeats = Math.floor(duration / beatInterval);

  let id = 0;

  for (let beat = 0; beat < totalBeats; beat++) {
    const time = beat * beatInterval;

    // Probability of note on this beat (increases density with BPM)
    const density = Math.min(0.8, 0.4 + (bpm - 60) / 300);

    if (Math.random() < density) {
      const lane = Math.floor(Math.random() * LANES);

      // Occasionally add double notes at higher BPMs
      if (bpm >= 120 && Math.random() < 0.15) {
        let secondLane = Math.floor(Math.random() * LANES);
        while (secondLane === lane) {
          secondLane = Math.floor(Math.random() * LANES);
        }
        notes.push(createNote(id++, lane, time));
        notes.push(createNote(id++, secondLane, time));
      } else {
        notes.push(createNote(id++, lane, time));
      }
    }
  }

  return notes;
}

function createNote(id, lane, time) {
  return {
    id,
    lane,
    time,
    arrow: LANE_ARROWS[lane],
    direction: LANE_DIRECTIONS[lane],
    hit: false,
    missed: false,
    y: -50 // start above screen
  };
}

/**
 * Calculate note Y position based on current time
 * @param {object} note - note object
 * @param {number} currentTime - current game time in ms
 * @param {number} screenHeight - screen height in px
 * @param {number} fallDuration - time for note to fall from top to judge line in ms
 * @returns {number} y position (percentage of screen height)
 */
function calculateNotePosition(note, currentTime, screenHeight, fallDuration) {
  const judgeLineY = 0.75; // 75% from top
  const timeDiff = currentTime - note.time;
  const progress = timeDiff / fallDuration;

  return progress * judgeLineY * 100;
}

/**
 * Get active notes that should be visible
 * @param {Array} notes - all notes
 * @param {number} currentTime - current game time
 * @param {number} fallDuration - fall duration in ms
 * @returns {Array} visible notes
 */
function getVisibleNotes(notes, currentTime, fallDuration) {
  const windowStart = currentTime - fallDuration * 0.3; // notes past judge line
  const windowEnd = currentTime + fallDuration;

  return notes.filter(note => {
    if (note.hit || note.missed) return false;
    return note.time >= windowStart && note.time <= windowEnd;
  });
}

/**
 * Find the closest unhit note in a specific lane at current time
 * @param {Array} notes - all notes
 * @param {number} lane - lane index
 * @param {number} currentTime - current game time
 * @returns {object|null} closest note or null
 */
function findClosestNote(notes, lane, currentTime) {
  let closest = null;
  let closestDiff = Infinity;

  for (const note of notes) {
    if (note.lane !== lane || note.hit || note.missed) continue;
    const diff = Math.abs(note.time - currentTime);
    if (diff < closestDiff && diff <= 300) { // within 300ms window
      closest = note;
      closestDiff = diff;
    }
  }

  return closest;
}

/**
 * Check for missed notes (past judge line without being hit)
 * @param {Array} notes
 * @param {number} currentTime
 * @returns {Array} newly missed notes
 */
function checkMissedNotes(notes, currentTime) {
  const missThreshold = 200; // ms past the judge time
  const newlyMissed = [];

  for (const note of notes) {
    if (!note.hit && !note.missed && currentTime - note.time > missThreshold) {
      note.missed = true;
      newlyMissed.push(note);
    }
  }

  return newlyMissed;
}

module.exports = {
  generateNotes,
  calculateNotePosition,
  getVisibleNotes,
  findClosestNote,
  checkMissedNotes,
  LANES,
  LANE_ARROWS,
  LANE_DIRECTIONS
};
