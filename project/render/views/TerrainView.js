import { CGFobject, CGFtexture, CGFshader } from '../../../lib/CGF.js';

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
    constructor(scene, config, pathMask) {
        this.mesh = new TerrainMesh(scene, config.size, config.divs);
        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this.texture = new CGFtexture(scene, config.surfacePath);
        this.dirt = new CGFtexture(scene, config.dirtPath);
        this.heightMap = new CGFtexture(scene, config.heightmapPath);
        this.pathMask = pathMask;
        this.uniforms = {
            uSampler: 0,
            heightMap: 1,
            uDirt: 2,
            uPathMask: 3,
            uTileFactor: config.tileFactor,
            uDirtTile: config.dirtTileFactor,
        };
    }

    render(terrain, scene) {
        scene.setActiveShader(this.shader);
        this.texture.bind(0);
        this.heightMap.bind(1);
        this.dirt.bind(2);
        this.pathMask.bind(3);
        this.shader.setUniformsValues(this.uniforms);
        this.mesh.display();
        scene.setActiveShader(scene.defaultShader);
    }
}
