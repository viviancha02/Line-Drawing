let particles = [];

const CELL = 25;         // 흔적을 기록하는 격자 한 칸의 크기
const HOLD = 5000;       // 흔적이 사라지기 시작할 때까지 (5초)
const FADE = 2000;       // 서서히 다시 메워지는 시간 (2초)
const BASE_SPEED = 0.7;  // 평소 입자의 최고 속도
const FAST_SPEED = 1.6;  // 마우스가 움직이는 동안의 최고 속도
const PAUSE = 300;       // 이만큼 멈추면 다음 움직임은 새 흔적으로 센다

let trail; // 각 칸에 "언제까지 비워둘지" 시간을 저장한다

let lastX = null; // 이전 프레임에서 마우스가 있던 위치
let lastY = null;
let lastMoveTime = -10000; // 마지막으로 마우스가 움직인 시간
let boostUntil = 0;        // 이 시간까지는 입자가 조금 빠르게 움직인다
let speedLimit = BASE_SPEED;
let trailCount = 0;        // 마우스로 흔적을 만든 횟수


function setup() {
  createCanvas(windowWidth, windowHeight);
  resetTrail();

  // 화면 넓이에 맞춰 입자 개수를 정한다 (400 ~ 550개)
  let count = floor((width * height) / 1200);
  count = constrain(count, 400, 550);
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }
}


function draw() {
  background(0);

  let now = millis();
  let mouseInside = mouseX >= 0 && mouseX < width && mouseY >= 0 && mouseY < height;
  let mouseMoving = false;

  // 마우스가 움직인 자리를 비워 둔다 (이전 위치에서 지금 위치까지 선을 긋는다)
  if (mouseInside) {
    let fromX = lastX === null ? mouseX : lastX;
    let fromY = lastY === null ? mouseY : lastY;

    if (mouseX !== fromX || mouseY !== fromY) {
      mouseMoving = true;
      leaveTrail(fromX, fromY, mouseX, mouseY);
      boostUntil = now + 400; // 흔적을 만드는 동안만 조금 빨라진다
    }

    lastX = mouseX;
    lastY = mouseY;
  } else {
    lastX = null;
    lastY = null;
  }

  speedLimit = now < boostUntil ? FAST_SPEED : BASE_SPEED;

  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];

    // 마우스가 움직이면서 부딪힌 입자는 밀려나면서 하얗게 채워진다
    if (mouseInside) {
      let hit = p.avoid(mouseX, mouseY, 70, 1);
      if (hit && mouseMoving) {
        p.fillUntil = max(p.fillUntil, now + HOLD + FADE);
      }
    }

    // 최근에 마우스가 지나간 자리도 비워 둔다
    pushAwayFromTrail(p);

    p.update();
  }

  keepApart(); // 입자끼리 겹치지 않게 서로 밀어낸다

  for (let i = 0; i < particles.length; i++) {
    particles[i].show();
  }

  drawCounter();
}


// 마우스가 움직일 때마다 실행된다
// 잠깐 멈췄다가 다시 움직이면 새로운 흔적 1번으로 센다
function mouseMoved() {
  let inside = mouseX >= 0 && mouseX < width && mouseY >= 0 && mouseY < height;
  if (!inside) return;

  let now = millis();
  if (now - lastMoveTime > PAUSE) {
    trailCount++;
  }
  lastMoveTime = now;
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


// 마우스가 지나간 두 점 사이를 촘촘히 칠해서 길을 만든다
function leaveTrail(x1, y1, x2, y2) {
  let steps = max(1, floor(dist(x1, y1, x2, y2) / (CELL / 2)));
  for (let s = 0; s <= steps; s++) {
    let x = lerp(x1, x2, s / steps);
    let y = lerp(y1, y2, s / steps);
    markCells(x, y);
  }
}


function markCells(mx, my) {
  let now = millis();
  let row = floor(my / CELL);
  let col = floor(mx / CELL);
  let radius = 1; // 마우스 주변 몇 칸을 비울지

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

  // 내 칸과 주변 8칸을 확인한다
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      if (r < 0 || r >= trail.length) continue;
      if (c < 0 || c >= trail[r].length) continue;

      let until = trail[r][c];
      let left = until - millis();
      if (left <= 0) continue;

      // 5초가 지나면 힘이 양수 → 음수로 바뀌어서,
      // 밀어내는 대신 칸 가운데로 서서히 끌어당긴다
      let strength = 1;
      if (left < FADE) {
        strength = -(1 - left / FADE);
      }

      let cx = (c + 0.5) * CELL;
      let cy = (r + 0.5) * CELL;

      // 아직 밀어내는 중(양수)이면 부딪힌 입자를 흔적이 사라질 때까지 하얗게 채운다
      if (p.avoid(cx, cy, CELL * 1.4, 0.35 * strength) && strength > 0) {
        p.fillUntil = max(p.fillUntil, until);
      }
    }
  }
}


// 가까이 있는 두 입자를 서로 반대 방향으로 밀어서 겹치지 않게 한다
function keepApart() {
  // 한 번에 다 풀리지 않을 수 있어서 5번 반복한다
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        let a = particles[i];
        let b = particles[j];
        let minDist = a.r + b.r;

        let dx = a.pos.x - b.pos.x;
        let dy = a.pos.y - b.pos.y;
        let d2 = dx * dx + dy * dy;
        if (d2 >= minDist * minDist || d2 === 0) continue;

        let d = sqrt(d2);
        let push = (minDist - d) / 2 + 0.05;
        dx /= d;
        dy /= d;

        a.pos.x += dx * push;
        a.pos.y += dy * push;
        b.pos.x -= dx * push;
        b.pos.y -= dy * push;
      }
    }
  }
}


// 화면 가운데 아래에 흔적을 만든 횟수를 흰색 숫자로 보여준다
function drawCounter() {
  fill(255);
  noStroke();
  textAlign(CENTER, BOTTOM);
  textSize(32);
  text(trailCount, width / 2, height - 24);
}


function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  resetTrail();
}
