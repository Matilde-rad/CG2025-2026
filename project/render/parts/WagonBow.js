import { CGFappearance } from '../../../lib/CGF.js';
import { MyTeardrop } from '../primitives/MyTeardrop.js';

/**
 * WagonBow: a horseshoe-shaped rib that arches over the wagon bed.
 *
 * Built from a single MyTeardrop primitive (closed teardrop curve with a swept tube).
 * The teardrop is "opened" by skipping a controlled arc near its cusp, leaving two
 * open endpoints that act as the bed-attachment points.
 *
 * User-facing knobs and what we derive from them:
 *
 *   bowHeight     ── total vertical extent of the bow (cusp side to rounded side)
 *   bowWidth      ── widest horizontal span anywhere on the curve
 *   openingWidth  ── horizontal span at the bed attachment line (0 → closed; bowWidth → max)
 *   cuspSharpness ── teardrop exponent `m` (cusp pointiness; smaller = more circle-like)
 *   tubeRadius    ── thickness of the wooden rib
 *
 * Derived internally:
 *   scaleX     = bowHeight / 2                  (primitive's long-axis half-length)
 *   scaleY     = (bowWidth / 2) / yMax(m)       (primitive's width scale, normalizes max |y|)
 *   cuspGap    = solve sin(t)·sin^m(t/2) = (openingWidth/bowWidth)·yMax for t
 *                                               (how much arc to skip near the cusp)
 *   sinkOffset = scaleX · (1 - cos(cuspGap))    (pulls the cut endpoints down to wagon Z=0)
 *
 * Coordinate convention in the wagon's local frame:
 *   +X = along chassis (forward/back)
 *   +Y = along axles  (left/right)
 *   +Z = downward (toward ground); −Z is "up" toward the sky
 *
 * The bow itself lives in a YZ plane (constant X for each bow), with the tube having
 * thickness in X. The render() method rotates the primitive's frame into this plane.
 */
