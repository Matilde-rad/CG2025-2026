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
    this.pinkMat = new CGFappearance(scene);
    this.pinkMat.setAmbient(1.0, 0.75, 0.8, 1);
    this.pinkMat.setDiffuse(1.0, 0.75, 0.8, 1);
    this.pinkMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.pinkMat.setShininess(10);

    this.greenMat = new CGFappearance(scene);
    this.greenMat.setAmbient(0.0, 1.0, 0.0, 1);
    this.greenMat.setDiffuse(0.0, 1.0, 0.0, 1);
    this.greenMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.greenMat.setShininess(10);

    this.redMat = new CGFappearance(scene);
    this.redMat.setAmbient(1.0, 0.0, 0.0, 1);
    this.redMat.setDiffuse(1.0, 0.0, 0.0, 1);
    this.redMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.redMat.setShininess(10);

    this.yellowMat = new CGFappearance(scene);
    this.yellowMat.setAmbient(1.0, 1.0, 0.0, 1);
    this.yellowMat.setDiffuse(1.0, 1.0, 0.0, 1);
    this.yellowMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.yellowMat.setShininess(10);

    this.orangeMat = new CGFappearance(scene);
    this.orangeMat.setAmbient(1.0, 0.647, 0.0, 1);
    this.orangeMat.setDiffuse(1.0, 0.647, 0.0, 1);
    this.orangeMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.orangeMat.setShininess(10);

    this.blueMat = new CGFappearance(scene);
    this.blueMat.setAmbient(0.0, 0.0, 1.0, 1);
    this.blueMat.setDiffuse(0.0, 0.0, 1.0, 1);
    this.blueMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.blueMat.setShininess(10);

    this.purpleMat = new CGFappearance(scene);
    this.purpleMat.setAmbient(0.627, 0.125, 0.941, 1);
    this.purpleMat.setDiffuse(0.627, 0.125, 0.941, 1);
    this.purpleMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.purpleMat.setShininess(10);
  }

  display() {
    // PINK TRIANGLE
    this.scene.pushMatrix();
    this.scene.translate(-1.45, 2, 0);
    this.scene.rotate((4.5 * Math.PI) / 4, 0, 0, 1);
    this.pinkMat.apply();
    this.triangle.display();
    this.scene.popMatrix();

    // ORANGE TRIANGLE (Large)
    this.scene.pushMatrix();
    this.scene.translate(0.6, -0.3, 0);
    this.scene.rotate(Math.PI / 1.6, 0, 0, 1);
    this.orangeMat.apply();
    this.triangleBig.display();
    this.scene.popMatrix();

    // RED TRIANGLE (Small)
    this.scene.pushMatrix();
    this.scene.translate(-1.65, -0.19, 0);
    this.scene.rotate((3.62 * Math.PI), 0, 0, 1);
    this.redMat.apply();
    this.triangleSmall.display();
    this.scene.popMatrix();

    // GREEN DIAMOND (placed with manual matrix via multMatrix)
    this.scene.pushMatrix();
    // rotation 22.5° (Math.PI/8) and translate (-1.1,1.1)
    const c = Math.cos(Math.PI/8);
    const s = Math.sin(Math.PI/8);
    const tx = -1.1, ty = 1.1;
    const diamondMat = [
      c,    s, 0, 0,
      -s,   c, 0, 0,
      0,    0, 1, 0,
      tx,  ty, 0, 1
    ];
    this.scene.multMatrix(diamondMat);
    this.greenMat.apply();
    this.diamond.display();
    this.scene.popMatrix();

    // ORANGE PARALLELOGRAM
    this.scene.pushMatrix();
    this.scene.translate(-1.89, -2.4, 0);
    this.scene.rotate(-Math.PI / 2.6, 0, 0, 1);
    this.scene.scale(-1, 1, 1);
    this.orangeMat.apply();
    this.parallelogram.display();
    this.scene.popMatrix();

    // BLUE TRIANGLE (Large)
    this.scene.pushMatrix();
    this.scene.translate(2.1, -0.3, 0);
    this.scene.rotate(Math.PI / 1.15, 0, 0, 1);
    this.blueMat.apply();
    this.triangleBig.display();
    this.scene.popMatrix();

    // PURPLE TRIANGLE (Small)
    this.scene.pushMatrix();
    this.scene.translate(3.55, -0.15, 0);
    this.scene.rotate(-Math.PI / 1.14, 0, 0, 1);
    this.purpleMat.apply();
    this.triangleSmall.display();
    this.scene.popMatrix();
  }
}
