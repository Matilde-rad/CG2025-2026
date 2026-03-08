import { CGFappearance, CGFaxis, CGFcamera, CGFscene } from "../lib/CGF.js";
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTangram } from "./MyTangram.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyTriangleBig } from "./MyTriangleBig.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyUnitCube } from "./MyUnitCube.js";
import { MyUnitCubeQuad } from "./MyUnitCubeQuad.js";
/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    //Background color
    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    //Initialize scene objects
    this.axis = new CGFaxis(this);
    this.diamond = new MyDiamond(this);
    this.triangle = new MyTriangle(this);
    this.parallelogram = new MyParallelogram(this);
    this.triangleBig = new MyTriangleBig(this);
    this.triangleSmall = new MyTriangleSmall(this);
    this.tangram = new MyTangram(this);
    this.unitCube = new MyUnitCube(this);
    this.unitCubeQuad = new MyUnitCubeQuad(this);

    this.triangleMat = new CGFappearance(this);
    this.triangleMat.setAmbient(0.1, 0.1, 0.1, 1);
    this.triangleMat.setDiffuse(0.2, 0.8, 0.2, 1);   // green
    this.triangleMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.triangleMat.setShininess(10);

    this.diamondMat = new CGFappearance(this);
    this.diamondMat.setAmbient(0.1, 0.1, 0.1, 1);
    this.diamondMat.setDiffuse(0.8, 0.2, 0.2, 1);    // red
    this.diamondMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.diamondMat.setShininess(10);

    this.parallelogramMat = new CGFappearance(this);
    this.parallelogramMat.setAmbient(0.1, 0.1, 0.1, 1);
    this.parallelogramMat.setDiffuse(0.2, 0.2, 0.9, 1); // blue
    this.parallelogramMat.setSpecular(0.2, 0.2, 0.2, 1);
    this.parallelogramMat.setShininess(10);
    
    //Objects connected to MyInterface
    this.displayAxis = true;
    this.activeTriangle = false
    this.activeParallelogram = false;
    this.activeDiamond = false;
    this.activeTriangleBig = false;
    this.activeTriangleSmall = false;
    this.activeTangram = true;
    this.activeUnitCube = true;
    this.scaleFactor = 1;
  }
  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      500,
      vec3.fromValues(15, 15, 15),
      vec3.fromValues(0, 0, 0)
    );
  }
  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();
    this.setDefaultAppearance();

    var sca = [
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
    ];

    this.multMatrix(sca);

    // ---- BEGIN Primitive drawing section

    if (this.activeTriangle) {
      this.triangleMat.apply();
      this.triangle.display();
    }

    if (this.activeParallelogram) {
      this.parallelogramMat.apply();
      this.parallelogram.display();
    }

    if (this.activeDiamond) {
      this.diamondMat.apply();
      this.diamond.display();
    }

    if (this.activeTriangleBig) {
      this.parallelogramMat.apply();
      this.triangleBig.display();
    }

    if (this.activeTriangleSmall) {
      this.diamondMat.apply();
      this.triangleSmall.display();
    }
    
this.pushMatrix();
    this.translate(5, 0, 5);
    this.rotate(-Math.PI / 2, 1, 0, 0);

    if (this.activeUnitCube) {
      this.pushMatrix();
      this.translate(0, 0, -5);
      this.scale(10, 10, 10);
      this.unitCubeQuad.display();
      this.popMatrix();
    }

    if (this.activeTangram) {
      this.tangram.display();
    }

    this.popMatrix();

    // ---- END Primitive drawing section
  }
}
