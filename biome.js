const { Noise } = require("noisejs");
const { tiles, getRect } = require("./tiles.js");
const r = require("raylib");

const rows = 50;
const cols = 160;
const cells = 20;
const scale = 0.05;

const followSpeed = 10

const temperatureNoise = new Noise(Math.random());
const moistureNoise = new Noise(Math.random());

const player = {
    x: (cols / 2) * cells,
    y: (rows / 2) * cells,

    speed: 180,

    direction: "down",
    previousDirection: "down",

    count: 0,
    scale: 0.2,
    frameTimer: 0,
    frameDuration: 0.12,
};

const camera = r.Camera2D(r.Vector2(0, 0), r.Vector2(player.x, player.y), 0, 1);


const frameData = {
    down: [
        [44, 13, 98, 145, 50],
        [201, 13, 97, 144, 52],
        [361, 13, 91, 143, 46],
        [514, 13, 90, 144, 61.5],
        [665, 13, 91, 144, 40.5],
        [819, 13, 96, 144, 38.5],
        [980, 13, 90, 143, 43.5],
    ],

    downLeft: [
        [54, 177, 93, 145, 32.5],
        [208, 177, 106, 145, 65.5],
        [367, 177, 105, 143, 29],
        [522, 177, 101, 145, 32.5],
        [675, 177, 105, 145, 34],
        [837, 177, 100, 142, 38],
        [989, 177, 98, 145, 28],
    ],

    left: [
        [55, 341, 104, 144, 35.5],
        [216, 341, 104, 143, 44],
        [373, 339, 99, 146, 54],
        [526, 339, 98, 144, 45.5],
        [679, 340, 101, 144, 29.5],
        [833, 339, 104, 145, 41],
        [987, 339, 104, 146, 48.5],
    ],

    upLeft: [
        [56, 505, 103, 145, 43],
        [216, 505, 101, 140, 43.5],
        [373, 505, 95, 145, 45.5],
        [526, 505, 98, 145, 29.5],
        [679, 505, 101, 142, 46],
        [832, 505, 101, 145, 60.5],
        [990, 503, 101, 147, 26.5],
    ],

    up: [
        [49, 670, 94, 146, 43],
        [205, 670, 101, 146, 38.5],
        [367, 671, 98, 145, 45],
        [518, 671, 97, 142, 47.5],
        [672, 671, 98, 143, 48],
        [828, 669, 96, 147, 43],
        [980, 671, 101, 142, 47],
    ],

    upRight: [
        [49, 836, 96, 145, 42.5],
        [208, 837, 98, 144, 34],
        [367, 837, 98, 142, 46],
        [518, 836, 97, 142, 39.5],
        [671, 837, 99, 144, 51],
        [825, 837, 99, 142, 46.5],
        [983, 837, 97, 144, 57],
    ],

    right: [
        [46, 1002, 90, 146, 52],
        [203, 1002, 93, 146, 51],
        [357, 1002, 98, 146, 60],
        [510, 1002, 94, 146, 44],
        [661, 1002, 98, 146, 45],
        [815, 1002, 97, 148, 51.5],
        [976, 1002, 91, 146, 48.5],
    ],

    downRight: [
        [39, 1169, 93, 145, 51.5],
        [195, 1169, 98, 145, 62.5],
        [357, 1169, 95, 141, 64.5],
        [509, 1169, 93, 145, 34.5],
        [661, 1169, 96, 145, 47],
        [815, 1169, 95, 144, 38.5],
        [971, 1169, 96, 145, 37.5],
    ],
};

const frames = {};

for (const direction in frameData) {
    frames[direction] = frameData[direction].map(
        ([x, y, width, height, anchorX]) => ({
            source: r.Rectangle(x, y, width, height),

            width,
            height,
            anchorX,
            anchorY: height,
        }),
    );
}

const temperatureMap = [];
const moistureMap = [];

