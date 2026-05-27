import { CGFobject } from '../../../lib/CGF.js';

export class MyCube extends CGFobject {
    constructor(scene, uRepeat = 1, vRepeat = 1) {
        super(scene);
        this.uRepeat = Array.isArray(uRepeat) ? uRepeat : Array(6).fill(uRepeat);
        this.vRepeat = Array.isArray(vRepeat) ? vRepeat : Array(6).fill(vRepeat);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.5, 0, -0.5,  0.5, 0, -0.5,  0.5, 0,  0.5, -0.5, 0,  0.5,
            -0.5, 1,  0.5,  0.5, 1,  0.5,  0.5, 1, -0.5, -0.5, 1, -0.5,
            -0.5, 0, -0.5, -0.5, 0,  0.5, -0.5, 1,  0.5, -0.5, 1, -0.5,
             0.5, 0,  0.5,  0.5, 0, -0.5,  0.5, 1, -0.5,  0.5, 1,  0.5,
            -0.5, 0,  0.5,  0.5, 0,  0.5,  0.5, 1,  0.5, -0.5, 1,  0.5,
             0.5, 0, -0.5, -0.5, 0, -0.5, -0.5, 1, -0.5,  0.5, 1, -0.5,
        ];

        this.normals = [
             0, -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,  0,
             0,  1,  0,  0,  1,  0,  0,  1,  0,  0,  1,  0,
            -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,  0,  0,
             1,  0,  0,  1,  0,  0,  1,  0,  0,  1,  0,  0,
             0,  0,  1,  0,  0,  1,  0,  0,  1,  0,  0,  1,
             0,  0, -1,  0,  0, -1,  0,  0, -1,  0,  0, -1,
        ];

        this.indices = [];
        for (let face = 0; face < 6; face++) {
            const base = face * 4;
            this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }

        this.texCoords = [];
        for (let face = 0; face < 6; face++) {
            const u = this.uRepeat[face], v = this.vRepeat[face];
            this.texCoords.push(0, v,  u, v,  u, 0,  0, 0);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
