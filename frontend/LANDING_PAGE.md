# ಅಕ್ಷಯ ಕೃಷಿ (Akshaya Krishi) - Landing Page

## Overview
A modern, minimalistic landing page for the climate-smart agriculture platform designed for Karnataka farmers.

**Title:** ಅಕ್ಷಯ ಕೃಷಿ (Akshaya Krishi - Sustainable Agriculture)

**Tagline:** ಶಾಶ್ವತ ಇಳುವರಿ, ಸುಸ್ಥಿರ ಭವಿಷ್ಯ — ಕರ್ನಾಟಕದ ಭೂಮಿಗೆ ಹವಾಮಾನ ಜಾಣ್ಮೆ
*(Sustainable Yield, Resilient Future — Climate Intelligence for Karnataka's Land)*

## Features

### 1. Navigation Bar
- **Fixed Position:** Stays at the top while scrolling
- **Responsive Design:** Adapts to mobile, tablet, and desktop
- **Menu Items:**
  - Home
  - About
  - Features (smooth scroll to modules section)
  - Login (dropdown with Farmer Login & Admin Login options)
  - Signup (prominent CTA button)
- **Logo:** Sprout icon with "ಅಕ್ಷಯ ಕೃಷಿ" branding
- **Mobile Menu:** Hamburger menu for small screens

### 2. Hero Section
- **Full-Screen Layout:** Covers entire viewport
- **Background:** High-quality Karnataka agriculture landscape image with overlay
- **Content:**
  - Large Kannada headline: "ಅಕ್ಷಯ ಕೃಷಿ"
  - Bilingual tagline (Kannada and English)
  - Two prominent CTA buttons:
    - "Explore Features" (green) - scrolls to modules
    - "Learn More" (yellow) - navigates to Yield Prediction module
- **Animations:** Fade-in and slide-up effects
- **Scroll Indicator:** Animated chevron at bottom

### 3. Modules Section
- **Visual Display:** 8 module cards in a responsive grid (4 columns on desktop)
- **Module Cards:**
  - Real-Time Climate Dashboard
  - GDD Harvest Progress
  - Water & Irrigation
  - Composite Risk Assessment
  - NDVI Vegetation Index
  - Crop Yield Prediction
  - Climate-Resilient Crop Advisory
  - Sustainability & Adaptation Strategy
- **Interactions:**
  - Hover effects (shadow, lift animation)
  - Click to navigate to specific module
  - Color-coded gradient bars
  - Icon representations
- **Demo Button:** "See Existing Module" - leads to Yield Prediction

### 4. About Section
- **Two-Column Layout:**
  - Left: Text content about the platform
  - Right: Image gallery (2x2 grid of Karnataka agriculture photos)
- **Statistics Cards:**
  - 8+ Smart Modules
  - 24/7 Monitoring
- **Content:** Platform description and mission

### 5. Footer
- **Three-Column Layout:**
  - Brand & Description
  - Quick Links (Home, About, Features)
  - Contact Information
- **Copyright Notice**
- **Color Scheme:** Dark green gradient with white text

## Design Principles

### Color Palette
- **Primary Green:** #16a34a (earth/agriculture theme)
- **Secondary Yellow:** #eab308 (sunshine/crops theme)
- **Earthy Tones:** Browns, greens, yellows throughout
- **Gradients:** Subtle green-to-yellow backgrounds

### Typography
- **Kannada Support:** Full support for Kannada script
- **Headings:** Bold, large (5xl-7xl on hero)
- **Body Text:** Readable sizes (lg-xl)
- **Font Weights:** Semibold for emphasis, regular for body

### Responsiveness
- **Mobile First:** Optimized for small screens
- **Breakpoints:**
  - sm: 640px
  - md: 768px
  - lg: 1024px
  - xl: 1280px
- **Adaptive Grid:** 1 column (mobile) → 2 columns (tablet) → 4 columns (desktop)

### Animations
- **Smooth Transitions:** 200-300ms duration
- **Hover Effects:** Scale, shadow, and color changes
- **Page Load:** Fade-in and slide-up animations
- **Scroll Behavior:** Smooth scrolling throughout

## Technical Stack
- **React:** Component-based architecture
- **Tailwind CSS:** Utility-first styling
- **Lucide React:** Icon library
- **Responsive Images:** Unsplash API for high-quality backgrounds

## Navigation Flow
1. **Landing Page → Module:** Click any module card or CTA buttons
2. **Module → Landing Page:** Click logo/brand in navbar
3. **Smooth Scrolling:** Features link scrolls to modules section

## Usage

### Running the Application
```bash
cd frontend
npm install
npm start
```

### Viewing the Landing Page
- Open browser to `http://localhost:3000`
- Landing page is the default view
- Click logo to return from any module

### Customization
- Edit `LandingPage.js` for content changes
- Modify `App.css` and `tailwind.config.js` for styling
- Update module array in `LandingPage.js` to add/remove features

## Components Structure
```
frontend/
├── src/
│   ├── components/
│   │   └── LandingPage.js      # Main landing page component
│   ├── App.js                  # App wrapper with routing logic
│   ├── App.css                 # Global styles and animations
│   └── index.js                # Entry point
```

## Accessibility Features
- Semantic HTML elements
- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast text
- Readable font sizes
- Focus indicators

## Performance Optimization
- Lazy loading for module components
- Optimized images with proper sizing
- CSS animations (GPU-accelerated)
- Minimal JavaScript bundle
- Efficient re-renders with React hooks

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements
- [ ] Add farmer testimonials section
- [ ] Integrate real farmer success stories
- [ ] Add video showcase
- [ ] Multi-language support (Hindi, English)
- [ ] Weather widget on landing page
- [ ] Newsletter signup
- [ ] Live statistics dashboard preview

## Credits
- **Images:** Unsplash (agriculture photography)
- **Icons:** Lucide React
- **Fonts:** System fonts for performance
- **Framework:** React + Tailwind CSS

---

**Last Updated:** November 21, 2025
**Version:** 1.0.0
**Status:** ✅ Production Ready
