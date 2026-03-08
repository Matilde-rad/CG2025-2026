# CG 2025/2026

## Group T06G04

## TP 2 Notes

### Exercise 2 - Composite Geometry (MyTangram)

- In this exercise we constructed a composite object `MyTangram` combining all previously defined primitives.
- The diamond piece was placed using a manually defined 4×4 transformation matrix and `this.multMatrix()` to satisfy the matrix exercise requirements.
- All other pieces (triangles, parallelogram) were positioned with `translate()`, `rotate()`, and `scale()` calls within `pushMatrix()`/`popMatrix()` blocks.
- The parallelogram was mirrored horizontally by applying a negative X scale before drawing.
- Scene initialization (`MyScene.init`) creates the `MyTangram` instance and `display()` simply calls its `display()` method, removing previous direct primitive rendering code.
- Transformations use radian angles derived from `Math.PI`.

![Screenshot 1](screenshots/cg-t06g04-tp2-1.png)

### Exercise 3 - Three-dimensional Geometry (MyUnitCube)

- Created `MyUnitCube` class as a subclass of `CGFobject` representing a unit cube centered at the origin.
- Defined 8 vertices with coordinates between (-0.5, -0.5, -0.5) and (0.5, 0.5, 0.5).
- Connectivity defined for 12 triangles (2 per face) using counter-clockwise vertex ordering.
- The cube is placed behind the Tangram as a base/frame using geometric transformations.
- Used `scale(10, 10, 10)` to make the cube large enough to frame the tangram, and `translate(0, 0, -5)` to place it behind.
- Applied transformations to position the set parallel to the XZ plane, with the upper left vertex at the origin (0,0,0).

![Screenshot 2](screenshots/cg-t06g04-tp2-2.png)

### Exercise 4 - Composite Geometry (MyUnitCubeQuad)

- Created `MyQuad` class representing a unit square centered at the origin (0,0,0) on the XY plane.
- Created `MyUnitCubeQuad` class composed of a single `MyQuad` object drawn 6 times with different transformations.
- Each face is positioned using `translate()` and `rotate()` to place the quad at the correct position and orientation.
- Replaced `MyUnitCube` with `MyUnitCubeQuad` in the scene, applying the same geometric transformations.
- Using the `MyUnitCubeQuad` we get shading on the cube and better visualization. 

![Screenshot 3](screenshots/cg-t06g04-tp2-3.png)