// Wheel physics simulation
function WheelPhysics() {
  this.angle = 0;
  this.velocity = 0;
  this.friction = 0.98;
  this.isSpinning = false;
  this.onUpdate = null;
  this.onStop = null;
  this.timer = null;
}

WheelPhysics.prototype.spin = function(initialVelocity) {
  this.velocity = initialVelocity || (15 + Math.random() * 10);
  this.isSpinning = true;
  this.startAnimation();
};

WheelPhysics.prototype.startAnimation = function() {
  var self = this;
  var lastTime = Date.now();

  function update() {
    if (!self.isSpinning) return;

    var now = Date.now();
    var dt = (now - lastTime) / 16.67; // normalize to 60fps
    lastTime = now;

    self.angle += self.velocity * dt;
    self.velocity *= self.friction;

    // Normalize angle
    self.angle = self.angle % 360;
    if (self.angle < 0) self.angle += 360;

    if (self.onUpdate) {
      self.onUpdate(self.angle);
    }

    // Stop when velocity is very low
    if (Math.abs(self.velocity) < 0.1) {
      self.isSpinning = false;
      if (self.onStop) {
        self.onStop(self.angle);
      }
      return;
    }

    self.timer = setTimeout(update, 16);
  }

  update();
};

WheelPhysics.prototype.stop = function() {
  this.isSpinning = false;
  if (this.timer) {
    clearTimeout(this.timer);
    this.timer = null;
  }
};

WheelPhysics.prototype.getResult = function(angle) {
  // Wheel is divided into 2 halves: truth (0-180) and dare (180-360)
  // When the wheel rotates clockwise by 'angle' degrees, the pointer (at top)
  // points to the area at (360 - angle) degrees on the wheel.
  var normalizedAngle = ((angle % 360) + 360) % 360;
  var pointedAngle = (360 - normalizedAngle) % 360;
  if (pointedAngle < 180) {
    return 'truth';
  } else {
    return 'dare';
  }
};

module.exports = {
  WheelPhysics: WheelPhysics
};
