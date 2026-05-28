import { CGFappearance } from '../../../../lib/CGF.js';
import { MyRing } from '../../primitives/MyRing.js';
import { MyCylinder } from '../../primitives/MyCylinder.js';

export class WheelRim {
    constructor(scene, config) {
        this.innerRadius = config.innerRadius ?? 0.85;
        this.outerRadius = config.outerRadius ?? 1.0;
        this.width       = config.ringWidth   ?? 0.15;

        const slices  = config.rimSlices ?? 32;
        const density = config.textureDensity ?? 1;
        const avgR    = (this.innerRadius + this.outerRadius) / 2;
        const uCap    = Math.max(1, Math.round(density * 2 * Math.PI * avgR));
        const vCap    = Math.max(1, density * (this.outerRadius - this.innerRadius));
        const uOuter  = Math.max(1, Math.round(density * 2 * Math.PI * this.outerRadius));
        const uInner  = Math.max(1, Math.round(density * 2 * Math.PI * this.innerRadius));
        const vBand   = Math.max(1, density * this.width);

        this.cap   = new MyRing(scene, this.innerRadius, this.outerRadius, slices, undefined, uCap, vCap);
        this.outer = new MyCylinder(scene, this.outerRadius, slices, false, uOuter, vBand);
        this.inner = new MyCylinder(scene, this.innerRadius, slices, true,  uInner, vBand);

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
