import { CGFappearance } from '../../../lib/CGF.js';
import { MyRing } from '../primitives/MyRing.js';
import { MyCylinder } from '../primitives/MyCylinder.js';

export class WheelTire {
    constructor(scene, config) {
        const innerRadius = config.outerRadius   ?? 1.0;
        const thickness   = config.tireThickness ?? 0.05;
        this.outerRadius  = innerRadius + thickness;
        this.width        = config.tireWidth ?? (config.ringWidth ?? 0.15);

        const slices = config.rimSlices ?? 32;
        this.side  = new MyRing(scene, innerRadius, this.outerRadius, slices);
        this.outer = new MyCylinder(scene, this.outerRadius, slices);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.12, 0.12, 0.13, 1);
        this.material.setDiffuse(0.30, 0.30, 0.33, 1);
        this.material.setSpecular(0.7, 0.7, 0.75, 1);
        this.material.setShininess(60);
    }

    render(scene) {
        this.material.apply();
        const halfW = this.width / 2;

        scene.pushMatrix();
        scene.translate(0, halfW, 0);
        this.side.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -halfW, 0);
        scene.rotate(Math.PI, 1, 0, 0);
        this.side.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, -halfW, 0);
        scene.scale(1, this.width, 1);
        this.outer.display();
        scene.popMatrix();
    }
}
