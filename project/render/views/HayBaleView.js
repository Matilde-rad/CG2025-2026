import { CGFappearance, CGFshader, CGFtexture } from '../../../lib/CGF.js';
import { MyCube } from '../primitives/MyCube.js';

export class HayBaleView {
    constructor(scene, config) {
        this.scene = scene;
        const baseSize = config?.radius ?? 2.0;
        this.width = baseSize * (config?.widthRatio ?? 1.4);
        this.height = baseSize * (config?.heightRatio ?? 1.2);
        this.depth = baseSize * (config?.depthRatio ?? 1.5);
        this.body = new MyCube(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.50, 0.42, 0.18, 1);
        this.material.setDiffuse(0.85, 0.72, 0.30, 1);
        this.material.setSpecular(0.2, 0.18, 0.10, 1);
        this.material.setShininess(8);

        this.material.loadTexture('textures/hay.jpg');
        this.material.setTextureWrap('REPEAT', 'REPEAT');

        this.shader = new CGFshader(scene.gl, 'shaders/haybale.vert', 'shaders/haybale.frag');
        this.texture = new CGFtexture(scene, 'textures/hay.jpg');
    }

    startRender(scene) {
        scene.setActiveShader(this.shader);
    }

    render(bale, scene) {
        this.texture.bind(0);
        this.shader.setUniformsValues({ uSampler: 0 });

        scene.scale(this.width, this.height, this.depth);
        this.body.display();
    }

    stopRender(scene) {
        scene.setActiveShader(scene.defaultShader);
    }
}
