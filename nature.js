const { Noise } = require("noisejs");
const r = require("raylib");
const { cloneTerrain, getRandomXY } = require("./support");
const frequency = 0.01;
const amplitude = 5;
const threshold = 10;
const seed = 30;
const noise = new Noise(seed);

const hasWithinRadius = function (terrain, values, row, col, radius) {
    for (let y = row - radius; y <= row + radius; y++) {
        for (let x = col - radius; x <= col + radius; x++) {
            if (!terrain[y] || terrain[y][x] === undefined) continue;

            if (values.includes(terrain[y][x])) return true;
        }
    }

    return false;
};

const canFitTree = function (terrain, row, col, grass) {
    for (let y = row; y < row + 3; y++) {
        for (let x = col; x < col + 2; x++) {
            if (!terrain[y] || terrain[y][x] !== grass) {
                return false;
            }
        }
    }

    return true;
};

const drawSurface = function (
    cells,
    terrain,
    position,
    width,
    camera,
    height,
    textures,
) {
    for (let y = 0; y < cells.rows + 6; y++) {
        for (let x = 0; x < cells.cols + 6; x++) {
            const cell = terrain[position.y + y - 3][position.x + x - 3];
            const dim = {
                x: (x - 3) * width + camera.x,
                y: (y - 3) * height + camera.y,
                width,
                height,
            };
            switch (cell) {
                case "water":
                    drawTexture(textures, cell, dim);
                    break;

                case "mud":
                    drawTexture(textures, cell, dim);
                    break;

                case "grass":
                case "tree":
                case "continue":
                case "house":
                    drawTexture(textures, "grass", dim);
                    break;
            }
        }
    }
};

const drawObjects = function (
    cells,
    terrain,
    position,
    width,
    camera,
    height,
    textures,
) {
    for (let y = 0; y < cells.rows + 6; y++) {
        for (let x = 0; x < cells.cols + 6; x++) {
            const cell = terrain[position.y + y - 3][position.x + x - 3];
            switch (cell) {
                case "house":
                    const w = width * 4;
                    const h = height * 4;
                    const dim2 = {
                        x: (x - 3) * width + camera.x,
                        y: (y - 3) * height + camera.y,
                        width: w,
                        height: h,
                    };
                    drawTexture(textures, cell, dim2);
                    break;

                case "tree":
                    const w2 = width * 2;
                    const h2 = height * 3;
                    const dim3 = {
                        x: (x - 3) * width + camera.x,
                        y: (y - 3) * height + camera.y,
                        width: w2,
                        height: h2,
                    };
                    drawTexture(textures, cell, dim3);
                    break;
            }
        }
    }
};

const drawTexture = function (textures, object, position) {
    r.DrawTexturePro(
        textures.texture,
        textures[object],
        position,
        { x: 0, y: 0 },
        0.0,
        r.WHITE,
    );
};

const hasSurrounding = function (t, img, r, c) {
    const positions = [
        [r - 1, c - 1],
        [r - 1, c],
        [r - 1, c + 1],
        [r, c - 1],
        [r, c + 1],
        [r + 1, c - 1],
        [r + 1, c],
        [r + 1, c + 1],
    ];
    for (const [r, c] of positions) {
        if (t[r] === undefined) continue;
        if (t[r][c] === img) return true;
    }
    return false;
};

const getNoise = function (x, y) {
    return noise.perlin2(
        x * frequency,
        y * frequency
    );
};

const addRiver = function (t, water, size) {
    for (let y = 0; y < t.length; y++) {
        for (let x = 0; x < t[0].length; x++) {
            const value = getNoise(x, y) * amplitude;
            terrain[y][x] = "water";
        }
    }
    return t;
}

const placeMud = function (terrain, water, mud) {
    const t = cloneTerrain(terrain);

    for (let row = 0; row < terrain.length; row++) {
        for (let col = 0; col < terrain[0].length; col++) {
            if (hasSurrounding(t, water, row, col) && t[row][col] !== water) {
                t[row][col] = mud;
            }
        }
    }
    ``
    return t;
};

