# CG 2025/2026

## Group T06G04

## TP 3 Notes

## Part 1 - Illumination and Materials for Tangram

- Added `MyTangram` and `MyUnitCube` to the scene and integrated them into the GUI object selection.
- Observed incorrect lighting behavior due to missing normals.
- Implemented normals in all objects, duplicating vertices where needed to ensure correct face orientation.
- Created a wood-like material with low specular component and added it to the material list.
- Assigned individual materials with high specular component to each Tangram piece.
- Applied the **Custom** material (controlled via interface) to the `MyDiamond` piece.

![Screenshot 1](screenshots/cg-t06g04-tp3-1.png)  
![Screenshot 2](screenshots/cg-t06g04-tp3-2.png)

## Part 2 - Prism

- Implemented `MyPrism` with support for a variable number of **slices** and **stacks**, generating a prism inscribed in a cylinder of radius 1 and height 1 along the Z axis.
- Created an instance with **8 slices and 20 stacks**, as required.
- Vertices were duplicated per face to allow assigning a **constant normal per face**, ensuring correct lighting.
- Normals are perpendicular to each lateral face and normalized.

### Lighting Observation

Due to using a constant normal per face, lighting is uniform across each face. 
As a result, the different stacks are not visually distinguishable, producing an effect similar to **constant shading**.

![Screenshot 3](screenshots/cg-t06g04-tp3-3.png)