import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';
import { CONFIG } from './game/config.js';
import { PrairieLayout } from './game/PrairieLayout.js';
import { Game } from './game/Game.js';
import { Environment } from './scene/Environment.js';
import { loadHeightmap } from './scene/loadHeightmap.js';
import { TerrainView } from './render/views/TerrainView.js';
import { WagonView } from './render/views/WagonView.js';
import { WheelView } from './render/views/WheelView.js';
import { FlowerView } from './render/views/FlowerView.js';
import { RockView } from './render/views/RockView.js';
import { HayBaleView } from './render/views/HayBaleView.js';
import { BarnView } from './render/views/BarnView.js';
import { DeliveryRingView } from './render/views/DeliveryRingView.js';
import { ArrowView } from './render/views/ArrowView.js';
import { InputState } from './controls/InputState.js';
import { chunkOf, chunkChebyshev } from './world/chunks.js';

export class MyScene extends CGFscene {
    constructor() { super(); }

    init(application) {
        super.init(application);
        this.initCameras();
        this.initLights();

        this.gl.clearColor(0, 0, 0, 1.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);

        this.input = new InputState();
        this.game = new Game(CONFIG, PrairieLayout.seed(CONFIG));

        this.axis = new CGFaxis(this);
        this.environment = new Environment(this, CONFIG.environment);
        this.views = {
            terrain: new TerrainView(this, CONFIG.terrain),
            wagon:   new WagonView(this, CONFIG.wagon ?? {}),
            wheel:   new WheelView(this, CONFIG.wheel ?? {}),
            flower:  new FlowerView(this, CONFIG.flower),
            rock:    new RockView(this, CONFIG.rocks),
            bale:    new HayBaleView(this, CONFIG.bales),
            barn:    new BarnView(this, CONFIG.barn),
            deliveryRing: new DeliveryRingView(this, CONFIG.barn),
            arrow:   new ArrowView(this, CONFIG.arrow),
        };

        loadHeightmap(CONFIG.terrain.heightmapPath, data => {
            this.game.world.terrain.heightData = data;
            this.views.deliveryRing.buildMesh(this.game.world.terrain, this.game.world.barn.position);
        });

        this.displayAxis = true;
        this.setUpdatePeriod(1000 / 60);

        this.t = 0;
        this._lastTime = null;

        this.displayState = {
            hp: 100,
            score: 0,
            balesDelivered: 0,
            carrying: 0,
            lastDamage: 0,
            lastRestore: 0,
            phase: 'playing',
            restart: () => this.restart(),
        };
        this._overlayEl = document.getElementById('gameover-overlay');
        this._damageFlashEl  = document.getElementById('damage-flash');
        this._restoreFlashEl = document.getElementById('restore-flash');
    }

    restart() {
        const oldHeightData = this.game.world.terrain.heightData;
        this.game.reset(PrairieLayout.seed(this.game.config));
        if (oldHeightData) this.game.world.terrain.heightData = oldHeightData;
    }

    initCameras() {
        this.camera = new CGFcamera(
            0.5, 0.1, 1500,
            vec3.fromValues(20, 20, 30),
            vec3.fromValues(0, 0, 0)
        );
    }

    initLights() {
        // Directional light from sun position (w=0 makes it directional)
        const sunPos = CONFIG.environment.sunPosition;
        this.lights[0].setPosition(sunPos[0], sunPos[1], sunPos[2], 0);
        this.lights[0].setAmbient(0.3, 0.3, 0.3, 1);
        this.lights[0].setDiffuse(1.0, 0.95, 0.8, 1);
        this.lights[0].setSpecular(0.8, 0.8, 0.7, 1);
        this.lights[0].enable();
        this.lights[0].update();
    }

    update(t) {
        if (this._lastTime === null) { this._lastTime = t; return; }
        const dt = (t - this._lastTime) / 1000.0;
        this._lastTime = t;
        this.t = t;

        const events = this.game.tick(dt, this.input);
        this.handleEvents(events);
        this._syncDisplay(dt, events);
    }

    _syncDisplay(dt, events) {
        const rs = this.game.world.runState;
        const w  = this.game.world.wagon;
        const ds = this.displayState;
        ds.hp = rs.hp;
        ds.score = Math.floor(rs.timer);
        ds.balesDelivered = rs.balesDelivered;
        ds.carrying = w.carriedBales.length;
        ds.phase = rs.phase;

        for (const e of events) {
            if (e.type === 'wagon_hit_rock') ds.lastDamage  = Math.max(ds.lastDamage,  e.damage);
            if (e.type === 'bale_delivered') ds.lastRestore = Math.max(ds.lastRestore, e.hpGained);
        }
        const decay = 30;
        ds.lastDamage  = Math.max(0, ds.lastDamage  - decay * dt);
        ds.lastRestore = Math.max(0, ds.lastRestore - decay * dt);

        if (this._overlayEl) {
            this._overlayEl.classList.toggle('visible', rs.phase === 'gameover');
        }
        if (this._damageFlashEl) {
            this._damageFlashEl.style.opacity  = Math.min(1, ds.lastDamage  / 15);
        }
        if (this._restoreFlashEl) {
            this._restoreFlashEl.style.opacity = Math.min(1, ds.lastRestore / 30);
        }
    }

