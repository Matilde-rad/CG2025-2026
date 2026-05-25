import { CGFinterface, dat } from '../lib/CGF.js';

export class MyInterface extends CGFinterface {
    constructor() { super(); }

    init(application) {
        super.init(application);
        this.gui = new dat.GUI();
        const ds = this.scene.displayState;

        this.gui.add(this.scene, 'displayAxis').name('Display Axis');

        const status = this.gui.addFolder('Status');
        status.add(ds, 'score').listen().name('Score (s)');
        status.add(ds, 'hp', 0, 100).step(1).listen().name('HP');
        status.add(ds, 'lastDamage',  0, 15).step(0.1).listen().name('Damage flash');
        status.add(ds, 'lastRestore', 0, 50).step(0.1).listen().name('Restore flash');
        status.add(ds, 'carrying', 0, 20).step(1).listen().name('Carrying');
        status.add(ds, 'balesDelivered').listen().name('Delivered');
        status.add(ds, 'phase').listen().name('Phase');
        status.add(ds, 'restart').name('Restart');
        status.open();

        return true;
    }
}
