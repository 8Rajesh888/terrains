
const r = require("raylib");
const Noise = require("noisejs").Noise;

const rows = 600;
const cols = 600;

const cellWidth = 4;
const cellHeight = 4;

const screenWidth = 1000;
const screenHeight = 700;


const worldWidth = cols * cellWidth;
const worldHeight = rows * cellHeight;

const seed = 10;

const noise = new Noise(seed);

const islandRadius = 0.95;
const falloffStrength = 1;

const player = {
    x: worldWidth / 2,
    y: worldHeight / 2,
    size: 10,
    speed: 200
};

const camera = new r.Camera2D();

camera.target = new r.Vector2(
    player.x,
    player.y
);

camera.offset = new r.Vector2(
    screenWidth / 2,
    screenHeight / 2
);

camera.rotation = 0;
camera.zoom = 1;

r.SetTraceLogLevel(r.LOG_NONE);
r.InitWindow(screenWidth, screenHeight, "Explore Your Island");
r.SetTargetFPS(60);

const getColor = function (value) {

    const height = (value + 1) / 2;

    if (height < 0.35) return r.DARKBLUE;
    if (height < 0.45) return r.BLUE;
    if (height < 0.48) return r.YELLOW;
    if (height < 0.60) return r.GREEN;
    if (height < 0.70) return r.DARKGREEN;
    if (height < 0.85) return r.BROWN;

    return r.DARKBROWN;

}

const fbm = function (x, y) {
    const octaves = 5;
    const persistence = 0.5;
    const lacunarity = 2;

    let frequency = 0.002;
    let amplitude = 1;

    let total = 0;
    let maxAmplitude = 0;

    for (let i = 0; i < octaves; i++) {
        const value = noise.simplex2(
            x * frequency,
            y * frequency
        );

        total += value * amplitude;
        maxAmplitude += amplitude;

        frequency *= lacunarity;
        amplitude *= persistence;
    }

    return total / maxAmplitude;
};

while (!r.WindowShouldClose()) {
    const deltaTime = r.GetFrameTime();

    if (r.IsKeyDown(r.KEY_W) || r.IsKeyDown(r.KEY_UP)) {
        player.y -= player.speed * deltaTime;
    }

    if (r.IsKeyDown(r.KEY_S) || r.IsKeyDown(r.KEY_DOWN)) {
        player.y += player.speed * deltaTime;
    }

    if (r.IsKeyDown(r.KEY_A) || r.IsKeyDown(r.KEY_LEFT)) {
        player.x -= player.speed * deltaTime;
    }

    if (r.IsKeyDown(r.KEY_D) || r.IsKeyDown(r.KEY_RIGHT)) {
        player.x += player.speed * deltaTime;
    }

    player.x = Math.max(0, Math.min(worldWidth - player.size, player.x));
    player.y = Math.max(0, Math.min(worldHeight - player.size, player.y));

    camera.target = new r.Vector2(
        player.x + player.size / 2,
        player.y + player.size / 2
    );

    if (r.IsKeyPressed(r.KEY_EQUAL) ||
        r.IsKeyPressed(r.KEY_KP_ADD)) {
        camera.zoom += 0.1;
    }

    if (r.IsKeyPressed(r.KEY_MINUS) ||
        r.IsKeyPressed(r.KEY_KP_SUBTRACT)) {
        camera.zoom -= 0.1;
    }

    if (r.IsKeyPressed(r.KEY_R)) {
        camera.zoom = 1;
    }

    camera.zoom = Math.max(0.5, Math.min(4, camera.zoom));

    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    r.BeginMode2D(camera);

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const value = fbm(x, y);

            const centerX = cols / 2;
            const centerY = rows / 2;

            const nx = (x - centerX) / (rows / 2);
            const ny = (y - centerY) / (rows / 2);

            const distance = Math.sqrt(nx * nx + ny * ny);

            const falloff = Math.max(0, distance - islandRadius) * falloffStrength;

            const islandValue = value - falloff;

            const color = getColor(islandValue);

            r.DrawRectangle(
                x * cellWidth,
                y * cellHeight,
                cellWidth,
                cellHeight,
                color
            );
        }
    }
    r.DrawRectangle(
        player.x,
        player.y,
        player.size,
        player.size,
        r.RED
    );

    r.EndMode2D();
    r.DrawText("WASD / Arrows: Move", 20, 20, 20, r.WHITE);
    r.DrawText("Add / Subtract: Zoom", 20, 45, 20, r.WHITE);

    r.EndDrawing();
}

r.CloseWindow();
