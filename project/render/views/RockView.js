import { CGFtexture, CGFshader } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class RockView {
    constructor(scene, config) {
        this.scene = scene;
        this.mesh = new MySphere(scene, 16, 16);
        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this.textures = config.texturePaths.map(path => new CGFtexture(scene, path));
        this.verticalSqueezeRatio = config?.verticalSqueezeRatio ?? 0.7;
    }

    startRender(scene) {
        scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({ uSampler: 0 });
    }

    render(rock, scene) {
        const texture = this.textures[rock.variant % this.textures.length];
        texture.bind(0);

        scene.pushMatrix();
        scene.rotate(rock.rotation, 0, 1, 0);
        scene.scale(rock.radius, rock.radius * this.verticalSqueezeRatio, rock.radius);
        this.mesh.display();
        scene.popMatrix();
    }

    stopRender(scene) {
        scene.setActiveShader(scene.defaultShader);
    }
}
