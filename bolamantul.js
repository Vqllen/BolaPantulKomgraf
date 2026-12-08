// Game screens: 0 = initial, 1 = playing, 2 = game over.
var ballX;
var ballY;
var ballSize = 25;
var ballColor;
var ballSpeedHorizon = 10;

var racketBounceRate = 20;
var racketColor;
var racketWidth = 100;
var racketHeight = 10;

var maxBounceSpeed = 8;
var friction = 0.15;
var airfriction = 0.05;
var gravity = 1;
var ballSpeedVert = 0;

var wallSpeed = 5;
var wallInterval = 1000;
var lastAddTime = 0;
var minGapHeight = 200;
var maxGapHeight = 300;
var wallWidth = 80;
var wallColors;
// Each wall stores [x, gapY, width, gapHeight, scored, unused].
var walls = [];

var currentScreen = 0;
var score = 0;
var maxHealth = 100;
var health = 100;
var healthDecrease = 1;
var healthBarWidth = 60;

function setup() {
    createCanvas(500, 500);
    ballColor = color(0);
    racketColor = color(0);
    wallColors = color(0, 255, 0);
    ballX = width / 4;
    ballY = height / 5;
}

function applyGravity() {
    ballSpeedVert += gravity;
    ballY += ballSpeedVert;
}

function makeBounceBottom(surface) {
    ballY = surface - ballSize / 2;
    ballSpeedVert *= -1;
}

function makeBounceTop(surface) {
    ballY = surface + ballSize / 2;
    ballSpeedVert *= -1;
}

function makeBounceLeft(surface) {
    ballX = surface + ballSize / 2;
    ballSpeedHorizon *= -1;
    ballSpeedHorizon -= ballSpeedHorizon * friction;
}

function makeBounceRight(surface) {
    ballX = surface - ballSize / 2;
    ballSpeedHorizon *= -1;
    ballSpeedHorizon -= ballSpeedHorizon * friction;
}

function watchRacketBounce() {
    var overhead = mouseY - pmouseY;
    if (
        ballX + ballSize / 2 > mouseX - racketWidth / 2 &&
        ballX - ballSize / 2 < mouseX + racketWidth / 2
    ) {
        if (dist(ballX, ballY, ballX, mouseY) <= ballSize / 2 + abs(overhead)) {
            makeBounceBottom(mouseY);
            ballSpeedHorizon = constrain((ballX - mouseX) / 5, -maxBounceSpeed, maxBounceSpeed);
            if (overhead < 0) {
                ballY += overhead;
                ballSpeedVert += overhead;
            }
        }
    }
}

function drawBall() {
    fill(ballColor);
    ellipse(ballX, ballY, ballSize, ballSize);
}

function drawRacket() {
    fill(racketColor);
    rectMode(CENTER);
    rect(mouseX, mouseY, racketWidth, racketHeight);
}

function keepInScreen() {
    if (ballY + ballSize / 2 > height) {
        makeBounceBottom(height);
    }
    if (ballY - ballSize / 2 < 0) {
        makeBounceTop(0);
    }
    if (ballX - ballSize / 2 < 0) {
        makeBounceLeft(0);
    }
    if (ballX + ballSize / 2 > width) {
        makeBounceRight(width);
    }
}

function applyHorizontalSpeed() {
    ballX += ballSpeedHorizon;
    ballSpeedHorizon -= ballSpeedHorizon * airfriction;
}

function wallAdder() {
    if (millis() - lastAddTime > wallInterval) {
        var randHeight = round(random(minGapHeight, maxGapHeight));
        var randY = round(random(0, height - randHeight));
        walls.push([width, randY, wallWidth, randHeight, 0, 0]);
        lastAddTime = millis();
    }
}

function wallDrawer(index) {
    var wall = walls[index];
    var gapWallX = wall[0];
    var gapWallY = wall[1];
    var gapWallWidth = wall[2];
    var gapWallHeight = wall[3];
    var cornerRadius = 15;

    rectMode(CORNER);
    fill(wallColors);
    rect(gapWallX, 0, gapWallWidth, gapWallY, 0, 0, cornerRadius, cornerRadius);
    rect(
        gapWallX,
        gapWallY + gapWallHeight,
        gapWallWidth,
        height - (gapWallY + gapWallHeight),
        cornerRadius,
        cornerRadius,
        0,
        0
    );
}

