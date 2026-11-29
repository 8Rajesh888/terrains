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

const moveTerrain = function (position, cells, terrain) {
    if ((r.IsKeyPressed(r.KEY_RIGHT) || r.IsKeyDown(r.KEY_RIGHT)) && position.x + cells.cols < terrain[0].length) {
        position.x++;
    }
    if ((r.IsKeyPressed(r.KEY_LEFT) || r.IsKeyDown(r.KEY_LEFT)) && position.x > 0) {
        position.x--;
    }
    if ((r.IsKeyPressed(r.KEY_UP) || r.IsKeyDown(r.KEY_UP)) && position.y > 0) {
        position.y--;
    }
    if ((r.IsKeyPressed(r.KEY_DOWN) || r.IsKeyDown(r.KEY_DOWN)) && position.y + cells.rows < terrain.length) {
        position.y++;
    }
}

module.exports = {
    cloneTerrain,
    pick,
    getRandomXY,
    moveTerrain,
}