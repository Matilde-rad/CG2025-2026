import { Wagon } from './Wagon.js';
import { Flower } from './Flower.js';
import { FlowerPatch } from './FlowerPatch.js';
import { Rock } from './Rock.js';
import { HayBale } from './HayBale.js';
import { Barn } from './Barn.js';
import { Terrain } from './Terrain.js';
import { RunState } from './RunState.js';

export class World {
    static fromLayout(config, layout) {
        const w = new World();
        w.wagon = new Wagon(layout.wagon);
        w.flowerPatches = layout.flowerPatches.map(p => new FlowerPatch(p));
        w.flowers = w.flowerPatches.flatMap(patch => patch.flowers);
        w.rocks = layout.rocks.map(r => new Rock(r));
        w.bales = layout.bales.map(b => new HayBale(b));
        w.balesById = new Map(w.bales.map(b => [b.id, b]));
        w.barn = new Barn(layout.barn);
        w.terrain = new Terrain(config.terrain);
        w.pathField = layout.pathField;
        w.runState = new RunState();
        return w;
    }
}