for (let y = 0; y < rows; y++) {
    const temperatureRow = [];
    const moistureRow = [];

    for (let x = 0; x < cols; x++) {
        const temperatureValue = temperatureNoise.perlin2(
            x * scale,
            y * scale
        );

        const moistureValue = moistureNoise.perlin2(
            x * scale,
            y * scale
        );

        temperatureRow.push((temperatureValue + 1) / 2);
        moistureRow.push((moistureValue + 1) / 2);
    }

    temperatureMap.push(temperatureRow);
    moistureMap.push(moistureRow);
}

const temperatureThreshold = 0.5;
const moistureThreshold = 0.5;

const hasWithinRadius = function (terrain, values, row, col, radius) {
    for (let y = row - radius; y <= row + radius; y++) {
        for (let x = col - radius; x <= col + radius; x++) {
            if (!terrain[y] || terrain[y][x] === undefined) continue;

            if (values.includes(terrain[y][x])) return true;
        }
    }

    return false;
};

function shouldPlaceTree(terrain, row, col) {
    const hasNearbyTree = hasWithinRadius(
        terrain,
        ["treeGreen"],
        row,
        col,
        2
    );

    return hasNearbyTree ? Math.random() < 0.8 : Math.random() < 0.2;
};

const getBiome = (temperature, moisture) => {
    if (
        temperature < temperatureThreshold &&
        moisture < moistureThreshold
    ) {
        return "tundra";
    }

    if (
        temperature < temperatureThreshold &&
        moisture >= moistureThreshold
    ) {
        return "snowy-forest";
    }

    if (
        temperature >= temperatureThreshold &&
        moisture < moistureThreshold
    ) {
        return "desert";
    }

    return "jungle";
};

const biomeMap = [];

for (let y = 0; y < rows; y++) {
    const row = [];

    for (let x = 0; x < cols; x++) {
        const biome = getBiome(
            temperatureMap[y][x],
            moistureMap[y][x]
        );

        row.push(biome);
    }

    biomeMap.push(row);
}

const selectWeightedOption = (terrain) => {
    // const totalWeight = 100;
    const totalWeight = terrain.reduce(
        (total, texture) => total + texture.weight, 0
    );

    const random = Math.random() * totalWeight;

    let cumulativeWeight = 0;

    for (const texture of terrain) {
        cumulativeWeight += texture.weight;

        if (random < cumulativeWeight) {
            return texture.name;
        }
    }
};

const biomes = {
    tundra: {
        terrain: [
            { name: "snow", weight: 70 },
            { name: "ice", weight: 30 }
        ],
        decorations: [
            { name: "snowPineTree", weight: 60 },
            { name: "rock", weight: 20 }
        ]
    },

    "snowy-forest": {
        terrain: [
            { name: "rock", weight: 10 },
            { name: "flowerGrass", weight: 80 }
        ],
        decorations: [
            { name: "pineTree", weight: 70 },
            { name: "berryBush", weight: 30 }
        ]
    },

    desert: {
        terrain: [
            { name: "sand", weight: 100 }
        ],
        decorations: [
            { name: "cactus", weight: 1 },
        ]
    },

    jungle: {
        terrain: [
            { name: "flowerGrass", weight: 70 },
            { name: "dirt", weight: 30 }
        ],
        decorations: [
            { name: "treeGreen", weight: 60 },
            { name: "berryBush", weight: 30 },
            { name: "rock", weight: 10 }
        ]
    }
};

const terrainMap = [];
const decorationMap = [];

for (let y = 0; y < rows; y++) {
    const terrainRow = [];
    const decorationRow = [];

    for (let x = 0; x < cols; x++) {
        const biome = biomeMap[y][x];
        const config = biomes[biome];
        const terrain = selectWeightedOption(config.terrain);
        let decoration = null;

        if (Math.random() < 0.25) {
            const selected = selectWeightedOption(config.decorations);

            if (selected === "treeGreen") {
                if (shouldPlaceTree(decorationMap, y, x)) {
                    decoration = selected;
                }
            } else {
                decoration = selected;
            }
        }
        terrainRow.push(terrain);
        decorationRow.push(decoration);
    }

    terrainMap.push(terrainRow);
    decorationMap.push(decorationRow);
}

