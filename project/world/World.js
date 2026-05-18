import { Wagon } from './Wagon.js';
import { Flower } from './Flower.js';
import { Terrain } from './Terrain.js';
import { RunState } from './RunState.js';

export class World {
    static fromLayout(config, layout) {
        const w = new World();
        w.wagon = new Wagon();
        w.flowers = layout.flowers.map(f => new Flower(f));
        w.terrain = new Terrain(config.terrain);
        w.runState = new RunState();
        return w;
    }
}
