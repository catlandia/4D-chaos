# 4D Chaos - Hyperdimensional Object Simulation

An interactive real-time visualization of four-dimensional objects projected into 2D space. Experience the mind-bending beauty of tesseracts, 16-cells, 24-cells, and other hyperdimensional shapes rotating through all six planes of 4D space.

## Features

### 4D Objects
- **Tesseract (8-cell)**: The 4D hypercube with 16 vertices and 32 edges
- **16-Cell (Hyperoctahedron)**: The 4D analog of the octahedron
- **24-Cell**: A unique 4D polytope with no 3D analog
- **5-Cell (Simplex)**: The 4D tetrahedron
- **120-Cell**: Complex polytope with dodecahedral cells (simplified)
- **Hypersphere**: A sphere in 4D space

### Visualization
- **True 4D Rotations**: Rotate in all six planes (XY, XZ, XW, YZ, YW, ZW)
- **Perspective Projection**: 4D → 3D → 2D projection pipeline
- **Depth Fading**: Visual depth cues based on 4D distance
- **Real-time Rendering**: Smooth 60 FPS animation
- **Multiple Objects**: Add and view multiple 4D objects simultaneously

### Chaos Mode
- **Dynamic Rotations**: Rotation speeds vary chaotically over time
- **Adjustable Intensity**: Control the amount of chaos
- **Temporal Patterns**: Sinusoidal variation creates mesmerizing patterns

## How to Use

### Getting Started
1. Open `index.html` in a modern web browser
2. The simulation starts with a tesseract rotating in 4D space
3. Use the controls panel on the right to customize the visualization

### Controls

#### Object Selection
- Choose from 6 different 4D objects
- Click "Add Object" to add another object to the scene
- Click "Clear All" to remove all objects

#### 4D Rotation Planes
Adjust rotation speeds for each of the six 4D rotation planes:
- **XY, XZ, YZ**: Standard 3D rotation planes
- **XW, YW, ZW**: The additional planes unique to 4D space (W is the 4th dimension)

Each slider controls the angular velocity in radians per frame.

#### Visualization Options
- **Show Vertices**: Display the vertices (corners) of 4D objects
- **Show Edges**: Display the edges connecting vertices
- **Show Faces**: Display filled faces (experimental)
- **Depth Fading**: Fade objects based on their 4D depth
- **Projection Distance**: Control the perspective projection strength
- **Scale**: Adjust the overall size of the visualization

#### Chaos Mode
- **Enable Chaos**: Activate chaotic rotation variations
- **Chaos Intensity**: Control how much the rotations vary

### Understanding 4D Rotation

In 3D space, we have 3 rotation planes: XY, XZ, and YZ.

In 4D space, we have 6 rotation planes:
- **XY, XZ, YZ**: Rotations in familiar 3D planes
- **XW**: Rotation that moves X toward/away from the 4th dimension
- **YW**: Rotation that moves Y toward/away from the 4th dimension
- **ZW**: Rotation that moves Z toward/away from the 4th dimension

These additional rotations make objects appear to morph and transform in ways impossible in 3D space.

## Technical Details

### Projection Pipeline

The simulation uses a two-stage perspective projection:

1. **4D to 3D**: Each 4D point (x, y, z, w) is projected to 3D using:
   ```
   scale = distance / (w + distance)
   x' = x * scale
   y' = y * scale
   z' = z * scale
   ```

2. **3D to 2D**: The resulting 3D point is projected to screen space:
   ```
   scale = distance / (z + distance)
   x'' = x' * scale
   y'' = y' * scale
   ```

### 4D Rotation Matrices

Rotations in 4D use 4×4 rotation matrices. For example, rotation in the XW plane:
```
| cos(θ)  0  0  -sin(θ) |
|   0     1  0     0    |
|   0     0  1     0    |
| sin(θ)  0  0   cos(θ) |
```

### Object Definitions

