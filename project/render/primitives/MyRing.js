import { CGFobject } from '../../../lib/CGF.js';

export class MyRing extends CGFobject {
    constructor(scene, innerRadius, outerRadius, slices, yAt = null) {
        super(scene);
        this.innerRadius = innerRadius;
        this.outerRadius = outerRadius;
        this.slices = slices;
        this.yAt = yAt;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices  = [];
        this.normals  = [];

        const yAt = this.yAt || (() => 0);

        for (let i = 0; i <= this.slices; i++) {
            const ang = (i / this.slices) * 2 * Math.PI;
            const c = Math.cos(ang);
            const s = Math.sin(ang);
            const xi = this.innerRadius * c, zi = this.innerRadius * s;
            const xo = this.outerRadius * c, zo = this.outerRadius * s;
            this.vertices.push(xi, yAt(xi, zi), zi);
            this.vertices.push(xo, yAt(xo, zo), zo);
            this.normals.push(0, 1, 0);
            this.normals.push(0, 1, 0);
        }

        for (let i = 0; i < this.slices; i++) {
            const inA  = i * 2;
            const outA = i * 2 + 1;
            const inB  = (i + 1) * 2;
            const outB = (i + 1) * 2 + 1;
            this.indices.push(inA, inB, outA);
            this.indices.push(outA, inB, outB);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
