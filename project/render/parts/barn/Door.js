import { CGFappearance } from '../../../../lib/CGF.js';
import { MyCube } from '../../primitives/MyCube.js';
import { Frame } from './Frame.js';

export class Door {
    constructor(scene, config) {
        this.cube = new MyCube(scene);

        this.width = config.width;
        this.height = config.height;
        this.depth = config.depth;
        this.yOffset = config.yOffset;
        this.frameThickness = config.frameThickness;
        this.xBeamWidth = config.xBeamWidth;
        this.barnDepth = config.barnDepth;

        this.frame = new Frame(scene, {
            innerWidth: this.width,
            innerHeight: this.height,
            thickness: this.frameThickness,
            depth: 0.3
        });

        this.doorMaterial = new CGFappearance(scene);
        this.doorMaterial.setAmbient(0.35, 0.10, 0.08, 1);
        this.doorMaterial.setDiffuse(0.65, 0.18, 0.15, 1);
        this.doorMaterial.setSpecular(0.2, 0.1, 0.1, 1);
        this.doorMaterial.setShininess(10);

        if (config.texture) {
            this.doorMaterial.loadTexture(config.texture);
            this.doorMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        this.whiteMaterial = new CGFappearance(scene);
        this.whiteMaterial.setAmbient(0.8, 0.8, 0.8, 1);
        this.whiteMaterial.setDiffuse(0.95, 0.95, 0.95, 1);
        this.whiteMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.whiteMaterial.setShininess(20);
    }

    render(scene) {
        this.doorMaterial.apply();
        scene.pushMatrix();
        scene.translate(0, this.yOffset + 1, this.barnDepth / 2 + this.depth / 2);
        scene.scale(this.width, this.height, this.depth);
        this.cube.display();
        scene.popMatrix();

        const doorZ = this.barnDepth / 2 + this.depth + 0.05;
        const bw = this.xBeamWidth;
        const halfHeight = this.height / 2;

        this.whiteMaterial.apply();

        scene.pushMatrix();
        scene.translate(0, this.yOffset + 0.4, doorZ);
        scene.rotate(Math.PI / 2, 0, 1, 0);
        this.frame.render(scene);
        scene.popMatrix();

        const diagonalLength = Math.sqrt(this.width * this.width + this.height * this.height);
        const diagonalAngle = Math.atan2(this.height, this.width);

        scene.pushMatrix();
        scene.translate(0, this.yOffset + 1 + halfHeight, doorZ);
        scene.rotate(diagonalAngle, 0, 0, 1);
        scene.scale(diagonalLength, bw, bw);
        this.cube.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, this.yOffset + 1 + halfHeight, doorZ);
        scene.rotate(-diagonalAngle, 0, 0, 1);
        scene.scale(diagonalLength, bw, bw);
        this.cube.display();
        scene.popMatrix();
    }
}
