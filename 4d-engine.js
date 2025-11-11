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
}
