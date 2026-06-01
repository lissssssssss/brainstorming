// Mulberry32 PRNG - deterministic random number generator
function mulberry32(seed) {
  return function() {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Generate hash from string
function hashString(str) {
  var hash = 0;
  for (var i = 0; i < str.length; i++) {
    var char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Get today's date string
function getDateString() {
  var now = new Date();
  return now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
}

// Create seeded random from nickname + date
function createSeededRandom(nickname) {
  var seedStr = nickname + '_' + getDateString();
  var seed = hashString(seedStr);
  return mulberry32(seed);
}

// Get random int in range [min, max] using seeded random
function randomInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

// Pick random item from array
function randomPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

module.exports = {
  mulberry32: mulberry32,
  hashString: hashString,
  getDateString: getDateString,
  createSeededRandom: createSeededRandom,
  randomInt: randomInt,
  randomPick: randomPick
};
