# CG 2025/2026

## Group T06G04

## TP 5 Notes

## Part 1 - Shaders no Teapot

- Created new vertex and fragment shaders to color the teapot based on its position on the screen.
- Passed the transformed vertex position (`gl_Position`) from the vertex shader to the fragment shader using a `varying`.
- In the fragment shader:
  - Yellow is applied when `y > 0.5`
  - Blue is applied when `y <= 0.5`

![Screenshot 1](screenshots/cg-t06g04-tp5-1.png)

- Modified the vertex shader to create a back-and-forth movement on the X axis using a sine function (`sin(time)`).
- Added an offset to `aVertexPosition`.
- The movement depends on the `scaleFactor` from the interface.

- Created a new fragment shader to convert the texture to grayscale.
- Used the formula:

  L = 0.299R + 0.587G + 0.114B

- Applied L to all RGB components while preserving the alpha value.

![Screenshot 2](screenshots/cg-t06g04-tp5-2.png)
