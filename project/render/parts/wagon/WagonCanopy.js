import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCanopy } from '../../primitives/MyCanopy.js';

/**
 * The canvas top stretched between the front and back bows. The cross-section is
 * lifted directly from a WagonBow instance so the canvas matches the bow shape.
 *
 *  front is open (-X), back is closed (+X).
 */
export class WagonCanopy {
    constructor(scene, config, bow) {
        this.length = config.length ?? 12.0;
        const lengthSlices = config.lengthSlices ?? 16;
        const curveSlices  = config.curveSlices  ?? 64;
        const capBack  = config.capBack  ?? true;
        const capFront = config.capFront ?? false;

        // Texture density: u along length, v around cross-section (approximated by curve arc length).
        const density = config.textureDensity ?? 1;
        const arcLen  = WagonCanopy._arcLength(bow.scaleX, bow.scaleY, bow.cuspSharpness, bow.cuspGap, 200);
        const uRepeat = Math.max(1, Math.round(density * this.length));
        const vRepeat = Math.max(1, Math.round(density * arcLen));

        this.canopy = new MyCanopy(
            scene,
            bow.scaleX, bow.scaleY, bow.cuspSharpness, bow.cuspGap,
            this.length, lengthSlices, curveSlices,
            capBack, capFront,
            uRepeat, vRepeat,
        );

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.6, 0.55, 0.45, 1);
        this.material.setDiffuse(0.95, 0.9, 0.8, 1);
        this.material.setSpecular(0.05, 0.05, 0.05, 1);
        this.material.setShininess(4);
        if (config.texture) {
            this.material.loadTexture(config.texture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    // Arc length of the open curve from t=cuspGap to t=2π-cuspGap, in primitive units.
    // Used for texture tiling on the v axis.
    static _arcLength(scaleX, scaleY, m, cuspGap, N) {
        const tStart = cuspGap;
        const tEnd = 2 * Math.PI - cuspGap;
        let len = 0;
        let prevY = scaleY * Math.sin(tStart) * Math.pow(Math.sin(tStart / 2), m);
        let prevZ = scaleX * (Math.cos(tStart) - 1);
        for (let i = 1; i <= N; i++) {
            const t = tStart + (tEnd - tStart) * (i / N);
            const y = scaleY * Math.sin(t) * Math.pow(Math.sin(t / 2), m);
            const z = scaleX * (Math.cos(t) - 1);
            const dy = y - prevY, dz = z - prevZ;
            len += Math.sqrt(dy * dy + dz * dz);
            prevY = y; prevZ = z;
        }
        return len;
    }

    render(scene) {
        this.material.apply();
        // Canvas is a thin sheet; turn off backface culling so both sides show.
        const gl = scene.gl;
        gl.disable(gl.CULL_FACE);
        this.canopy.display();
        gl.enable(gl.CULL_FACE);
    }
}
