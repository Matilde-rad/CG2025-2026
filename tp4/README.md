# CG 2025/2026

## Group T06G04

## TP 4 Notes

## Part 1 - Texture Application to Tangram

- Created a material with the `tangram.png` texture for the Tangram pieces.
- Defined texture coordinates (`texCoords`) for each piece to map the corresponding region of the texture image.
- Each piece's vertices were assigned (s, t) coordinates matching their position in the texture atlas.
- The texture wrapping mode was set to `REPEAT`.

![Screenshot 1](screenshots/cg-t06g04-tp4-1.png)

## Part 2 - Textured Unit Cube (Minecraft Block)

- Copied `MyUnitCubeQuad` from tp2 and modified the constructor to accept six optional `CGFtexture` parameters for each face: top (+Y), front (+Z), right (+X), back (-Z), left (-X), bottom (-Y).
- Modified the `display()` function to apply the corresponding texture to each face before drawing.
- Created an instance using `mineSide.png` for the four lateral faces, `mineTop.png` for the top, and `mineBottom.png` for the bottom.
- Applied **NEAREST filtering** (`gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)`) after activating each texture to achieve the pixelated Minecraft-style effect instead of blurry linear interpolation.

### Filtering Observation

The mine textures are only 16x16 pixels. With default LINEAR filtering, the textures appear blurry when stretched. Using NEAREST filtering preserves the sharp pixel edges, creating the characteristic blocky aesthetic.

![Screenshot 2](screenshots/cg-t06g04-tp4-2.png)
