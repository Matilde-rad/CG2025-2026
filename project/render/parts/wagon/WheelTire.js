import { CGFappearance } from '../../../../lib/CGF.js';
import { MyRing } from '../../primitives/MyRing.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';

export class WheelTire {
    constructor(scene, config) {
        const innerRadius = config.outerRadius   ?? 1.0;
        const thickness   = config.tireThickness ?? 0.05;
        this.outerRadius  = innerRadius + thickness;
        this.width        = config.tireWidth ?? (config.ringWidth ?? 0.15);

        const slices  = config.rimSlices ?? 32;
        const density = config.textureDensity ?? 3;
        const avgR    = (innerRadius + this.outerRadius) / 2;
        const uSide   = Math.max(1, Math.round(density * 2 * Math.PI * avgR));
        const vSide   = Math.max(1, density * thickness);
        const uBand   = Math.max(1, Math.round(density * 2 * Math.PI * this.outerRadius));
        const vBand   = Math.max(1, density * this.width);

        this.side  = new MyRing(scene, innerRadius, this.outerRadius, slices, undefined, uSide, vSide);
        this.outer = new MyCylinder(scene, this.outerRadius, slices, false, uBand, vBand);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.4, 0.4, 0.4, 1);
        this.material.setDiffuse(0.9, 0.9, 0.9, 1);
        this.material.setSpecular(0.5, 0.5, 0.5, 1);
        this.material.setShininess(40);
        if (config.metalTexture) {
            this.material.loadTexture(config.metalTexture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }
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
