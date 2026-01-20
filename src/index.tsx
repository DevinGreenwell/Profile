import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-pages'

// ============ DATA MODELS ============

const FlavorNotes = {
  chocolate: { id: 'chocolate', name: 'Chocolate', icon: '🍫' },
  nutty: { id: 'nutty', name: 'Nutty', icon: '🥜' },
  fruity: { id: 'fruity', name: 'Fruity', icon: '🍑' },
  floral: { id: 'floral', name: 'Floral', icon: '🌸' },
  caramel: { id: 'caramel', name: 'Caramel', icon: '🍯' },
  spicy: { id: 'spicy', name: 'Spicy', icon: '🌶️' },
  earthy: { id: 'earthy', name: 'Earthy', icon: '🌿' },
  citrus: { id: 'citrus', name: 'Citrus', icon: '🍋' },
  berry: { id: 'berry', name: 'Berry', icon: '🫐' },
  vanilla: { id: 'vanilla', name: 'Vanilla', icon: '🍦' }
} as const

const BrewMethods = {
  pourOver: { id: 'pourOver', name: 'Pour Over', icon: '☕', shortDesc: 'Clean & nuanced' },
  espresso: { id: 'espresso', name: 'Espresso', icon: '☕', shortDesc: 'Intense & bold' },
  coldBrew: { id: 'coldBrew', name: 'Cold Brew', icon: '🧊', shortDesc: 'Smooth & sweet' },
  batchBrew: { id: 'batchBrew', name: 'Drip/Batch', icon: '☕', shortDesc: 'Consistent & easy' },
  frenchPress: { id: 'frenchPress', name: 'French Press', icon: '☕', shortDesc: 'Full & rich' },
  aeropress: { id: 'aeropress', name: 'AeroPress', icon: '☕', shortDesc: 'Versatile & quick' },
  moka: { id: 'moka', name: 'Moka Pot', icon: '☕', shortDesc: 'Strong & stovetop' },
  siphon: { id: 'siphon', name: 'Siphon', icon: '☕', shortDesc: 'Theatrical & precise' },
  cupping: { id: 'cupping', name: 'Cupping', icon: '☕', shortDesc: 'Sensory & clean' }
} as const

const BrewMethodDefaults = {
  pourOver: { ratio: 16, tempF: 200, grind: 'Medium-Fine', timeMin: 3.5, timeUnit: 'min' },
  espresso: { ratio: 2.5, tempF: 198, grind: 'Extra Fine', timeMin: 28, timeUnit: 'sec' },
  coldBrew: { ratio: 8, tempF: 55, grind: 'Extra Coarse', timeMin: 18, timeUnit: 'hr' },
  batchBrew: { ratio: 17.5, tempF: 200, grind: 'Medium', timeMin: 5, timeUnit: 'min' },
  frenchPress: { ratio: 15, tempF: 202, grind: 'Coarse', timeMin: 4, timeUnit: 'min' },
  aeropress: { ratio: 14, tempF: 190, grind: 'Medium-Fine', timeMin: 1.5, timeUnit: 'min' },
  moka: { ratio: 10, tempF: 200, grind: 'Fine', timeMin: 4.5, timeUnit: 'min' },
  siphon: { ratio: 16, tempF: 190, grind: 'Medium', timeMin: 1.25, timeUnit: 'min' },
  cupping: { ratio: 16, tempF: 200, grind: 'Medium', timeMin: 4, timeUnit: 'min' }
}

