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
        this.door = new MyCube(scene);

        const doorCfg = config?.door ?? {};
        this.doorWidth = doorCfg.width ?? 8;
        this.doorHeight = doorCfg.height ?? 12;
        this.doorDepth = doorCfg.depth ?? 0.3;
        this.doorYOffset = doorCfg.yOffset ?? -3;
        this.doorFrameThickness = doorCfg.frameThickness ?? 0.6;
        this.doorXBeamWidth = doorCfg.xBeamWidth ?? 0.8;

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.35, 0.10, 0.08, 1);
        this.material.setDiffuse(0.65, 0.18, 0.15, 1);
        this.material.setSpecular(0.2, 0.1, 0.1, 1);
        this.material.setShininess(10);

        if (config?.texture) {
            this.material.loadTexture(config.texture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }

        this.roofMaterial = new CGFappearance(scene);
        this.roofMaterial.setAmbient(0.7, 0.7, 0.7, 1);
        this.roofMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.roofMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.roofMaterial.setShininess(10);

        if (config?.roofTexture) {
            this.roofMaterial.loadTexture(config.roofTexture);
            this.roofMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setAmbient(0.35, 0.10, 0.08, 1);
        this.doorMaterial.setDiffuse(0.65, 0.18, 0.15, 1);
        this.doorMaterial.setSpecular(0.2, 0.1, 0.1, 1);
        this.doorMaterial.setShininess(10);

        if (config?.texture) {
            this.doorMaterial.loadTexture(config.texture);
            this.doorMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        this.whiteMaterial = new CGFappearance(scene);
        this.whiteMaterial.setAmbient(0.8, 0.8, 0.8, 1);
        this.whiteMaterial.setDiffuse(0.95, 0.95, 0.95, 1);
        this.whiteMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.whiteMaterial.setShininess(20);

        this.roofWidthScale = config?.roofWidthScale ?? 1.2;
        this.roofHeightScale = config?.roofHeightScale ?? 0.8;
        this.roofZOffset = config?.roofZOffset ?? -17.5;
    }

    render(barn, scene) {
        this.material.apply();
        scene.pushMatrix();
        scene.scale(this.width, this.height, this.depth);
        this.body.display();
        scene.popMatrix();

        this.roofMaterial.apply();
        scene.pushMatrix();
        scene.translate(0, this.height, this.roofZOffset);
        scene.scale(this.width * this.roofWidthScale, this.height * this.roofHeightScale, this.depth);
        this.roof.display();
        scene.popMatrix();

        this.doorMaterial.apply();
        scene.pushMatrix();
        scene.translate(0, this.doorYOffset, this.depth / 2 + this.doorDepth / 2);
        scene.scale(this.doorWidth, this.doorHeight, this.doorDepth);
        this.door.display();
        scene.popMatrix();

        const doorZ = this.depth / 2 + this.doorDepth + 0.05;
        const ft = this.doorFrameThickness;
        const bw = this.doorXBeamWidth;
        const halfHeight = this.doorHeight / 2;

        this.whiteMaterial.apply();

        scene.pushMatrix();
        scene.translate(0, this.doorYOffset + this.doorHeight / 2.1 + ft / 2 + halfHeight, doorZ);
        scene.scale(this.doorWidth + 2 * ft, ft, ft);
        this.door.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, this.doorYOffset - this.doorHeight / 2.1 - ft / 2 + halfHeight, doorZ);
        scene.scale(this.doorWidth + 2 * ft, ft, ft);
        this.door.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(-this.doorWidth / 2 - ft / 2, this.doorYOffset, doorZ);
        scene.scale(ft, this.doorHeight, ft);
        this.door.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(this.doorWidth / 2 + ft / 2, this.doorYOffset, doorZ);
        scene.scale(ft, this.doorHeight, ft);
        this.door.display();
        scene.popMatrix();

        const diagonalLength = Math.sqrt(this.doorWidth * this.doorWidth + this.doorHeight * this.doorHeight);
        const diagonalAngle = Math.atan2(this.doorHeight, this.doorWidth);

        scene.pushMatrix();
        scene.translate(0, this.doorYOffset + halfHeight, doorZ);
        scene.rotate(diagonalAngle, 0, 0, 1);
        scene.scale(diagonalLength, bw, bw);
        this.door.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, this.doorYOffset + halfHeight, doorZ);
        scene.rotate(-diagonalAngle, 0, 0, 1);
        scene.scale(diagonalLength, bw, bw);
        this.door.display();
        scene.popMatrix();
    }
}
