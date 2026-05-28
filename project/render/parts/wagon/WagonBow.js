import { CGFappearance } from '../../../../lib/CGF.js';
import { MyTeardrop } from '../../primitives/MyTeardrop.js';

/**
 * A horseshoe-shaped wooden rib that arches over the wagon bed.
 *
 * Under the hood it's just one MyTeardrop. We take the closed teardrop curve and
 * snip a small arc near the cusp, which leaves two open ends; those ends become
 * the two points where the bow attaches to the bed. Tune how much we snip to get
 * anything from "closed teardrop" (no opening) to "wide arch" (lots of opening).
 *
 * What you set in the config:
 *   bowHeight      total vertical extent of the bow (cusp end to rounded end)
 *   bowWidth       widest horizontal span anywhere on the curve
 *   openingWidth   horizontal span between the two attachment points (0 = closed)
 *   cuspSharpness  the m exponent. Bigger means a sharper cusp / pointier shape.
 *                  Smaller means more circle-like.
 *   tubeRadius     thickness of the wooden rib itself
 *
 * What we figure out from those:
 *   scaleX     bowHeight / 2 (matches the primitive's long-axis half-length)
 *   scaleY     scaled so the curve's actual max width equals bowWidth
 *   cuspGap    numerically solve sin(t)·sin^m(t/2) = (openingWidth/bowWidth)·yMax
 *              That t value is how far past the cusp our curve needs to start.
 *   sinkOffset scaleX · (1 - cos(cuspGap)). Lifts the snipped ends down to Z=0
 *              so they sit exactly on the bed top after the render transforms.
 *
 * Coordinate convention in the wagon's local frame:
 *   +X  along the chassis (forward / back)
 *   +Y  along the axles (left / right)
 *   +Z  downward toward the ground; -Z points up toward the sky
 *
 * Each bow lives in a YZ plane (one bow per X slot). The tube has a little
 * thickness in X. The render() method rotates the primitive's natural XY-plane
 * curve into this YZ plane and sinks it onto the bed.
 */
export class WagonBow {
    constructor(scene, config) {
        this.bowHeight     = config.bowHeight     ?? 5.0;
        this.bowWidth      = config.bowWidth      ?? 6.0;
        this.openingWidth  = config.openingWidth  ?? 0;        // 0 means closed teardrop
        this.tubeRadius    = config.tubeRadius    ?? 0.1;
        this.cuspSharpness = config.cuspSharpness ?? 1.0;
        this.extraSink     = config.extraSink     ?? 0;        // optional extra burial into the bed

        const pathSlices = config.pathSlices ?? 64;
        const tubeSlices = config.tubeSlices ?? 8;
        const density    = config.textureDensity ?? 1;

        // Primitive X is the long axis (cusp at +scaleX, rounded end at -scaleX).
        // Total length along X is 2·scaleX, so split bowHeight in half.
        this.scaleX = this.bowHeight / 2;

        // The primitive's y reaches a maximum of `yMax · scaleY` at some intermediate
        // t (depends on m). We want that max to equal bowWidth/2, so divide it out.
        const yMax  = WagonBow._yMax(this.cuspSharpness);
        this.scaleY = (this.bowWidth / 2) / yMax;

        // To open the teardrop we want the curve to start at the y-value where
        // y = openingWidth/2. So solve sin(t)·sin^m(t/2) = (openingWidth/bowWidth)·yMax
        // for the smallest t. No closed-form solution for general m, so we just
        // bisect-scan numerically.
        const targetF = Math.min(yMax, (this.openingWidth / this.bowWidth) * yMax);
        this.cuspGap  = WagonBow._solveT(targetF, this.cuspSharpness);

        // After snipping, the curve's endpoint sits at primitive x = scaleX·cos(t*).
        // Once we apply render()'s translate(-scaleX) + rotate, that endpoint lands
        // at wagon Z = scaleX·(cos(t*) - 1), which is negative (above bed top).
        // To make it land exactly on the bed (Z=0), shift down by the same amount.
        this.sinkOffset = this.scaleX * (1 - Math.cos(this.cuspGap)) + this.extraSink;

        // Texture tiling: estimate the rib's arc length and pick a u-repeat that gives
        // roughly square texels, in line with the density convention used elsewhere.
        const arcLen   = WagonBow._arcLength(this.scaleX, this.scaleY, this.cuspSharpness, 200);
        const tubeCirc = 2 * Math.PI * this.tubeRadius;
        const uRepeat = Math.max(1, Math.round(density * arcLen));
        const vRepeat = Math.max(1, Math.round(density * tubeCirc));

        this.teardrop = new MyTeardrop(
            scene, this.scaleX, this.scaleY, this.cuspSharpness, this.tubeRadius,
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

    // Find the biggest |sin(t)·sin^m(t/2)| over t in [0, π], by brute-force sampling.
    // We use it to normalize scaleY so the user-facing bowWidth maps directly to the
    // curve's actual max width.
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
    // f rises from 0 up to yMax monotonically on (0, t_peak), so we just scan from
    // t=0 forward and stop at the first crossing, refining with linear interpolation.
    static _solveT(target, m) {
        if (target <= 0) return 0;
        let prevT = 0, prevF = 0;
        for (let i = 1; i <= 1000; i++) {
            const t = Math.PI * i / 1000;
            const f = Math.sin(t) * Math.pow(Math.sin(t / 2), m);
            if (f >= target && prevF < target) {
                // Linear interpolate between the bracketing samples to find where f=target.
                const frac = (target - prevF) / (f - prevF);
                return prevT + (t - prevT) * frac;
            }
            prevT = t; prevF = f;
        }
        return 0;
    }

    // Rough arc length of the full closed curve by summing Euclidean distances
    // between N sample points. Only used to size the texture u-repeat.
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
     * The render transform reads bottom-up (the last scene call gets applied
     * to vertices FIRST). Walking through:
     *
     *   1. translate(-scaleX, 0, 0)
     *      Slides the cusp from primitive (scaleX, 0, 0) over to the origin.
     *
     *   2. rotate(-π/2, Y)
     *      Spins the primitive's axes so:
     *        primitive +X  becomes  wagon +Z (the long axis goes vertical),
     *        primitive +Z  becomes  wagon -X (the tube's thickness now runs forward/back).
     *
     *   3. translate(0, 0, sinkOffset)
     *      Drops the snipped endpoints down to Z=0 so they land on the bed top.
     *
     * WagonView then translates each bow to (X_i, 0, bedTopZ) to slot it into
     * its position along the bed.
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
