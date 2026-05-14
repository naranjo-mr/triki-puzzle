const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 960;
canvas.height = 640;

const keys = {};

const player = {
    x: 100,
    y: 100,
    size: 30,
    speed: 4,
    color: "cyan",
    health: 2,
    alive: true
};

const bullets = [];
const enemies = [];

const trophy = {
    x: 820,
    y: 300,
    size: 40,
    color: "gold"
};

let win = false;

const gameOverText = document.getElementById("gameOver");

const winText = document.createElement("div");

winText.innerText = "YOU WIN";

winText.style.position = "absolute";
winText.style.top = "50%";
winText.style.left = "50%";
winText.style.transform = "translate(-50%, -50%)";
winText.style.fontSize = "70px";
winText.style.color = "gold";
winText.style.display = "none";
winText.style.zIndex = "20";

document.body.appendChild(winText);

const ticTacToe = document.getElementById("ticTacToe");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

let ticTacToeOpen = false;
let currentDoor = null;

const doors = [
    {
        x: 310,
        y: 260,
        w: 20,
        h: 120,
        open: false
    },
    {
        x: 630,
        y: 260,
        w: 20,
        h: 120,
        open: false
    }
];

for (let i = 0; i < 8; i++) {
    enemies.push({
        x: Math.random() * 800 + 100,
        y: Math.random() * 500 + 50,
        size: 25,
        speed: 1.5,
        color: "red",
        alive: true,
        hitCooldown: 0
    });
}

document.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.key.toLowerCase() === "e") {
        checkDoorInteraction();
    }
});

document.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

function movePlayer() {
    if (!player.alive || ticTacToeOpen || win) return;

    let nextX = player.x;
    let nextY = player.y;

    if (keys["w"]) nextY -= player.speed;
    if (keys["s"]) nextY += player.speed;
    if (keys["a"]) nextX -= player.speed;
    if (keys["d"]) nextX += player.speed;

    if (nextX < 0) nextX = 0;
    if (nextY < 0) nextY = 0;

    if (nextX + player.size > canvas.width) {
        nextX = canvas.width - player.size;
    }

    if (nextY + player.size > canvas.height) {
        nextY = canvas.height - player.size;
    }

    const walls = [
        {
            x: 318,
            y: 0,
            w: 4,
            h: 260
        },
        {
            x: 318,
            y: 380,
            w: 4,
            h: 260
        },
        {
            x: 638,
            y: 0,
            w: 4,
            h: 260
        },
        {
            x: 638,
            y: 380,
            w: 4,
            h: 260
        }
    ];

    let blocked = false;

    walls.forEach((wall) => {
        if (
            nextX < wall.x + wall.w &&
            nextX + player.size > wall.x &&
            nextY < wall.y + wall.h &&
            nextY + player.size > wall.y
        ) {
            blocked = true;
        }
    });

    doors.forEach((door) => {
        if (!door.open) {
            if (
                nextX < door.x + door.w &&
                nextX + player.size > door.x &&
                nextY < door.y + door.h &&
                nextY + player.size > door.y
            ) {
                blocked = true;
            }
        }
    });

    if (!blocked) {
        player.x = nextX;
        player.y = nextY;
    }
}

function drawRooms() {
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;

    ctx.strokeRect(0, 0, 320, 640);
    ctx.strokeRect(320, 0, 320, 640);
    ctx.strokeRect(640, 0, 320, 640);

    doors.forEach((door) => {
        ctx.fillStyle = door.open ? "green" : "#444";
        ctx.fillRect(door.x, door.y, door.w, door.h);
    });
}

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.size, player.size);
}

function drawEnemies() {
    enemies.forEach((enemy) => {
        if (!enemy.alive) return;

        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);
    });
}

function drawTrophy() {
    ctx.fillStyle = trophy.color;

    ctx.fillRect(
        trophy.x,
        trophy.y,
        trophy.size,
        trophy.size
    );
}

function checkWin() {
    if (
        player.x < trophy.x + trophy.size &&
        player.x + player.size > trophy.x &&
        player.y < trophy.y + trophy.size &&
        player.y + player.size > trophy.y
    ) {
        win = true;

        enemies.forEach((enemy) => {
            enemy.alive = false;
        });

        winText.style.display = "block";
    }
}

