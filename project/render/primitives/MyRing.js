import { CGFobject } from '../../../lib/CGF.js';

export class MyRing extends CGFobject {
    constructor(scene, innerRadius, outerRadius, slices, yAt = () => 0, uRepeat = 1, vRepeat = 1) {
        super(scene);
        this.innerRadius = innerRadius;
        this.outerRadius = outerRadius;
        this.slices = slices;
        this.yAt = yAt;
        this.uRepeat = uRepeat;
        this.vRepeat = vRepeat;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        const yAt = this.yAt;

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
            const u = (i / this.slices) * this.uRepeat;
            this.texCoords.push(u, 0);
            this.texCoords.push(u, this.vRepeat);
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
