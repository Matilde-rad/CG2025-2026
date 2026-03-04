# CG 2025/2026

## Group T06G04

## TP 2 Notes

- In this exercise we constructed a composite object `MyTangram` combining all previously defined primitives.
- The diamond piece was placed using a manually defined 4×4 transformation matrix and `this.multMatrix()` to satisfy the matrix exercise requirements.
- All other pieces (triangles, parallelogram) were positioned with `translate()`, `rotate()`, and `scale()` calls within `pushMatrix()`/`popMatrix()` blocks.
- The parallelogram was mirrored horizontally by applying a negative X scale before drawing.
- Scene initialization (`MyScene.init`) creates the `MyTangram` instance and `display()` simply calls its `display()` method, removing previous direct primitive rendering code.
- Transformations use radian angles derived from `Math.PI`.

![Screenshot 1](screenshots/cg-t06g04-tp2-1.png)