// Bean Database
const BeanDatabase = [
  { id: '1', name: 'Ethiopian Yirgacheffe', origin: 'Ethiopia', notes: ['floral', 'citrus', 'berry'], roast: 'light', acidity: 5, body: 2, sweetness: 4, bitterness: 1, description: 'Bright and complex with distinctive floral aromatics and stone fruit notes.' },
  { id: '2', name: 'Colombian Supremo', origin: 'Colombia', notes: ['chocolate', 'nutty', 'caramel'], roast: 'medium', acidity: 3, body: 3, sweetness: 4, bitterness: 2, description: 'Well-balanced with rich chocolate undertones and a clean, smooth finish.' },
  { id: '3', name: 'Sumatra Mandheling', origin: 'Indonesia', notes: ['earthy', 'spicy', 'chocolate'], roast: 'dark', acidity: 1, body: 5, sweetness: 2, bitterness: 3, description: 'Full-bodied with herbal, earthy complexity and low acidity.' },
  { id: '4', name: 'Guatemalan Antigua', origin: 'Guatemala', notes: ['chocolate', 'spicy', 'citrus'], roast: 'medium', acidity: 4, body: 4, sweetness: 3, bitterness: 2, description: 'Complex with cocoa notes, subtle spice, and a refined acidity.' },
  { id: '5', name: 'Brazilian Santos', origin: 'Brazil', notes: ['nutty', 'chocolate', 'caramel'], roast: 'medium', acidity: 2, body: 3, sweetness: 4, bitterness: 2, description: 'Smooth and sweet with pronounced nut and cocoa flavors.' },
  { id: '6', name: 'Kenya AA', origin: 'Kenya', notes: ['berry', 'citrus', 'fruity'], roast: 'mediumLight', acidity: 5, body: 3, sweetness: 3, bitterness: 2, description: 'Wine-like acidity with bold blackcurrant and grapefruit notes.' },
  { id: '7', name: 'Costa Rican Tarrazú', origin: 'Costa Rica', notes: ['citrus', 'chocolate', 'vanilla'], roast: 'medium', acidity: 4, body: 3, sweetness: 4, bitterness: 1, description: 'Bright and clean with honey sweetness and citrus highlights.' },
  { id: '8', name: 'Jamaican Blue Mountain', origin: 'Jamaica', notes: ['floral', 'nutty', 'chocolate'], roast: 'mediumLight', acidity: 3, body: 3, sweetness: 5, bitterness: 1, description: 'Exceptionally smooth with mild flavor and no bitterness.' },
  { id: '9', name: 'Panama Geisha', origin: 'Panama', notes: ['floral', 'citrus', 'berry'], roast: 'light', acidity: 5, body: 2, sweetness: 5, bitterness: 1, description: 'Delicate jasmine aromatics with tea-like body and tropical fruit.' },
  { id: '10', name: 'Vietnamese Robusta', origin: 'Vietnam', notes: ['earthy', 'chocolate', 'nutty'], roast: 'dark', acidity: 1, body: 5, sweetness: 1, bitterness: 5, description: 'Intense and bold with high caffeine and earthy depth.' },
  { id: '11', name: 'Honduran Marcala', origin: 'Honduras', notes: ['caramel', 'fruity', 'chocolate'], roast: 'medium', acidity: 3, body: 4, sweetness: 4, bitterness: 2, description: 'Sweet caramel notes with a fruit-forward profile.' },
  { id: '12', name: 'Peruvian Chanchamayo', origin: 'Peru', notes: ['nutty', 'vanilla', 'floral'], roast: 'mediumLight', acidity: 3, body: 2, sweetness: 4, bitterness: 1, description: 'Mild and sweet with vanilla undertones and soft floral hints.' },
  { id: '13', name: 'Rwanda Bourbon', origin: 'Rwanda', notes: ['berry', 'floral', 'citrus'], roast: 'light', acidity: 5, body: 2, sweetness: 4, bitterness: 1, description: 'Bright and fruity with delicate floral aromatics.' },
  { id: '14', name: 'Italian Espresso Blend', origin: 'Blend', notes: ['chocolate', 'caramel', 'nutty'], roast: 'dark', acidity: 1, body: 5, sweetness: 2, bitterness: 4, description: 'Classic espresso profile with rich crema and intense flavor.' },
  { id: '15', name: 'Ethiopia Guji Natural', origin: 'Ethiopia', notes: ['berry', 'fruity', 'floral'], roast: 'light', acidity: 5, body: 2, sweetness: 5, bitterness: 1, description: 'Juicy berry sweetness with floral aromatics and a silky finish.' }
]

// ============ RECOMMENDATION ENGINE ============

function scoreBean(bean: typeof BeanDatabase[0], prefs: any, method: string): number {
  let score = 0
  
  // Note matching (highest weight)
  const noteMatches = prefs.chosenNotes.filter((n: string) => bean.notes.includes(n)).length
  score += noteMatches * 10
  
  // Taste balance scoring
  const tasteBalance = prefs.tasteBalance || 2
  if (tasteBalance <= 1) { // Bright
    if (bean.acidity >= 4) score += 8
    if (bean.bitterness <= 2) score += 5
  } else if (tasteBalance >= 4) { // Bold/Intense
    if (bean.bitterness >= 3) score += 8
    if (bean.body >= 4) score += 5
  } else { // Balanced
    if (bean.acidity >= 2 && bean.acidity <= 4) score += 5
  }
  
  // Body preference
  const bodyPref = prefs.bodyPref || 'smooth'
  if (bodyPref === 'clean' && bean.body <= 2) score += 6
  if (bodyPref === 'smooth' && bean.body >= 2 && bean.body <= 4) score += 6
  if (bodyPref === 'heavy' && bean.body >= 4) score += 6
  
  // Method-specific scoring
  if (method === 'pourOver' && bean.acidity >= 3) score += 8
  if (method === 'frenchPress' && bean.body >= 4) score += 8
  if (method === 'coldBrew' && bean.acidity <= 2) score += 8
  if (method === 'espresso' && bean.body >= 3) score += 8
  
  return score
}

function generateRecommendation(prefs: any) {
  const methods = prefs.brewMethods || ['pourOver']
  
  let bestBean = BeanDatabase[0]
  let bestScore = -Infinity
  
  for (const bean of BeanDatabase) {
    let totalScore = 0
    for (const method of methods) {
      totalScore += scoreBean(bean, prefs, method)
    }
    if (totalScore > bestScore) {
      bestScore = totalScore
      bestBean = bean
    }
  }
  
  return {
    bean: bestBean,
    score: bestScore,
    methods: methods,
    flavorExpectation: `Expect notes of ${bestBean.notes.map(n => FlavorNotes[n as keyof typeof FlavorNotes]?.name || n).join(', ')}. ${bestBean.description}`
  }
}

