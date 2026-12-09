
const r = require("raylib");
const Noise = require("noisejs").Noise;

const rows = 2000;
const cols = 3200;

const cellSize = 5;

const seed = 1234567890;
const noise = new Noise(seed);

const islandRadius = 0.9;
const falloffStrength = 5;

const frameData = {

    down: [
        [44, 13, 98, 145, 50],
        [201, 13, 97, 144, 52],
        [361, 13, 91, 143, 46],
        [514, 13, 90, 144, 61.5],
        [665, 13, 91, 144, 40.5],
        [819, 13, 96, 144, 38.5],
        [980, 13, 90, 143, 43.5]
    ],

    downLeft: [
        [54, 177, 93, 145, 32.5],
        [208, 177, 106, 145, 65.5],
        [367, 177, 105, 143, 29],
        [522, 177, 101, 145, 32.5],
        [675, 177, 105, 145, 34],
        [837, 177, 100, 142, 38],
        [989, 177, 98, 145, 28]
    ],

    left: [
        [55, 341, 104, 144, 35.5],
        [216, 341, 104, 143, 44],
        [373, 339, 99, 146, 54],
        [526, 339, 98, 144, 45.5],
        [679, 340, 101, 144, 29.5],
        [833, 339, 104, 145, 41],
        [987, 339, 104, 146, 48.5]
    ],

    upLeft: [
        [56, 505, 103, 145, 43],
        [216, 505, 101, 140, 43.5],
        [373, 505, 95, 145, 45.5],
        [526, 505, 98, 145, 29.5],
        [679, 505, 101, 142, 46],
        [832, 505, 101, 145, 60.5],
        [990, 503, 101, 147, 26.5]
    ],

    up: [
        [49, 670, 94, 146, 43],
        [205, 670, 101, 146, 38.5],
        [367, 671, 98, 145, 45],
        [518, 671, 97, 142, 47.5],
        [672, 671, 98, 143, 48],
        [828, 669, 96, 147, 43],
        [980, 671, 101, 142, 47]
    ],

    upRight: [
        [49, 836, 96, 145, 42.5],
        [208, 837, 98, 144, 34],
        [367, 837, 98, 142, 46],
        [518, 836, 97, 142, 39.5],
        [671, 837, 99, 144, 51],
        [825, 837, 99, 142, 46.5],
        [983, 837, 97, 144, 57]
    ],

    right: [
        [46, 1002, 90, 146, 52],
        [203, 1002, 93, 146, 51],
        [357, 1002, 98, 146, 60],
        [510, 1002, 94, 146, 44],
        [661, 1002, 98, 146, 45],
        [815, 1002, 97, 148, 51.5],
        [976, 1002, 91, 146, 48.5]
    ],

    downRight: [
        [39, 1169, 93, 145, 51.5],
        [195, 1169, 98, 145, 62.5],
        [357, 1169, 95, 141, 64.5],
        [509, 1169, 93, 145, 34.5],
        [661, 1169, 96, 145, 47],
        [815, 1169, 95, 144, 38.5],
        [971, 1169, 96, 145, 37.5]
    ]
};

const frames = {};

for (const direction in frameData) {

    frames[direction] = frameData[direction].map(
        ([x, y, width, height, anchorX]) => ({

            source: r.Rectangle(
                x,
                y,
                width,
                height
            ),

            width,
            height,
            anchorX,
            anchorY: height
        })
    );
}

const player = {

    x: cols / 2,
    y: rows / 2,

    speed: 180,

    direction: "down",
    previousDirection: "down",

    count: 0,
    scale: 0.2,
    frameTimer: 0,
    frameDuration: 0.12
};

const camera = r.Camera2D(
    r.Vector2(0, 0),
    r.Vector2(player.x, player.y),
    0,
    1
);

const followSpeed = 8;

const screenWidth = 1600;
const screenHeight = 1000;

r.SetTraceLogLevel(r.LOG_NONE);

r.InitWindow(
    screenWidth,
    screenHeight,
    "Perlin Noise Playground"
);

r.SetTargetFPS(60);

const mc = r.LoadTexture(
    "Hooded Rogue Pixel Sprite Sheet.png"
);

r.SetTextureFilter(
    mc,
    r.TEXTURE_FILTER_POINT
);

