// 4D Mathematics Engine

class Vector4D {
    constructor(x, y, z, w) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.w = w;
    }

    add(v) {
        return new Vector4D(this.x + v.x, this.y + v.y, this.z + v.z, this.w + v.w);
    }

    subtract(v) {
        return new Vector4D(this.x - v.x, this.y - v.y, this.z - v.z, this.w - v.w);
    }

    scale(s) {
        return new Vector4D(this.x * s, this.y * s, this.z * s, this.w * s);
    }

    magnitude() {
        return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
    }

    normalize() {
        const mag = this.magnitude();
        return mag > 0 ? this.scale(1 / mag) : this;
    }

    dot(v) {
        return this.x * v.x + this.y * v.y + this.z * v.z + this.w * v.w;
    }

    clone() {
        return new Vector4D(this.x, this.y, this.z, this.w);
    }
}

// 4D Rotation Matrices
class Rotation4D {
    // Rotation in XY plane
    static rotateXY(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x * cos - v.y * sin,
            v.x * sin + v.y * cos,
            v.z,
            v.w
        );
    }

    // Rotation in XZ plane
    static rotateXZ(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x * cos - v.z * sin,
            v.y,
            v.x * sin + v.z * cos,
            v.w
        );
    }

    // Rotation in XW plane (4D specific!)
    static rotateXW(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x * cos - v.w * sin,
            v.y,
            v.z,
            v.x * sin + v.w * cos
        );
    }

    // Rotation in YZ plane
    static rotateYZ(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x,
            v.y * cos - v.z * sin,
            v.y * sin + v.z * cos,
            v.w
        );
    }

    // Rotation in YW plane (4D specific!)
    static rotateYW(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x,
            v.y * cos - v.w * sin,
            v.z,
            v.y * sin + v.w * cos
        );
    }

    // Rotation in ZW plane (4D specific!)
    static rotateZW(v, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector4D(
            v.x,
            v.y,
            v.z * cos - v.w * sin,
            v.z * sin + v.w * cos
        );
    }

    // Apply all rotations
    static rotate(v, angles) {
        let result = v.clone();
        if (angles.xy) result = this.rotateXY(result, angles.xy);
        if (angles.xz) result = this.rotateXZ(result, angles.xz);
        if (angles.xw) result = this.rotateXW(result, angles.xw);
        if (angles.yz) result = this.rotateYZ(result, angles.yz);
        if (angles.yw) result = this.rotateYW(result, angles.yw);
        if (angles.zw) result = this.rotateZW(result, angles.zw);
        return result;
    }
}

// Projection from 4D to 3D to 2D
class Projection {
    // Project 4D point to 3D using perspective projection
    static project4Dto3D(v, distance = 3) {
        const w = v.w + distance;
        const scale = w !== 0 ? distance / w : 1;
        return {
            x: v.x * scale,
            y: v.y * scale,
            z: v.z * scale,
            depth: w
        };
    }

    // Project 3D point to 2D using perspective projection
    static project3Dto2D(v, distance = 3) {
        const z = v.z + distance;
        const scale = z !== 0 ? distance / z : 1;
        return {
            x: v.x * scale,
            y: v.y * scale,
            depth: v.depth || z
        };
    }

    // Full projection pipeline: 4D -> 3D -> 2D
    static projectToScreen(v, distance = 3) {
        const v3d = this.project4Dto3D(v, distance);
        const v2d = this.project3Dto2D(v3d, distance);
        return v2d;
    }
}

// 4D Object definitions
class Object4D {
    constructor() {
        this.vertices = [];
        this.edges = [];
        this.faces = [];
        this.position = new Vector4D(0, 0, 0, 0);
        this.rotation = { xy: 0, xz: 0, xw: 0, yz: 0, yw: 0, zw: 0 };
        this.color = '#00ff88';
    }

    // Tesseract (8-cell / Hypercube)
    static createTesseract() {
        const obj = new Object4D();

        // 16 vertices (all combinations of ±1 in 4D)
        for (let i = 0; i < 16; i++) {
            obj.vertices.push(new Vector4D(
                (i & 1) ? 1 : -1,
                (i & 2) ? 1 : -1,
                (i & 4) ? 1 : -1,
                (i & 8) ? 1 : -1
            ));
        }

        // 32 edges (connect vertices that differ by exactly one coordinate)
        for (let i = 0; i < 16; i++) {
            for (let j = i + 1; j < 16; j++) {
                const diff = i ^ j;
                // Check if exactly one bit is different (power of 2)
                if (diff && !(diff & (diff - 1))) {
                    obj.edges.push([i, j]);
                }
            }
        }

        obj.color = '#00ff88';
        return obj;
    }

