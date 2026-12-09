
const r = require("raylib");
const Noise = require("noisejs").Noise;

const screenWidth = 1600;
const screenHeight = 1000;

const worldWidth = 16000;
const worldHeight = 10000;

const seed = "Rajesh";
const noise = new Noise(seed);

const islandRadius = 0.9;
const falloffStrength = 5;

const player = {
    x: worldWidth / 2,
    y: worldHeight / 2,
    size: 10,
    speed: 200
};

const camera = {
    x: player.x - screenWidth / 2,
    y: player.y - screenHeight / 2,
    speed: 8
};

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

const palette = [
    r.Color(6, 75, 155, 255),
    r.Color(7, 87, 173, 255),
    r.Color(8, 101, 192, 255),
    r.Color(8, 115, 210, 255),
    r.Color(10, 128, 227, 255),
    r.Color(22, 140, 240, 255),
    r.Color(38, 153, 245, 255),
    r.Color(22, 136, 234, 255),
    r.Color(36, 157, 245, 255),
    r.Color(245, 230, 0, 255),
    r.Color(22, 230, 0, 255),
    r.Color(0, 217, 0, 255),
    r.Color(7, 138, 46, 255),
    r.Color(0, 107, 37, 255),
    r.Color(138, 107, 74, 255),
    r.Color(154, 118, 81, 255),
    r.Color(170, 128, 88, 255),
    r.Color(185, 146, 107, 255),
    r.Color(208, 177, 138, 255),
    r.Color(227, 208, 173, 255)
];

const getColor = function (value) {
    const height = (value + 1) / 2;

    const index = Math.min(
        19,
        Math.max(0, Math.floor(height * 20))
    );

    return palette[index];
};

const createTerrainTexture = function () {
    const target = r.LoadRenderTexture(
        worldWidth,
        worldHeight
    );

    r.BeginTextureMode(target);
    r.ClearBackground(r.BLACK);

    for (let y = 0; y < worldHeight; y++) {
        for (let x = 0; x < worldWidth; x++) {
            const value = fbm(x, y);

            const nx = (x - worldWidth / 2) / (worldWidth / 2);
            const ny = (y - worldHeight / 2) / (worldHeight / 2);

            const distance = Math.sqrt(nx * nx + ny * ny);

            const falloff = Math.max(
                0,
                distance - islandRadius
            ) * falloffStrength;

            const islandValue = value - falloff;

            const color = getColor(islandValue);

            r.DrawPixel(x, y, color);
        }
    }

    r.EndTextureMode();

    return target;
};

const updatePlayer = function (deltaTime) {
    let dx = 0;
    let dy = 0;

    if (r.IsKeyDown(r.KEY_W) || r.IsKeyDown(r.KEY_UP)) dy--;
    if (r.IsKeyDown(r.KEY_S) || r.IsKeyDown(r.KEY_DOWN)) dy++;
    if (r.IsKeyDown(r.KEY_A) || r.IsKeyDown(r.KEY_LEFT)) dx--;
    if (r.IsKeyDown(r.KEY_D) || r.IsKeyDown(r.KEY_RIGHT)) dx++;
    const length = Math.sqrt(dx * dx + dy * dy);

    if (length > 0) {
        dx /= length;
        dy /= length;
    }

    player.x += dx * player.speed * deltaTime;
    player.y += dy * player.speed * deltaTime;

    player.x = Math.max(
        0,
        Math.min(worldWidth - player.size, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(worldHeight - player.size, player.y)
    );
};

const updateCamera = function (deltaTime) {
    const margin = 1;

    const playerScreenX = player.x - camera.x;
    const playerScreenY = player.y - camera.y;

    let targetX = camera.x;
    let targetY = camera.y;

    if (playerScreenX < screenWidth * margin) {
        targetX = player.x - screenWidth * margin;
    }

    if (playerScreenX > screenWidth * (1 - margin)) {
        targetX = player.x - screenWidth * (1 - margin);
    }

    if (playerScreenY < screenHeight * margin) {
        targetY = player.y - screenHeight * margin;
    }

    if (playerScreenY > screenHeight * (1 - margin)) {
        targetY = player.y - screenHeight * (1 - margin);
    }
    const smoothing = Math.min(1, camera.speed * deltaTime);

    camera.x += (targetX - camera.x) * smoothing;
    camera.y += (targetY - camera.y) * smoothing;

    camera.x = Math.max(
        0,
        Math.min(worldWidth - screenWidth, camera.x)
    );

    camera.y = Math.max(
        0,
        Math.min(worldHeight - screenHeight, camera.y)
    );
};

const drawTerrain = function (target) {
    const source = new r.Rectangle(
        camera.x,
        camera.y + screenHeight,
        screenWidth,
        -screenHeight
    );

    const destination = new r.Rectangle(
        0,
        0,
        screenWidth,
        screenHeight
    );

    r.DrawTexturePro(
        target.texture,
        source,
        destination,
        new r.Vector2(0, 0),
        0,
        r.WHITE
    );
};

const drawPlayer = function () {
    const screenX = player.x - camera.x;
    const screenY = player.y - camera.y;

    r.DrawRectangle(
        screenX,
        screenY,
        player.size,
        player.size,
        r.RED
    );
};

r.SetTraceLogLevel(r.LOG_NONE);
r.InitWindow(screenWidth, screenHeight, "Explore Your Island");
r.SetTargetFPS(60);
const terrainTexture = createTerrainTexture();

while (!r.WindowShouldClose()) {
    const deltaTime = r.GetFrameTime();

    updatePlayer(deltaTime);
    updateCamera(deltaTime);

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    drawTerrain(terrainTexture);
    drawPlayer();

    r.DrawText("WASD / Arrows: Move", 20, 20, 20, r.WHITE);

    r.EndDrawing();
}

r.UnloadRenderTexture(terrainTexture);
r.CloseWindow();
