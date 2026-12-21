// Mission sequence manager for Emberline Courier

export class MissionManager {
    constructor() {
        this.reset();
    }

    reset() {
        this.currentMissionIndex = 0;
        this.score = 0;
        this.ringsCollected = 0;

        // Define missions
        this.missions = [
            {
                title: 'Ring Navigation: Archipelago Run',
                targets: [
                    { x: 0, y: 320, z: 1200, radius: 90, collected: false },
                    { x: -100, y: 300, z: 2000, radius: 90, collected: false },
                    { x: 120, y: 350, z: 2800, radius: 90, collected: false }
                ]
            },
            {
                title: 'Cargo Drop: Island Supply Point',
                targets: [
                    { x: 0, y: 200, z: 3600, radius: 120, collected: false }
                ]
            },
            {
                title: 'Precision Sunset Runway Landing',
                targets: [
                    { x: 0, y: 10, z: 4500, radius: 150, collected: false }
                ]
            }
        ];
    }

    getCurrentObjectiveText() {
        const m = this.missions[this.currentMissionIndex];
        if (!m) return 'All Missions Complete';
        if (this.currentMissionIndex === 0) {
            const remaining = m.targets.filter(t => !t.collected).length;
            return `Fly through glowing rings (${remaining} remaining)`;
        } else if (this.currentMissionIndex === 1) {
            return `Navigate to Cargo Drop Zone`;
        } else {
            return `Land safely on Runway at Z: 4500`;
        }
    }

    getCurrentTarget() {
        const m = this.missions[this.currentMissionIndex];
        if (!m) return null;
        for (const t of m.targets) {
            if (!t.collected) return t;
        }
        return m.targets[m.targets.length - 1];
    }

    update(flightModel) {
        const m = this.missions[this.currentMissionIndex];
        if (!m) return;

        // Check distance to current active target
        for (const t of m.targets) {
            if (t.collected) continue;

            const dist = Math.sqrt(
                Math.pow(flightModel.x - t.x, 2) +
                Math.pow(flightModel.y - t.y, 2) +
                Math.pow(flightModel.z - t.z, 2)
            );

            if (dist < t.radius + 30) {
                t.collected = true;
                this.score += 500;
                this.ringsCollected++;
            }
        }

        // Check if all targets in current mission are completed
        const allCompleted = m.targets.every(t => t.collected);
        if (allCompleted) {
            if (this.currentMissionIndex < this.missions.length - 1) {
                this.currentMissionIndex++;
                this.score += 1000;
            }
        }

        // If final mission and landed successfully
        if (this.currentMissionIndex === 2 && flightModel.landed) {
            this.score += 2000;
        }
    }
}
