const Noise = require("noisejs").Noise;
const width = 40;
const seed = 30;
const noise = new Noise(seed);
const riverWidth = 5;

// for (let y = 0; y < 15; y++) {
//     const value = noise.perlin2(y * 0.1, 0.5);
//     const riverX = Math.round(centerX + value * 100);
//     const start = Math.floor(riverX - riverWidth / 2);
//     const end = start + riverWidth;

//     const line =
//         ".".repeat(start) +
//         "*".repeat(riverWidth) +
//         ".".repeat(width - end);
//     // console.log(line);
// }


const rows = 10;
const cols = 10;

const centerY = 5;
const amplitude = 3;

const terrain = [];

for (let y = 0; y < rows; y++) {
    terrain.push(Array(cols).fill("."));
}

for (let x = 0; x < cols; x++) {
    const value = noise.perlin2(x * 0.1, 5);
    const riverY = Math.round(centerY + value * amplitude);

    const start = riverY - Math.floor(riverWidth / 2);
    const end = start + riverWidth;

    for (let y = start; y < end; y++) {
        if (y >= 0 && y < rows) {
            terrain[y][x] = "~";
        }
    }
}

for (const row of terrain) {
    console.log(...row);
}


// const rows = 20;
// const cols = 60;

// for (let y = 0; y < rows; y++) {
//     for (let x = 0; x < cols; x++) {
//         const value = noise.perlin2(x * 0.1, y * 0.1);

//         const character = value < -0.3 ? "G" :
//             value < 0 ? "G" :
//                 value < 0.3 ? "W" : "M";

//         process.stdout.write(character);
//     }
//     console.log();
// }