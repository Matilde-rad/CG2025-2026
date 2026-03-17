# CG 2025/2026

## Group T06G04

## TP 3 Notes

### Part 1 - Illumination and materials for Tangram

- In this exercise, we started by creating instances of MyTangram and MyUnitCube in the scene's init() function and added them to the list of available objects displayed in the GUI, following the pattern used for existing objects.
- We conducted previous illumination experiments with these new objects and observed inconsistencies in the expected results, as normals had not been declared for these objects.
- We declared normals for the different objects in their initBuffers() functions, starting with the cube, and had to duplicate vertices where necessary since shared vertices on faces with different orientations require distinct normals (particularly for the cube and the back faces of Tangram pieces).
- We created a wood-like material with low specular component and added it to the available materials list, following the example of 'Red Diffuse' or similar in the scene's initMaterials function, and tested it with the cube.
- Within the MyTangram class, we created a material for each piece with high specular component and colors matching the provided figure, applying each to its respective piece.
- We applied the 'Custom' material, controllable via the interface, to the Tangram sub-piece created with MyDiamond.

![Screenshot 1](screenshots/cg-t06g04-tp3-1.png)
![Screenshot 2](screenshots/cg-t06g04-tp3-2.png)