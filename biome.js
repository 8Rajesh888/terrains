const { Noise } = require("noisejs");
const { tiles, getRect } = require("./tiles.js");
const r = require("raylib");

const rows = 50;
const cols = 80;
const cells = 20;
const scale = 0.05;

const temperatureNoise = new Noise(Math.random());
const moistureNoise = new Noise(Math.random());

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
            { name: "pineTree", weight: 60 },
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
            { name: "cactus", weight: 60 },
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
                { x: screenX, y: screenY, width: cells, height: cells },
                { x: 0, y: 0 },
                0,
                r.WHITE
            );

            const decoration = decorationMap[y][x];

            if (decoration === null) continue;

            if (decoration === "cactus") {
                r.DrawTexturePro(
                    cactusTexture,
                    {
                        x: 0,
                        y: 0,
                        width: cactusTexture.width,
                        height: cactusTexture.height
                    },
                    {
                        x: screenX,
                        y: screenY,
                        width: cells,
                        height: cells,
                    },
                    { x: 0, y: 0 },
                    0,
                    r.WHITE
                );

            } else {
                const decorationRect = tiles[decoration];

                r.DrawTexturePro(
                    texture,
                    decorationRect,
                    { x: screenX, y: screenY, width: cells, height: cells },
                    { x: 0, y: 0 },
                    0,
                    r.WHITE
                );
            }
        }
    }
}
while (!r.WindowShouldClose()) {
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    draw();

    r.EndDrawing();
}
