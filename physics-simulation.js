// 4D Physics Simulation Engine

class PhysicsSimulation {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.objects = [];
        this.gravity = new Vector4D(0, 0.05, 0, 0); // Gravity in Y direction
        this.bounds = new Vector4D(5, 5, 5, 5); // 4D hypercube boundaries
        this.projectionDistance = 3;
        this.scale = 150;
        this.showVertices = true;
        this.showEdges = true;
        this.showBounds = true;
        this.depthFade = true;
        this.paused = false;
        this.time = 0;
        this.collisionCount = 0;
        this.totalEnergy = 0;

        // FPS tracking
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = Date.now();

        this.initCanvas();
        this.initControls();
        this.addInitialObjects();
        this.animate();
    }

    initCanvas() {
        const resize = () => {
            const wrapper = document.getElementById('canvas-wrapper');
            const size = Math.min(wrapper.clientWidth, wrapper.clientHeight) - 40;
            this.canvas.width = size;
            this.canvas.height = size;
            this.centerX = size / 2;
            this.centerY = size / 2;
        };
        resize();
        window.addEventListener('resize', resize);
    }

    initControls() {
        // Object spawning
        document.getElementById('spawn-object').addEventListener('click', () => {
            const type = document.getElementById('object-type').value;
            this.spawnRandomObject(type);
        });

        document.getElementById('spawn-rain').addEventListener('click', () => {
            for (let i = 0; i < 10; i++) {
                setTimeout(() => this.spawnRandomObject(), i * 200);
            }
        });

        document.getElementById('clear-objects').addEventListener('click', () => {
            this.objects = [];
            this.collisionCount = 0;
            this.updateStats();
        });

        // Gravity controls
        const gravityDirs = ['x', 'y', 'z', 'w'];
        gravityDirs.forEach(dir => {
            const slider = document.getElementById(`gravity-${dir}`);
            const display = document.getElementById(`gravity-${dir}-val`);
            slider.addEventListener('input', (e) => {
                this.gravity[dir] = parseFloat(e.target.value);
                display.textContent = e.target.value;
            });
        });

        // Physics controls
        document.getElementById('restitution').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('restitution-val').textContent = value;
            this.objects.forEach(obj => obj.restitution = value);
        });

        document.getElementById('friction').addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            document.getElementById('friction-val').textContent = value;
            this.objects.forEach(obj => obj.friction = value);
        });

        // Visualization controls
        document.getElementById('show-vertices').addEventListener('change', (e) => {
            this.showVertices = e.target.checked;
        });

        document.getElementById('show-edges').addEventListener('change', (e) => {
            this.showEdges = e.target.checked;
        });

        document.getElementById('show-bounds').addEventListener('change', (e) => {
            this.showBounds = e.target.checked;
        });

        document.getElementById('depth-fade').addEventListener('change', (e) => {
            this.depthFade = e.target.checked;
        });

        document.getElementById('projection-distance').addEventListener('input', (e) => {
            this.projectionDistance = parseFloat(e.target.value);
            document.getElementById('proj-val').textContent = e.target.value;
        });

        document.getElementById('scale').addEventListener('input', (e) => {
            this.scale = parseFloat(e.target.value);
            document.getElementById('scale-val').textContent = e.target.value;
        });

        // Simulation controls
        document.getElementById('pause').addEventListener('click', () => {
            this.paused = !this.paused;
            document.getElementById('pause').textContent = this.paused ? 'Resume' : 'Pause';
        });

        document.getElementById('reset').addEventListener('click', () => {
            this.objects.forEach(obj => {
                obj.velocity = new Vector4D(0, 0, 0, 0);
                obj.angularVelocity = { xy: 0, xz: 0, xw: 0, yz: 0, yw: 0, zw: 0 };
            });
        });

        // Explosion button
        document.getElementById('explode').addEventListener('click', () => {
            this.explode();
        });
    }

    spawnRandomObject(type = null) {
        if (!type) {
            const types = ['tesseract', '16cell', '24cell', '5cell'];
            type = types[Math.floor(Math.random() * types.length)];
        }

        let obj;
        switch (type) {
            case 'tesseract':
                obj = PhysicsObject4D.createTesseract();
                break;
            case '16cell':
                obj = PhysicsObject4D.create16Cell();
                break;
            case '24cell':
                obj = PhysicsObject4D.create24Cell();
                break;
            case '5cell':
                obj = PhysicsObject4D.create5Cell();
                break;
            default:
                obj = PhysicsObject4D.createTesseract();
        }

        // Random spawn position (top of box in various dimensions)
        obj.position = new Vector4D(
            (Math.random() - 0.5) * this.bounds.x * 1.5,
            -this.bounds.y + 1,
            (Math.random() - 0.5) * this.bounds.z * 1.5,
            (Math.random() - 0.5) * this.bounds.w * 1.5
        );

        // Small random initial velocity
        obj.velocity = new Vector4D(
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1
        );

        // Random angular velocity
        obj.angularVelocity = {
            xy: (Math.random() - 0.5) * 0.05,
            xz: (Math.random() - 0.5) * 0.05,
            xw: (Math.random() - 0.5) * 0.05,
            yz: (Math.random() - 0.5) * 0.05,
            yw: (Math.random() - 0.5) * 0.05,
            zw: (Math.random() - 0.5) * 0.05
        };

        // Get restitution and friction from UI
        obj.restitution = parseFloat(document.getElementById('restitution').value);
        obj.friction = parseFloat(document.getElementById('friction').value);

        // Scale mass based on object size
        obj.mass = obj.radius * obj.radius;

        this.objects.push(obj);
        this.updateStats();
    }

    addInitialObjects() {
        // Start with a few objects
        for (let i = 0; i < 3; i++) {
            this.spawnRandomObject();
        }
    }

    explode() {
        const center = new Vector4D(0, 0, 0, 0);
        const force = 0.5;

        this.objects.forEach(obj => {
            const direction = obj.position.subtract(center).normalize();
            obj.velocity = obj.velocity.add(direction.scale(force));

            // Add random rotation
            for (const plane in obj.angularVelocity) {
                obj.angularVelocity[plane] += (Math.random() - 0.5) * 0.2;
            }
        });
    }

    updatePhysics() {
        if (this.paused) return;

        // Apply gravity to all objects
        this.objects.forEach(obj => {
            obj.applyForce(this.gravity);
        });

        // Update all objects
        this.objects.forEach(obj => {
            obj.updatePhysics();
        });

        // Check boundary collisions
        this.objects.forEach(obj => {
            Physics4D.resolveBoundaryCollision(obj, this.bounds);
        });

        // Check object-object collisions
        for (let i = 0; i < this.objects.length; i++) {
            for (let j = i + 1; j < this.objects.length; j++) {
                if (Physics4D.checkCollision(this.objects[i], this.objects[j])) {
                    Physics4D.resolveCollision(this.objects[i], this.objects[j]);
                    this.collisionCount++;
                }
            }
        }

        // Apply rotation
        this.objects.forEach(obj => {
            obj.applyRotation(obj.angularVelocity);
        });
    }

    calculateTotalEnergy() {
        let energy = 0;
        this.objects.forEach(obj => {
            // Kinetic energy: 0.5 * m * v²
            const ke = 0.5 * obj.mass * Math.pow(obj.velocity.magnitude(), 2);
            // Potential energy: m * g * h (using Y as height)
            const pe = obj.mass * this.gravity.magnitude() * (obj.position.y + this.bounds.y);
            energy += ke + pe;
        });
        return energy;
    }

    updateStats() {
        document.getElementById('object-count').textContent = this.objects.length;
        document.getElementById('collision-count').textContent = this.collisionCount;
        this.totalEnergy = this.calculateTotalEnergy();
        document.getElementById('energy').textContent = this.totalEnergy.toFixed(2);
    }

    updateFPS() {
        this.frameCount++;
        const now = Date.now();
        if (now - this.lastFpsUpdate >= 1000) {
            this.fps = Math.round(this.frameCount * 1000 / (now - this.lastFpsUpdate));
            document.getElementById('fps').textContent = this.fps;
            this.frameCount = 0;
            this.lastFpsUpdate = now;
        }
    }

    drawBoundingBox() {
        if (!this.showBounds) return;

        // Draw the 4D bounding box (projected to 2D)
        // We'll draw the 3D "slice" at w=0
        const corners = [];
        for (let i = 0; i < 8; i++) {
            const corner = new Vector4D(
                (i & 1) ? this.bounds.x : -this.bounds.x,
                (i & 2) ? this.bounds.y : -this.bounds.y,
                (i & 4) ? this.bounds.z : -this.bounds.z,
                0
            );
            const projected = Projection.projectToScreen(corner, this.projectionDistance);
            corners.push({
                x: this.centerX + projected.x * this.scale,
                y: this.centerY + projected.y * this.scale
            });
        }

        // Draw edges of the cube
        this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);

        const edges = [
            [0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3],
            [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]
        ];

        edges.forEach(([i, j]) => {
            this.ctx.beginPath();
            this.ctx.moveTo(corners[i].x, corners[i].y);
            this.ctx.lineTo(corners[j].x, corners[j].y);
            this.ctx.stroke();
        });

        this.ctx.setLineDash([]);
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw bounding box
        this.drawBoundingBox();

        // Render each object
        this.objects.forEach(obj => {
            // Get transformed vertices
            const vertices = obj.getTransformedVertices();

            // Project to 2D
            const projected = vertices.map(v => {
                const p = Projection.projectToScreen(v, this.projectionDistance);
                return {
                    x: this.centerX + p.x * this.scale,
                    y: this.centerY + p.y * this.scale,
                    depth: p.depth
                };
            });

            // Draw edges
            if (this.showEdges && obj.edges.length > 0) {
                obj.edges.forEach(([i, j]) => {
                    const v1 = projected[i];
                    const v2 = projected[j];

                    // Calculate opacity based on depth if enabled
                    let opacity = 1;
                    if (this.depthFade) {
                        const avgDepth = (v1.depth + v2.depth) / 2;
                        opacity = Math.max(0.1, Math.min(1, 1 / (avgDepth * 0.3)));
                    }

                    this.ctx.strokeStyle = this.hexToRGBA(obj.color, opacity);
                    this.ctx.lineWidth = 2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(v1.x, v1.y);
                    this.ctx.lineTo(v2.x, v2.y);
                    this.ctx.stroke();
                });
            }

            // Draw vertices
            if (this.showVertices) {
                projected.forEach(v => {
                    let opacity = 1;
                    if (this.depthFade) {
                        opacity = Math.max(0.2, Math.min(1, 1 / (v.depth * 0.3)));
                    }

                    this.ctx.fillStyle = this.hexToRGBA(obj.color, opacity);
                    this.ctx.beginPath();
                    this.ctx.arc(v.x, v.y, 3, 0, Math.PI * 2);
                    this.ctx.fill();
                });
            }

            // Draw velocity vector (for debugging)
            if (obj.velocity.magnitude() > 0.01) {
                const center = obj.position;
                const centerProj = Projection.projectToScreen(center, this.projectionDistance);
                const velEnd = center.add(obj.velocity.scale(2));
                const velProj = Projection.projectToScreen(velEnd, this.projectionDistance);

                this.ctx.strokeStyle = 'rgba(255, 255, 0, 0.5)';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(
                    this.centerX + centerProj.x * this.scale,
                    this.centerY + centerProj.y * this.scale
                );
                this.ctx.lineTo(
                    this.centerX + velProj.x * this.scale,
                    this.centerY + velProj.y * this.scale
                );
                this.ctx.stroke();
            }
        });
    }

    hexToRGBA(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    animate() {
        this.time++;
        this.updatePhysics();
        this.render();
        this.updateFPS();

        // Update stats periodically
        if (this.time % 10 === 0) {
            this.updateStats();
        }

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize simulation when page loads
window.addEventListener('DOMContentLoaded', () => {
    new PhysicsSimulation();
});