r.SetTraceLogLevel(r.LOG_NONE);
r.InitWindow(cols * cells, rows * cells, "biomes");
r.SetTargetFPS(60);

const mc = r.LoadTexture("Hooded Rogue Pixel Sprite Sheet.png");

const texture = r.LoadTexture("biome_tileset_clean.png");
const cactusTexture = r.LoadTexture("cactus.png");

function draw() {
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const screenX = x * cells;
            const screenY = y * cells;

            const terrain = terrainMap[y][x];
            const terrainRect = tiles[terrain];

            r.DrawTexturePro(
                texture,
                terrainRect,
                r.Rectangle(screenX, screenY, cells, cells),
                r.Vector2(0, 0),
                0,
                r.WHITE
            );

            const decoration = decorationMap[y][x];

            if (decoration === null) continue;

            if (decoration === "cactus") {
                r.DrawTexturePro(
                    cactusTexture,
                    r.Rectangle(
                        0,
                        0,
                        cactusTexture.width,
                        cactusTexture.height
                    ),
                    r.Rectangle(screenX, screenY, cells, cells),
                    r.Vector2(0, 0),
                    0,
                    r.WHITE
                );
            } else {
                const decorationRect = tiles[decoration];

                r.DrawTexturePro(
                    texture,
                    decorationRect,
                    r.Rectangle(screenX, screenY, cells, cells),
                    r.Vector2(0, 0),
                    0,
                    r.WHITE
                );
            }
        }
    }

    const frame = frames[player.direction][player.count];

    const playerScale = player.scale;

    const drawWidth = frame.width * playerScale;
    const drawHeight = frame.height * playerScale;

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
            frame.anchorX * playerScale,
            frame.anchorY * playerScale
        ),
        0,
        r.WHITE
    );
}

function update() {
    const dt = r.GetFrameTime();

    let moveX = 0;
    let moveY = 0;

    if (r.IsKeyDown(r.KEY_W) || r.IsKeyDown(r.KEY_UP)) {
        moveY -= 1;
    }

    if (r.IsKeyDown(r.KEY_S) || r.IsKeyDown(r.KEY_DOWN)) {
        moveY += 1;
    }

    if (r.IsKeyDown(r.KEY_A) || r.IsKeyDown(r.KEY_LEFT)) {
        moveX -= 1;
    }

    if (r.IsKeyDown(r.KEY_D) || r.IsKeyDown(r.KEY_RIGHT)) {
        moveX += 1;
    }

    const length = Math.sqrt(moveX * moveX + moveY * moveY);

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

    if (r.IsKeyDown(r.KEY_EQUAL) || r.IsKeyDown(r.KEY_KP_ADD)) {
        camera.zoom *= Math.exp(zoomSpeed * dt);
    }

    if (r.IsKeyDown(r.KEY_MINUS) || r.IsKeyDown(r.KEY_KP_SUBTRACT)) {
        camera.zoom *= Math.exp(-zoomSpeed * dt);
    }

    camera.zoom = Math.max(0.5, Math.min(32, camera.zoom));

    if (r.IsKeyDown(r.KEY_ONE)) {
        camera.rotation = (camera.rotation + 1) % 360;
    }

    if (r.IsKeyDown(r.KEY_TWO)) {
        camera.rotation = (camera.rotation - 1) % 360;
    }

    camera.offset = r.Vector2(r.GetScreenWidth() / 2, r.GetScreenHeight() / 2);

    const smoothness = 1 - Math.exp(-followSpeed * dt);

    camera.target.x += (player.x - camera.target.x) * smoothness;

    camera.target.y += (player.y - camera.target.y) * smoothness;
}

function drawing() {
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    r.BeginMode2D(camera);

    draw();

    r.EndMode2D();

    r.EndDrawing();
};

while (!r.WindowShouldClose()) {

    update();

    drawing();
}