    // 16-Cell (Hyperoctahedron)
    static create16Cell() {
        const obj = new Object4D();

        // 8 vertices (unit vectors along each axis)
        obj.vertices = [
            new Vector4D(1, 0, 0, 0),
            new Vector4D(-1, 0, 0, 0),
            new Vector4D(0, 1, 0, 0),
            new Vector4D(0, -1, 0, 0),
            new Vector4D(0, 0, 1, 0),
            new Vector4D(0, 0, -1, 0),
            new Vector4D(0, 0, 0, 1),
            new Vector4D(0, 0, 0, -1)
        ];

        // 24 edges (connect all pairs except opposite vertices)
        for (let i = 0; i < 8; i++) {
            for (let j = i + 1; j < 8; j++) {
                // Don't connect opposite vertices (differ by sign in same axis)
                if (i !== j && Math.floor(i / 2) !== Math.floor(j / 2)) {
                    obj.edges.push([i, j]);
                }
            }
        }

        obj.color = '#00ccff';
        return obj;
    }

    // 24-Cell
    static create24Cell() {
        const obj = new Object4D();

        // 24 vertices (permutations and sign changes of (1,1,0,0))
        const base = [
            [1, 1, 0, 0], [1, -1, 0, 0], [1, 0, 1, 0], [1, 0, -1, 0],
            [1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, 1, -1, 0],
            [0, 1, 0, 1], [0, 1, 0, -1], [0, 0, 1, 1], [0, 0, 1, -1]
        ];

        for (const [x, y, z, w] of base) {
            obj.vertices.push(new Vector4D(x, y, z, w).normalize());
            obj.vertices.push(new Vector4D(-x, -y, -z, -w).normalize());
        }

        // Connect vertices that are close to each other
        const threshold = 1.5;
        for (let i = 0; i < obj.vertices.length; i++) {
            for (let j = i + 1; j < obj.vertices.length; j++) {
                const dist = obj.vertices[i].subtract(obj.vertices[j]).magnitude();
                if (dist < threshold) {
                    obj.edges.push([i, j]);
                }
            }
        }

        obj.color = '#ff00ff';
        return obj;
    }

    // 5-Cell (Simplex - 4D tetrahedron)
    static create5Cell() {
        const obj = new Object4D();

        // 5 vertices of a regular 4-simplex
        const phi = (1 + Math.sqrt(5)) / 2;
        obj.vertices = [
            new Vector4D(1, 1, 1, -1 / Math.sqrt(5)),
            new Vector4D(1, -1, -1, -1 / Math.sqrt(5)),
            new Vector4D(-1, 1, -1, -1 / Math.sqrt(5)),
            new Vector4D(-1, -1, 1, -1 / Math.sqrt(5)),
            new Vector4D(0, 0, 0, Math.sqrt(5) - 1 / Math.sqrt(5))
        ];

        // Connect all vertices (complete graph)
        for (let i = 0; i < 5; i++) {
            for (let j = i + 1; j < 5; j++) {
                obj.edges.push([i, j]);
            }
        }

        obj.color = '#ffff00';
        return obj;
    }

    // 120-Cell (simplified version with fewer vertices)
    static create120Cell() {
        const obj = new Object4D();

        // Golden ratio
        const phi = (1 + Math.sqrt(5)) / 2;
        const iphi = 1 / phi;

        // Using a subset of the 120-cell vertices (simplified)
        const coords = [
            // Tesseract vertices scaled
            [2, 0, 0, 0], [-2, 0, 0, 0], [0, 2, 0, 0], [0, -2, 0, 0],
            [0, 0, 2, 0], [0, 0, -2, 0], [0, 0, 0, 2], [0, 0, 0, -2],
            // Golden ratio combinations
            [1, 1, 1, phi], [1, 1, 1, -phi], [1, 1, -1, phi], [1, 1, -1, -phi],
            [1, -1, 1, phi], [1, -1, 1, -phi], [1, -1, -1, phi], [1, -1, -1, -phi],
            [-1, 1, 1, phi], [-1, 1, 1, -phi], [-1, 1, -1, phi], [-1, 1, -1, -phi],
            [-1, -1, 1, phi], [-1, -1, 1, -phi], [-1, -1, -1, phi], [-1, -1, -1, -phi]
        ];

        for (const [x, y, z, w] of coords) {
            obj.vertices.push(new Vector4D(x, y, z, w).scale(0.5));
        }

        // Connect nearby vertices
        const threshold = 1.8;
        for (let i = 0; i < obj.vertices.length; i++) {
            for (let j = i + 1; j < obj.vertices.length; j++) {
                const dist = obj.vertices[i].subtract(obj.vertices[j]).magnitude();
                if (dist < threshold) {
                    obj.edges.push([i, j]);
                }
            }
        }

        obj.color = '#ff6600';
        return obj;
    }