function rankBrewMethods(beanId: string, prefs: any) {
  const bean = BeanDatabase.find(b => b.id === beanId) || BeanDatabase[0]
  const methods = Object.keys(BrewMethods)
  
  const scores = methods.map(method => {
    const score = scoreBean(bean, prefs, method)
    return { method, score }
  })
  
  const maxScore = Math.max(...scores.map(s => s.score))
  const minScore = Math.min(...scores.map(s => s.score))
  const range = Math.max(maxScore - minScore, 1)
  
  return scores
    .map(s => ({
      ...s,
      matchPercent: Math.round(40 + ((s.score - minScore) / range) * 58),
      reasoning: getMethodReasoning(bean, s.method)
    }))
    .sort((a, b) => b.score - a.score)
}

function getMethodReasoning(bean: typeof BeanDatabase[0], method: string): string {
  const reasons: string[] = []
  
  if (method === 'pourOver') {
    if (bean.acidity >= 4) reasons.push('highlights the bright acidity')
    if (bean.notes.includes('floral') || bean.notes.includes('fruity')) reasons.push('showcases delicate floral/fruit notes')
  }
  if (method === 'frenchPress') {
    if (bean.body >= 4) reasons.push('full body shines with immersion')
    if (bean.notes.includes('chocolate')) reasons.push('rich notes come through beautifully')
  }
  if (method === 'coldBrew') {
    if (bean.acidity <= 2) reasons.push('naturally smooth, low-acid profile')
    if (bean.sweetness >= 4) reasons.push('sweetness amplified by cold extraction')
  }
  if (method === 'espresso') {
    if (bean.body >= 3) reasons.push('good body for espresso extraction')
    if (bean.notes.includes('chocolate') || bean.notes.includes('caramel')) reasons.push('develops sweet, syrupy flavors')
  }
  if (method === 'aeropress') {
    reasons.push('versatile—works well with most beans')
  }
  
  return reasons.length > 0 ? reasons.slice(0, 2).join('; ') + '.' : 'A reasonable pairing worth experimenting with.'
}

// ============ HTML TEMPLATES ============

const renderPage = (content: string, currentView: string = 'home') => `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Profile - Coffee and Brew Selector</title>
    <link href="/static/styles.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body>
    <div class="app-container" id="app">
        ${content}
    </div>
    <script src="/static/app.js"></script>
</body>
</html>
`

const homeView = () => `
<div class="branding-header">
    <p class="welcome">Welcome to</p>
    <h1 class="title">Profile</h1>
    <p class="subtitle">Coffee and Brew Selector</p>
</div>

<div style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
    <button class="mode-button" onclick="app.startMode('findCoffee')">
        <div class="icon-circle">
            <i class="fas fa-search"></i>
        </div>
        <div class="content">
            <h3>Find Coffee</h3>
            <p>Find the perfect coffee for your taste</p>
        </div>
        <i class="fas fa-chevron-right chevron"></i>
    </button>

    <button class="mode-button" onclick="app.startMode('haveCoffee')">
        <div class="icon-circle">
            <i class="fas fa-mug-hot"></i>
        </div>
        <div class="content">
            <h3>I Have Coffee</h3>
            <p>Find ways to brew your coffee</p>
        </div>
        <i class="fas fa-chevron-right chevron"></i>
    </button>

    <button class="mode-button" onclick="app.startMode('calculator')">
        <div class="icon-circle">
            <i class="fas fa-sliders-h"></i>
        </div>
        <div class="content">
            <h3>Brew Calculator</h3>
            <p>Dial in your ratio, temp, grind, and time</p>
        </div>
        <i class="fas fa-chevron-right chevron"></i>
    </button>
</div>
`

// ============ HONO APP ============

const app = new Hono()

app.use('/api/*', cors())
app.use('/static/*', serveStatic({ root: './public' }))

// API Routes
app.post('/api/recommend', async (c) => {
  const prefs = await c.req.json()
  const recommendation = generateRecommendation(prefs)
  return c.json(recommendation)
})

app.post('/api/rank-methods', async (c) => {
  const { beanId, prefs } = await c.req.json()
  const ranking = rankBrewMethods(beanId, prefs)
  return c.json(ranking)
})

app.get('/api/beans', (c) => {
  return c.json(BeanDatabase)
})

app.get('/api/beans/:id', (c) => {
  const id = c.req.param('id')
  const bean = BeanDatabase.find(b => b.id === id)
  if (!bean) return c.json({ error: 'Bean not found' }, 404)
  return c.json(bean)
})

// Main page
app.get('/', (c) => {
  return c.html(renderPage(homeView()))
})

export default app
