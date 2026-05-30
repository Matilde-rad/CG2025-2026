import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';

export class WagonBed {
    constructor(scene, config) {
        this.length  = config.length  ?? 8.0;
        this.width   = config.width   ?? 3.5;
        this.height  = config.height  ?? 1.5;
        this.zOffset = config.zOffset ?? 0.4;

        const d = config.textureDensity ?? 1;
        const L = this.length, W = this.width, H = this.height;
        const tile = v => Math.max(1, Math.round(v));
        // Per-face tile counts: [-Y bottom, +Y top, -X, +X, +Z, -Z] in MyCube space.
        // After rotate(π/2, X) and scale(L,H,W): bottom/top span L×W, ±X span W×H, ±Z span L×H.
        const uRepeat = [L*d, L*d, W*d, W*d, L*d, L*d].map(tile);
        const vRepeat = [W*d, W*d, H*d, H*d, H*d, H*d].map(tile);
        this.cube = new MyCube(scene, uRepeat, vRepeat);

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

    render(scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.translate(0, 0, -this.zOffset);
        scene.rotate(-Math.PI / 2, 1, 0, 0);
        scene.scale(this.length, this.height, this.width);
        this.cube.display();
        scene.popMatrix();
    }
}
