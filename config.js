const r = require("raylib");
const window = {
    height: 1050,
    width: 1700,
    title: "Terrainnnnn",
    FPS: 50,
};

const TILE_SIZE = 64;

const ROWS = Math.floor(window.height / TILE_SIZE);
const COLUMNS = Math.floor(window.width / TILE_SIZE);

const palatte = {
    grass: "grass",
    house: "house",
    water: "water",
    mud: "mud",
    tree: "tree",
};

const size = 400;
const position = {
    x: Math.floor(size / 2 - COLUMNS / 2),
    y: Math.floor(size / 2 - ROWS / 2),
};

const camera = { x: 0, y: 0 }
const cells = { rows: ROWS, cols: COLUMNS };
const data = { window, palatte, cells, size, position, camera };

// console.log({ cells ,position});

module.exports = { data };

// r.SetTraceLogLevel(r.LOG_NONE);
// r.InitWindow(400, 400, "Grid Camera Test");
// r.SetTargetFPS(60);

// const arr = [
//     ["0,0", "0,1", "0,2", "0,3", "0,4", "0,5", "0,6", "0,7", "0,8"],
//     ["1,0", "1,1", "1,2", "1,3", "1,4", "1,5", "1,6", "1,7", "1,8"],
//     ["2,0", "2,1", "2,2", "2,3", "2,4", "2,5", "2,6", "2,7", "2,8"],
//     ["3,0", "3,1", "3,2", "3,3", "3,4", "3,5", "3,6", "3,7", "3,8"],
//     ["4,0", "4,1", "4,2", "4,3", "4,4", "4,5", "4,6", "4,7", "4,8"],
//     ["5,0", "5,1", "5,2", "5,3", "5,4", "5,5", "5,6", "5,7", "5,8"],
//     ["6,0", "6,1", "6,2", "6,3", "6,4", "6,5", "6,6", "6,7", "6,8"],
//     ["7,0", "7,1", "7,2", "7,3", "7,4", "7,5", "7,6", "7,7", "7,8"],
//     ["8,0", "8,1", "8,2", "8,3", "8,4", "8,5", "8,6", "8,7", "8,8"]
// ];

// let x = 0;
// let y = 0;
// let pastX = null;
// let pastY = null;
// while (!r.WindowShouldClose()) {
//     if (r.IsKeyPressed(r.KEY_RIGHT) && x + 4 < arr[0].length) {
//         x++;
//     }
//     if (r.IsKeyPressed(r.KEY_LEFT) && x > 0) {
//         x--;
//     }
//     if (r.IsKeyPressed(r.KEY_UP) && y > 0) {
//         y--;
//     }
//     if (r.IsKeyPressed(r.KEY_DOWN) && y + 4 < arr.length) {
//         y++;
//     }

//     if (pastX !== x || pastY !== y) {
//         console.clear();
//         for (let i = y; i < y + 4; i++) {
//             console.log(arr[i].slice(x, x + 4).join("  "));
//         }
//         pastX = x;
//         pastY = y;
//     }

//     r.BeginDrawing();
//     r.ClearBackground(r.RAYWHITE);
//     r.DrawText("Click this window & press LEFT / RIGHT", 45, 190, 16, r.DARKGRAY);
//     r.EndDrawing();
// }

// r.CloseWindow()