const placeTrees = function (terrain, house, grass, tree) {
    const t = cloneTerrain(terrain);

    for (let row = 0; row < terrain.length; row++) {
        for (let col = 0; col < terrain[0].length; col++) {

            const nearTree = hasSurrounding(t, tree, row, col);

            const canPlace = nearTree
                ? Math.floor(Math.random() * 60) < 20
                : Math.floor(Math.random() * 60) < 4;

            const nearHouse = hasWithinRadius(
                t, [house, "continue"], row, col, 4
            );

            const nearWater = hasWithinRadius(
                t, ["water", "mud"], row, col, 2
            );

            if (
                !nearHouse &&
                !nearWater &&
                t[row][col] === grass &&
                canFitTree(t, row, col, grass) &&
                canPlace
            ) {
                t[row][col] = tree;
            }
        }
    }

    return t;
};


const createBase = function (grass, size) {
    const arr = [];
    for (let index = 0; index < size; index++) {
        arr.push(Array(size).fill(grass));
    }
    return arr;
};

const draw = function (cells, terrain, textures, position, camera) {
    const screenWidth = r.GetScreenWidth();
    const screenHeight = r.GetScreenHeight();
    const width = Math.floor(screenWidth / cells.cols);
    const height = Math.floor(screenHeight / cells.rows);

    drawSurface(cells, terrain, position, width, camera, height, textures);
    drawObjects(cells, terrain, position, width, camera, height, textures);
};

const canPlaceHouse = function (t, { y: startRow, x: startCol }, grass) {
    for (let r = startRow - 1; r <= startRow + 3; r++) {
        for (let c = startCol - 1; c <= startCol + 3; c++) {
            if (r < 0 || r >= t.length || c < 0 || c >= t[0].length) return false;
            if (!(t[r][c] === grass)) return false;
        }
    }

    return true;
};

const placeHouses = function (terrain, cells, house, grass, size) {
    const t = cloneTerrain(terrain);

    const dim = Math.floor(Math.max(terrain.length / 3, terrain[0].length / 3));
    const noOfHouse = Math.floor(1 + Math.random() * dim);

    let attempts = 0;
    for (let index = 0; index < noOfHouse; index++) {
        let cord = getRandomXY(size);
        attempts = 0;
        while (!canPlaceHouse(t, cord, grass) && attempts < 15) {
            cord = getRandomXY(size);
            attempts++;
        }

        if (attempts === 15) continue;
        const { x, y } = cord;
        t[y][x] = house;
        t[y][x + 1] = "continue";
        t[y][x + 2] = "continue";
        t[y][x + 3] = "continue";

        t[y + 1][x] = "continue";
        t[y + 1][x + 1] = "continue";
        t[y + 1][x + 2] = "continue";
        t[y + 1][x + 3] = "continue";

        t[y + 2][x] = "continue";
        t[y + 2][x + 1] = "continue";
        t[y + 2][x + 2] = "continue";
        t[y + 2][x + 3] = "continue";

        t[y + 3][x] = "continue";
        t[y + 3][x + 1] = "continue";
        t[y + 3][x + 2] = "continue";
        t[y + 3][x + 3] = "continue";
    }
    return t;
};

const addPonds = function (terrain, water, size) {
    const map = cloneTerrain(terrain);
    const dim = Math.floor(
        Math.max(terrain.length / 3, terrain[0].length / 3) / 5,
    );
    const noOfRivers = Math.floor(1 + Math.random() * dim) * 2;

    for (let index = 0; index < noOfRivers; index++) {
        const noise = new Noise(Math.random());
        const baseRadius = 2 + Math.random() * 10;
        const { x: centerX, y: centerY } = getRandomXY(size);
        for (let y = 0; y < map.length; y++) {
            for (let x = 0; x < map[0].length; x++) {
                const dx = x - centerX;
                const dy = y - centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx);

                const noiseVal = noise.perlin2(Math.cos(angle), Math.sin(angle));
                const maxRadius = baseRadius + noiseVal * 3;

                if (distance <= maxRadius) {
                    map[y][x] = water;
                }
            }
        }
    }

    return map;
};

const create = function (cells, palatte, size) {
    const { grass, house, water, mud, tree } = palatte;
    let t = createBase(grass, size);
    t = addPonds(t, water, size);
    // t = addRiver(t, water, size);
    t = placeMud(t, water, mud);
    t = placeHouses(t, cells, house, grass, size);
    t = placeTrees(t, house, grass, tree);
    return t;
};

module.exports = { create, draw };
