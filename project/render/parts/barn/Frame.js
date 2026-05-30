import { MyCube } from '../../primitives/MyCube.js';

export class Frame {
    constructor(scene, config) {
        this.cube = new MyCube(scene);

        this.innerWidth = config.innerWidth;
        this.innerHeight = config.innerHeight;
        this.thickness = config.thickness ?? 0.5;
        this.depth = config.depth ?? 0.3;
    }

    render(scene) {
        scene.pushMatrix();
        scene.translate(0, this.innerHeight  + this.thickness, 0);
        scene.scale(this.depth, this.thickness, this.innerWidth + 2 * this.thickness);
        this.cube.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, - this.thickness / 2, 0);
        scene.scale(this.depth, this.thickness, this.innerWidth + 2 * this.thickness);
        this.cube.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, 0, -this.innerWidth / 2 - this.thickness / 2);
        scene.scale(this.depth, this.innerHeight + 2 * this.thickness, this.thickness);
        this.cube.display();
        scene.popMatrix();

        scene.pushMatrix();
        scene.translate(0, 0, this.innerWidth / 2 + this.thickness / 2);
        scene.scale(this.depth, this.innerHeight + 2 * this.thickness, this.thickness);
        this.cube.display();
        scene.popMatrix();
    }
}
