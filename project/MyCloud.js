import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MySphere } from './MySphere.js';

/**
 * MyCloud
 * @constructor
 * @param scene - Reference to MyScene object
 * @param iterations - Number of iterations for cloud generation (like L-System)
 */
export class MyCloud extends CGFobject {
    constructor(scene, iterations = 2) {
        super(scene);
        this.iterations = iterations;
        this.sphere = new MySphere(scene, 16, 16);

        // Cloud appearance (white/light gray)
        this.cloudAppearance = new CGFappearance(scene);
        this.cloudAppearance.setAmbient(0.9, 0.9, 0.95, 1.0);
        this.cloudAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.cloudAppearance.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.cloudAppearance.setShininess(10.0);

        // Initialize cloud
        this.init();
    }

    // Initialize/regenerate cloud (like in example6)
    init() {
        this.generateCloudPuffs();
    }

    generateCloudPuffs() {
        this.puffs = [];

        // Start with main central puff
        this.puffs.push({
            x: 0,
            y: 0,
            z: 0,
            scale: 1.5,
            generation: 0
        });

        // Iteratively add children puffs (like L-System iterations)
        for (let iter = 0; iter < this.iterations; iter++) {
            const currentPuffs = [...this.puffs]; // Copy current puffs

            for (let parent of currentPuffs) {
                if (parent.generation === iter) {
                    // Each puff spawns 2-4 children
                    const numChildren = Math.floor(2 + Math.random() * 3);

                    for (let i = 0; i < numChildren; i++) {
                        // Random position around parent
                        const theta = Math.random() * Math.PI * 2;
                        const phi = Math.random() * Math.PI;
                        const distance = 0.8 + Math.random() * 0.6;

                        const offsetX = distance * Math.sin(phi) * Math.cos(theta);
                        const offsetY = distance * Math.sin(phi) * Math.sin(theta) * 0.5;
                        const offsetZ = distance * Math.cos(phi);

                        // Child scale reduces with each generation
                        const scaleFactor = 0.65 + Math.random() * 0.2;

                        this.puffs.push({
                            x: parent.x + offsetX * parent.scale,
                            y: parent.y + offsetY * parent.scale,
                            z: parent.z + offsetZ * parent.scale,
                            scale: parent.scale * scaleFactor,
                            generation: iter + 1
                        });
                    }
                }
            }
        }
    }

    display() {
        this.cloudAppearance.apply();

        // Draw all cloud puffs
        for (let puff of this.puffs) {
            this.scene.pushMatrix();
            this.scene.translate(puff.x, puff.y, puff.z);
            this.scene.scale(puff.scale, puff.scale, puff.scale);
            this.sphere.display();
            this.scene.popMatrix();
        }
    }

}
