
const r = require("raylib");
const Noise = require("noisejs").Noise;

const rows = 1000;
const cols = 1600;

const cellWidth = 1;
const cellHeight = 1;

const seed = 1234567;

const noise = new Noise(seed);

const islandRadius = 0.9;
const falloffStrength = 5;

r.SetTraceLogLevel(r.LOG_NONE);
r.InitWindow(cols * cellWidth, rows * cellHeight, "Perlin Noise Playground");
r.SetTargetFPS(60);

const getColor = function (value) {

    const height = (value + 1) / 2;

    const palette = [
        r.Color(6, 75, 155, 255),       // 0.00 - 0.05
        r.Color(7, 87, 173, 255),       // 0.05 - 0.10
        r.Color(8, 101, 192, 255),      // 0.10 - 0.15
        r.Color(8, 115, 210, 255),      // 0.15 - 0.20
        r.Color(10, 128, 227, 255),     // 0.20 - 0.25
        r.Color(22, 140, 240, 255),     // 0.25 - 0.30
        r.Color(38, 153, 245, 255),     // 0.30 - 0.35
        r.Color(22, 136, 234, 255),     // 0.35 - 0.40
        r.Color(36, 157, 245, 255),     // 0.40 - 0.45
        r.Color(245, 230, 0, 255),      // 0.45 - 0.50
        r.Color(22, 230, 0, 255),       // 0.50 - 0.55
        r.Color(0, 217, 0, 255),        // 0.55 - 0.60
        r.Color(7, 138, 46, 255),       // 0.60 - 0.65
        r.Color(0, 107, 37, 255),       // 0.65 - 0.70
        r.Color(138, 107, 74, 255),     // 0.70 - 0.75
        r.Color(154, 118, 81, 255),     // 0.75 - 0.80
        r.Color(170, 128, 88, 255),     // 0.80 - 0.85
        r.Color(185, 146, 107, 255),    // 0.85 - 0.90
        r.Color(208, 177, 138, 255),    // 0.90 - 0.95
        r.Color(227, 208, 173, 255)     // 0.95 - 1.00
    ];
    const index = Math.min(19, Math.max(0, Math.floor(height * 20)));
    const color = palette[index];

    return color;

}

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

        const distance = Math.sqrt(nx * nx + ny * ny);

        const falloff = Math.max(
            0,
            distance - islandRadius
        ) * falloffStrength;

        const islandValue = value - falloff;

        const color = getColor(islandValue);

        r.DrawPixel(x, y, color);
    }
}

r.EndTextureMode();

while (!r.WindowShouldClose()) {
    r.BeginDrawing();
    r.ClearBackground(r.BLACK);

    const source = r.Rectangle(
        0, 0,
        cols,
        -rows
    );

    const destination = r.Rectangle(
        0, 0,
        r.GetScreenWidth(),
        r.GetScreenHeight()
    );

    r.DrawTexturePro(
        terrain.texture,
        source,
        destination,
        r.Vector2(0, 0),
        0,
        r.WHITE
    );

    r.EndDrawing();
}

r.UnloadRenderTexture(terrain);
r.CloseWindow();
