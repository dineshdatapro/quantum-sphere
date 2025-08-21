# Quantum Blotch Sphere

An interactive 3D visualization of a glowing, spinning quantum sphere that responds to hand gestures.

## Features

- **3D Quantum Blotch Sphere**: A procedurally animated 3D sphere with a unique "quantum blotch" effect
- **Glowing Effect**: Dynamic glow that responds to user input
- **Automatic Spinning**: Continuous multi-axis rotation
- **Hand Gesture Control**: 
  - Move hands closer/farther to resize the sphere
  - Rotate hands to control spinning speed
  - Open/close hands to adjust glow intensity
- **Responsive Design**: Works on different screen sizes
- **Browser-Based**: Runs directly in modern web browsers

## Technology Stack

- **Three.js**: For 3D rendering with WebGL
- **MediaPipe Hands**: For real-time hand tracking
- **WebRTC**: For camera access
- **HTML5/CSS3/JavaScript**: Core web technologies

## File Structure

```
project/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── sphere.js
│   ├── gestures.js
│   └── utils.js
├── shaders/
│   ├── vertex.glsl
│   └── fragment.glsl
└── README.md
```

## How to Run

1. Clone or download this repository
2. Open `index.html` in a modern web browser (Chrome, Firefox, Edge, Safari)
3. Allow camera access when prompted
4. Use your hands in front of the camera to control the sphere

## How It Works

### 3D Sphere
The sphere is created using Three.js with a high-detail icosahedron geometry. The visual effect is achieved through custom shaders that create the "quantum blotch" appearance with:
- Vertex displacement for organic surface movement
- Procedural noise patterns for dynamic coloring
- Emissive materials for glowing effects

### Hand Gesture Recognition
Hand tracking is implemented using MediaPipe Hands:
- Real-time detection of hand landmarks
- Calculation of gesture properties (distance, rotation, openness)
- Mapping of gestures to sphere properties

### Gesture Mapping
- **Distance**: Hand distance from camera controls sphere scale
- **Rotation**: Hand rotation controls spinning speed
- **Openness**: Hand openness controls glow intensity

## Browser Support

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+

## Performance Considerations

- The application targets 60fps performance
- Shader complexity is optimized for real-time rendering
- Hand gesture processing is throttled to prevent excessive updates

## Customization

You can modify the following aspects:

- **Colors**: Adjust the color palette in `shaders/fragment.glsl`
- **Animation Speed**: Modify rotation speeds in `js/sphere.js`
- **Gesture Sensitivity**: Adjust mapping functions in `js/sphere.js`
- **Visual Effects**: Modify shader code in `shaders/vertex.glsl` and `shaders/fragment.glsl`

## Troubleshooting

### Camera Not Working
- Ensure you're using `https` or `localhost` (MediaPipe requires secure context)
- Check browser permissions for camera access
- Try a different browser if issues persist

### Performance Issues
- Close other applications to free up system resources
- Try a different browser
- Reduce window size to decrease rendering load

### Shader Errors
- The application includes fallback materials if shaders fail to load
- Check browser console for specific error messages

## Development

To modify the application:

1. Edit the HTML structure in `index.html`
2. Modify styles in `css/styles.css`
3. Adjust 3D rendering in `js/sphere.js`
4. Change gesture recognition in `js/gestures.js`
5. Update utility functions in `js/utils.js`
6. Modify shaders in `shaders/vertex.glsl` and `shaders/fragment.glsl`

## License

This project is open source and available under the MIT License.

## Credits

- Three.js for 3D rendering
- MediaPipe for hand tracking
- Simplex noise implementation by Ian McEwan, Ashima Arts