// Main Simulation Engine

class Simulation {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.objects = [];
        this.rotationSpeeds = {
            xy: 0.01,
            xz: 0.02,
            xw: 0.015,
            yz: 0.008,
            yw: 0.012,
            zw: 0.018
        };
        this.projectionDistance = 3;
        this.scale = 150;
        this.showVertices = true;
        this.showEdges = true;
        this.showFaces = false;
        this.depthFade = true;
        this.chaosMode = false;
        this.chaosIntensity = 0.5;
        this.time = 0;

        // FPS tracking
        this.fps = 0;
        this.frameCount = 0;
        this.lastFpsUpdate = Date.now();

        this.initCanvas();
        this.initControls();
        this.addInitialObject();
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
        // Object type selector
        document.getElementById('add-object').addEventListener('click', () => {
            const type = document.getElementById('object-type').value;
            this.addObject(type);
        });

        document.getElementById('clear-objects').addEventListener('click', () => {
            this.objects = [];
            this.updateObjectCount();
        });

        // Rotation controls
        const rotControls = ['xy', 'xz', 'xw', 'yz', 'yw', 'zw'];
        rotControls.forEach(plane => {
            const slider = document.getElementById(`rot-${plane}`);
            const display = document.getElementById(`${plane}-val`);
            slider.addEventListener('input', (e) => {
                this.rotationSpeeds[plane] = parseFloat(e.target.value);
                display.textContent = e.target.value;
            });
        });

        // Visualization controls
        document.getElementById('show-vertices').addEventListener('change', (e) => {
            this.showVertices = e.target.checked;
        });

        document.getElementById('show-edges').addEventListener('change', (e) => {
            this.showEdges = e.target.checked;
        });

        document.getElementById('show-faces').addEventListener('change', (e) => {
            this.showFaces = e.target.checked;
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

        // Chaos controls
        document.getElementById('chaos-mode').addEventListener('change', (e) => {
            this.chaosMode = e.target.checked;
        });

        document.getElementById('chaos-intensity').addEventListener('input', (e) => {
            this.chaosIntensity = parseFloat(e.target.value);
            document.getElementById('chaos-val').textContent = e.target.value;
        });

        // Reset button
        document.getElementById('reset').addEventListener('click', () => {
            this.objects.forEach(obj => {
                obj.rotation = { xy: 0, xz: 0, xw: 0, yz: 0, yw: 0, zw: 0 };
            });
        });
    }

    addObject(type) {
        let obj;
        switch (type) {
            case 'tesseract':
                obj = Object4D.createTesseract();
                break;
            case '16cell':
                obj = Object4D.create16Cell();
                break;
            case '24cell':
                obj = Object4D.create24Cell();
                break;
            case '5cell':
                obj = Object4D.create5Cell();
                break;
            case '120cell':
                obj = Object4D.create120Cell();
                break;
            case 'hypersphere':
                obj = Object4D.createHypersphere(80);
                break;
            default:
                obj = Object4D.createTesseract();
        }

        // Random position offset for multiple objects
        if (this.objects.length > 0) {
            const offset = 3;
            obj.position = new Vector4D(
                (Math.random() - 0.5) * offset,
                (Math.random() - 0.5) * offset,
                (Math.random() - 0.5) * offset,
                (Math.random() - 0.5) * offset
            );
        }

        this.objects.push(obj);
        this.updateObjectCount();
    }

    addInitialObject() {
        this.addObject('tesseract');
    }

    updateObjectCount() {
        document.getElementById('object-count').textContent = this.objects.length;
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

    getChaosRotation() {
        if (!this.chaosMode) return this.rotationSpeeds;

        const chaos = {};
        for (const plane in this.rotationSpeeds) {
            const base = this.rotationSpeeds[plane];
            const noise = Math.sin(this.time * 0.1 + plane.charCodeAt(0)) * this.chaosIntensity * 0.02;
            chaos[plane] = base + noise;
        }
        return chaos;
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const rotation = this.getChaosRotation();

        // Render each object
        this.objects.forEach(obj => {
            // Apply rotation
            obj.applyRotation(rotation);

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
                    this.ctx.arc(v.x, v.y, 4, 0, Math.PI * 2);
                    this.ctx.fill();

                    // Glow effect
                    this.ctx.fillStyle = this.hexToRGBA(obj.color, opacity * 0.3);
                    this.ctx.beginPath();
                    this.ctx.arc(v.x, v.y, 8, 0, Math.PI * 2);
                    this.ctx.fill();
                });
            }

            // Draw faces (simplified - just fill triangles between edges)
            if (this.showFaces && obj.edges.length > 0) {
                // Group edges that share vertices to form faces
                const faceGroups = this.findSimpleFaces(obj.edges, 4);
                faceGroups.forEach(face => {
                    if (face.length >= 3) {
                        const avgDepth = face.reduce((sum, i) => sum + projected[i].depth, 0) / face.length;
                        let opacity = 0.1;
                        if (this.depthFade) {
                            opacity *= Math.max(0.1, Math.min(1, 1 / (avgDepth * 0.3)));
                        }

                        this.ctx.fillStyle = this.hexToRGBA(obj.color, opacity);
                        this.ctx.beginPath();
                        this.ctx.moveTo(projected[face[0]].x, projected[face[0]].y);
                        for (let i = 1; i < face.length; i++) {
                            this.ctx.lineTo(projected[face[i]].x, projected[face[i]].y);
                        }
                        this.ctx.closePath();
                        this.ctx.fill();
                    }
                });
            }
        });
    }

    // Simple face detection from edges
    findSimpleFaces(edges, maxSize = 4) {
        const faces = [];
        const adjacency = new Map();

        // Build adjacency list
        edges.forEach(([a, b]) => {
            if (!adjacency.has(a)) adjacency.set(a, new Set());
            if (!adjacency.has(b)) adjacency.set(b, new Set());
            adjacency.get(a).add(b);
            adjacency.get(b).add(a);
        });

        // Find small cycles (faces)
        const visited = new Set();
        for (const [start, neighbors] of adjacency) {
            for (const second of neighbors) {
                const key = [start, second].sort().join('-');
                if (visited.has(key)) continue;

                // Try to find a cycle
                for (const third of adjacency.get(second) || []) {
                    if (third === start) continue;
                    for (const fourth of adjacency.get(third) || []) {
                        if (fourth === start && adjacency.get(start).has(third)) {
                            faces.push([start, second, third]);
                            visited.add([start, second, third].sort().join('-'));
                        }
                    }
                }
            }
        }

        return faces;
    }

    hexToRGBA(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    animate() {
        this.time++;
        this.render();
        this.updateFPS();
        requestAnimationFrame(() => this.animate());
    }
}

// Initialize simulation when page loads
window.addEventListener('DOMContentLoaded', () => {
    new Simulation();
});
