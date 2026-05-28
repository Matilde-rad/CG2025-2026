import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../primitives/MyCube.js';
import { MyBarnRoofPrism } from '../primitives/RoofPrism.js';

export class BarnView {
    constructor(scene, config) {
        this.width = config?.width ?? 8;
        this.height = config?.height ?? 5;
        this.depth = config?.depth ?? 12;
        this.body = new MyCube(scene);
        this.roof = new MyBarnRoofPrism(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.35, 0.10, 0.08, 1);
        this.material.setDiffuse(0.65, 0.18, 0.15, 1);
        this.material.setSpecular(0.2, 0.1, 0.1, 1);
        this.material.setShininess(10);

        if (config?.texture) {
            this.material.loadTexture(config.texture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }

        // Wood plank material for roof - even brighter gray
        this.roofMaterial = new CGFappearance(scene);
        this.roofMaterial.setAmbient(0.7, 0.7, 0.7, 1);
        this.roofMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.roofMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.roofMaterial.setShininess(10);

        if (config?.roofTexture) {
            this.roofMaterial.loadTexture(config.roofTexture);
            this.roofMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        // Roof dimensions (width and depth scale factors)
        this.roofWidthScale = config?.roofWidthScale ?? 1.2; // slightly wider than barn body
        this.roofHeightScale = config?.roofHeightScale ?? 0.8; // roof height relative to body
        this.roofZOffset = config?.roofZOffset ?? -17.5;
    }

    render(barn, scene) {
        // Render barn body
        this.material.apply();
        scene.pushMatrix();
        scene.scale(this.width, this.height, this.depth);
        this.body.display();
        scene.popMatrix();

        // Render gambrel roof as a prism
        this.roofMaterial.apply();
        scene.pushMatrix();
        // Position on top of barn body - roof bottom should be at top of barn
        scene.translate(0, this.height, this.roofZOffset);
        // Scale: width in X, height in Y, depth in Z
        scene.scale(this.width * this.roofWidthScale, this.height * this.roofHeightScale, this.depth);
        this.roof.display();
        scene.popMatrix();

    }
}
