import {CGFinterface, dat} from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);
        
        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        //Checkbox element in GUI
        this.gui.add(this.scene, 'displayAxis').name('Display Axis');
        this.gui.add(this.scene, 'activeDiamond').name('Diamond');
        this.gui.add(this.scene, 'activeTriangle').name('Triangle');
        this.gui.add(this.scene, 'activeParallelogram').name('Parallelogram');
        this.gui.add(this.scene, 'activeTriangleBig').name('Big Triangle');~
        this.gui.add(this.scene, 'activeTriangleSmall').name('Small Triangle');
        this.gui.add(this.scene, 'activeTangram').name('Tangram');
        this.gui.add(this.scene, 'activeUnitCube').name('Unit Cube');
        //Slider element in GUI
        this.gui.add(this.scene, 'scaleFactor', 0.1, 5).name('Scale Factor');

        return true;
    }
}