function wallMover(index) {
    walls[index][0] -= wallSpeed;
}

function wallRemover(index) {
    var wall = walls[index];
    if (wall[0] + wall[2] < 0) {
        walls.splice(index, 1);
    }
}

function wallHandler() {
    for (var i = walls.length - 1; i >= 0; i--) {
        wallMover(i);
        wallDrawer(i);
        watchWallCollision(i);
        wallRemover(i);
    }
}

function watchWallCollision(index) {
    var wall = walls[index];
    var gapWallX = wall[0];
    var gapWallY = wall[1];
    var gapWallWidth = wall[2];
    var gapWallHeight = wall[3];
    var wallTopHeight = gapWallY;
    var wallBottomY = gapWallY + gapWallHeight;
    var wallBottomHeight = height - wallBottomY;

    if (
        ballX + ballSize / 2 > gapWallX &&
        ballX - ballSize / 2 < gapWallX + gapWallWidth &&
        ballY + ballSize / 2 > 0 &&
        ballY - ballSize / 2 < wallTopHeight
    ) {
        decreaseHealth();
    }

    if (
        ballX + ballSize / 2 > gapWallX &&
        ballX - ballSize / 2 < gapWallX + gapWallWidth &&
        ballY + ballSize / 2 > wallBottomY &&
        ballY - ballSize / 2 < wallBottomY + wallBottomHeight
    ) {
        decreaseHealth();
    }

    if (ballX > gapWallX + gapWallWidth / 2 && wall[4] === 0) {
        wall[4] = 1;
        addScore();
    }
}

function drawHealthBar() {
    noStroke();
    fill(236, 240, 241);
    rectMode(CORNER);
    rect(ballX - healthBarWidth / 2, ballY - 30, healthBarWidth, 5);
    if (health > 60) {
        fill(46, 204, 113);
    } else if (health > 30) {
        fill(230, 126, 34);
    } else {
        fill(231, 76, 60);
    }
    rect(ballX - healthBarWidth / 2, ballY - 30, healthBarWidth * (health / maxHealth), 5);
}

function decreaseHealth() {
    health = constrain(health - healthDecrease, 0, maxHealth);
    if (health <= 0) {
        currentScreen = 2;
    }
}

function addScore() {
    score++;
}

function printScore() {
    textAlign(CENTER);
    fill(0);
    textSize(30);
    text(score, width / 2, 50);
}

function draw() {
    if (currentScreen === 0) {
        initScreen();
    } else if (currentScreen === 1) {
        drawGameScreen();
    } else if (currentScreen === 2) {
        gameOverScreen();
    }
}

function initScreen() {
    background(0);
    textAlign(CENTER);
    textSize(30);
    text("Klik untuk memulai", width / 2, height / 2);
}

function drawGameScreen() {
    background(255);
    drawBall();
    drawRacket();
    applyGravity();
    keepInScreen();
    watchRacketBounce();
    applyHorizontalSpeed();
    wallAdder();
    wallHandler();
    drawHealthBar();
}

function gameOverScreen() {
    background(0);
    textAlign(CENTER);
    fill(255);
    textSize(30);
    text("Game Over", width / 2, height / 2 - 20);
    textSize(20);
    text("Skor akhir: " + score, width / 2, height / 2 + 20);
    textSize(15);
    text("Klik untuk memulai ulang", width / 2, height / 2 + 50);
}

function mousePressed() {
    if (currentScreen === 0) {
        startGame();
    }
    if (currentScreen === 2) {
        restart();
    }
}

function startGame() {
    currentScreen = 1;
}

function restart() {
    score = 0;
    health = maxHealth;
    ballX = width / 4;
    ballY = height / 5;
    lastAddTime = 0;
    walls = [];
    currentScreen = 0;
}