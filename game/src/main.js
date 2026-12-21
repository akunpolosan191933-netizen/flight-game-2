// Main entry point and orchestration loop for Emberline Courier

import { FlightModel } from './flight-model.js';
import { Terrain } from './terrain.js';
import { AircraftRenderer } from './aircraft.js';
import { HudRenderer } from './hud.js';
import { MissionManager } from './missions.js';
import { AudioManager } from './audio.js';
import { InputManager } from './input.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.flightModel = new FlightModel();
        this.terrain = new Terrain(1);
        this.aircraftRenderer = new AircraftRenderer();
        this.hudRenderer = new HudRenderer();
        this.missions = new MissionManager();
        this.audio = new AudioManager();

        this.state = 'TITLE'; // TITLE, PLAY, PAUSED, END, SHOT
        this.shotMode = null;

        this.input = new InputManager(this.flightModel, {
            onPause: () => this.togglePause(),
            onRestart: () => this.restart()
        });

        this.setupUI();
        this.checkUrlParams();
    }

    setupUI() {
        const startBtn = document.getElementById('start-btn');
        const resumeBtn = document.getElementById('resume-btn');
        const restartBtn = document.getElementById('restart-btn');

        startBtn.addEventListener('click', () => {
            this.audio.init();
            this.startPlay();
        });

        resumeBtn.addEventListener('click', () => {
            this.togglePause();
        });

        restartBtn.addEventListener('click', () => {
            this.restart();
        });
    }

    checkUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const shot = params.get('shot');
        const seed = parseInt(params.get('seed') || '1', 10);

        if (shot) {
            this.state = 'SHOT';
            this.shotMode = shot;
            this.terrain = new Terrain(seed);
            this.flightModel.reset(seed);

            // Configure specific poses for screenshots
            if (shot === 'start') {
                this.flightModel.x = 0;
                this.flightModel.y = 350;
                this.flightModel.z = 800;
                this.flightModel.pitch = 0.1;
                this.flightModel.roll = 0.05;
                this.flightModel.speed = 130;
                this.flightModel.throttle = 0.8;
            } else if (shot === 'play') {
                this.flightModel.x = 0;
                this.flightModel.y = 240;
                this.flightModel.z = 1200;
                this.flightModel.pitch = 0.02;
                this.flightModel.roll = 0.0;
                this.flightModel.speed = 140;
                this.flightModel.throttle = 0.85;
                this.missions.currentMissionIndex = 1;
            } else if (shot === 'end') {
                this.flightModel.x = 0;
                this.flightModel.y = 15;
                this.flightModel.z = 4400;
                this.flightModel.pitch = 0.02;
                this.flightModel.roll = 0.0;
                this.flightModel.speed = 40;
                this.flightModel.throttle = 0.2;
                this.flightModel.landed = true;
                this.missions.currentMissionIndex = 2;
            }

            // Hide all overlays in shot mode
            document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
            this.render();
            return;
        }
    }

    startPlay() {
        document.getElementById('title-screen').classList.add('hidden');
        document.getElementById('pause-screen').classList.add('hidden');
        document.getElementById('end-screen').classList.add('hidden');
        this.flightModel.reset();
        this.missions.reset();
        this.state = 'PLAY';
    }

    togglePause() {
        if (this.state === 'PLAY') {
            this.state = 'PAUSED';
            document.getElementById('pause-screen').classList.remove('hidden');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAY';
            document.getElementById('pause-screen').classList.add('hidden');
        }
    }

    restart() {
        this.startPlay();
    }

    run() {
        let lastTime = performance.now();

        const loop = (currentTime) => {
            const dt = Math.min(0.1, (currentTime - lastTime) / 1000);
            lastTime = currentTime;

            if (this.state === 'PLAY') {
                this.input.update();
                this.flightModel.update(dt, this.terrain);
                this.missions.update(this.flightModel);
                this.audio.update(this.flightModel);

                // Check mission end states
                if (this.flightModel.crashed) {
                    this.state = 'END';
                    document.getElementById('end-title').innerText = 'CRASHED';
                    document.getElementById('end-subtitle').innerText = 'FLIGHT TERMINATED';
                    document.getElementById('end-stats').innerText = `Final Score: ${this.missions.score}`;
                    document.getElementById('end-screen').classList.remove('hidden');
                } else if (this.flightModel.landed) {
                    this.state = 'END';
                    document.getElementById('end-title').innerText = 'MISSION COMPLETE';
                    document.getElementById('end-subtitle').innerText = 'SUCCESSFUL LANDING';
                    document.getElementById('end-stats').innerText = `Final Score: ${this.missions.score} | Rating: ACE`;
                    document.getElementById('end-screen').classList.remove('hidden');
                }
            }

            if (this.state !== 'PAUSED') {
                this.render();
            }

            requestAnimationFrame(loop);
        };

        requestAnimationFrame(loop);
    }

    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Render World / Terrain
        this.terrain.render(this.ctx, this.flightModel);

        // Render Aircraft
        this.aircraftRenderer.render(this.ctx, this.flightModel, this.flightModel);

        // Render HUD & Targets (skip if shot mode needs clean view, but spec says HUD fully visible)
        this.hudRenderer.render(this.ctx, this.flightModel, this.missions, this.terrain);
    }
}

window.addEventListener('load', () => {
    const game = new Game();
    game.run();
});
