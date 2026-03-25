import { CGFappearance, CGFobject } from '../lib/CGF.js';
import { MyDiamond } from './MyDiamond.js';
import { MyParallelogram } from './MyParallelogram.js';
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
  constructor(scene) {
    super(scene);

    // Initialize pieces

    this.diamond = new MyDiamond(scene);
    this.triangleSmall = new MyTriangleSmall(scene);
    this.triangleBig = new MyTriangleBig(scene);
    this.triangle = new MyTriangle(scene);
    this.parallelogram = new MyParallelogram(scene);



    this.material = new CGFappearance(scene);
    this.material.setAmbient(0.1, 0.1, 0.1, 1);
    this.material.setDiffuse(0.9, 0.9, 0.9, 1);
    this.material.setSpecular(0.1, 0.1, 0.1, 1);
    this.material.setShininess(10.0);
    this.material.loadTexture('images/tangram.png');
    this.material.setTextureWrap('REPEAT', 'REPEAT');
  }

  updateBuffers(complexity) {
    // Tangram complexity is fixed
  }

  enableNormalViz() {
    this.diamond.enableNormalViz();
    this.triangleSmall.enableNormalViz();
    this.triangleBig.enableNormalViz();
    this.triangle.enableNormalViz();
    this.parallelogram.enableNormalViz();
  }

  disableNormalViz() {
    this.diamond.disableNormalViz();
    this.triangleSmall.disableNormalViz();
    this.triangleBig.disableNormalViz();
    this.triangle.disableNormalViz();
    this.parallelogram.disableNormalViz();
  }

  display() {
    // Exact trig values for 22.5° increments
    this.material.apply();
    const c = Math.cos(Math.PI / 8);
    const s = Math.sin(Math.PI / 8);
    // Anchor position (diamond center)
    const tx = -1.1, ty = 1.1;

    // DIAMOND with Custom material from interface (rotate π/8 via multMatrix)
    this.scene.pushMatrix();
    const diamondMat = [
      c, s, 0, 0,
      -s, c, 0, 0,
      0, 0, 1, 0,
      tx, ty, 0, 1
    ];
    this.scene.multMatrix(diamondMat);
    this.diamond.display();
    this.scene.popMatrix();

    // PINK TRIANGLE (Medium) - rotate 9π/8
    this.scene.pushMatrix();
    this.scene.translate(tx - s, ty + c, 0);
    this.scene.rotate(9 * Math.PI / 8, 0, 0, 1);
    // Initialize appearances
    this.triangle.updateTexCoords([
      0, 0.5,
      0, 1,
      0.5, 1,
    ]);

    this.triangle.display();
    this.scene.popMatrix();


    // YELLOW PARALLELOGRAM - rotate -3π/8, mirror x
    this.scene.pushMatrix();
    this.scene.translate(-2 * c + 3 * s + tx, -3 * c - 2 * s + ty, 0);
    this.scene.rotate(-3 * Math.PI / 8, 0, 0, 1);
    this.scene.scale(-1, 1, 1);
    this.parallelogram.display();
    this.scene.popMatrix();


    // ORANGE TRIANGLE (Big) - rotate 5π/8
    this.scene.pushMatrix();
    this.scene.translate(2 * s + c + tx, -2 * c + s + ty, 0);
    this.scene.rotate(5 * Math.PI / 8, 0, 0, 1);
    this.triangleBig.updateTexCoords([
      0.5, 0.5,
      1, 1,
      1, 0,
    ]);

    this.triangleBig.display();
    this.scene.popMatrix();


    // // RED TRIANGLE (Small) - rotate -3π/8
    this.scene.pushMatrix();
    this.scene.translate(s - c + tx, -c - s + ty, 0);
    this.scene.rotate(-3 * Math.PI / 8, 0, 0, 1);
    this.triangleSmall.updateTexCoords([
      0.5, 0.5,
      0.25, 0.75,
      0.75, 0.75,
    ]);
    this.triangleSmall.display();
    this.scene.popMatrix();


    // BLUE TRIANGLE (Big) - rotate 7π/8
    this.scene.pushMatrix();
    this.scene.translate(6 * s + c + tx, -2 * c + s + ty, 0);
    this.scene.rotate(7 * Math.PI / 8, 0, 0, 1);
    this.triangleBig.updateTexCoords([
      0, 0,
      0.5, 0.5,
      1, 0,
    ]);
    this.triangleBig.display();
    this.scene.popMatrix();

    // PURPLE TRIANGLE (Small) - rotate -7π/8
    this.scene.pushMatrix();
    this.scene.translate(3 * c + 5 * s + tx, -c - s + ty, 0);
    this.scene.rotate(-7 * Math.PI / 8, 0, 0, 1);
    this.triangleSmall.updateTexCoords([
      0, 0,
      0, 0.5,
      0.25, 0.25,
    ]);
    this.triangleSmall.display();
    this.scene.popMatrix();
  }
}
