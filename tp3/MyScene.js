import { CGFscene, CGFcamera, CGFaxis, CGFappearance } from "../lib/CGF.js";
import { MyPyramid } from "./MyPyramid.js";
import { MyCone } from "./MyCone.js";
import { MyPlane } from "./MyPlane.js";
import { MyTangram } from "./MyTangram.js";
import { MyUnitCube } from "./MyUnitCube.js";
import { MyPrism } from "./MyPrism.js";
import { MyCylinder } from "./MyCylinder.js";
/**
* MyScene
* @constructor
*/
export class MyScene extends CGFscene {
    constructor() {
        super();
    }

    init(application) {
        super.init(application);
        this.initCameras();
        this.initLights();
        this.initMaterials();

        // Background color
        this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);

        // Initialize scene objects
        this.axis = new CGFaxis(this);
        this.plane = new MyPlane(this, 5);
        this.cone = new MyCone(this, 3, 1);
        this.pyramid = new MyPyramid(this, 3, 1);
        this.tangram = new MyTangram(this);
        this.unitCube = new MyUnitCube(this);
        this.prism = new MyPrism(this, 8, 20);
        this.cylinder = new MyCylinder(this, 8, 20);

        // Lista de objetos da interface
        this.objects = [
            this.plane,
            this.pyramid,
            this.cone,
            this.tangram,
            this.unitCube,
            this.prism,
            this.cylinder
        ];

        // Labels and IDs for object selection on MyInterface
        this.objectIDs = {
            'Plane': 0,
            'Pyramid': 1,
            'Cone': 2,
            'Tangram': 3,
            'Unit Cube': 4,
            'Prism': 5,
            'Cylinder': 6
        };

        // Other variables connected to MyInterface
        this.selectedObject = 0;
        this.selectedMaterial = 0;
        this.displayAxis = true;
        this.displayNormals = false;
        this.objectComplexity = 0.5;
        this.scaleFactor = 2.0;
        this.light0Intensity = 1.0;
        this.light1Intensity = 1.0;
    }

    initLights() {
        this.setGlobalAmbientLight(0.3, 0.3, 0.3, 1.0);

        this.lights[0].setPosition(2.0, 2.0, -1.0, 1.0);
        this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.lights[0].setSpecular(1.0, 1.0, 1.0, 1.0);
        this.lights[0].disable();
        this.lights[0].setVisible(true);
        this.lights[0].update();

        this.lights[1].setPosition(0.0, -1.0, 2.0, 1.0);
        this.lights[1].setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.lights[1].setSpecular(1.0, 1.0, 0.0, 1.0);
        this.lights[1].disable();
        this.lights[1].setVisible(true);
        this.lights[1].update();
    }

    initCameras() {
        this.camera = new CGFcamera(
            0.4,
            0.1,
            500,
            vec3.fromValues(10, 10, 10),
            vec3.fromValues(0, 0, 0)
        );
    }

    hexToRgbA(hex) {
        let ret;

        if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)) {
            ret = [
                parseInt(hex.substring(1, 3), 16) / 255.0,
                parseInt(hex.substring(3, 5), 16) / 255.0,
                parseInt(hex.substring(5, 7), 16) / 255.0,
                1.0
            ];
        }
        else {
            ret = [
                hex[0] / 255.0,
                hex[1] / 255.0,
                hex[2] / 255.0,
                1.0
            ];
        }

        return ret;
    }

    updateCustomMaterial() {
        this.customMaterial.setAmbient(...this.hexToRgbA(this.customMaterialValues['Ambient']));
        this.customMaterial.setDiffuse(...this.hexToRgbA(this.customMaterialValues['Diffuse']));
        this.customMaterial.setSpecular(...this.hexToRgbA(this.customMaterialValues['Specular']));
        this.customMaterial.setShininess(this.customMaterialValues['Shininess']);
    }

    updateLightIntensity(lightIndex) {
        if (lightIndex === 0) {
            this.lights[0].setDiffuse(this.light0Intensity, this.light0Intensity, this.light0Intensity, 1.0);
            this.lights[0].setSpecular(this.light0Intensity, this.light0Intensity, this.light0Intensity, 1.0);
            this.lights[0].update();
        }
        else if (lightIndex === 1) {
            this.lights[1].setDiffuse(this.light1Intensity, this.light1Intensity, this.light1Intensity, 1.0);
            this.lights[1].setSpecular(this.light1Intensity, this.light1Intensity, this.light1Intensity, 1.0);
            this.lights[1].update();
        }
    }

    updateObjectComplexity() {
        const obj = this.objects[this.selectedObject];

        if (obj && typeof obj.updateBuffers === 'function') {
            obj.updateBuffers(this.objectComplexity);
        }
    }

    initMaterials() {
        // Red Ambient (no diffuse, no specular)
        this.material1 = new CGFappearance(this);
        this.material1.setAmbient(1, 0, 0, 1.0);
        this.material1.setDiffuse(0, 0, 0, 1.0);
        this.material1.setSpecular(0, 0, 0, 1.0);
        this.material1.setShininess(10.0);

        // Red Diffuse (no ambient, no specular)
        this.material2 = new CGFappearance(this);
        this.material2.setAmbient(0.0, 0.0, 0.0, 1.0);
        this.material2.setDiffuse(1, 0, 0, 1.0);
        this.material2.setSpecular(0, 0, 0, 1.0);
        this.material2.setShininess(10.0);

        // Red Specular (no ambient, no diffuse)
        this.material3 = new CGFappearance(this);
        this.material3.setAmbient(0, 0, 0, 1.0);
        this.material3.setDiffuse(0, 0, 0, 1.0);
        this.material3.setSpecular(1, 0, 0, 1.0);
        this.material3.setShininess(10.0);

        // Wood material (brown tones, low specular)
        this.woodMaterial = new CGFappearance(this);
        this.woodMaterial.setAmbient(0.4, 0.25, 0.1, 1.0);
        this.woodMaterial.setDiffuse(0.55, 0.35, 0.15, 1.0);
        this.woodMaterial.setSpecular(0.1, 0.08, 0.05, 1.0);
        this.woodMaterial.setShininess(5.0);

        // Custom material
        this.customMaterialValues = {
            'Ambient': '#0000ff',
            'Diffuse': '#ff0000',
            'Specular': '#000000',
            'Shininess': 10
        };

        this.customMaterial = new CGFappearance(this);
        this.updateCustomMaterial();

        this.materials = [
            this.material1,
            this.material2,
            this.material3,
            this.woodMaterial,
            this.customMaterial
        ];

        this.materialIDs = {
            'Red Ambient': 0,
            'Red Diffuse': 1,
            'Red Specular': 2,
            'Wood': 3,
            'Custom': 4
        };
    }
    
    display() {
        // Background, camera and axis setup
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();
        
        this.lights[0].update();
        this.lights[1].update();

        // Draw axis
        if (this.displayAxis)
            this.axis.display();

        // Apply selected material
        this.materials[this.selectedMaterial].apply();

        this.pushMatrix();
        this.scale(this.scaleFactor, this.scaleFactor, this.scaleFactor);

        const obj = this.objects[this.selectedObject];

        if (obj) {
            if (this.displayNormals)
                obj.enableNormalViz();
            else
                obj.disableNormalViz();

            if (this.selectedObject === 5) {
                this.pushMatrix();
                this.scale(0.5, 0.5, 1.5);
                obj.display();
                this.popMatrix();
            }
            else {
                obj.display();
            }
        }

        this.popMatrix();
    }
}