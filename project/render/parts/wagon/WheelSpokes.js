import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';

export class WheelSpokes {
    constructor(scene, config) {
        this.count       = config.spokeCount  ?? 8;
        this.radius      = config.spokeRadius ?? 0.04;
        this.startRadius = config.hubRadius   ?? 0.18;
        this.length      = (config.outerRadius ?? 1.0) - this.startRadius;

        const density = config.textureDensity ?? 3;
        const uSpoke = Math.max(1, Math.round(density * 2 * Math.PI * this.radius));
        const vSpoke = Math.max(1, density * this.length);
        this.mesh = new MyCylinder(scene, 1, config.spokeSlices ?? 8, false, uSpoke, vSpoke);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.4, 0.4, 0.4, 1);
        this.material.setDiffuse(0.9, 0.9, 0.9, 1);
        this.material.setSpecular(0.1, 0.08, 0.05, 1);
        this.material.setShininess(8);
        if (config.woodTexture) {
            this.material.loadTexture(config.woodTexture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    render(scene) {
        this.material.apply();
        for (let i = 0; i < this.count; i++) {
            const angle = (i / this.count) * 2 * Math.PI;
            scene.pushMatrix();
            scene.rotate(angle, 0, 1, 0);
            scene.translate(this.startRadius, 0, 0);
            scene.rotate(-Math.PI / 2, 0, 0, 1);
            scene.scale(this.radius, this.length, this.radius);
            this.mesh.display();
            scene.popMatrix();
        }
    }
}
