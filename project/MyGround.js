import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';

export class MyGround extends CGFobject {
    constructor(scene, size, divs, tileFactor = 20) {
        super(scene);

        this.size = size;
        this.divs = divs;
        this.tileFactor = tileFactor;
        this.initBuffers();
        this.shader = new CGFshader(scene.gl, "shaders/terrain.vert", "shaders/terrain.frag");
        this.texture = new CGFtexture(scene, 'textures/18_flowery meadow texture-seamless.jpg');
        this.heightMap = new CGFtexture(scene, 'textures/terrainMap.jpg');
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
