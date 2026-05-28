import { CGFappearance } from '../../../lib/CGF.js';
import { MyCube } from '../primitives/MyCube.js';
import { MyBarnRoofPrism } from '../parts/barn/RoofPrism.js';
import { Door } from '../parts/barn/Door.js';
import { Window } from '../parts/barn/Window.js';

export class BarnView {
    constructor(scene, config) {
        this.width = config?.width ?? 8;
        this.height = config?.height ?? 5;
        this.depth = config?.depth ?? 12;
        this.body = new MyCube(scene);
        this.roof = new MyBarnRoofPrism(scene);

        const doorCfg = config?.door ?? {};
        this.door = new Door(scene, {
            width: doorCfg.width ?? 8,
            height: doorCfg.height ?? 12,
            depth: doorCfg.depth ?? 0.3,
            yOffset: doorCfg.yOffset ?? -3,
            frameThickness: doorCfg.frameThickness ?? 0.6,
            xBeamWidth: doorCfg.xBeamWidth ?? 0.8,
            barnDepth: this.depth,
            texture: config?.texture
        });

        const windowCfg = config?.window ?? {};
        this.windowWidth = windowCfg.width ?? 6;
        this.windowHeight = windowCfg.height ?? 6;
        this.windowDepth = windowCfg.depth ?? 0.2;
        this.windowYOffset = windowCfg.yOffset ?? 3;

        this.window = new Window(scene, {
            width: this.windowWidth,
            height: this.windowHeight,
            depth: this.windowDepth,
            frameThickness: windowCfg.frameThickness ?? 0.4,
            glassTexture: windowCfg.glassTexture
        });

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

        this.door.render(scene);

        scene.pushMatrix();
        scene.translate(-this.width / 2 - this.windowDepth / 2, 0, 0);
        this.window.render(scene, this.windowYOffset, Math.PI, 'left');
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(this.width / 2 + this.windowDepth / 2, 0, 0);
        this.window.render(scene, this.windowYOffset, 0, 'right');
        scene.popMatrix();
    }
}
