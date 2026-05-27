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
        const bpos     = layout.barn.position;
        const bheading = layout.barn.headingRad;
        const offset   = layout.barn.deliveryZoneRadius + 4;
        w.wagon = new Wagon({
            position: {
                x: bpos.x + Math.sin(bheading) * offset,
                y: 0,
                z: bpos.z + Math.cos(bheading) * offset,
            },
            headingRad: bheading + Math.PI,
        });
        w.flowerPatches = layout.flowerPatches.map(p => new FlowerPatch(p));
        w.flowers = w.flowerPatches.flatMap(patch => patch.flowers);
        w.rocks = layout.rocks.map(r => new Rock(r));
        w.bales = layout.bales.map(b => new HayBale(b));
        w.balesById = new Map(w.bales.map(b => [b.id, b]));
        w.barn = new Barn(layout.barn);
        w.terrain = new Terrain(config.terrain);
        w.paths = layout.paths ?? [];
        w.runState = new RunState();
        return w;
    }
}
