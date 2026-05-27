import { CGFobject } from '../../../lib/CGF.js';
import { teardropPoint, teardropTangent } from './teardropCurve.js';

/**
 * A canvas surface stretched along the wagon length, with the same opened-teardrop
 * cross-section as the bows. The cross-section curve lives in the YZ plane and the
 * surface extends along X from -length/2 (front) to +length/2 (back).
 *
 * Cross-section curve (matches WagonBow's after its transforms):
 *     Y(t) = scaleY · sin(t) · sin^m(t/2)
 *     Z(t) = scaleX · (cos(t) - 1) + sinkOffset,    t in [cuspGap, 2π - cuspGap]
 * The sinkOffset is auto-computed so the curve crosses Z=0 (bed top) at its endpoints,
 * exactly like the bow.
 *
 * Optional flat caps at each end. For a Conestoga the back is closed (capBack=true)
 * and the front is open (capFront=false).
 */
export class MyCanopy extends CGFobject {
    constructor(
        scene,
        scaleX, scaleY, m, cuspGap,
        length,
        lengthSlices = 16, curveSlices = 64,
        capBack = true, capFront = false,
        uRepeat = 1, vRepeat = 1,
    ) {
        super(scene);
        this.scaleX = scaleX;
        this.scaleY = scaleY;
        this.m = m;
        this.cuspGap = cuspGap;
        // Auto-aligns the curve endpoints to Z=0, same trick as WagonBow.
        this.sinkOffset = scaleX * (1 - Math.cos(cuspGap));
        this.length = length;
        this.lengthSlices = lengthSlices;
        this.curveSlices = curveSlices;
        this.capBack = capBack;
        this.capFront = capFront;
        this.uRepeat = uRepeat;
        this.vRepeat = vRepeat;
        this.initBuffers();
    }

    // Returns (y, z) on the cross-section curve at parameter t. We borrow
    // the teardrop curve from the primitive XY frame and remap it into the
    // wagon YZ frame: primitive y → wagon Y, primitive x → wagon Z after the
    // shift that lands the snipped endpoints at Z=0 (the bed top).
    _curvePoint(t) {
        const p = teardropPoint(t, this.scaleX, this.scaleY, this.m);
        return {
            y: p.y,
            z: p.x - this.scaleX + this.sinkOffset,
        };
    }

    // Returns (dy/dt, dz/dt) at parameter t. Same axis remap as _curvePoint;
    // constants drop under differentiation.
    _curveTangent(t) {
        const d = teardropTangent(t, this.scaleX, this.scaleY, this.m);
        return {
            dy: d.dy,
            dz: d.dx,
        };
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.indices = [];
        this.texCoords = [];

        const tStart = this.cuspGap;
        const tEnd = 2 * Math.PI - this.cuspGap;
        const tSpan = tEnd - tStart;
        const T = this.curveSlices;
        const L = this.lengthSlices;
        const halfLen = this.length / 2;

        // ===== Side surface =====
        // We extrude the cross-section along X. The surface is a grid: i indexes the
        // length direction, j indexes around the cross-section.
        //
        // Surface normal at each vertex: the cross-section's in-plane normal,
        // (0, -dz, dy) normalized — this points OUTWARD from the canopy's interior.
        // Length direction has no normal component since the canopy is straight along X.
        for (let i = 0; i <= L; i++) {
            const u = i / L;
            const x = -halfLen + u * this.length;
            for (let j = 0; j <= T; j++) {
                const v = j / T;
                const t = tStart + tSpan * v;
                const { y, z } = this._curvePoint(t);
                const { dy, dz } = this._curveTangent(t);
                const tLen = Math.sqrt(dy * dy + dz * dz);
                let ny = 0, nz = 0;
                if (tLen > 1e-9) {
                    // (-dz, dy) is the 90° CCW rotation of (dy, dz). With our curve traced
                    // from +Y endpoint, over the top (-Z apex), to -Y endpoint, this points
                    // outward (away from the canopy interior).
                    ny = -dz / tLen;
                    nz = dy / tLen;
                }
                this.vertices.push(x, y, z);
                this.normals.push(0, ny, nz);
                this.texCoords.push(u * this.uRepeat, v * this.vRepeat);
            }
        }

        // Stitch the grid. Winding (a,c,d)+(a,d,b) gives outward normals consistent
        // with the cross product X × T_curve. Same pattern as the torus/teardrop.
        for (let i = 0; i < L; i++) {
            for (let j = 0; j < T; j++) {
                const a = i       * (T + 1) + j;
                const b = a + 1;
                const c = (i + 1) * (T + 1) + j;
                const d = c + 1;
                this.indices.push(a, c, d);
                this.indices.push(a, d, b);
            }
        }

        // ===== End caps =====
        if (this.capBack)  this._addCap(+halfLen, +1);  // closed back, normal +X
        if (this.capFront) this._addCap(-halfLen, -1);  // (unused for Conestoga)

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    // Add a flat cap polygon at x = xPos with surface normal pointing in `normalSign`·X.
    // Triangulated as a fan from the curve's centroid. The winding is flipped depending
    // on which end so the cap faces outward.
    _addCap(xPos, normalSign) {
        const T = this.curveSlices;
        const tStart = this.cuspGap;
        const tEnd = 2 * Math.PI - this.cuspGap;
        const tSpan = tEnd - tStart;

        const baseIdx = this.vertices.length / 3;

        // Centroid of the rim, used as the fan center.
        let cy = 0, cz = 0;
        for (let j = 0; j <= T; j++) {
            const t = tStart + tSpan * (j / T);
            const { y, z } = this._curvePoint(t);
            cy += y;
            cz += z;
        }
        cy /= (T + 1);
        cz /= (T + 1);

        this.vertices.push(xPos, cy, cz);
        this.normals.push(normalSign, 0, 0);
        this.texCoords.push(0.5, 0.5);

        // Rim duplicated so the cap can have its own (X-facing) normal.
        const yRange = Math.max(2 * this.scaleY, 1e-6);
        const zRange = Math.max(2 * this.scaleX, 1e-6);
        for (let j = 0; j <= T; j++) {
            const t = tStart + tSpan * (j / T);
            const { y, z } = this._curvePoint(t);
            this.vertices.push(xPos, y, z);
            this.normals.push(normalSign, 0, 0);
            // Texture: rough disk-like projection from the curve's bounding box.
            this.texCoords.push(0.5 + 0.5 * (y - cy) / yRange, 0.5 + 0.5 * (z - cz) / zRange);
        }

        // Fan triangles. For +X normal, we need (center, rim_{j+1}, rim_j) so the
        // cross product gives positive X. For -X normal, flip.
        for (let j = 0; j < T; j++) {
            const center = baseIdx;
            const rim1 = baseIdx + 1 + j;
            const rim2 = baseIdx + 1 + (j + 1);
            if (normalSign > 0) {
                this.indices.push(center, rim2, rim1);
            } else {
                this.indices.push(center, rim1, rim2);
            }
        }
    }
}
