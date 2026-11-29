const r = require("raylib");
const config = require("./config");
const nature = require("./nature");
const texture = require("./textures");
const { moveCamera, updatePosition } = require("./support");

function running() {
    return !r.WindowShouldClose();
}

function setup() {
    const { window, palatte, cells, size, position, camera } = config.data;
    const { width, height, title, FPS } = window;

    r.SetTraceLogLevel(r.LOG_NONE);
    r.InitWindow(width, height, title);
    r.SetTargetFPS(FPS);

    const terrain = nature.create(cells, palatte, size);
    const textures = texture.loadTextures();

    return { terrain, cells, textures, position, camera };
}

function update({ terrain, position, cells, camera }) {
    moveCamera(terrain, camera, position, cells);
    updatePosition(camera, position, cells);
}

function draw(world) {
    const { terrain, cells, textures, position, camera } = world;
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);
    nature.draw(cells, terrain, textures, position, camera);
    r.EndDrawing();
}

function teardown() {
    r.CloseWindow();
}

module.exports = {
    running,
    setup,
    update,
    draw,
    teardown,
};
