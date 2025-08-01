# Instagram Stories Clone

A fully functional Instagram Stories clone built with React, TypeScript, and Tailwind CSS. This application allows users to upload images, view them as stories, and automatically removes them after 24 hours.

## Features

- **Story Upload**: Click the plus button to upload images
- **Image Processing**: Automatic image compression and resizing (max 1080x1920px)
- **24-Hour Expiration**: Stories automatically disappear after 24 hours
- **Story Viewer**: Full-screen story viewing experience with progress indicators
- **Navigation**: 
  - Keyboard navigation (Arrow keys, Space, Escape)
  - Touch/click navigation
  - Auto-advance every 5 seconds
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Local Storage**: All data stored locally in the browser
- **Smooth Animations**: Professional animations and transitions

## Technologies Used

- React 18
- TypeScript
- Tailwind CSS
- Lucide React (for icons)
- Vite (build tool)

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd instagram-stories-clone
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

1. **Adding Stories**: Click the "+" button to upload an image from your device
2. **Viewing Stories**: Click on any story thumbnail to open the full-screen viewer
3. **Navigation**: 
   - Use arrow keys or click left/right sides of the screen to navigate
   - Press Escape to close the viewer
   - Stories auto-advance every 5 seconds
4. **Expiration**: Stories automatically disappear after 24 hours

## File Structure

```
src/
├── App.tsx          # Main application component
├── main.tsx         # Application entry point
├── index.css        # Global styles (Tailwind imports)
└── vite-env.d.ts    # Vite type definitions

public/
└── index.html       # HTML template

Configuration files:
├── package.json     # Dependencies and scripts
├── tsconfig.json    # TypeScript configuration
├── tailwind.config.js # Tailwind CSS configuration
├── vite.config.ts   # Vite configuration
└── README.md        # This file
```

## Key Features Implementation

### Image Processing
- Automatic image resizing to fit within 1080x1920px constraints
- JPEG compression with 80% quality
- Base64 encoding for local storage

### Storage Management
- Local storage with automatic cleanup
- Expiration tracking for each story
- Periodic cleanup of expired stories

### User Interface
- Instagram-inspired design with gradient borders
- Smooth animations and hover effects
- Progress indicators during story viewing
- Responsive layout for all screen sizes

### Navigation
- Touch-friendly interface
- Keyboard shortcuts for power users
- Auto-advance with manual override
- Smooth transitions between stories

## Browser Compatibility

This application works in all modern browsers that support:
- ES6+ JavaScript features
- Local Storage API
- Canvas API (for image processing)
- CSS Grid and Flexbox

## Performance Considerations

- Images are compressed before storage to minimize memory usage
- Automatic cleanup prevents storage bloat
- Efficient re-rendering with React hooks
- Optimized animations using CSS transforms

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Inspired by Instagram Stories
- Built with modern web technologies
- Designed for optimal user experience