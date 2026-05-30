import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
    constructor() { super(); }

    init(application) {
        super.init(application);
        this.gui = new dat.GUI();
        const ds = this.scene.displayState;

        this.gui.add(this.scene, 'displayAxis').name('Display Axis');
        this.gui.add(ds, 'restart').name('Restart Game');

        
        const sp = this.scene.game.config.environment.sunPosition;
        const sun = { x: sp[0], y: sp[1], z: sp[2] };
        const apply = () => this.scene.setSunPosition(sun.x, sun.y, sun.z);
        const sunFolder = this.gui.addFolder('Sun position');
        sunFolder.add(sun, 'x', -500, 500).step(5).name('X').onChange(apply);
        sunFolder.add(sun, 'y',   10, 500).step(5).name('Y (height)').onChange(apply);
        sunFolder.add(sun, 'z', -500, 500).step(5).name('Z').onChange(apply);
        sunFolder.open();

        // Debug folder — collapsed by default; HUD displays the same info in-world
        const dbg = this.gui.addFolder('Debug / Status');
        dbg.add(ds, 'hp',            0, 100).step(1).listen().name('HP');
        dbg.add(ds, 'score'                ).listen().name('Score (s)');
        dbg.add(ds, 'carrying',      0,  20).step(1).listen().name('Carrying');
        dbg.add(ds, 'balesDelivered'       ).listen().name('Delivered');
        dbg.add(ds, 'lastDamage',    0,  15).step(0.1).listen().name('Last damage');
        dbg.add(ds, 'lastRestore',   0,  50).step(0.1).listen().name('Last restore');
        dbg.add(ds, 'phase'                ).listen().name('Phase');
        // dbg.open() — intentionally closed; HUD is primary display

        return true;
    }
}
