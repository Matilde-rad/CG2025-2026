import { CGFappearance, CGFobject } from '../../../lib/CGF.js';
import { MyCube } from '../primitives/MyCube.js';

class GableTriangle extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.417, 0, 0,  // bottom left 
             0.417, 0, 0,  // bottom right
             0,      0.4275, 0,  // top center 
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
        ];

        this.texCoords = [
            0, 1,
            1, 1,
            0.5, 0,
        ];

        this.indices = [
            0, 1, 2,  // front face
            2, 1, 0,  // back face
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

export class BarnView {
    constructor(scene, config) {
        this.width = config?.width ?? 8;
        this.height = config?.height ?? 5;
        this.depth = config?.depth ?? 12;
        this.body = new MyCube(scene);
        this.roofPlane = new MyCube(scene);
        this.gable = new GableTriangle(scene);

        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.35, 0.10, 0.08, 1);
        this.material.setDiffuse(0.65, 0.18, 0.15, 1);
        this.material.setSpecular(0.2, 0.1, 0.1, 1);
        this.material.setShininess(10);

        if (config?.texture) {
            this.material.loadTexture(config.texture);
            this.material.setTextureWrap('REPEAT', 'REPEAT');
        }

        // Wood plank material for roof
        this.roofMaterial = new CGFappearance(scene);
        this.roofMaterial.setAmbient(0.4, 0.35, 0.3, 1);
        this.roofMaterial.setDiffuse(0.6, 0.5, 0.45, 1);
        this.roofMaterial.setSpecular(0.2, 0.2, 0.2, 1);
        this.roofMaterial.setShininess(10);

        if (config?.roofTexture) {
            this.roofMaterial.loadTexture(config.roofTexture);
            this.roofMaterial.setTextureWrap('REPEAT', 'REPEAT');
        }

        // Roof dimensions
        this.roofAngle = config?.roofAngle ?? 30; // degrees
        this.roofThickness = 0.3;
    }

    render(barn, scene) {
        // Render barn body
        this.material.apply();
        scene.pushMatrix();
        scene.scale(this.width, this.height, this.depth);
        this.body.display();
        scene.popMatrix();

        // Render roof 
        const roofAngleRad = this.roofAngle * Math.PI / 180;
        const roofOverhang = 3; 
        const roofWidth = (this.width / 2 + roofOverhang) / Math.cos(roofAngleRad);

        // Position roof above the barn
        const roofYOffset = this.height / 2 + 12;

        this.roofMaterial.apply();

        // Left roof plane 
        scene.pushMatrix();
        scene.translate(-(this.width / 2 + roofOverhang) / 2, roofYOffset, 0);
        scene.rotate(roofAngleRad, 0, 0, 1);
        scene.scale(roofWidth, this.roofThickness, this.depth);
        this.roofPlane.display();
        scene.popMatrix();

        // Right roof plane 
        scene.pushMatrix();
        scene.translate((this.width / 2 + roofOverhang) / 2, roofYOffset, 0);
        scene.rotate(-roofAngleRad, 0, 0, 1);
        scene.scale(roofWidth, this.roofThickness, this.depth);
        this.roofPlane.display();
        scene.popMatrix();

        // Render gable ends
        this.material.apply();

        // Front gable
        scene.pushMatrix();
        scene.translate(0, 18, this.depth / 2);
        scene.scale(30, 20, 1);
        this.gable.display();
        scene.popMatrix();

        // Back gable
        scene.pushMatrix();
        scene.translate(0, 18, -this.depth / 2);
        scene.rotate(Math.PI, 0, 1, 0);
        scene.scale(30, 20, 1);
        this.gable.display();
        scene.popMatrix();
    }
}
