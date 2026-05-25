import { CGFobject } from '../../../lib/CGF.js';

/**
 * https://mathworld.wolfram.com/TeardropCurve.html
 * A pipe bent along a teardrop curve. The curve itself is:
 *
 *     x(t) = scaleX · cos(t)
 *     y(t) = scaleY · sin(t) · sin^m(t/2),    t in [0, 2π]
 *
 * Picture a closed loop in the XY plane: one end is a sharp point (the cusp,
 * at scaleX, 0), the other end is a smooth bump (at -scaleX, 0). The whole
 * curve is symmetric top-to-bottom about the X axis, but asymmetric left-to-right
 * because of the sin^m(t/2) factor that pinches everything down near t=0.
 *
 * The tube wraps this curve with a circular cross-section of radius tubeRadius,
 * giving thickness in Z (out of the curve's plane).
 *
 * About that cusp: at t=0 both x'(t) and y'(t) are zero, so we have no tangent
 * direction to orient the tube cross-section against. The fix is just to skip
 * a tiny arc of width `cuspGap` on each side of t=0, so we only render
 * t in [cuspGap, 2π - cuspGap]. If cuspGap is small, the gap is invisible.
 * If it's bigger, the two cut endpoints separate and the curve becomes an open
 * arch instead of a closed loop. That's how the bow "opens up".
 */
export class MyTeardrop extends CGFobject {
    constructor(
        scene,
        scaleX = 1, scaleY = 1, m = 1,
        tubeRadius = 0.1,
        pathSlices = 64, tubeSlices = 8,
        cuspGap = 0.05,
        uRepeat = 1, vRepeat = 1,
    ) {
        super(scene);
        this.scaleX = scaleX;          // how far the curve stretches from cusp to rounded end (half the total length)
        this.scaleY = scaleY;          // width scale; the actual max |y| ends up being scaleY · yMax(m)
        this.m = m;                    // shape knob: bigger m means a sharper cusp and a fatter belly
        this.tubeRadius = tubeRadius;  // how thick the pipe is
        this.pathSlices = pathSlices;  // how many segments along the curve (more = smoother arc)
        this.tubeSlices = tubeSlices;  // how many segments around the pipe (more = rounder cross-section)
        this.cuspGap = cuspGap;        // how much arc to skip near the cusp, in radians
        this.uRepeat = uRepeat;
        this.vRepeat = vRepeat;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.indices = [];
        this.texCoords = [];

        const M = this.pathSlices, T = this.tubeSlices;
        const tStart = this.cuspGap;
        const tEnd = 2 * Math.PI - this.cuspGap;
        const tSpan = tEnd - tStart;
        const sx = this.scaleX, sy = this.scaleY, mExp = this.m;
        const r = this.tubeRadius;

        // For each value of t we need the curve point AND its tangent direction.
        // The tangent comes from the derivative; for y(t) that's just product rule + chain rule
        // applied to sin(t) · sin^m(t/2). Nothing fancy, just careful bookkeeping.
        const path = (t) => {
            const cs = Math.cos(t), sn = Math.sin(t);
            const hs = Math.sin(t / 2), hc = Math.cos(t / 2);
            const hsM   = Math.pow(hs, mExp);
            const hsMm1 = hs > 0 ? Math.pow(hs, mExp - 1) : 0;  // careful: hs^(m-1) blows up when hs=0 and m<1
            const px = sx * cs;
            const py = sy * sn * hsM;
            const dpx = -sx * sn;
            const dpy = sy * (cs * hsM + sn * mExp * hsMm1 * hc * 0.5);
            return { px, py, dpx, dpy };
        };

        // Walk along the curve and lay down a ring of vertices at each step.
        // Each ring is a circle in the plane perpendicular to the curve's tangent.
        //
        // To place the ring we need three perpendicular directions at the current point:
        //   - tangent  T  = along the curve (computed above as tx, ty)
        //   - normal   N  = T rotated 90° within the curve's plane (so "sideways" but still flat)
        //   - binormal B  = straight out of the curve's plane (just the Z axis here)
        //
        // A point on the ring is then:  center + r · (cos(v)·N + sin(v)·B), v sweeping 0..2π.
        // The B = Z shortcut works because our curve is 2D. For a 3D curve you'd need a
        // proper parallel-transport frame, but this case is simple.
        for (let i = 0; i <= M; i++) {
            const tNorm = i / M;
            const t = tStart + tSpan * tNorm;
            const { px, py, dpx, dpy } = path(t);

            // Normalize the tangent to unit length. If we ever land too close to the cusp
            // (shouldn't happen as long as cuspGap is set), the derivative collapses to zero,
            // so we just pick a fallback direction since orientation barely matters there anyway.
            const len = Math.sqrt(dpx * dpx + dpy * dpy);
            let tx = 1, ty = 0;
            if (len > 1e-9) {
                tx = dpx / len;
                ty = dpy / len;
            }
            const nx = -ty, ny = tx;   // 90° rotation of the tangent; our in-plane "sideways" direction

            for (let j = 0; j <= T; j++) {
                // v walks around the pipe's circumference at this slice
                const v = 2 * Math.PI * (j / T);
                const cv = Math.cos(v), sv = Math.sin(v);
                // Place the vertex on the ring: center + cos(v)·N + sin(v)·B, scaled by r
                const ox = r * cv * nx;
                const oy = r * cv * ny;
                const oz = r * sv;
                this.vertices.push(px + ox, py + oy, oz);
                // The surface normal here just points outward from the pipe's axis,
                // same direction as the offset above, but already unit length (no r factor).
                this.normals.push(cv * nx, cv * ny, sv);
                this.texCoords.push(tNorm * this.uRepeat, (j / T) * this.vRepeat);
            }
        }

        // Now glue consecutive rings together. Think of the rings stacked along the curve:
        // between any two adjacent rings we have a strip of quads, and each quad becomes
        // two triangles. The vertex order matters: we wind them counter-clockwise as seen
        // from outside the pipe, so the triangles face outward and survive backface culling.
        //
        // Per quad:    a = (i,   j)      b = (i,   j+1)
        //              c = (i+1, j)      d = (i+1, j+1)
        // Triangles: (a, c, d) and (a, d, b).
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
