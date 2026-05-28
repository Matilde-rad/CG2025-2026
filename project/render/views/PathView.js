import { CGFshader, CGFtexture } from '../../../lib/CGF.js';
import { MyPathStrip } from '../primitives/MyPathStrip.js';

export class PathView {
    constructor(scene, config, terrainConfig) {
        this.scene = scene;
        this.cfg = config;
        this.meshes = [];

        this.shader = new CGFshader(scene.gl, config.shaderVert, config.shaderFrag);
        this.diffuse = new CGFtexture(scene, config.diffuseTexture);
        this.heightMap = new CGFtexture(scene, terrainConfig.heightmapPath);
        this.uniforms = {
            uSampler: 0,
            heightMap: 1,
            uSize: terrainConfig.size,
            uHeightScale: terrainConfig.heightScale,
            uLift: config.lift,
            uDivs: terrainConfig.divs,
        };
    }

    buildMeshes(paths) {
        const cfg = this.cfg;
        // Tabs past each endpoint hide the V-gap where paths meet at a node.
        const ext = cfg.width / 2;
        this.meshes = paths.map(wps => {
            if (wps.length < 2) return new MyPathStrip(this.scene, wps, cfg.width, cfg.textureDensity);
            const stretched = [...wps];
            const f0 = stretched[0], f1 = stretched[1];
            const fl = Math.hypot(f0.x - f1.x, f0.z - f1.z) || 1;
            stretched.unshift({ x: f0.x + (f0.x - f1.x) / fl * ext, z: f0.z + (f0.z - f1.z) / fl * ext });
            const l1 = stretched[stretched.length - 1], l0 = stretched[stretched.length - 2];
            const ll = Math.hypot(l1.x - l0.x, l1.z - l0.z) || 1;
            stretched.push({ x: l1.x + (l1.x - l0.x) / ll * ext, z: l1.z + (l1.z - l0.z) / ll * ext });
            return new MyPathStrip(this.scene, stretched, cfg.width, cfg.textureDensity);
        });
    }

    render(scene) {
        if (this.meshes.length === 0) return;
        scene.setActiveShader(this.shader);
        this.diffuse.bind(0);
        this.heightMap.bind(1);
        this.shader.setUniformsValues(this.uniforms);
        for (const m of this.meshes) m.display();
        scene.setActiveShader(scene.defaultShader);
    }
}
