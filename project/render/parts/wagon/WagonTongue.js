import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';

export class WagonTongue {
    constructor(scene, config) {
        this.length        = config.length        ?? 6.0;
        this.radius        = config.radius        ?? 0.12;
        this.whippleLength = config.whippleLength ?? 1.5;
        this.whippleRadius = config.whippleRadius ?? 0.08;

        const slices  = config.slices ?? 16;
        const density = config.textureDensity ?? 1;
        const uPole = Math.max(1, Math.round(density * 2 * Math.PI * this.radius));
        const vPole = Math.max(1, density * this.length);
        const uWhip = Math.max(1, Math.round(density * 2 * Math.PI * this.whippleRadius));
        const vWhip = Math.max(1, density * this.whippleLength);

        this.pole    = new MyCylinder(scene, this.radius,        slices, false, uPole, vPole);
        this.whipple = new MyCylinder(scene, this.whippleRadius, slices, false, uWhip, vWhip);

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
        scene.rotate(Math.PI / 2, 0, 0, 1);
        scene.scale(1, this.length, 1);
        this.pole.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(-this.length, -this.whippleLength / 2, 0);
        scene.scale(1, this.whippleLength, 1);
        this.whipple.display();
        scene.popMatrix();
    }
}
