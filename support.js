const r = require("raylib");

const cloneTerrain = function (terrain) {
    const clone = [];
    for (const row of terrain) {
        clone.push([...row]);
    }
    return clone;
};

const pick = function (...values) {
    const index = Math.floor(Math.random() * values.length);
    return values[index];
};
const getRandom = function (cells) {
    return Math.floor(Math.random() * (cells - 3));
};

const getRandomXY = function (size) {
    return { x: getRandom(size), y: getRandom(size) };
};

const moveCamera = function (terrain, camera, position, cells) {
    const speed = 5;
    if (
        (r.IsKeyPressed(r.KEY_RIGHT) || r.IsKeyDown(r.KEY_RIGHT)) &&
        position.x + cells.cols + 3 < terrain[0].length
    ) {
        camera.x -= speed;
    }
    if (
        (r.IsKeyPressed(r.KEY_LEFT) || r.IsKeyDown(r.KEY_LEFT)) &&
        position.x > 3
    ) {
        camera.x += speed;
    }
    if ((r.IsKeyPressed(r.KEY_UP) || r.IsKeyDown(r.KEY_UP)) && position.y > 3) {
        camera.y += speed;
    }
    if (
        (r.IsKeyPressed(r.KEY_DOWN) || r.IsKeyDown(r.KEY_DOWN)) &&
        position.y + cells.rows + 3 < terrain.length
    ) {
        camera.y -= speed;
    }
};

const updatePosition = function (camera, position, cells) {
    const width = Math.floor(r.GetScreenWidth() / cells.cols);
    const height = Math.floor(r.GetScreenHeight() / cells.rows);
    if (camera.x <= -width) {
        position.x++;
        camera.x += width;
    }
    if (camera.x >= width) {
        position.x--;
        camera.x -= width;
    }
    if (camera.y <= -height) {
        position.y++;
        camera.y += height;
    }
    if (camera.y >= height) {
        position.y--;
        camera.y -= height;
    }
};
module.exports = {
    cloneTerrain,
    pick,
    getRandomXY,
    moveCamera,
    updatePosition,
};
