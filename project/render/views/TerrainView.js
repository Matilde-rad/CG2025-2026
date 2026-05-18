import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../../lib/CGF.js';

const CONFIG = {
    tileFactor: 20,
    surfacePath: 'textures/18_flowery meadow texture-seamless.jpg',
    heightmapPath: 'textures/terrainMap.jpg',
    shaderVert: 'shaders/terrain.vert',
    shaderFrag: 'shaders/terrain.frag',
};

class TerrainMesh extends CGFobject {
    constructor(scene, size, divs) {
        super(scene);
        this.size = size;
        this.divs = divs;
        this.initBuffers();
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
                this.texCoords.push(j / this.divs, i / this.divs);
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
}

export class TerrainView {
    constructor(scene, size, divs) {
        this.scene = scene;
        this.mesh = new TerrainMesh(scene, size, divs);
        this.shader = new CGFshader(scene.gl, CONFIG.shaderVert, CONFIG.shaderFrag);
        this.texture = new CGFtexture(scene, CONFIG.surfacePath);
        this.heightMap = new CGFtexture(scene, CONFIG.heightmapPath);
    }

    render(terrain, scene) {
        scene.setActiveShader(this.shader);
        this.texture.bind(0);
        this.heightMap.bind(1);
        this.shader.setUniformsValues({
            uSampler: 0,
            heightMap: 1,
            uTileFactor: CONFIG.tileFactor,
        });
        this.mesh.display();
        scene.setActiveShader(scene.defaultShader);
    }
}
