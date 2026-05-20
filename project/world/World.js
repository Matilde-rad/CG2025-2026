import { Wagon } from './Wagon.js';
import { Flower } from './Flower.js';
import { FlowerPatch } from './FlowerPatch.js';
import { Rock } from './Rock.js';
import { Terrain } from './Terrain.js';
import { RunState } from './RunState.js';

export class World {
    static fromLayout(config, layout) {
        const w = new World();
        w.wagon = new Wagon();
        w.flowerPatches = layout.flowerPatches.map(p => new FlowerPatch(p));
        w.flowers = w.flowerPatches.flatMap(patch => patch.flowers);
        w.rocks = layout.rocks.map(r => new Rock(r));
        w.terrain = new Terrain(config.terrain);
        w.runState = new RunState();
        return w;
    }
}
