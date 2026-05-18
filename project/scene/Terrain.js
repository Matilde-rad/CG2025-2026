import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../lib/CGF.js';

export class Terrain extends CGFobject {
    constructor(scene, size, divs, tileFactor = 20) {
        super(scene);

        this.size = size;
        this.divs = divs;
        this.tileFactor = tileFactor;
        this.heightScale = 7.0;
        this.heightData = null; // Will store height values
        this.initBuffers();
        this.shader = new CGFshader(scene.gl, "shaders/terrain.vert", "shaders/terrain.frag");
        this.texture = new CGFtexture(scene, 'textures/18_flowery meadow texture-seamless.jpg');
        this.heightMap = new CGFtexture(scene, 'textures/terrainMap.jpg');

        // Load heightmap once and store pixel data
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, img.width, img.height);

            // Store dimensions for lookup
            this.heightData = {
                width: img.width,
                height: img.height,
                data: imageData.data
            };
        };
        img.src = 'textures/terrainMap.jpg';
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const step = this.size / this.divs;
        const half = this.size / 2;

        for (let i = 0; i <= this.divs; i++) {
            for (let j = 0; j <= this.divs; j++) {
                this.vertices.push(-half + j * step, 0, -half + i * step);

                this.normals.push(0, 1, 0);

                this.texCoords.push(j/this.divs, i/this.divs);
            }
        }

        const cols = this.divs + 1;

        for (let i = 0; i < this.divs; i++) {
            for (let j = 0; j < this.divs; j++) {
                const tl = i * cols + j;

                this.indices.push(
                    tl, tl + cols, tl + 1,
                    tl + 1, tl + cols, tl + cols + 1
                );
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    getHeightAt(x, z) {
        // Return 0 if heightmap not loaded yet
        if (!this.heightData) return 0;

        // Convert world coordinates to texture coordinates (0-1 range)
        const half = this.size / 2;
        const u = (x + half) / this.size;
        const v = (z + half) / this.size;

        // Clamp to valid range
        const uClamped = Math.max(0, Math.min(1, u));
        const vClamped = Math.max(0, Math.min(1, v));

        // Sample heightmap
        const px = Math.floor(uClamped * (this.heightData.width - 1));
        const py = Math.floor(vClamped * (this.heightData.height - 1));
        const index = (py * this.heightData.width + px) * 4;

        // Get red channel value (0-255) and normalize to 0-1
        const heightValue = this.heightData.data[index] / 255.0;

        // Apply same scale as shader
        return heightValue * this.heightScale;
    }

    display() {
        this.scene.setActiveShader(this.shader);
        this.texture.bind(0);
        this.heightMap.bind(1);
        this.shader.setUniformsValues({
            uSampler: 0,
            heightMap: 1,
            uTileFactor: this.tileFactor
        });
        super.display();
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
