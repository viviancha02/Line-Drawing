let particles = [];

const CELL = 25;    // 흔적을 기록하는 격자 한 칸의 크기
const HOLD = 5000;  // 흔적이 사라지기 시작할 때까지 (5초)
const FADE = 2000;  // 서서히 다시 메워지는 시간 (2초)

let trail; // 각 칸에 "언제까지 비워둘지" 시간을 저장한다


function setup() {
  createCanvas(windowWidth, windowHeight);
  resetTrail();

  for (let i = 0; i < 900; i++) {
    particles.push(new Particle());
  }
}


function draw() {
  background(0);

  // 마우스가 움직인 자리를 비워 둔다
  if (mouseX !== pmouseX || mouseY !== pmouseY) {
    leaveTrail(mouseX, mouseY);
  }

  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    pushAwayFromTrail(p); // 흔적 근처면 밀어낸다
    p.update();
    p.show();
  }
}


function resetTrail() {
  trail = [];
  for (let y = 0; y < height; y += CELL) {
    let row = [];
    for (let x = 0; x < width; x += CELL) {
      row.push(0);
    }
    trail.push(row);
  }
}


function leaveTrail(mx, my) {
  let now = millis();
  let row = floor(my / CELL);
  let col = floor(mx / CELL);
  let radius = 2; // 마우스 주변 몇 칸을 비울지

  for (let r = row - radius; r <= row + radius; r++) {
    for (let c = col - radius; c <= col + radius; c++) {
      if (r >= 0 && r < trail.length && c >= 0 && c < trail[r].length) {
        trail[r][c] = now + HOLD + FADE;
      }
    }
  }
}


function pushAwayFromTrail(p) {
  let col = floor(p.pos.x / CELL);
  let row = floor(p.pos.y / CELL);
  if (row < 0 || row >= trail.length) return;
  if (col < 0 || col >= trail[row].length) return;

  let left = trail[row][col] - millis();
  if (left <= 0) return;

  let strength = left > FADE ? 1 : left / FADE; // 마지막 2초 동안 약해진다

  // 칸 한가운데에서 바깥쪽으로 밀어낸다
  let cx = (col + 0.5) * CELL;
  let cy = (row + 0.5) * CELL;
  let force = createVector(p.pos.x - cx, p.pos.y - cy);
  force.setMag(0.8 * strength);
  p.addForce(force);
}


function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resetTrail();
}
