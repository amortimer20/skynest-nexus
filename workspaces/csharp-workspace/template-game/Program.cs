#:package Raylib-cs@8.0.0

using Raylib_cs;

const int screenWidth = 800;
const int screenHeight = 600;

Raylib.InitWindow(screenWidth, screenHeight, "Hello, Raylib!");
Raylib.SetTargetFPS(60);

while (!Raylib.WindowShouldClose())
{
    Raylib.BeginDrawing();
    Raylib.ClearBackground(Color.Black);
    Raylib.DrawText("Hello, World!", 320, 285, 24, Color.SkyBlue);
    Raylib.EndDrawing();
}

Raylib.CloseWindow();
