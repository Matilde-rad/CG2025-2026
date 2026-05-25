import { CGFappearance } from '../../../lib/CGF.js';
import { MyRing } from '../primitives/MyRing.js';
import { MyCylinder } from '../primitives/MyCylinder.js';

export class WheelRim {
    constructor(scene, config) {
        this.innerRadius = config.innerRadius ?? 0.85;
        this.outerRadius = config.outerRadius ?? 1.0;
        this.width       = config.ringWidth   ?? 0.15;

        const slices = config.rimSlices ?? 32;
        this.cap   = new MyRing(scene, this.innerRadius, this.outerRadius, slices);
        this.outer = new MyCylinder(scene, this.outerRadius, slices);
        this.inner = new MyCylinder(scene, this.innerRadius, slices, true);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.25, 0.15, 0.08, 1);
        this.material.setDiffuse(0.55, 0.35, 0.18, 1);
        this.material.setSpecular(0.1, 0.08, 0.05, 1);
        this.material.setShininess(8);
    }

    render(scene) {
        this.material.apply();
        const halfW = this.width / 2;

        scene.pushMatrix();
        scene.translate(0, halfW, 0);
        this.cap.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -halfW, 0);
        scene.rotate(Math.PI, 1, 0, 0);
        this.cap.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -halfW, 0);
        scene.scale(1, this.width, 1);
        this.outer.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -halfW, 0);
        scene.scale(1, this.width, 1);
        this.inner.display();
        scene.popMatrix();
    }
}