    handleEvents(events) {
        if (events.length === 0) {
            this._activeEventKeys = null;
            return;
        }
        const keys = new Set(events.map(e => this._eventKey(e)));
        const last = this._activeEventKeys;
        for (const k of keys) {
            if (!last || !last.has(k)) console.log('[event]', k);
        }
        this._activeEventKeys = keys;
    }

    _eventKey(e) {
        if (e.type === 'wagon_rock_overlap') return `wagon_rock_overlap#${e.rockIndex}`;
        if (e.type === 'wagon_bale_overlap') return `wagon_bale_overlap#${e.baleId}`;
        if (e.type === 'wagon_hit_rock')     return `wagon_hit_rock(-${e.damage}hp)`;
        if (e.type === 'bale_picked')        return `bale_picked#${e.baleId}`;
        if (e.type === 'bales_dropped')      return `bales_dropped(${e.count})`;
        if (e.type === 'bale_delivered')     return `bale_delivered(x${e.count},+${e.hpGained}hp)`;
        if (e.type === 'bale_spawned')       return `bale_spawned#${e.baleId}`;
        if (e.type === 'input_edge')         return `input:${e.code}`;
        return e.type;
    }

    setDefaultAppearance() {
        this.setAmbient(0.4, 0.4, 0.4, 1);
        this.setDiffuse(0.6, 0.6, 0.6, 1);
        this.setSpecular(0.1, 0.1, 0.1, 1);
        this.setShininess(10);
    }

    display() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();

        if (this.displayAxis) this.axis.display();
        this.setDefaultAppearance();

        const w = this.game.world;

        this.environment.render(this, this.t);
        this.views.terrain.render(w.terrain, this);

        this.views.rock.startRender(this);
        for (const rock of w.rocks) {
            this.pushMatrix();
            this.translate(
                rock.position.x,
                w.terrain.heightAt(rock.position.x, rock.position.z),
                rock.position.z
            );
            this.views.rock.render(rock, this);
            this.popMatrix();
        }
        this.views.rock.stopRender(this);

        for (const flower of w.flowers) {
            this.pushMatrix();
            this.translate(
                flower.position.x,
                w.terrain.heightAt(flower.position.x, flower.position.z),
                flower.position.z
            );
            this.views.flower.render(flower, this);
            this.popMatrix();
        }

        const chunkCfg   = CONFIG.chunks;
        const wagonChunk = chunkOf(w.wagon.position, chunkCfg.size);
        for (const bale of w.bales) {
            if (!bale.visible) continue;
            const bc = chunkOf(bale.position, chunkCfg.size);
            if (chunkChebyshev(wagonChunk, bc) > chunkCfg.visibilityRange) continue;
            this.pushMatrix();
            this.translate(
                bale.position.x,
                w.terrain.heightAt(bale.position.x, bale.position.z),
                bale.position.z
            );
            this.views.bale.render(bale, this);
            this.popMatrix();
        }

        const barnY = w.terrain.heightAt(w.barn.position.x, w.barn.position.z);

        this.pushMatrix();
        this.translate(w.barn.position.x, barnY, w.barn.position.z);
        this.views.deliveryRing.render(w.runState.inDeliveryZone);
        this.popMatrix();

        this.pushMatrix();
        this.translate(w.barn.position.x, barnY, w.barn.position.z);
        this.rotate(w.barn.headingRad, 0, 1, 0);
        this.views.barn.render(w.barn, this);
        this.popMatrix();
      
        this.pushMatrix();
        this.translate(w.wagon.position.x, w.wagon.position.y, w.wagon.position.z);
        this.rotate(w.wagon.headingRad, 0, 1, 0);
        this.views.wagon.render(w.wagon, this);
        this.popMatrix();

        const wheelX = 5, wheelZ = 5;
        const wheelY = w.terrain.heightAt(wheelX, wheelZ);
        this.pushMatrix();
        this.translate(wheelX, wheelY + this.views.wheel.outerRadius, wheelZ);
        this.rotate(Math.PI / 2, 1, 0, 0);
        this.views.wheel.render(null, this);
        this.popMatrix();
        // TODO: Change this when we redo the wagon rendering 
        const baleR = this.views.bale.radius;
        for (let i = 0; i < w.wagon.carriedBales.length; i++) {
            const id = w.wagon.carriedBales[i];
            const bale = w.balesById.get(id);
            if (!bale) continue;
            this.pushMatrix();
            this.translate(
                w.wagon.position.x,
                w.wagon.position.y + 1.0 + i * 2.0 * baleR,
                w.wagon.position.z
            );
            this.rotate(w.wagon.headingRad, 0, 1, 0);
            this.views.bale.render(bale, this);
            this.popMatrix();
        }

        const targetId = w.runState.arrowTargetBaleId;
        if (targetId !== null && w.runState.phase === 'playing') {
            const targetBale = w.balesById.get(targetId);
            if (targetBale) {
                this.views.arrow.render(w.wagon.position, targetBale.position, this, this.t);
            }
        }
    }
}