#### Tesseract
- 16 vertices: All combinations of (±1, ±1, ±1, ±1)
- 32 edges: Connect vertices differing in exactly one coordinate
- 8 cubic cells in 3D

#### 16-Cell
- 8 vertices: Unit vectors along each axis (±1, 0, 0, 0) etc.
- 24 edges: Connect all non-opposite vertex pairs
- 16 tetrahedral cells

#### 24-Cell
- 24 vertices: Permutations of (±1, ±1, 0, 0)
- Self-dual polytope (its dual is itself)
- 24 octahedral cells

## Code Structure

### Files
- `index.html`: Main HTML structure and UI
- `4d-engine.js`: Core 4D mathematics engine
  - `Vector4D`: 4D vector class
  - `Rotation4D`: 4D rotation operations
  - `Projection`: Projection pipeline
  - `Object4D`: 4D object definitions
- `simulation.js`: Rendering and animation loop
  - Canvas management
  - User input handling
  - FPS tracking
  - Chaos mode implementation

### Key Classes

#### Vector4D
Represents a point or vector in 4D space with operations:
- Addition, subtraction, scaling
- Magnitude and normalization
- Dot product

#### Rotation4D
Static methods for rotating 4D vectors in each plane:
- `rotateXY()`, `rotateXZ()`, `rotateXW()`
- `rotateYZ()`, `rotateYW()`, `rotateZW()`
- `rotate()`: Apply multiple rotations

#### Object4D
Factory methods for creating 4D polytopes:
- Vertex positions in 4D
- Edge connectivity
- Color information

#### Simulation
Main simulation engine:
- Animation loop
- Rendering pipeline
- User interaction
- FPS monitoring

## Mathematical Background

### The Fourth Dimension

While we can't directly visualize 4D space, we can understand it by analogy:
- A 2D being sees 3D objects as 2D slices
- We (3D beings) see 4D objects as 3D slices
- By rotating 4D objects, we see different 3D "slices" over time

### Hypercube Construction

A hypercube can be constructed recursively:
- 0D: Point
- 1D: Line (2 points connected)
- 2D: Square (2 lines connected)
- 3D: Cube (2 squares connected)
- 4D: Tesseract (2 cubes connected)

Each dimension adds a perpendicular direction and doubles the vertices.

### Rotation Planes

In N dimensions, there are N(N-1)/2 independent rotation planes:
- 2D: 1 plane (XY)
- 3D: 3 planes (XY, XZ, YZ)
- 4D: 6 planes (XY, XZ, XW, YZ, YW, ZW)
- 5D: 10 planes
- etc.

## Performance

- Renders at 60 FPS on modern hardware
- Handles multiple objects simultaneously
- Efficient projection pipeline
- Optimized edge drawing with depth sorting

## Browser Compatibility

Works in all modern browsers supporting:
- HTML5 Canvas
- ES6 JavaScript (classes, arrow functions, etc.)
- requestAnimationFrame

Tested on:
- Chrome/Edge (recommended)
- Firefox
- Safari

## Future Enhancements

Potential additions:
- More 4D objects (600-cell, 120-cell full version)
- 4D lighting and shading
- Interactive rotation with mouse/touch
- VR support for immersive 4D exploration
- Export animations as video
- 4D physics simulation
- Cell (3D face) rendering with proper occlusion

## References

- [Regular Polytopes (Coxeter)](https://en.wikipedia.org/wiki/Regular_polytope)
- [Four-dimensional space](https://en.wikipedia.org/wiki/Four-dimensional_space)
- [Tesseract](https://en.wikipedia.org/wiki/Tesseract)
- [Visualization of 4D objects](https://en.wikipedia.org/wiki/Projection_(mathematics))

## License

MIT License - Feel free to use and modify!

## Author

Created with Claude Code for exploring the beauty of higher-dimensional mathematics.

---

**Note**: Our 3D brains can't truly comprehend 4D space, but through rotation and projection, we can catch glimpses of its strange and beautiful geometry. Enjoy exploring!
