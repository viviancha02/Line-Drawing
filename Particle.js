class Particle {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = p5.Vector.random2D().mult(random(0.5, 1.5));
    this.acc = createVector(0, 0);
    this.size = random(4, 10);
  }

  addForce(force) {
    this.acc.add(force);
  }

  update() {
    // 살짝씩 흔들리면서 계속 돌아다니게 한다
    this.acc.add(p5.Vector.random2D().mult(0.05));

    this.vel.add(this.acc);
    this.vel.limit(3);
    this.pos.add(this.vel);
    this.acc.mult(0);

    // 화면 밖으로 나가면 반대편에서 다시 나타난다
    if (this.pos.x < 0) this.pos.x = width;
    if (this.pos.x > width) this.pos.x = 0;
    if (this.pos.y < 0) this.pos.y = height;
    if (this.pos.y > height) this.pos.y = 0;
  }

  show() {
    stroke(255);          // 하얀색 테두리
    strokeWeight(1);
    noFill();
    circle(this.pos.x, this.pos.y, this.size);
  }
}