function moveEnemies() {
    if (ticTacToeOpen) return;

    enemies.forEach((enemy) => {
        if (!enemy.alive) return;

        let dx = player.x - enemy.x;
        let dy = player.y - enemy.y;

        let dist = Math.sqrt(dx * dx + dy * dy);

        enemy.x += (dx / dist) * enemy.speed;
        enemy.y += (dy / dist) * enemy.speed;

        if (enemy.hitCooldown > 0) {
            enemy.hitCooldown--;
        }

        if (
            player.x < enemy.x + enemy.size &&
            player.x + player.size > enemy.x &&
            player.y < enemy.y + enemy.size &&
            player.y + player.size > enemy.y
        ) {
            if (enemy.hitCooldown <= 0) {
                player.health--;
                enemy.hitCooldown = 60;

                if (player.health <= 0) {
                    player.alive = false;
                    gameOverText.style.display = "block";
                }
            }
        }
    });
}

function shoot() {
    if (!player.alive || ticTacToeOpen || win) return;

    let closest = null;
    let closestDist = Infinity;

    enemies.forEach((enemy) => {
        if (!enemy.alive) return;

        let dx = enemy.x - player.x;
        let dy = enemy.y - player.y;

        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < closestDist) {
            closestDist = dist;
            closest = enemy;
        }
    });

    if (closest) {
        let dx = closest.x - player.x;
        let dy = closest.y - player.y;

        let dist = Math.sqrt(dx * dx + dy * dy);

        bullets.push({
            x: player.x + player.size / 2,
            y: player.y + player.size / 2,
            dx: dx / dist,
            dy: dy / dist,
            size: 10,
            speed: 6
        });
    }
}

setInterval(shoot, 2000);

function moveBullets() {
    bullets.forEach((bullet, bulletIndex) => {
        bullet.x += bullet.dx * bullet.speed;
        bullet.y += bullet.dy * bullet.speed;

        enemies.forEach((enemy) => {
            if (!enemy.alive) return;

            if (
                bullet.x < enemy.x + enemy.size &&
                bullet.x + bullet.size > enemy.x &&
                bullet.y < enemy.y + enemy.size &&
                bullet.y + bullet.size > enemy.y
            ) {
                enemy.alive = false;
                bullets.splice(bulletIndex, 1);
            }
        });
    });
}

function drawBullets() {
    bullets.forEach((bullet) => {
        ctx.fillStyle = "yellow";
        ctx.fillRect(bullet.x, bullet.y, bullet.size, bullet.size);
    });
}

function checkDoorInteraction() {
    doors.forEach((door) => {
        if (door.open) return;

        let nearDoor =
            player.x + player.size > door.x - 30 &&
            player.x < door.x + door.w + 30 &&
            player.y + player.size > door.y - 30 &&
            player.y < door.y + door.h + 30;

        if (nearDoor) {
            currentDoor = door;
            openTicTacToe();
        }
    });
}

let board = ["", "", "", "", "", "", "", "", ""];
let gameFinished = false;

function openTicTacToe() {
    ticTacToe.style.display = "block";
    ticTacToeOpen = true;

    board = ["", "", "", "", "", "", "", "", ""];
    gameFinished = false;

    cells.forEach((cell) => {
        cell.textContent = "";
    });

    statusText.textContent = "Gana para abrir la puerta";
}

cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {
        if (board[index] !== "" || gameFinished) return;

        board[index] = "X";
        cell.textContent = "X";

        if (checkWinner("X")) {
            statusText.textContent = "Ganaste";
            gameFinished = true;

            currentDoor.open = true;

            setTimeout(() => {
                ticTacToe.style.display = "none";
                ticTacToeOpen = false;
            }, 1000);

            return;
        }

        enemyMove();
    });
});

function enemyMove() {
    let empty = [];

    board.forEach((value, index) => {
        if (value === "") {
            empty.push(index);
        }
    });

    if (empty.length === 0) return;

    let randomIndex = empty[Math.floor(Math.random() * empty.length)];

    board[randomIndex] = "O";
    cells[randomIndex].textContent = "O";

    if (checkWinner("O")) {
        statusText.textContent = "Perdiste";
        gameFinished = true;
    }
}

function checkWinner(symbol) {
    const wins = [
        [0,1,2],
        [3,4,5],
        [6,7,8],
        [0,3,6],
        [1,4,7],
        [2,5,8],
        [0,4,8],
        [2,4,6]
    ];

    return wins.some((combo) => {
        return combo.every((index) => {
            return board[index] === symbol;
        });
    });
}

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRooms();

    movePlayer();
    moveEnemies();
    moveBullets();

    drawPlayer();
    drawEnemies();
    drawBullets();
    drawTrophy();

    checkWin();

    requestAnimationFrame(update);
}

update();