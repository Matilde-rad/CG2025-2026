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

    // Initialize appearances

    this.diamondMaterial = new CGFappearance(scene);
    this.diamondMaterial.setAmbient(0.1, 0.1, 0.1, 1);
    this.diamondMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
    this.diamondMaterial.setSpecular(0.1, 0.1, 0.1, 1);
    this.diamondMaterial.setShininess(10.0);
    this.diamondMaterial.loadTexture('images/tangram.png');
    this.diamondMaterial.setTextureWrap('REPEAT', 'REPEAT');

    this.parallelogramMaterial = new CGFappearance(scene);
    this.parallelogramMaterial.setAmbient(0.1, 0.1, 0.1, 1);
    this.parallelogramMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
    this.parallelogramMaterial.setSpecular(0.1, 0.1, 0.1, 1);
    this.parallelogramMaterial.setShininess(10.0);
    this.parallelogramMaterial.loadTexture('images/tangram.png');
    this.parallelogramMaterial.setTextureWrap('REPEAT', 'REPEAT');

    this.triangleMaterial = new CGFappearance(scene);
    this.triangleMaterial.setAmbient(1.0, 0.75, 0.8, 1);
    this.triangleMaterial.setDiffuse(1.0, 0.75, 0.8, 1);
    this.triangleMaterial.setSpecular(1.0, 1.0, 1.0, 1);
    this.triangleMaterial.setShininess(10.0);
    this.triangleMaterial.loadTexture('images/tangram.png');
    this.triangleMaterial.setTextureWrap('REPEAT', 'REPEAT');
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
    const c = Math.cos(Math.PI / 8);
    const s = Math.sin(Math.PI / 8);
    // Anchor position (diamond center)
    const tx = -1.1, ty = 1.1;

    // DIAMOND with Custom material from interface (rotate π/8 via multMatrix)
    this.scene.pushMatrix();
    this.diamondMaterial.apply();
    const diamondMat = [
      c,   s, 0, 0,
      -s,  c, 0, 0,
      0,   0, 1, 0,
      tx, ty, 0, 1
    ];
    this.scene.multMatrix(diamondMat);
    this.diamond.display();
    this.scene.popMatrix();

    // PINK TRIANGLE (Medium) - rotate 9π/8
    this.scene.pushMatrix();
    this.scene.translate(tx - s, ty + c, 0);
    this.scene.rotate(9 * Math.PI / 8, 0, 0, 1);
    this.triangleMaterial.apply();
    this.triangle.display();
    this.scene.popMatrix();

        // YELLOW PARALLELOGRAM - rotate -3π/8, mirror x
    this.scene.pushMatrix();
    this.scene.translate(-2 * c + 3 * s + tx, -3 * c - 2 * s + ty, 0);
    this.scene.rotate(-3 * Math.PI / 8, 0, 0, 1);
    this.scene.scale(-1, 1, 1);
    this.parallelogramMaterial.apply();
    this.parallelogram.display();
    this.scene.popMatrix();


    // ORANGE TRIANGLE (Big) - rotate 5π/8
    this.scene.pushMatrix();
    this.scene.translate(2 * s + c + tx, -2 * c + s + ty, 0);
    this.scene.rotate(5 * Math.PI / 8, 0, 0, 1);
    this.orangeMat.apply();
    this.triangleBig.display();
    this.scene.popMatrix();

    // RED TRIANGLE (Small) - rotate -3π/8
    this.scene.pushMatrix();
    this.scene.translate(s - c + tx, -c - s + ty, 0);
    this.scene.rotate(-3 * Math.PI / 8, 0, 0, 1);
    this.redMat.apply();
    this.triangleSmall.display();
    this.scene.popMatrix();


    // BLUE TRIANGLE (Big) - rotate 7π/8
    this.scene.pushMatrix();
    this.scene.translate(6 * s + c + tx, -2 * c + s + ty, 0);
    this.scene.rotate(7 * Math.PI / 8, 0, 0, 1);
    this.blueMat.apply();
    this.triangleBig.display();
    this.scene.popMatrix();

    // PURPLE TRIANGLE (Small) - rotate -7π/8
    this.scene.pushMatrix();
    this.scene.translate(3 * c + 5 * s + tx, -c - s + ty, 0);
    this.scene.rotate(-7 * Math.PI / 8, 0, 0, 1);
    this.purpleMat.apply();
    this.triangleSmall.display();
    this.scene.popMatrix();
  }
}
