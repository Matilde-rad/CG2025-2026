import { CGFobject } from '../../../lib/CGF.js';

export class MySphere extends CGFobject {
    constructor(scene, slices, stacks, inverted = false, half = false) {
        super(scene);
        this.slices = slices; this.stacks = stacks;
        this.inv = inverted ? -1 : 1;
        this.half = half;
        this.initBuffers();
    }
    initBuffers() {
        this.vertices = []; this.indices = []; this.normals = []; this.texCoords = [];
        const cols = this.slices + 1;
        const phiMax = this.half ? Math.PI / 2 : Math.PI;
        for (let st = 0; st <= this.stacks; st++) {
            const phi = phiMax * st / this.stacks;
            for (let sl = 0; sl <= this.slices; sl++) {
                const theta = 2 * Math.PI * sl / this.slices;
                const x = Math.sin(phi) * Math.cos(theta);
                const y = Math.cos(phi);
                const z = Math.sin(phi) * Math.sin(theta);
                this.vertices.push(x, y, z);
                this.normals.push(this.inv*x, this.inv*y, this.inv*z);
                this.texCoords.push(sl / this.slices, st / this.stacks);
            }
        }
        for (let st = 0; st < this.stacks; st++) {
            for (let sl = 0; sl < this.slices; sl++) {
                const tl = st * cols + sl, tr = tl + 1, bl = tl + cols, br = bl + 1;
                if (this.inv === -1) { this.indices.push(tl,bl,tr, tr,bl,br); }
                else                 { this.indices.push(tl,tr,bl, tr,br,bl); }
            }
        }
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}