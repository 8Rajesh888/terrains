const r = require("raylib");

const cloneTerrain = function (terrain) {
    const clone = [];
    for (const row of terrain) {
        clone.push([...row]);
    }
    return clone;
}

const pick = function (...values) {
    const index = Math.floor(Math.random() * values.length);
    return values[index]
}
const getRandom = function (cells) {
    return Math.floor(Math.random() * (cells - 3));
}

const getRandomXY = function (size) {
    return { x: getRandom(size), y: getRandom(size) };
}

const moveCamera = function (terrain, camera) {
    if ((r.IsKeyPressed(r.KEY_RIGHT) || r.IsKeyDown(r.KEY_RIGHT)) && camera.x + r.GetScreenWidth() < terrain[0].length * 8) {
        camera.x--;
    }
    if ((r.IsKeyPressed(r.KEY_LEFT) || r.IsKeyDown(r.KEY_LEFT)) && camera.x > 0) {
        camera.x++;
    }
    if ((r.IsKeyPressed(r.KEY_UP) || r.IsKeyDown(r.KEY_UP)) && camera.y > 0) {
        camera.y++;
    }
    if ((r.IsKeyPressed(r.KEY_DOWN) || r.IsKeyDown(r.KEY_DOWN)) && camera.y + r.GetScreenWidth() < terrain.length * 8) {
        camera.y--;
    }
}

const updatePosition = function (camera, position, cells) {
    const width = r.GetScreenWidth() / cells.cols;
    const height = r.GetScreenHeight() / cells.rows;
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
}
module.exports = {
    cloneTerrain,
    pick,
    getRandomXY,
    moveCamera,
    updatePosition
}