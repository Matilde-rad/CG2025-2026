import { CGFappearance } from '../../../lib/CGF.js';
import { MyCylinder } from '../primitives/MyCylinder.js';

export class WheelSpokes {
    constructor(scene, config) {
        this.count       = config.spokeCount  ?? 8;
        this.radius      = config.spokeRadius ?? 0.04;
        this.startRadius = config.hubRadius   ?? 0.18;
        this.length      = (config.outerRadius ?? 1.0) - this.startRadius;

        this.mesh = new MyCylinder(scene, 1, config.spokeSlices ?? 8);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.25, 0.15, 0.08, 1);
        this.material.setDiffuse(0.55, 0.35, 0.18, 1);
        this.material.setSpecular(0.1, 0.08, 0.05, 1);
        this.material.setShininess(8);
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
