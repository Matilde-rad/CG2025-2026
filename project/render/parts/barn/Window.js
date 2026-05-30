import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { Frame } from './Frame.js';

export class Window {
    constructor(scene, config) {
        this.cube = new MyCube(scene);

        this.width = config.width;
        this.height = config.height;
        this.depth = config.depth;
        this.frameThickness = config.frameThickness;

        this.frame = new Frame(scene, {
            innerWidth: this.width,
            innerHeight: this.height,
            thickness: this.frameThickness,
            depth: 0.3
        });

        this.glassMaterial = new CGFappearance(scene);
        this.glassMaterial.setAmbient(0.6, 0.7, 0.8, 0.6);
        this.glassMaterial.setDiffuse(0.7, 0.8, 0.9, 0.6);
        this.glassMaterial.setSpecular(0.8, 0.8, 0.8, 0.6);
        this.glassMaterial.setShininess(80);

        if (config.glassTexture) {
            this.glassMaterial.loadTexture(config.glassTexture);
            this.glassMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        this.whiteMaterial = new CGFappearance(scene);
        this.whiteMaterial.setAmbient(0.8, 0.8, 0.8, 1);
        this.whiteMaterial.setDiffuse(0.95, 0.95, 0.95, 1);
        this.whiteMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.whiteMaterial.setShininess(20);
    }

    render(scene, yOffset, rotation, side) {
        this.glassMaterial.apply();
        scene.pushMatrix();
        scene.translate(0, yOffset - 0.25, 0);
        scene.scale(this.depth, this.height + 1, this.width);
        this.cube.display();
        scene.popMatrix();

        this.whiteMaterial.apply();
        scene.pushMatrix();
        scene.translate(side === 'right' ? this.depth : -this.depth, yOffset, 0);
        if (rotation) {
            scene.rotate(rotation, 0, 1, 0);
        }
        this.frame.render(scene);
        scene.popMatrix();
    }
}
