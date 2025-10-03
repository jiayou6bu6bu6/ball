// 设置画布
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const width = canvas.width = window.innerWidth;
const height = canvas.height = window.innerHeight;

//获取分数显示
const eatenCountElement = document.getElementById('eatenCount');
let eatenCount = 0;

//生成随机数
function random(min, max) {
  const num = Math.floor(Math.random() * (max - min)) + min;
  return num;
}

//生成随机颜色值
function randomColor() {
  const color = 'rgb(' +
                random(0, 255) + ',' +
                random(0, 255) + ',' +
                random(0, 255) + ')';
  return color;
}

//Ball 构造
function Ball(x, y, velX, velY, color, size) {
  this.x = x;
  this.y = y;
  this.velX = velX;
  this.velY = velY;
  this.color = color;
  this.size = size;
}

//彩球绘制
Ball.prototype.draw = function() {
  ctx.beginPath();
  ctx.fillStyle = this.color;
  ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
  ctx.fill();
};

// 彩球更新
Ball.prototype.update = function() {
  // 边界碰撞反弹
  if ((this.x + this.size) >= width) this.velX = -(this.velX);
  if ((this.x - this.size) <= 0) this.velX = -(this.velX);
  if ((this.y + this.size) >= height) this.velY = -(this.velY);
  if ((this.y - this.size) <= 0) this.velY = -(this.velY);

  this.x += this.velX;
  this.y += this.velY;
};

// 碰撞检测函数（球与球之间）
Ball.prototype.collisionDetect = function() {
  for (let j = 0; j < balls.length; j++) {
    if (this !== balls[j]) {
      const dx = this.x - balls[j].x;
      const dy = this.y - balls[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.size + balls[j].size) {
        balls[j].color = this.color = randomColor();
      }
    }
  }
};

//恶魔圈构造函数
function DemonCircle() {
  this.x = width / 2;
  this.y = height / 2;
  this.radius = 30;
  this.color = 'rgb(255, 0, 0)';
}

//绘制恶魔圈
DemonCircle.prototype.draw = function() {
  ctx.beginPath();
  ctx.strokeStyle = this.color;
  ctx.lineWidth = 4;
  ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
  ctx.fill();
};

// 恶魔圈跟随鼠标移动
DemonCircle.prototype.followMouse = function(mouseX, mouseY) {
  this.x = mouseX;
  this.y = mouseY;
};

// 检测是否抓到球（吃球逻辑，新增分数统计）
DemonCircle.prototype.catchBall = function() {
  for (let i = balls.length - 1; i >= 0; i--) {
    const ball = balls[i];
    const dx = this.x - ball.x;
    const dy = this.y - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance + ball.size < this.radius) {
      balls.splice(i, 1);
      this.radius = Math.min(this.radius + 2, 80);
      // 新增：每吃掉一个球，分数+1并更新显示
      eatenCount++;
      eatenCountElement.textContent = eatenCount;
    }
  }
};

// 定义一个数组，生成并保存所有的球
let balls = [];

// 初始生成25个球
while (balls.length < 25) {
  const size = random(10, 20);
  balls.push(new Ball(
    random(0 + size, width - size),
    random(0 + size, height - size),
    random(-7, 7),
    random(-7, 7),
    randomColor(),
    size
  ));
}

// 补充球,确保数量不低于20个
function addball() {
  while (balls.length < 20) {
    const size = random(10, 20);
    balls.push(new Ball(
      random(0 + size, width - size),
      random(0 + size, height - size),
      random(-7, 7),
      random(-7, 7),
      randomColor(),
      size
    ));
  }
}

// 创建恶魔圈实例
const demonCircle = new DemonCircle();

// 鼠标移动事件
canvas.addEventListener('mousemove', function(e) {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  demonCircle.followMouse(mouseX, mouseY);
});

// 定义循环函数（
function loop() {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, width, height);

  // 每次循环都检查并补充球，确保不低于20个
  addball();

  // 更新和绘制所有球
  for (let i = 0; i < balls.length; i++) {
    balls[i].draw();
    balls[i].update();
    balls[i].collisionDetect();
  }

  // 绘制并更新恶魔圈
  demonCircle.draw();
  demonCircle.catchBall();

  requestAnimationFrame(loop);
}

loop();