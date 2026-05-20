import { Flower } from './Flower.js';

export class FlowerPatch {
    constructor({ center, flowers }) {
        this.center = center;
        this.flowers = flowers.map(f => new Flower(f));
    }
}
