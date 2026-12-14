class Particle {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.r = random(9, 15);       // 반지름 (클수록 입자가 커진다)
    this.seed = random(1000);     // 입자마다 다른 느린 움직임을 만들기 위한 값
    this.fillUntil = 0;           // 이 시간까지 원 안이 하얗게 채워진다
  }

  addForce(force) {
    this.acc.add(force);
  }

  // 마우스나 흔적 같은 한 점에서 바깥쪽으로 밀어낸다
  // strength가 음수면 반대로 그 점 쪽으로 끌어당긴다
  // 실제로 밀거나 당겼으면 true를 돌려준다
  avoid(x, y, range, strength) {
    let d = dist(this.pos.x, this.pos.y, x, y);
    if (d > 0 && d < range) {
      let force = createVector(this.pos.x - x, this.pos.y - y);
      force.setMag(strength * (1 - d / range));
      this.acc.add(force);
      return true;
    }
    return false;
  }

  update() {
    // 입자마다 노이즈로 아주 천천히 바뀌는 방향을 만든다 (흔들림 없음)
    let angle = noise(this.seed, frameCount * 0.004) * TWO_PI * 2;
    this.acc.add(createVector(cos(angle), sin(angle)).mult(0.008));

    this.vel.add(this.acc);
    this.vel.limit(speedLimit); // 최고 속도 (sketch.js에서 정해준다)
    this.vel.mult(0.985);       // 조금씩 감속해서 부드럽게
    this.pos.add(this.vel);
    this.acc.mult(0);

    // 화면 밖으로 나가면 반대편에서 다시 나타난다
    if (this.pos.x < -this.r) this.pos.x = width + this.r;
    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    if (this.pos.y < -this.r) this.pos.y = height + this.r;
    if (this.pos.y > height + this.r) this.pos.y = -this.r;
  }

  show() {
    // 흔적이 사라지는 마지막 2초 동안 원 안의 하얀색도 서서히 사라진다
    let left = this.fillUntil - millis();
    let alpha = 0;
    if (left > 0) {
      alpha = constrain(left / FADE, 0, 1) * 255;
    }

    stroke(255);
    strokeWeight(1.5);
    fill(255, alpha);
    circle(this.pos.x, this.pos.y, this.r * 2);
  }
}