const getColor = function (value) {

    const height = (value + 1) / 2;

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

    const index = Math.min(
        19,
        Math.max(0, Math.floor(height * 20))
    );

    return palette[index];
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

const terrain = r.LoadRenderTexture(cols, rows);

r.BeginTextureMode(terrain);

r.ClearBackground(r.BLACK);

for (let y = 0; y < rows; y++) {

    for (let x = 0; x < cols; x++) {

        const value = fbm(x, y);

        const nx = (x - cols / 2) / (cols / 2);
        const ny = (y - rows / 2) / (rows / 2);

        const distance = Math.sqrt(
            nx * nx + ny * ny
        );

        const falloff = Math.max(
            0,
            distance - islandRadius
        ) * falloffStrength;

        const islandValue = value - falloff;

        const color = getColor(islandValue);

        r.DrawRectangle(
            x,
            y,
            cellSize,
            cellSize,
            color
        );
    }
}

r.EndTextureMode();

while (!r.WindowShouldClose()) {

    const dt = r.GetFrameTime();

    let moveX = 0;
    let moveY = 0;

    if (
        r.IsKeyDown(r.KEY_W) ||
        r.IsKeyDown(r.KEY_UP)
    ) {
        moveY -= 1;
    }

    if (
        r.IsKeyDown(r.KEY_S) ||
        r.IsKeyDown(r.KEY_DOWN)
    ) {
        moveY += 1;
    }

    if (
        r.IsKeyDown(r.KEY_A) ||
        r.IsKeyDown(r.KEY_LEFT)
    ) {
        moveX -= 1;
    }

    if (
        r.IsKeyDown(r.KEY_D) ||
        r.IsKeyDown(r.KEY_RIGHT)
    ) {
        moveX += 1;
    }

    const length = Math.sqrt(
        moveX * moveX + moveY * moveY
    );

    if (length > 0) {

        moveX /= length;
        moveY /= length;
    }

    const speed = player.speed / camera.zoom;

    player.x += moveX * speed * dt;
    player.y += moveY * speed * dt;

    if (length > 0) {

        if (moveY > 0 && moveX < 0) {

            player.direction = "downLeft";

        } else if (moveY < 0 && moveX < 0) {

            player.direction = "upLeft";

        } else if (moveY < 0 && moveX > 0) {

            player.direction = "upRight";

        } else if (moveY > 0 && moveX > 0) {

            player.direction = "downRight";

        } else if (moveY > 0) {

            player.direction = "down";

        } else if (moveY < 0) {

            player.direction = "up";

        } else if (moveX < 0) {

            player.direction = "left";

        } else if (moveX > 0) {

            player.direction = "right";
        }
    }

    if (player.direction !== player.previousDirection) {

        player.count = 0;
        player.frameTimer = 0;

        player.previousDirection = player.direction;
    }

    if (length > 0) {

        player.frameTimer += dt;

        while (player.frameTimer >= player.frameDuration) {

            player.frameTimer -= player.frameDuration;

            player.count = (player.count + 1) % 7;
        }

    } else {

        player.count = 0;
        player.frameTimer = 0;
    }

    const zoomSpeed = 1.5;

    if (
        r.IsKeyDown(r.KEY_EQUAL) ||
        r.IsKeyDown(r.KEY_KP_ADD)
    ) {

        camera.zoom *= Math.exp(zoomSpeed * dt);
    }

    if (
        r.IsKeyDown(r.KEY_MINUS) ||
        r.IsKeyDown(r.KEY_KP_SUBTRACT)
    ) {

        camera.zoom *= Math.exp(-zoomSpeed * dt);
    }

    camera.zoom = Math.max(
        0.5,
        Math.min(32, camera.zoom)
    );

    if (r.IsKeyDown(r.KEY_ONE)) {

        camera.rotation = (camera.rotation + 1) % 360;
    }

    if (r.IsKeyDown(r.KEY_TWO)) {

        camera.rotation = (camera.rotation - 1) % 360;
    }

    camera.offset = r.Vector2(
        r.GetScreenWidth() / 2,
        r.GetScreenHeight() / 2
    );

    const smoothness = 1 - Math.exp(
        -followSpeed * dt
    );

    camera.target.x +=
        (player.x - camera.target.x) * smoothness;

    camera.target.y +=
        (player.y - camera.target.y) * smoothness;

    r.BeginDrawing();

    r.ClearBackground(r.BLACK);

    r.BeginMode2D(camera);

    r.DrawTexturePro(
        terrain.texture,

        r.Rectangle(
            0,
            0,
            cols,
            -rows
        ),

        r.Rectangle(
            0,
            0,
            cols,
            rows
        ),

        r.Vector2(0, 0),

        0,

        r.WHITE
    );
    const frame = frames[player.direction][player.count];

    const scale = player.scale;

    const drawWidth = frame.width * scale;
    const drawHeight = frame.height * scale;

    r.DrawTexturePro(
        mc,

        frame.source,

        r.Rectangle(
            Math.round(player.x),
            Math.round(player.y),
            drawWidth,
            drawHeight
        ),

        r.Vector2(
            frame.anchorX * scale,
            frame.anchorY * scale
        ),

        0,

        r.WHITE
    )
        /

        r.EndMode2D();

    r.EndDrawing();
}

r.UnloadTexture(mc);

r.UnloadRenderTexture(terrain);

r.CloseWindow();