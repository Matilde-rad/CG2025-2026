import { CGFobject } from '../../../lib/CGF.js';

// Y stays 0. The path vertex shader samples the same heightmap as terrain.vert
// and displaces from there, so strip and terrain stay glued.
export class MyPathStrip extends CGFobject {
    constructor(scene, waypoints, width, textureDensity) {
        super(scene);
        this.waypoints = waypoints;
        this.width = width;
        this.textureDensity = textureDensity;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const wps = this.waypoints;
        if (wps.length >= 2) {
            const half = this.width / 2;
            let runningLen = 0;

            for (let i = 0; i < wps.length; i++) {
                const prev = wps[Math.max(0, i - 1)];
                const next = wps[Math.min(wps.length - 1, i + 1)];
                const dx = next.x - prev.x, dz = next.z - prev.z;
                const len = Math.hypot(dx, dz) || 1;
                const nx = -dz / len, nz = dx / len;

                const c = wps[i];
                const lx = c.x - nx * half, lz = c.z - nz * half;
                const rx = c.x + nx * half, rz = c.z + nz * half;

                this.vertices.push(lx, 0, lz, rx, 0, rz);
                this.normals.push(0, 1, 0, 0, 1, 0);

                if (i > 0) runningLen += Math.hypot(c.x - wps[i - 1].x, c.z - wps[i - 1].z);
                const v = runningLen * this.textureDensity;
                this.texCoords.push(0, v, 1, v);
            }

            for (let i = 0; i < wps.length - 1; i++) {
                const lA = i * 2, rA = i * 2 + 1;
                const lB = (i + 1) * 2, rB = (i + 1) * 2 + 1;
                this.indices.push(lA, rA, lB, lB, rA, rB);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