    // Hypersphere (approximated with points)
    static createHypersphere(resolution = 100) {
        const obj = new Object4D();

        // Generate points on a 4D sphere using spherical coordinates
        for (let i = 0; i < resolution; i++) {
            const theta = (i / resolution) * Math.PI * 2;
            const phi = Math.acos(2 * (i % 20) / 20 - 1);
            const psi = (Math.floor(i / 20) / 5) * Math.PI * 2;

            obj.vertices.push(new Vector4D(
                Math.sin(theta) * Math.sin(phi) * Math.sin(psi),
                Math.cos(theta) * Math.sin(phi) * Math.sin(psi),
                Math.cos(phi) * Math.sin(psi),
                Math.cos(psi)
            ));
        }

        // Connect adjacent points to form mesh
        for (let i = 0; i < resolution; i++) {
            obj.edges.push([i, (i + 1) % resolution]);
            if (i + 20 < resolution) {
                obj.edges.push([i, i + 20]);
            }
        }

        obj.color = '#00ffff';
        return obj;
    }

    // Apply rotation to all vertices
    applyRotation(angles) {
        this.vertices = this.vertices.map(v =>
            Rotation4D.rotate(v, angles)
        );
    }

    // Transform vertices by position
    getTransformedVertices() {
        return this.vertices.map(v => v.add(this.position));
    }

    // Calculate bounding sphere radius
    getBoundingRadius() {
        let maxDist = 0;
        for (const v of this.vertices) {
            const dist = v.magnitude();
            if (dist > maxDist) maxDist = dist;
        }
        return maxDist;
    }

    // Get center of mass (centroid)
    getCentroid() {
        if (this.vertices.length === 0) return new Vector4D(0, 0, 0, 0);
        let sum = new Vector4D(0, 0, 0, 0);
        for (const v of this.vertices) {
            sum = sum.add(v);
        }
        return sum.scale(1 / this.vertices.length);
    }
}

// Physics-enabled 4D Object
class PhysicsObject4D extends Object4D {
    constructor() {
        super();
        this.velocity = new Vector4D(0, 0, 0, 0);
        this.acceleration = new Vector4D(0, 0, 0, 0);
        this.angularVelocity = { xy: 0, xz: 0, xw: 0, yz: 0, yw: 0, zw: 0 };
        this.mass = 1.0;
        this.radius = 1.0; // Bounding sphere radius
        this.restitution = 0.8; // Bounciness (0-1)
        this.friction = 0.99; // Velocity damping
    }

