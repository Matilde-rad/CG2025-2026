import { CGFscene, CGFcamera, CGFaxis } from '../lib/CGF.js';
import { CONFIG } from './game/config.js';
import { PrairieLayout } from './game/PrairieLayout.js';
import { Game } from './game/Game.js';
import { Environment } from './scene/Environment.js';
import { loadHeightmap } from './scene/loadHeightmap.js';
import { TerrainView } from './render/views/TerrainView.js';
import { WagonView } from './render/views/WagonView.js';
import { WheelView } from './render/views/WheelView.js';
import { AxleView } from './render/views/AxleView.js';
import { FlowerView } from './render/views/FlowerView.js';
import { RockView } from './render/views/RockView.js';
import { HayBaleView } from './render/views/HayBaleView.js';
import { BarnView } from './render/views/BarnView.js';
import { DeliveryRingView } from './render/views/DeliveryRingView.js';
import { ArrowView } from './render/views/ArrowView.js';
import { GrassView } from './render/views/GrassView.js';
import { PathView } from './render/views/PathView.js';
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
            wagon:   new WagonView(this, CONFIG.wagon, CONFIG.axle, CONFIG.wheel ?? {}, CONFIG.inventory),
            wheel:   new WheelView(this, CONFIG.wheel ?? {}),
            flower:  new FlowerView(this, CONFIG.flower),
            rock:    new RockView(this, CONFIG.rocks),
            bale:    new HayBaleView(this, CONFIG.bales),
            barn:    new BarnView(this, CONFIG.barn),
            deliveryRing: new DeliveryRingView(this, CONFIG.barn),
            arrow:   new ArrowView(this, CONFIG.arrow),
            grass:   new GrassView(this, CONFIG.grass),
            path:    new PathView(this, CONFIG.paths, CONFIG.terrain),
        };

        this.views.path.buildMeshes(this.game.world.pathField.edges);

        loadHeightmap(CONFIG.terrain.heightmapPath, data => {
            this.game.world.terrain.heightData = data;
            this.views.deliveryRing.buildMesh(this.game.world.terrain, this.game.world.barn.position);
            this.views.grass.buildBlades(this.game.world.terrain);
            this._bakeGroundHeights();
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

        // Persistent DOM overlays
        this._overlayEl      = document.getElementById('gameover-overlay');
        this._damageFlashEl  = document.getElementById('damage-flash');
        this._restoreFlashEl = document.getElementById('restore-flash');

        // HUD elements
        this._healthBarEl   = document.getElementById('health-bar');
        this._healthValEl   = document.getElementById('health-value');
        this._scoreValEl    = document.getElementById('score-value');
        this._carryingEl    = document.getElementById('carrying-value');
        this._deliveredEl   = document.getElementById('delivered-value');
        this._lastDmgEl     = document.getElementById('last-dmg-val');
        this._lastHealEl    = document.getElementById('last-heal-val');
        this._lowHpVigEl    = document.getElementById('low-hp-vignette');
        this._floatEl       = document.getElementById('float-indicators');

        // Last-event display state
        this._lastDmgAmt    = 0;
        this._lastDmgTimer  = 0;
        this._lastHealAmt   = 0;
        this._lastHealTimer = 0;
    }

    restart() {
        const oldHeightData = this.game.world.terrain.heightData;
        this.game.reset(PrairieLayout.seed(this.game.config));
        this.views.path.buildMeshes(this.game.world.pathField.edges);
        if (oldHeightData) {
            this.game.world.terrain.heightData = oldHeightData;
            this._bakeGroundHeights();
        }
        this._lastDmgTimer  = 0;
        this._lastHealTimer = 0;
    }

    // Rocks, flowers, barn, and the demo wheel never move — bake their
    // ground Y once instead of walking the heightmap every frame.
    _bakeGroundHeights() {
        const w = this.game.world;
        const t = w.terrain;
        for (const r of w.rocks)   r.groundY   = t.heightAt(r.position.x, r.position.z);
        for (const f of w.flowers) f.groundY   = t.heightAt(f.position.x, f.position.z);
        w.barn.groundY = t.heightAt(w.barn.position.x, w.barn.position.z);
        this._sampleWheelY = t.heightAt(5, 5);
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

    // Move the sun. Updates the config (so Environment.render sphere
    // follows) and the directional light's world position. The per fame
    // lights[0].update() loop pushes the new eye-space direction next frame.
    setSunPosition(x, y, z) {
        const sp = CONFIG.environment.sunPosition;
        sp[0] = x; sp[1] = y; sp[2] = z;
        this.lights[0].setPosition(x, y, z, 0);
    }

    update(t) {
        if (this._lastTime === null) { this._lastTime = t; return; }
        const dt = (t - this._lastTime) / 1000.0;
        this._lastTime = t;
        this.t = t;

        const events = this.game.tick(dt, this.input);
        this.handleEvents(events);
        this._syncDisplay(dt, events);
        this._updateCamera();
    }

    // Keep the focus on the wagon while leaving angle and zoom to the user.
    // Each frame:
    //   1. Translate the camera by the wagon's delta position (so it follows).
    //   2. Rotate the camera-to-wagon offset by the wagon's delta heading
    //      around the vertical axis through the wagon (so it swings with turns).
    //   3. Re-aim at the wagon.
    // Mouse orbit and zoom are preserved because we apply *deltas* — whatever
    // offset the user set with the mouse just gets carried along.
    _updateCamera() {
        const cfg = CONFIG.camera;
        const w   = this.game.world.wagon;

        if (this._lastCamWagonPos !== undefined) {
            const dx = w.position.x - this._lastCamWagonPos.x;
            const dy = w.position.y - this._lastCamWagonPos.y;
            const dz = w.position.z - this._lastCamWagonPos.z;
            const cp = this.camera.position;
            let nx = cp[0] + dx, ny = cp[1] + dy, nz = cp[2] + dz;

            const dH = w.headingRad - this._lastCamWagonHeading;
            if (dH !== 0) {
                // Rotate (nx, nz) around the new wagon (x, z) by dH.
                // Rotation matches kinematics' forward = (sin h, 0, cos h):
                //   (x, z) → (x cos dH + z sin dH, -x sin dH + z cos dH)
                const cosD = Math.cos(dH), sinD = Math.sin(dH);
                const rx = nx - w.position.x;
                const rz = nz - w.position.z;
                nx = w.position.x + rx * cosD + rz * sinD;
                nz = w.position.z - rx * sinD + rz * cosD;
            }

            this.camera.setPosition(vec3.fromValues(nx, ny, nz));
        }
        this._lastCamWagonPos     = { x: w.position.x, y: w.position.y, z: w.position.z };
        this._lastCamWagonHeading = w.headingRad;

        this.camera.setTarget(vec3.fromValues(
            w.position.x,
            w.position.y + cfg.targetLift,
            w.position.z,
        ));
    }

    _syncDisplay(dt, events) {
        const rs = this.game.world.runState;
        const w  = this.game.world.wagon;
        const ds = this.displayState;

        // Detect gameover transition before overwriting ds.phase
        const justGameOver = rs.phase === 'gameover' && ds.phase !== 'gameover';

        ds.hp            = rs.hp;
        ds.score         = Math.floor(rs.timer);
        ds.balesDelivered = rs.balesDelivered;
        ds.carrying      = w.carriedBales.length;
        ds.phase         = rs.phase;

        // Process events — accumulate flash values and spawn floating indicators
        for (const e of events) {
            if (e.type === 'wagon_hit_rock') {
                ds.lastDamage       = Math.max(ds.lastDamage, e.damage);
                this._lastDmgAmt    = Math.round(e.damage);
                this._lastDmgTimer  = 3.5;
                this._spawnFloat(`-${this._lastDmgAmt} HP`, 'float-damage');
            }
            if (e.type === 'bale_delivered') {
                ds.lastRestore      = Math.max(ds.lastRestore, e.hpGained);
                this._lastHealAmt   = Math.round(e.hpGained);
                this._lastHealTimer = 3.5;
                this._spawnFloat(`+${this._lastHealAmt} HP`, 'float-heal');
            }
        }

        // Flash decay
        const decay = 30;
        ds.lastDamage  = Math.max(0, ds.lastDamage  - decay * dt);
        ds.lastRestore = Math.max(0, ds.lastRestore - decay * dt);

        // Last-event timer decay
        this._lastDmgTimer  = Math.max(0, this._lastDmgTimer  - dt);
        this._lastHealTimer = Math.max(0, this._lastHealTimer - dt);

        // ── Health bar ──────────────────────────────────────────
        const hpPct = Math.round(ds.hp);
        if (this._healthBarEl) {
            this._healthBarEl.style.width = hpPct + '%';
            this._healthBarEl.classList.toggle('low', ds.hp < 25);
        }
        if (this._healthValEl) this._healthValEl.textContent = hpPct;

        // ── Low-HP vignette ─────────────────────────────────────
        if (this._lowHpVigEl) this._lowHpVigEl.classList.toggle('active', ds.hp < 25);

        // ── Score / timer ────────────────────────────────────────
        if (this._scoreValEl) this._scoreValEl.textContent = ds.score;

        // ── Hay counters ─────────────────────────────────────────
        if (this._carryingEl)  this._carryingEl.textContent  = ds.carrying;
        if (this._deliveredEl) this._deliveredEl.textContent = ds.balesDelivered;

        // ── Last-event strip ─────────────────────────────────────
        if (this._lastDmgEl) {
            if (this._lastDmgTimer > 0) {
                this._lastDmgEl.textContent = `-${this._lastDmgAmt} HP`;
                this._lastDmgEl.style.opacity = Math.min(1, this._lastDmgTimer / 0.4).toFixed(2);
            } else {
                this._lastDmgEl.textContent  = '--';
                this._lastDmgEl.style.opacity = '0.35';
            }
        }
        if (this._lastHealEl) {
            if (this._lastHealTimer > 0) {
                this._lastHealEl.textContent = `+${this._lastHealAmt} HP`;
                this._lastHealEl.style.opacity = Math.min(1, this._lastHealTimer / 0.4).toFixed(2);
            } else {
                this._lastHealEl.textContent  = '--';
                this._lastHealEl.style.opacity = '0.35';
            }
        }

        // ── Overlay & flashes ─────────────────────────────────────
        if (this._overlayEl) {
            this._overlayEl.classList.toggle('visible', rs.phase === 'gameover');
        }
        if (this._damageFlashEl) {
            this._damageFlashEl.style.opacity  = Math.min(1, ds.lastDamage  / 15);
        }
        if (this._restoreFlashEl) {
            this._restoreFlashEl.style.opacity = Math.min(1, ds.lastRestore / 30);
        }

        // ── Game over final stats ─────────────────────────────────
        if (justGameOver) this._showGameOverStats(rs);
    }

    _fmtTime(secs) {
        const m = Math.floor(secs / 60);
        const s = Math.floor(secs % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    _showGameOverStats(rs) {
        const elTime = document.getElementById('go-time');
        const elDel  = document.getElementById('go-delivered');
        if (elTime) elTime.textContent = Math.floor(rs.timer);
        if (elDel)  elDel.textContent  = rs.balesDelivered;

        // Wire the in-screen restart button each time gameover fires
        const btn = document.getElementById('go-restart-btn');
        if (btn) btn.onclick = () => this.restart();
    }

    _spawnFloat(text, cssClass) {
        if (!this._floatEl) return;
        const el = document.createElement('div');
        el.className = `float-num ${cssClass}`;
        el.textContent = text;
        // Randomise position in the health-panel area (top-left)
        el.style.left = (22 + Math.random() * 180) + 'px';
        el.style.top  = (90 + Math.random() * 60)  + 'px';
        this._floatEl.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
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

        // CGFlight.update() transforms the light's world position by the
        // current active matrix and writes uLight[0].position on the default
        // shader. Custom shaders pick it up automatically when a view calls
        // setActiveShader() — the library's importUniforms() reads the value
        // back from the GPU and writes it to the new shader's matching slot.
        this.lights[0].update();

        if (this.displayAxis) this.axis.display();
        this.setDefaultAppearance();

        const w = this.game.world;

        this.environment.render(this, this.t);
        this.views.terrain.render(w.terrain, this);
        this.views.path.render(this);

        this.views.rock.startRender(this);
        for (const rock of w.rocks) {
            this.pushMatrix();
            this.translate(rock.position.x, rock.groundY ?? 0, rock.position.z);
            this.views.rock.render(rock, this);
            this.popMatrix();
        }
        this.views.rock.stopRender(this);

        for (const flower of w.flowers) {
            this.pushMatrix();
            this.translate(flower.position.x, flower.groundY ?? 0, flower.position.z);
            this.views.flower.render(flower, this);
            this.popMatrix();
        }

        const chunkCfg   = CONFIG.chunks;
        const wagonChunk = chunkOf(w.wagon.position, chunkCfg.size);
        this.views.bale.startRender(this);
        for (const bale of w.bales) {
            if (!bale.visible) continue;
            const bc = chunkOf(bale.position, chunkCfg.size);
            if (chunkChebyshev(wagonChunk, bc) > chunkCfg.visibilityRange) continue;
            this.pushMatrix();
            this.translate(
                bale.position.x,
                w.terrain.heightAt(bale.position.x, bale.position.z) + this.views.bale.height / 2,
                bale.position.z
            );
            this.views.bale.render(bale, this);
            this.popMatrix();
        }

        const barnY = w.barn.groundY ?? 0;

        this.pushMatrix();
        this.translate(w.barn.position.x, barnY, w.barn.position.z);
        this.views.deliveryRing.render(w.runState.inDeliveryZone);
        this.popMatrix();

        this.pushMatrix();
        this.translate(w.barn.position.x, barnY, w.barn.position.z);
        this.rotate(w.barn.headingRad, 0, 1, 0);
        this.views.barn.render(w.barn, this);
        this.popMatrix();
      
        this.views.wagon.render(w.wagon, w.terrain, this, this.views.bale, w.balesById);

        const wheelX = 5, wheelZ = 5;
        const wheelY = this._sampleWheelY ?? 0;
        this.pushMatrix();
        this.translate(wheelX, wheelY + this.views.wheel.outerRadius, wheelZ);
        this.rotate(Math.PI / 2, 1, 0, 0);
        this.views.wheel.render(null, this);
        this.popMatrix();

        const targetId = w.runState.arrowTargetBaleId;
        if (targetId !== null && w.runState.phase === 'playing') {
            const targetBale = w.balesById.get(targetId);
            if (targetBale) {
                this.views.arrow.render(w.wagon.position, targetBale.position, this, this.t);
            }
        }

        // Grass last — keeps a shader fault from blocking any other rendering
        this.views.grass.render(this, this.t);
    }
}
