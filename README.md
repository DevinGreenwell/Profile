# Profile - Coffee and Brew Selector

A web application version of the iOS BrewSelector app, built with Hono and Cloudflare Pages.

## Project Overview
- **Name**: Profile - Coffee and Brew Selector
- **Goal**: Help coffee enthusiasts find the perfect coffee and brewing method based on their taste preferences
- **Platform**: Web (Cloudflare Pages)
- **Tech Stack**: Hono + TypeScript + Vanilla JavaScript + TailwindCSS-inspired custom CSS

## Live Demo
- **Development URL**: https://3000-inh4iitmvh0n9fnmabaac-5c13a017.sandbox.novita.ai
- **Production**: Deploy to Cloudflare Pages

## Features

### ✅ Completed Features

1. **Find Coffee Mode**
   - Select preferred brewing methods (Pour Over, Espresso, Cold Brew, etc.)
   - Choose flavor notes (Chocolate, Nutty, Fruity, Floral, etc.)
   - Set taste balance (Bright → Intense)
   - Configure milk, sweetener, and body preferences
   - Select experience level (Newbie → Expert)
   - Get personalized coffee bean recommendations

2. **I Have Coffee Mode**
   - Browse database of 15+ coffee beans with detailed profiles
   - Search beans by name or origin
   - Set your taste preferences
   - Get ranked brewing methods with match percentages
   - View optimal brewing parameters for top method

3. **Brew Calculator**
   - Interactive ratio gauge with visual strength indicator
   - Support for 9 brewing methods
   - Quick dose presets (10g-60g)
   - Adjustable coffee, water, temperature, grind, and brew time
   - Ratio locking feature
   - Reset to recommended defaults

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Main application page |
| GET | `/api/beans` | List all coffee beans |
| GET | `/api/beans/:id` | Get specific bean details |
| POST | `/api/recommend` | Get coffee recommendation based on preferences |
| POST | `/api/rank-methods` | Rank brewing methods for a specific bean |

### Request/Response Examples

**POST /api/recommend**
```json
// Request
{
  "brewMethods": ["pourOver", "espresso"],
  "chosenNotes": ["chocolate", "nutty"],
  "tasteBalance": 2,
  "milkPreference": "None",
  "sweetness": "No Sweetener",
  "bodyPref": "Medium/Smooth",
  "experience": "casual"
}

// Response
{
  "bean": {
    "id": "2",
    "name": "Colombian Supremo",
    "origin": "Colombia",
    "notes": ["chocolate", "nutty", "caramel"],
    ...
  },
  "score": 85,
  "methods": ["pourOver", "espresso"],
  "flavorExpectation": "Expect notes of Chocolate, Nutty, Caramel..."
}
```

## Data Models

### Coffee Bean
- Name, Origin, Description
- Flavor Notes (chocolate, nutty, fruity, etc.)
- Roast Level (light, medium, dark)
- Characteristics: acidity, body, sweetness, bitterness (1-5 scale)

### User Preferences
- Brew Methods (multi-select)
- Flavor Notes (multi-select)
- Taste Balance (0-4 scale: Bright to Intense)
- Milk/Sweetener preferences
- Body preference
- Experience level

### Brew Method Defaults
Each method has recommended:
- Water to coffee ratio
- Water temperature
- Grind size
- Brew time

## User Guide

1. **Finding Coffee**: Start with "Find Coffee" to discover beans matching your taste. Select your preferred brewing methods, choose flavor notes you enjoy, and dial in your preferences.

2. **Have Coffee Already**: Use "I Have Coffee" if you already have beans and want to know the best brewing method. Select your bean and preferences to see ranked methods.

3. **Brew Calculator**: Use the calculator to dial in your exact brew parameters. The gauge shows real-time ratio feedback with strength indication.

## Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Local Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Sandbox Development
```bash
# Build first
npm run build

# Start with PM2
pm2 start ecosystem.config.cjs
```

## Deployment

### Cloudflare Pages
```bash
# Build and deploy
npm run deploy

# Or deploy to specific project
npm run deploy:prod
```

## Project Structure
```
webapp/
├── src/
│   └── index.tsx       # Hono app with API routes and HTML rendering
├── public/
│   └── static/
│       ├── app.js      # Frontend JavaScript (SPA logic)
│       └── styles.css  # Custom CSS (iOS app theme)
├── dist/               # Build output
├── ecosystem.config.cjs # PM2 configuration
├── package.json
├── tsconfig.json
├── vite.config.ts
└── wrangler.jsonc
```

## Theme Colors (Matching iOS App)
- **Deep Navy**: `rgb(31, 31, 31)` - Main background
- **Card Navy**: `rgb(56, 56, 56)` - Card backgrounds
- **Copper/Rust**: `rgb(198, 93, 59)` - Primary accent
- **Amber**: `rgb(217, 115, 77)` - Secondary accent
- **Cream**: `rgb(242, 242, 240)` - Text
- **Fog Grey**: `rgb(141, 153, 174)` - Secondary text

## License
Based on the BrewSelector iOS app from the Profile GitHub repository.

## Last Updated
January 2025