    // Factory methods that return PhysicsObject4D instead of Object4D
    static createTesseract() {
        const obj = new PhysicsObject4D();
        const base = Object4D.createTesseract();
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    static create16Cell() {
        const obj = new PhysicsObject4D();
        const base = Object4D.create16Cell();
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    static create24Cell() {
        const obj = new PhysicsObject4D();
        const base = Object4D.create24Cell();
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    static create5Cell() {
        const obj = new PhysicsObject4D();
        const base = Object4D.create5Cell();
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    static create120Cell() {
        const obj = new PhysicsObject4D();
        const base = Object4D.create120Cell();
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    static createHypersphere(resolution = 80) {
        const obj = new PhysicsObject4D();
        const base = Object4D.createHypersphere(resolution);
        obj.vertices = base.vertices;
        obj.edges = base.edges;
        obj.color = base.color;
        obj.radius = obj.getBoundingRadius();
        return obj;
    }

    // Apply force to object
    applyForce(force) {
        this.acceleration = this.acceleration.add(force.scale(1 / this.mass));
    }

    // Update physics
    updatePhysics(deltaTime = 1) {
        // Update velocity
        this.velocity = this.velocity.add(this.acceleration.scale(deltaTime));

        // Apply friction
        this.velocity = this.velocity.scale(this.friction);

        // Update position
        this.position = this.position.add(this.velocity.scale(deltaTime));

        // Update rotation
        for (const plane in this.angularVelocity) {
            this.rotation[plane] += this.angularVelocity[plane] * deltaTime;
        }

        // Apply angular friction
        for (const plane in this.angularVelocity) {
            this.angularVelocity[plane] *= 0.98;
        }

        // Reset acceleration
        this.acceleration = new Vector4D(0, 0, 0, 0);
    }
}

// 4D Physics Engine
class Physics4D {
    // Check collision between two spheres in 4D
    static checkCollision(obj1, obj2) {
        const distance = obj1.position.subtract(obj2.position).magnitude();
        const minDistance = obj1.radius + obj2.radius;
        return distance < minDistance;
    }

    // Resolve collision between two objects
    static resolveCollision(obj1, obj2) {
        const diff = obj1.position.subtract(obj2.position);
        const distance = diff.magnitude();
        const minDistance = obj1.radius + obj2.radius;

        if (distance < minDistance && distance > 0) {
            // Normal vector
            const normal = diff.normalize();

            // Relative velocity
            const relVel = obj1.velocity.subtract(obj2.velocity);
            const velAlongNormal = relVel.dot(normal);

            // Don't resolve if objects are separating
            if (velAlongNormal > 0) return;

            // Calculate restitution
            const e = Math.min(obj1.restitution, obj2.restitution);

            // Calculate impulse scalar
            const j = -(1 + e) * velAlongNormal;
            const impulse = j / (1 / obj1.mass + 1 / obj2.mass);

            // Apply impulse
            const impulseVec = normal.scale(impulse);
            obj1.velocity = obj1.velocity.add(impulseVec.scale(1 / obj1.mass));
            obj2.velocity = obj2.velocity.subtract(impulseVec.scale(1 / obj2.mass));

            // Separate objects to prevent overlap
            const overlap = minDistance - distance;
            const separation = normal.scale(overlap / 2);
            obj1.position = obj1.position.add(separation);
            obj2.position = obj2.position.subtract(separation);

            // Add some angular velocity for rotation on collision
            const impactStrength = impulse * 0.01;
            obj1.angularVelocity.xy += (Math.random() - 0.5) * impactStrength;
            obj1.angularVelocity.xw += (Math.random() - 0.5) * impactStrength;
            obj1.angularVelocity.zw += (Math.random() - 0.5) * impactStrength;
            obj2.angularVelocity.xy += (Math.random() - 0.5) * impactStrength;
            obj2.angularVelocity.xw += (Math.random() - 0.5) * impactStrength;
            obj2.angularVelocity.zw += (Math.random() - 0.5) * impactStrength;
        }
    }

    // Check and resolve boundary collision (4D hypercube)
    static resolveBoundaryCollision(obj, bounds) {
        let collided = false;

        // Check X bounds
        if (obj.position.x - obj.radius < -bounds.x) {
            obj.position.x = -bounds.x + obj.radius;
            obj.velocity.x = Math.abs(obj.velocity.x) * obj.restitution;
            collided = true;
        } else if (obj.position.x + obj.radius > bounds.x) {
            obj.position.x = bounds.x - obj.radius;
            obj.velocity.x = -Math.abs(obj.velocity.x) * obj.restitution;
            collided = true;
        }

        // Check Y bounds
        if (obj.position.y - obj.radius < -bounds.y) {
            obj.position.y = -bounds.y + obj.radius;
            obj.velocity.y = Math.abs(obj.velocity.y) * obj.restitution;
            collided = true;
        } else if (obj.position.y + obj.radius > bounds.y) {
            obj.position.y = bounds.y - obj.radius;
            obj.velocity.y = -Math.abs(obj.velocity.y) * obj.restitution;
            collided = true;
        }

        // Check Z bounds
        if (obj.position.z - obj.radius < -bounds.z) {
            obj.position.z = -bounds.z + obj.radius;
            obj.velocity.z = Math.abs(obj.velocity.z) * obj.restitution;
            collided = true;
        } else if (obj.position.z + obj.radius > bounds.z) {
            obj.position.z = bounds.z - obj.radius;
            obj.velocity.z = -Math.abs(obj.velocity.z) * obj.restitution;
            collided = true;
        }

        // Check W bounds (4th dimension!)
        if (obj.position.w - obj.radius < -bounds.w) {
            obj.position.w = -bounds.w + obj.radius;
            obj.velocity.w = Math.abs(obj.velocity.w) * obj.restitution;
            collided = true;
        } else if (obj.position.w + obj.radius > bounds.w) {
            obj.position.w = bounds.w - obj.radius;
            obj.velocity.w = -Math.abs(obj.velocity.w) * obj.restitution;
            collided = true;
        }

        // Add rotation on boundary collision
        if (collided) {
            const impactStrength = obj.velocity.magnitude() * 0.02;
            obj.angularVelocity.xy += (Math.random() - 0.5) * impactStrength;
            obj.angularVelocity.xw += (Math.random() - 0.5) * impactStrength;
            obj.angularVelocity.zw += (Math.random() - 0.5) * impactStrength;
        }

        return collided;
    }
}
