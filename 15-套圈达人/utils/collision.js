/**
 * Collision detection for ring toss game
 * Determines if a ring has successfully enclosed (caught) a prize item
 */

/**
 * Check if ring encloses an item
 * Ring "catches" item when:
 * - Ring has settled
 * - Distance from ring center to item center < ring radius - item radius
 * This means the item fits inside the ring
 */
function checkRingEnclosing(ring, item) {
  if (!ring.settled) return false;

  const dx = ring.x - item.x;
  const dy = ring.y - item.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // The item must be inside the ring
  // distance from centers must be less than ring radius minus item radius
  const threshold = ring.radius - item.itemRadius;

  return distance < threshold && threshold > 0;
}

module.exports = { checkRingEnclosing };
