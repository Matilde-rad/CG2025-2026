import { CGFtexture, CGFshader } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class RockView {
    constructor(scene, config) {
        this.scene = scene;
        this.mesh = new MySphere(scene, 16, 16);
        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this.textures = config.texturePaths.map(path => new CGFtexture(scene, path));
    }

    startRender(scene) {
        scene.setActiveShader(this.shader);
    }

    render(rock, scene) {
        const texture = this.textures[rock.textureIndex % this.textures.length];
        texture.bind(0);
        this.shader.setUniformsValues({ uSampler: 0 });

        scene.pushMatrix();
        scene.rotate(rock.rotation, 0, 1, 0);
        scene.scale(rock.scale.x, rock.scale.y, rock.scale.z);
        this.mesh.display();
        scene.popMatrix();
    }

    stopRender(scene) {
        scene.setActiveShader(scene.defaultShader);
    }
}
