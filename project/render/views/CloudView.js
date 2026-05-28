import { CGFappearance } from '../../../lib/CGF.js';
import { MySphere } from '../primitives/MySphere.js';

export class CloudView {
    constructor(scene, iterations = 2, config = {}) {
        this.iterations = iterations;
        this.sphere = new MySphere(scene, 16, 16);

        this.cloudAppearance = new CGFappearance(scene);
        this.cloudAppearance.setAmbient(0.9, 0.9, 0.95, 1.0);
        this.cloudAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.cloudAppearance.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.cloudAppearance.setShininess(10.0);

        // Cloud generation parameters
        this.scalePower = config?.cloudScalePower ?? 0.75;
        this.offsetScaleMultiplier = config?.cloudOffsetScaleMultiplier ?? 1.2;
        this.puffScaleBase = config?.cloudPuffScaleBase ?? 1.2;
        this.puffScaleVariance = config?.cloudPuffScaleVariance ?? 0.6;
        this.angleRange = config?.cloudAngleRange ?? 60;
        this.distanceBase = config?.cloudDistanceBase ?? 1.5;
        this.distanceVariance = config?.cloudDistanceVariance ?? 1.5;
        this.yOffsetMultiplier = config?.cloudYOffsetMultiplier ?? 0.5;

        this.init();
    }

    init() {
        this.axiom = "C";
        this.scale = Math.pow(this.scalePower, this.iterations - 1);
        this.initGrammar();
        this.initProductions();
        this.iterate();
        this.generatePuffPositions();
    }

    initGrammar() {
        this.grammar = [];
        this.primitives = [];
        this.grammar.push("C"); // C = cloud puff (sphere)
        this.primitives.push(this.sphere);
    }

    initProductions() {
        // Multiple production rules for stochastic variation
        // C -> branching patterns with rotations
        // [, ] = push/pop state; +,- = rotate XZ; /,\ = rotate XY; ^,& = rotate YZ
        this.predecessor = ["C", "C", "C", "C", "C", "C"];
        this.successor = [
            "CC[+C][-C][/C][\\C]",
            "CC[^C][&C][+C][-C]",
            "CCC[+C][-C][/C]",
            "CC[/C][\\C][^C][&C]",
            "CCC[+C][-C]",
            "CC[^C][&C][/C][\\C]"
        ];
    }

    iterate() {
        for (let i = 0; i < this.iterations; i++) {
            let newString = "";

            for (let j = 0; j < this.axiom.length; j++) {
                let productions = [];

                for (let p = 0; p < this.predecessor.length; p++) {
                    if (this.axiom[j] === this.predecessor[p]) {
                        productions.push(p);
                    }
                }

                if (productions.length === 0) {
                    newString += this.axiom[j];
                } else if (productions.length === 1) {
                    newString += this.successor[productions[0]];
                } else {
                    newString += this.successor[productions[Math.floor(Math.random() * productions.length)]];
                }
            }

            this.axiom = newString;
        }
    }

    // Interpret L-System string to generate puff positions
    generatePuffPositions() {
        this.puffs = [];
        const stack = [];
        let currentPos = { x: 0, y: 0, z: 0 };
        let currentDir = { x: 1, y: 0, z: 0 };

        for (let i = 0; i < this.axiom.length; i++) {
            const char = this.axiom[i];

            if (char === 'C') {
                // Draw cloud puff with random offset
                const randomOffset = {
                    x: (Math.random() - 0.5) * this.scale * this.offsetScaleMultiplier,
                    y: (Math.random() - 0.5) * this.scale * this.offsetScaleMultiplier,
                    z: (Math.random() - 0.5) * this.scale * this.offsetScaleMultiplier
                };
                const puffScale = this.scale * (this.puffScaleBase + Math.random() * this.puffScaleVariance);

                this.puffs.push({
                    x: currentPos.x + randomOffset.x,
                    y: currentPos.y + randomOffset.y,
                    z: currentPos.z + randomOffset.z,
                    scale: puffScale
                });

            } else if (char === '[') {
                stack.push({ pos: { ...currentPos }, dir: { ...currentDir } });

            } else if (char === ']') {
                if (stack.length > 0) {
                    const state = stack.pop();
                    currentPos = state.pos;
                    currentDir = state.dir;
                }

            } else {
                // Rotation characters - move in random direction for branching
                const angle = (Math.random() * this.angleRange - this.angleRange / 2) * Math.PI / 180.0;
                const distance = this.scale * (this.distanceBase + Math.random() * this.distanceVariance);

                switch (char) {
                    case '+':
                    case '-':
                        currentPos.x += Math.cos(angle) * distance;
                        currentPos.z += Math.sin(angle) * distance;
                        break;
                    case '/':
                    case '\\':
                        currentPos.x += Math.cos(angle) * distance;
                        currentPos.y += Math.sin(angle) * distance * this.yOffsetMultiplier;
                        break;
                    case '^':
                    case '&':
                        currentPos.y += Math.sin(angle) * distance * this.yOffsetMultiplier;
                        currentPos.z += Math.cos(angle) * distance;
                        break;
                }
            }
        }
    }

    render(scene, t) {
        this.cloudAppearance.apply();
        for (const puff of this.puffs) {
            scene.pushMatrix();
            scene.translate(puff.x, puff.y, puff.z);
            scene.scale(puff.scale, puff.scale, puff.scale);
            this.sphere.display();
            scene.popMatrix();
        }
    }
}
