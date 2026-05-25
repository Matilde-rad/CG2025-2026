import { CGFobject } from '../../../lib/CGF.js';

export class MyTorus extends CGFobject {
    constructor(scene, majorRadius, tubeRadius, majorSlices, tubeSlices,
                sweepStart = 0, sweepEnd = 2 * Math.PI,
                uRepeat = 1, vRepeat = 1) {
        super(scene);
        this.R = majorRadius;
        this.r = tubeRadius;
        this.majorSlices = majorSlices;
        this.tubeSlices  = tubeSlices;
        this.sweepStart  = sweepStart;
        this.sweepEnd    = sweepEnd;
        this.uRepeat     = uRepeat;
        this.vRepeat     = vRepeat;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.indices = [];
        this.texCoords = [];

        const R = this.R, r = this.r;
        const M = this.majorSlices, T = this.tubeSlices;
        const uStart = this.sweepStart, uSweep = this.sweepEnd - this.sweepStart;
        const uRep = this.uRepeat, vRep = this.vRepeat;

        for (let i = 0; i <= M; i++) {
            const t = i / M;
            const u = uStart + uSweep * t;
            const cu = Math.cos(u), su = Math.sin(u);
            for (let j = 0; j <= T; j++) {
                const tv = j / T;
                const v = 2 * Math.PI * tv;
                const cv = Math.cos(v), sv = Math.sin(v);
                this.vertices.push((R + r * cv) * cu, (R + r * cv) * su, r * sv);
                this.normals.push(cv * cu, cv * su, sv);
                this.texCoords.push(t * uRep, tv * vRep);
            }
        }

        for (let i = 0; i < M; i++) {
            for (let j = 0; j < T; j++) {
                const a = i       * (T + 1) + j;
                const b = a + 1;
                const c = (i + 1) * (T + 1) + j;
                const d = c + 1;
                this.indices.push(a, c, d);
                this.indices.push(a, d, b);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