export class WagonBow {
    constructor(scene, config) {
        this.bowHeight     = config.bowHeight     ?? 5.0;
        this.bowWidth      = config.bowWidth      ?? 6.0;
        this.openingWidth  = config.openingWidth  ?? 0;        // 0 = closed teardrop
        this.tubeRadius    = config.tubeRadius    ?? 0.1;
        this.cuspSharpness = config.cuspSharpness ?? 1.0;
        this.extraSink     = config.extraSink     ?? 0;        // extra burial beyond auto

        const pathSlices = config.pathSlices ?? 64;
        const tubeSlices = config.tubeSlices ?? 8;
        const density    = config.textureDensity ?? 1;

        // Primitive X is the long axis (cusp at +scaleX, rounded at −scaleX).
        // Total long-axis span = 2·scaleX, so scaleX = bowHeight/2.
        this.scaleX = this.bowHeight / 2;

        // Primitive y peaks at `yMax · scaleY` (yMax depends on m). We want that peak
        // to equal bowWidth/2, so we normalize: scaleY = (bowWidth/2) / yMax.
        const yMax   = WagonBow._yMax(this.cuspSharpness);
        const scaleY = (this.bowWidth / 2) / yMax;

        // Find the parameter t* where the curve has y = openingWidth/2 (rising branch).
        // Equation:  sin(t*) · sin^m(t*/2) = (openingWidth/bowWidth) · yMax
        // Numerical search since this has no closed form for general m.
        const targetF = Math.min(yMax, (this.openingWidth / this.bowWidth) * yMax);
        this.cuspGap  = WagonBow._solveT(targetF, this.cuspSharpness);

        // After we cut at t*, the endpoint lies at primitive x = scaleX·cos(t*).
        // After the constructor's translate(−scaleX, 0, 0) + rotate that maps primitive X
        // to wagon Z, the endpoint sits at wagon Z = scaleX·(cos(t*) − 1) (negative, above
        // the bed). We translate by +sinkOffset in wagon Z to bring it back down to Z=0.
        this.sinkOffset = this.scaleX * (1 - Math.cos(this.cuspGap)) + this.extraSink;

        // Texture tiling: estimate arc length so we get roughly square texels along
        // the rib's length, matching the existing density convention.
        const arcLen   = WagonBow._arcLength(this.scaleX, scaleY, this.cuspSharpness, 200);
        const tubeCirc = 2 * Math.PI * this.tubeRadius;
        const uRepeat = Math.max(1, Math.round(density * arcLen));
        const vRepeat = Math.max(1, Math.round(density * tubeCirc));

        this.teardrop = new MyTeardrop(
            scene, this.scaleX, scaleY, this.cuspSharpness, this.tubeRadius,
            pathSlices, tubeSlices, this.cuspGap, uRepeat, vRepeat,
        );

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.4, 0.3, 0.2, 1);
        this.material.setDiffuse(0.7, 0.55, 0.4, 1);
        this.material.setSpecular(0.1, 0.08, 0.05, 1);
        this.material.setShininess(8);
        if (config.texture) {
            this.material.loadTexture(config.texture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    // Numerically find max |sin(t)·sin^m(t/2)| over t ∈ [0, π]. Used to normalize scaleY
    // so the user-facing bowWidth maps directly to the curve's actual maximum width.
    static _yMax(m) {
        let yMax = 0;
        for (let i = 0; i <= 200; i++) {
            const t = Math.PI * i / 200;
            const y = Math.abs(Math.sin(t) * Math.pow(Math.sin(t / 2), m));
            if (y > yMax) yMax = y;
        }
        return yMax;
    }

    // Solve f(t) = target for the smallest t in (0, π), where f(t) = sin(t)·sin^m(t/2).
    // f rises monotonically from 0 to yMax on (0, t_peak), so the first crossing is the
    // one we want (the rising branch near the cusp). Linear scan + interpolation.
    static _solveT(target, m) {
        if (target <= 0) return 0;
        let prevT = 0, prevF = 0;
        for (let i = 1; i <= 1000; i++) {
            const t = Math.PI * i / 1000;
            const f = Math.sin(t) * Math.pow(Math.sin(t / 2), m);
            if (f >= target && prevF < target) {
                // Linear interpolation between (prevT, prevF) and (t, f) to find where f=target
                const frac = (target - prevF) / (f - prevF);
                return prevT + (t - prevT) * frac;
            }
            prevT = t; prevF = f;
        }
        return 0;
    }

    // Approximate the closed curve's total arc length by summing Euclidean distances
    // between N sample points. Used only to compute texture u-repeat for even tiling.
    static _arcLength(sx, sy, m, N) {
        let len = 0;
        let prevX = sx, prevY = 0;
        for (let i = 1; i <= N; i++) {
            const t = 2 * Math.PI * i / N;
            const x = sx * Math.cos(t);
            const y = sy * Math.sin(t) * Math.pow(Math.sin(t / 2), m);
            const dx = x - prevX, dy = y - prevY;
            len += Math.sqrt(dx * dx + dy * dy);
            prevX = x; prevY = y;
        }
        return len;
    }

    /**
     * Transform pipeline (read bottom-up, last-pushed call is applied first to a vertex):
     *
     *   1. translate(−scaleX, 0, 0)
     *      Shifts the cusp from primitive (scaleX, 0, 0) to the primitive origin.
     *
     *   2. rotate(−π/2, Y)
     *      Sends primitive +X → wagon +Z and primitive +Z → wagon −X.
     *      Now the curve's long axis runs along wagon Z (vertical) and the tube's
     *      thickness extends in wagon X (forward/back along the wagon).
     *
     *   3. translate(0, 0, sinkOffset)
     *      Buries the cut endpoints to land exactly at wagon Z = 0 (bed top).
     *
     * WagonView additionally translates each bow to (X_position, 0, bedTopZ) in the
     * wagon frame, placing one bow per slot along the bed length.
     */
    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.translate(0, 0, this.sinkOffset);
        scene.rotate(-Math.PI / 2, 0, 1, 0);
        scene.translate(-this.scaleX, 0, 0);
        this.teardrop.display();
        scene.popMatrix();
    }
}
