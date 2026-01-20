// BrewSelector Web App - Main JavaScript

// ============ DATA ============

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
};

const BrewMethods = {
  pourOver: { id: 'pourOver', name: 'Pour Over', icon: '☕', shortDesc: 'Clean & nuanced' },
  espresso: { id: 'espresso', name: 'Espresso', icon: '☕', shortDesc: 'Intense & bold' },
  coldBrew: { id: 'coldBrew', name: 'Cold Brew', icon: '🧊', shortDesc: 'Smooth & sweet' },
  batchBrew: { id: 'batchBrew', name: 'Drip/Batch', icon: '☕', shortDesc: 'Consistent & easy' },
  frenchPress: { id: 'frenchPress', name: 'French Press', icon: '☕', shortDesc: 'Full & rich' },
  aeropress: { id: 'aeropress', name: 'AeroPress', icon: '☕', shortDesc: 'Versatile & quick' },
  moka: { id: 'moka', name: 'Moka Pot', icon: '🫖', shortDesc: 'Strong & stovetop' },
  siphon: { id: 'siphon', name: 'Siphon', icon: '⚗️', shortDesc: 'Theatrical & precise' },
  cupping: { id: 'cupping', name: 'Cupping', icon: '☕', shortDesc: 'Sensory & clean' }
};

const BrewMethodDefaults = {
  pourOver: { ratio: 16, tempF: 200, grind: 'Medium-Fine', timeMin: 3.5, timeUnit: 'min', timeRange: [2, 7] },
  espresso: { ratio: 2.5, tempF: 198, grind: 'Extra Fine', timeMin: 28, timeUnit: 'sec', timeRange: [10, 60] },
  coldBrew: { ratio: 8, tempF: 55, grind: 'Extra Coarse', timeMin: 18, timeUnit: 'hr', timeRange: [8, 30] },
  batchBrew: { ratio: 17.5, tempF: 200, grind: 'Medium', timeMin: 5, timeUnit: 'min', timeRange: [3, 10] },
  frenchPress: { ratio: 15, tempF: 202, grind: 'Coarse', timeMin: 4, timeUnit: 'min', timeRange: [2, 8] },
  aeropress: { ratio: 14, tempF: 190, grind: 'Medium-Fine', timeMin: 1.5, timeUnit: 'min', timeRange: [0.5, 5] },
  moka: { ratio: 10, tempF: 200, grind: 'Fine', timeMin: 4.5, timeUnit: 'min', timeRange: [2, 8] },
  siphon: { ratio: 16, tempF: 190, grind: 'Medium', timeMin: 1.25, timeUnit: 'min', timeRange: [0.5, 4] },
  cupping: { ratio: 16, tempF: 200, grind: 'Medium', timeMin: 4, timeUnit: 'min', timeRange: [2, 8] }
};

const GrindSizes = ['Extra Fine', 'Fine', 'Medium-Fine', 'Medium', 'Medium-Coarse', 'Coarse', 'Extra Coarse'];

const ExperienceLevels = [
  { id: 'beginner', name: 'Newbie', desc: 'Just starting your coffee journey; keeping it simple' },
  { id: 'casual', name: 'Casual', desc: 'A daily drinker who knows what they like' },
  { id: 'enthusiast', name: 'Enthusiast', desc: 'Invested in the craft, exploring origins and techniques' },
  { id: 'expert', name: 'Expert', desc: 'Industry professional or deeply obsessive about extraction' }
];

const TasteBalanceLabels = ['Bright', 'Clean', 'Neutral', 'Bold', 'Intense'];
const BodyPreferences = ['Light/Clean', 'Medium/Smooth', 'Full/Heavy'];
const MilkPreferences = ['None', 'Light', 'Moderate', 'Heavy'];
const SweetnessPreferences = ['No Sweetener', 'Light', 'Moderate', 'Heavy'];

// ============ APP STATE ============

const app = {
  state: {
    mode: null, // 'findCoffee', 'haveCoffee', 'calculator'
    step: 0,
    prefs: {
      brewMethods: ['pourOver'],
      chosenNotes: [],
      tasteBalance: 2,
      milkPreference: 'None',
      sweetness: 'No Sweetener',
      bodyPref: 'Medium/Smooth',
      experience: 'casual'
    },
    selectedBean: null,
    recommendation: null,
    methodRanking: null,
    beans: [],
    calc: {
      method: 'pourOver',
      coffeeGrams: 20,
      waterGrams: 320,
      tempF: 200,
      grind: 'Medium-Fine',
      brewTime: 3.5,
      ratioLocked: true
    }
  },

  // ============ NAVIGATION ============

  startMode(mode) {
    this.state.mode = mode;
    this.state.step = 0;
    this.state.recommendation = null;
    this.state.methodRanking = null;
    this.state.selectedBean = null;
    
    if (mode === 'haveCoffee') {
      this.loadBeans();
    }
    
    this.render();
  },

  goBack() {
    if (this.state.step > 0) {
      this.state.step--;
    } else {
      this.state.mode = null;
    }
    this.render();
  },

  nextStep() {
    this.state.step++;
    this.render();
  },

  goHome() {
    this.state.mode = null;
    this.state.step = 0;
    this.render();
  },

  // ============ DATA LOADING ============

  async loadBeans() {
    try {
      const res = await fetch('/api/beans');
      this.state.beans = await res.json();
    } catch (e) {
      console.error('Failed to load beans:', e);
    }
  },

  // ============ PREFERENCE UPDATES ============

  toggleBrewMethod(methodId) {
    const methods = this.state.prefs.brewMethods;
    const idx = methods.indexOf(methodId);
    if (idx >= 0) {
      if (methods.length > 1) methods.splice(idx, 1);
    } else {
      methods.push(methodId);
    }
    this.render();
  },

  toggleFlavorNote(noteId) {
    const notes = this.state.prefs.chosenNotes;
    const idx = notes.indexOf(noteId);
    if (idx >= 0) {
      notes.splice(idx, 1);
    } else {
      notes.push(noteId);
    }
    this.render();
  },

  setTasteBalance(value) {
    this.state.prefs.tasteBalance = parseInt(value);
    this.render();
  },

  setMilkPreference(value) {
    this.state.prefs.milkPreference = value;
    this.render();
  },

  setSweetness(value) {
    this.state.prefs.sweetness = value;
    this.render();
  },

  setBodyPref(value) {
    this.state.prefs.bodyPref = value;
    this.render();
  },

  setExperience(value) {
    this.state.prefs.experience = value;
    this.render();
  },

  selectBean(beanId) {
    this.state.selectedBean = this.state.beans.find(b => b.id === beanId);
    this.render();
  },

  // ============ CALCULATOR ============

  setCalcMethod(method) {
    const defaults = BrewMethodDefaults[method];
    this.state.calc.method = method;
    this.state.calc.tempF = defaults.tempF;
    this.state.calc.grind = defaults.grind;
    this.state.calc.brewTime = defaults.timeMin;
    if (this.state.calc.ratioLocked) {
      this.state.calc.waterGrams = this.state.calc.coffeeGrams * defaults.ratio;
    }
    this.render();
  },

  setCalcCoffee(grams) {
    this.state.calc.coffeeGrams = parseFloat(grams) || 0;
    if (this.state.calc.ratioLocked) {
      const ratio = BrewMethodDefaults[this.state.calc.method].ratio;
      this.state.calc.waterGrams = this.state.calc.coffeeGrams * ratio;
    }
    this.render();
  },

  setCalcWater(grams) {
    this.state.calc.waterGrams = parseFloat(grams) || 0;
    this.render();
  },

  setCalcTemp(temp) {
    this.state.calc.tempF = parseFloat(temp) || 0;
    this.render();
  },

  setCalcGrind(grind) {
    this.state.calc.grind = grind;
    this.render();
  },

  setCalcTime(time) {
    this.state.calc.brewTime = parseFloat(time) || 0;
    this.render();
  },

  toggleRatioLock() {
    this.state.calc.ratioLocked = !this.state.calc.ratioLocked;
    this.render();
  },

  setQuickDose(grams) {
    this.setCalcCoffee(grams);
  },

  resetCalcToDefaults() {
    const defaults = BrewMethodDefaults[this.state.calc.method];
    this.state.calc.tempF = defaults.tempF;
    this.state.calc.grind = defaults.grind;
    this.state.calc.brewTime = defaults.timeMin;
    this.state.calc.waterGrams = this.state.calc.coffeeGrams * defaults.ratio;
    this.state.calc.ratioLocked = true;
    this.render();
  },

  // ============ RECOMMENDATIONS ============

  async getRecommendation() {
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.state.prefs)
      });
      this.state.recommendation = await res.json();
      this.state.step++;
      this.render();
    } catch (e) {
      console.error('Failed to get recommendation:', e);
    }
  },

  async getMethodRanking() {
    if (!this.state.selectedBean) return;
    try {
      const res = await fetch('/api/rank-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beanId: this.state.selectedBean.id,
          prefs: this.state.prefs
        })
      });
      this.state.methodRanking = await res.json();
      this.state.step++;
      this.render();
    } catch (e) {
      console.error('Failed to get method ranking:', e);
    }
  },

  // ============ RENDERING ============

  render() {
    const container = document.getElementById('app');
    if (!container) return;

    let content = '';

    if (!this.state.mode) {
      content = this.renderHome();
    } else if (this.state.mode === 'findCoffee') {
      content = this.renderFindCoffee();
    } else if (this.state.mode === 'haveCoffee') {
      content = this.renderHaveCoffee();
    } else if (this.state.mode === 'calculator') {
      content = this.renderCalculator();
    }

    container.innerHTML = content;
  },

  renderHome() {
    return `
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
    `;
  },

  // ============ FIND COFFEE FLOW ============

  renderFindCoffee() {
    const step = this.state.step;
    
    if (step === 0) return this.renderFindCoffeeStep1();
    if (step === 1) return this.renderFindCoffeeStep2();
    if (step === 2) return this.renderFindCoffeeResult();
    
    return '';
  },

  renderFindCoffeeStep1() {
    const prefs = this.state.prefs;
    
    return `
      ${this.renderNavBar('Step 1 of 2')}
      
      <div class="section-header">
        <h2>How do you brew?</h2>
        <p>Select one or more brewing methods</p>
      </div>
      
      <div class="brew-method-grid">
        ${Object.entries(BrewMethods).map(([id, m]) => `
          <div class="brew-method-card ${prefs.brewMethods.includes(id) ? 'selected' : ''}" 
               onclick="app.toggleBrewMethod('${id}')">
            <span class="icon">${m.icon}</span>
            <span class="name">${m.name}</span>
            <span class="desc">${m.shortDesc}</span>
          </div>
        `).join('')}
      </div>
      
      <div class="divider"></div>
      
      <div class="section-header">
        <h2>Flavor Notes</h2>
        <p>Pick 2-4 (optional)</p>
      </div>
      
      <div class="flavor-notes-grid">
        ${Object.entries(FlavorNotes).map(([id, n]) => `
          <div class="flavor-chip ${prefs.chosenNotes.includes(id) ? 'selected' : ''}"
               onclick="app.toggleFlavorNote('${id}')">
            <span class="emoji">${n.icon}</span>
            <span class="label">${n.name}</span>
          </div>
        `).join('')}
      </div>
      
      <div class="footer-spacer"></div>
      
      <div style="position: fixed; bottom: 0; left: 0; right: 0; padding: 16px; background: var(--dark-chocolate);">
        <div style="max-width: 480px; margin: 0 auto;">
          <button class="btn btn-primary" onclick="app.nextStep()">
            Continue <i class="fas fa-arrow-right" style="margin-left: 8px;"></i>
          </button>
        </div>
      </div>
    `;
  },

  renderFindCoffeeStep2() {
    const prefs = this.state.prefs;
    
    return `
      ${this.renderNavBar('Step 2 of 2')}
      
      <div class="section-header">
        <h2>Your Preferences</h2>
        <p>Dial it in, then get your match</p>
      </div>
      
      <div class="card">
        <div style="margin-bottom: 16px;">
          <label style="font-size: 14px; font-weight: 500; color: var(--cream); display: block; margin-bottom: 8px;">
            Taste Balance
          </label>
          <div class="taste-slider-container">
            <input type="range" class="taste-slider" min="0" max="4" value="${prefs.tasteBalance}"
                   onchange="app.setTasteBalance(this.value)">
            <div class="taste-labels">
              ${TasteBalanceLabels.map((l, i) => `<span style="${prefs.tasteBalance === i ? 'color: var(--copper); font-weight: 600;' : ''}">${l}</span>`).join('')}
            </div>
          </div>
        </div>
        
        <div class="divider"></div>
        
        <div class="preference-row">
          <label>Milk / Cream</label>
          <select class="preference-select" onchange="app.setMilkPreference(this.value)">
            ${MilkPreferences.map(p => `<option value="${p}" ${prefs.milkPreference === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        
        <div class="divider"></div>
        
        <div class="preference-row">
          <label>Sweetener</label>
          <select class="preference-select" onchange="app.setSweetness(this.value)">
            ${SweetnessPreferences.map(p => `<option value="${p}" ${prefs.sweetness === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        
        <div class="divider"></div>
        
        <div style="padding: 12px 0;">
          <label style="font-size: 14px; font-weight: 600; color: var(--cream); display: block; margin-bottom: 10px;">
            Body / Mouthfeel
          </label>
          <div class="chip-row">
            ${BodyPreferences.map(p => `
              <button class="selectable-chip ${prefs.bodyPref === p ? 'selected' : ''}"
                      onclick="app.setBodyPref('${p}')">${p}</button>
            `).join('')}
          </div>
        </div>
      </div>
      
      <div style="margin-bottom: 16px;">
        <label style="font-size: 14px; font-weight: 600; color: var(--cream); display: block; margin-bottom: 12px;">
          Experience Level
        </label>
        <div class="experience-list">
          ${ExperienceLevels.map(l => `
            <div class="experience-row ${prefs.experience === l.id ? 'selected' : ''}"
                 onclick="app.setExperience('${l.id}')">
              <div class="desc">${l.desc}</div>
              <div class="level-name">${l.name}</div>
              <div class="radio"></div>
            </div>
          `).join('')}
        </div>
      </div>
      
      ${this.renderProfileReview()}
      
      <div class="footer-spacer"></div>
      
      <div style="position: fixed; bottom: 0; left: 0; right: 0; padding: 16px; background: var(--dark-chocolate);">
        <div style="max-width: 480px; margin: 0 auto;">
          <button class="btn btn-primary" onclick="app.getRecommendation()">
            <i class="fas fa-magic" style="margin-right: 8px;"></i> Get My Recommendation
          </button>
        </div>
      </div>
    `;
  },

  renderProfileReview() {
    const prefs = this.state.prefs;
    
    return `
      <div class="section-header">
        <h2>Your Profile</h2>
      </div>
      
      <div class="profile-review">
        <div class="profile-review-header">
          <div class="methods-grid">
            ${prefs.brewMethods.map(id => {
              const m = BrewMethods[id];
              return `
                <div class="method-badge">
                  <span class="icon">${m.icon}</span>
                  <span class="name">${m.name}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 10px; font-weight: 700;">Experience</span>
            <span style="font-size: 12px; font-weight: 600; background: rgba(0,0,0,0.12); padding: 4px 10px; border-radius: 12px;">
              ${ExperienceLevels.find(l => l.id === prefs.experience)?.name || 'Casual'}
            </span>
          </div>
        </div>
        
        <div class="profile-review-body">
          ${prefs.chosenNotes.length > 0 ? `
            <div class="notes-row">
              <div class="label">TASTING NOTES</div>
              <div class="notes-chips">
                ${prefs.chosenNotes.map(id => {
                  const n = FlavorNotes[id];
                  return `<span class="note-chip">${n.icon} ${n.name}</span>`;
                }).join('')}
              </div>
            </div>
          ` : ''}
          
          <div class="specs-grid">
            <div class="spec-item">
              <span class="label">BODY</span>
              <span class="value">${prefs.bodyPref}</span>
            </div>
            <div class="spec-item">
              <span class="label">TASTE</span>
              <span class="value">${TasteBalanceLabels[prefs.tasteBalance]}</span>
            </div>
            <div class="spec-item">
              <span class="label">SWEETENER</span>
              <span class="value">${prefs.sweetness}</span>
            </div>
            <div class="spec-item">
              <span class="label">MILK</span>
              <span class="value">${prefs.milkPreference}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderFindCoffeeResult() {
    const rec = this.state.recommendation;
    if (!rec) return '<div class="loading"><div class="loading-spinner"></div><div class="loading-text">Loading...</div></div>';
    
    return `
      ${this.renderNavBar('Your Match')}
      
      <div class="result-card">
        <div class="result-header">
          <h2>${rec.bean.name}</h2>
          <div class="origin">${rec.bean.origin}</div>
        </div>
        
        <div class="result-body">
          <div class="result-section">
            <h3>FLAVOR PROFILE</h3>
            <div class="notes-chips" style="margin-top: 8px;">
              ${rec.bean.notes.map(id => {
                const n = FlavorNotes[id];
                return `<span class="note-chip">${n?.icon || ''} ${n?.name || id}</span>`;
              }).join('')}
            </div>
          </div>
          
          <div class="result-section">
            <h3>WHAT TO EXPECT</h3>
            <p>${rec.flavorExpectation}</p>
          </div>
          
          <div class="result-section">
            <h3>RECOMMENDED BREW METHODS</h3>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px;">
              ${rec.methods.map(id => {
                const m = BrewMethods[id];
                return `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 6px 12px; background: rgba(198, 93, 59, 0.15); border-radius: 8px; font-size: 13px; color: var(--cream);">
                  ${m.icon} ${m.name}
                </span>`;
              }).join('')}
            </div>
          </div>
          
          <div class="result-section">
            <h3>BREWING PARAMETERS</h3>
            <div class="params-grid" style="margin-top: 8px;">
              ${rec.methods.slice(0, 1).map(id => {
                const d = BrewMethodDefaults[id];
                return `
                  <div class="param-item">
                    <div class="label">RATIO</div>
                    <div class="value">1:${d.ratio}</div>
                  </div>
                  <div class="param-item">
                    <div class="label">TEMPERATURE</div>
                    <div class="value">${d.tempF}°F</div>
                  </div>
                  <div class="param-item">
                    <div class="label">GRIND</div>
                    <div class="value">${d.grind}</div>
                  </div>
                  <div class="param-item">
                    <div class="label">BREW TIME</div>
                    <div class="value">${d.timeMin} ${d.timeUnit}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
      
      <div class="tip-box">
        <div class="tip-title">💡 Pro Tip</div>
        <div class="tip-content">
          Start with the recommended parameters and adjust based on taste. If it's too bitter, try a coarser grind or shorter brew time. Too sour? Go finer or longer.
        </div>
      </div>
      
      <div style="margin-top: 24px;">
        <button class="btn btn-secondary" onclick="app.goHome()">
          <i class="fas fa-home" style="margin-right: 8px;"></i> Back to Home
        </button>
      </div>
      
      <div class="footer-spacer"></div>
    `;
  },

  // ============ HAVE COFFEE FLOW ============

  renderHaveCoffee() {
    const step = this.state.step;
    
    if (step === 0) return this.renderHaveCoffeeStep1();
    if (step === 1) return this.renderHaveCoffeeStep2();
    if (step === 2) return this.renderHaveCoffeeResult();
    
    return '';
  },

  renderHaveCoffeeStep1() {
    const beans = this.state.beans;
    const selected = this.state.selectedBean;
    
    return `
      ${this.renderNavBar('Step 1 of 2')}
      
      <div class="section-header">
        <h2>Select Your Coffee</h2>
        <p>Choose from the database or describe your bean</p>
      </div>
      
      <div class="search-container">
        <i class="fas fa-search search-icon"></i>
        <input type="text" class="search-input" placeholder="Search beans..." 
               oninput="app.filterBeans(this.value)">
      </div>
      
      <div class="bean-list" id="beanList">
        ${beans.map(bean => `
          <div class="bean-card ${selected?.id === bean.id ? 'selected' : ''}"
               onclick="app.selectBean('${bean.id}')">
            <div class="bean-header">
              <div>
                <div class="bean-name">${bean.name}</div>
                <div class="bean-origin">${bean.origin}</div>
              </div>
              ${selected?.id === bean.id ? '<i class="fas fa-check-circle" style="color: var(--copper); font-size: 20px;"></i>' : ''}
            </div>
            <div class="bean-notes">
              ${bean.notes.map(id => {
                const n = FlavorNotes[id];
                return `<span class="bean-note">${n?.icon || ''} ${n?.name || id}</span>`;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      
      <div class="footer-spacer"></div>
      
      <div style="position: fixed; bottom: 0; left: 0; right: 0; padding: 16px; background: var(--dark-chocolate);">
        <div style="max-width: 480px; margin: 0 auto;">
          <button class="btn btn-primary" onclick="app.nextStep()" ${!selected ? 'disabled style="opacity: 0.5;"' : ''}>
            Continue <i class="fas fa-arrow-right" style="margin-left: 8px;"></i>
          </button>
        </div>
      </div>
    `;
  },

  filterBeans(query) {
    const q = query.toLowerCase();
    const filtered = this.state.beans.filter(b => 
      b.name.toLowerCase().includes(q) || 
      b.origin.toLowerCase().includes(q)
    );
    
    const container = document.getElementById('beanList');
    if (container) {
      container.innerHTML = filtered.map(bean => `
        <div class="bean-card ${this.state.selectedBean?.id === bean.id ? 'selected' : ''}"
             onclick="app.selectBean('${bean.id}')">
          <div class="bean-header">
            <div>
              <div class="bean-name">${bean.name}</div>
              <div class="bean-origin">${bean.origin}</div>
            </div>
            ${this.state.selectedBean?.id === bean.id ? '<i class="fas fa-check-circle" style="color: var(--copper); font-size: 20px;"></i>' : ''}
          </div>
          <div class="bean-notes">
            ${bean.notes.map(id => {
              const n = FlavorNotes[id];
              return `<span class="bean-note">${n?.icon || ''} ${n?.name || id}</span>`;
            }).join('')}
          </div>
        </div>
      `).join('');
    }
  },

  renderHaveCoffeeStep2() {
    const prefs = this.state.prefs;
    const bean = this.state.selectedBean;
    
    return `
      ${this.renderNavBar('Step 2 of 2')}
      
      <div class="card" style="margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 50px; height: 50px; background: var(--copper); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 24px;">☕</span>
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 600; color: var(--cream);">${bean?.name || 'Selected Bean'}</div>
            <div style="font-size: 13px; color: var(--fog-grey);">${bean?.origin || ''}</div>
          </div>
        </div>
      </div>
      
      <div class="section-header">
        <h2>Your Preferences</h2>
        <p>Help us find the best brewing method</p>
      </div>
      
      <div class="card">
        <div style="margin-bottom: 16px;">
          <label style="font-size: 14px; font-weight: 500; color: var(--cream); display: block; margin-bottom: 8px;">
            Taste Balance Preference
          </label>
          <div class="taste-slider-container">
            <input type="range" class="taste-slider" min="0" max="4" value="${prefs.tasteBalance}"
                   onchange="app.setTasteBalance(this.value)">
            <div class="taste-labels">
              ${TasteBalanceLabels.map((l, i) => `<span style="${prefs.tasteBalance === i ? 'color: var(--copper); font-weight: 600;' : ''}">${l}</span>`).join('')}
            </div>
          </div>
        </div>
        
        <div class="divider"></div>
        
        <div class="preference-row">
          <label>Milk / Cream</label>
          <select class="preference-select" onchange="app.setMilkPreference(this.value)">
            ${MilkPreferences.map(p => `<option value="${p}" ${prefs.milkPreference === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        
        <div class="divider"></div>
        
        <div style="padding: 12px 0;">
          <label style="font-size: 14px; font-weight: 600; color: var(--cream); display: block; margin-bottom: 10px;">
            Body Preference
          </label>
          <div class="chip-row">
            ${BodyPreferences.map(p => `
              <button class="selectable-chip ${prefs.bodyPref === p ? 'selected' : ''}"
                      onclick="app.setBodyPref('${p}')">${p}</button>
            `).join('')}
          </div>
        </div>
      </div>
      
      <div class="footer-spacer"></div>
      
      <div style="position: fixed; bottom: 0; left: 0; right: 0; padding: 16px; background: var(--dark-chocolate);">
        <div style="max-width: 480px; margin: 0 auto;">
          <button class="btn btn-primary" onclick="app.getMethodRanking()">
            <i class="fas fa-sort-amount-down" style="margin-right: 8px;"></i> Rank Brew Methods
          </button>
        </div>
      </div>
    `;
  },

  renderHaveCoffeeResult() {
    const ranking = this.state.methodRanking;
    const bean = this.state.selectedBean;
    
    if (!ranking) return '<div class="loading"><div class="loading-spinner"></div><div class="loading-text">Loading...</div></div>';
    
    return `
      ${this.renderNavBar('Best Methods')}
      
      <div class="card" style="margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 50px; height: 50px; background: var(--copper); border-radius: 12px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 24px;">☕</span>
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 600; color: var(--cream);">${bean?.name || 'Selected Bean'}</div>
            <div style="font-size: 13px; color: var(--fog-grey);">${bean?.origin || ''}</div>
          </div>
        </div>
      </div>
      
      <div class="section-header">
        <h2>Brew Method Rankings</h2>
        <p>Based on your preferences and bean characteristics</p>
      </div>
      
      <div class="ranking-list">
        ${ranking.slice(0, 6).map((r, i) => {
          const m = BrewMethods[r.method];
          return `
            <div class="ranking-item">
              <div class="rank">#${i + 1}</div>
              <div style="font-size: 24px; margin: 0 12px;">${m?.icon || '☕'}</div>
              <div class="method-info">
                <div class="method-name">${m?.name || r.method}</div>
                <div class="method-reason">${r.reasoning}</div>
              </div>
              <div class="match-percent">${r.matchPercent}%</div>
            </div>
          `;
        }).join('')}
      </div>
      
      <div style="margin-top: 24px;">
        <div class="section-header">
          <h2>Top Pick Parameters</h2>
        </div>
        
        ${ranking.length > 0 ? (() => {
          const topMethod = ranking[0].method;
          const d = BrewMethodDefaults[topMethod];
          return `
            <div class="params-grid">
              <div class="param-item">
                <div class="label">RATIO</div>
                <div class="value">1:${d.ratio}</div>
              </div>
              <div class="param-item">
                <div class="label">TEMPERATURE</div>
                <div class="value">${d.tempF}°F</div>
              </div>
              <div class="param-item">
                <div class="label">GRIND</div>
                <div class="value">${d.grind}</div>
              </div>
              <div class="param-item">
                <div class="label">BREW TIME</div>
                <div class="value">${d.timeMin} ${d.timeUnit}</div>
              </div>
            </div>
          `;
        })() : ''}
      </div>
      
      <div style="margin-top: 24px;">
        <button class="btn btn-secondary" onclick="app.goHome()">
          <i class="fas fa-home" style="margin-right: 8px;"></i> Back to Home
        </button>
      </div>
      
      <div class="footer-spacer"></div>
    `;
  },

  // ============ CALCULATOR ============

  renderCalculator() {
    const calc = this.state.calc;
    const defaults = BrewMethodDefaults[calc.method];
    const currentRatio = calc.coffeeGrams > 0 ? calc.waterGrams / calc.coffeeGrams : 0;
    
    // Gauge calculations
    const maxRatio = 25;
    const minRatio = 1;
    const clampedRatio = Math.max(minRatio, Math.min(maxRatio, currentRatio));
    const fillAmount = (maxRatio - clampedRatio) / (maxRatio - minRatio);
    
    // Strength label
    let strengthLabel = 'Golden Balance';
    if (currentRatio < 2.5) strengthLabel = 'Espresso / Ristretto';
    else if (currentRatio < 5) strengthLabel = 'Espresso / Lungo';
    else if (currentRatio < 8.5) strengthLabel = 'Cold Brew Concentrate';
    else if (currentRatio < 13) strengthLabel = 'Strong';
    else if (currentRatio < 15.5) strengthLabel = 'Full-Bodied';
    else if (currentRatio < 18.5) strengthLabel = 'Golden Balance';
    else if (currentRatio < 22) strengthLabel = 'Delicate';
    else strengthLabel = 'Weak / Watery';
    
    // Arc calculations
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const arcStart = 0.15;
    const arcEnd = 0.85;
    const arcLength = (arcEnd - arcStart) * circumference;
    const filledLength = arcLength * fillAmount;
    
    return `
      ${this.renderNavBar('Brew Calculator')}
      
      <div class="gauge-container">
        <div class="ratio-gauge">
          <svg width="220" height="220" viewBox="0 0 220 220">
            <defs>
              <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style="stop-color: var(--fog-grey);"/>
                <stop offset="50%" style="stop-color: var(--amber);"/>
                <stop offset="100%" style="stop-color: var(--copper);"/>
              </linearGradient>
            </defs>
            <circle class="gauge-track" cx="110" cy="110" r="${radius}"
                    stroke-dasharray="${arcLength} ${circumference}"
                    stroke-dashoffset="${-arcStart * circumference}"/>
            <circle class="gauge-fill" cx="110" cy="110" r="${radius}"
                    stroke-dasharray="${filledLength} ${circumference}"
                    stroke-dashoffset="${-arcStart * circumference}"/>
          </svg>
          <div class="gauge-center">
            <div class="ratio-label">RATIO</div>
            <div class="ratio-value">1<span>:</span>${currentRatio.toFixed(1)}</div>
            <div class="strength-label">${strengthLabel.toUpperCase()}</div>
          </div>
        </div>
      </div>
      
      <div class="calc-controls">
        <div style="margin-bottom: 12px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--light-tan); margin-bottom: 6px;">METHOD</div>
          <div class="method-scroll">
            ${Object.entries(BrewMethods).map(([id, m]) => `
              <div class="method-pill ${calc.method === id ? 'selected' : ''}"
                   onclick="app.setCalcMethod('${id}')">
                <span class="icon">${m.icon}</span>
                <span class="name">${m.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div style="margin-bottom: 12px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--light-tan); margin-bottom: 6px;">QUICK DOSE</div>
          <div class="quick-dose-row">
            ${[10, 20, 30, 40, 50, 60].map(g => `
              <button class="dose-btn ${Math.abs(calc.coffeeGrams - g) < 0.5 ? 'selected' : ''}"
                      onclick="app.setQuickDose(${g})">${g}g</button>
            `).join('')}
          </div>
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <div style="font-size: 11px; font-weight: 700; color: var(--light-tan);">SETTINGS</div>
          <button class="btn-ghost" style="font-size: 12px;" onclick="app.resetCalcToDefaults()">
            <i class="fas fa-undo" style="margin-right: 4px;"></i> Reset
          </button>
        </div>
        <div style="font-size: 10px; color: var(--fog-grey); margin-bottom: 12px;">
          Recommended: 1:${defaults.ratio} • ${defaults.tempF}°F • ${defaults.grind} • ${defaults.timeMin} ${defaults.timeUnit}
        </div>
        
        <div class="settings-row">
          <label>Coffee <span class="unit">g</span></label>
          <input type="number" value="${calc.coffeeGrams}" step="1" min="1" max="100"
                 onchange="app.setCalcCoffee(this.value)">
        </div>
        
        <div class="settings-row">
          <label>Water <span class="unit">ml</span></label>
          <input type="number" value="${Math.round(calc.waterGrams)}" step="1" min="1" max="1500"
                 onchange="app.setCalcWater(this.value)">
        </div>
        
        <div class="settings-row">
          <label>Ratio <i class="fas ${calc.ratioLocked ? 'fa-lock' : 'fa-lock-open'}" 
                          style="margin-left: 6px; cursor: pointer; color: ${calc.ratioLocked ? 'var(--copper)' : 'var(--fog-grey)'};"
                          onclick="app.toggleRatioLock()"></i></label>
          <span class="value accent">1:${currentRatio.toFixed(1)}</span>
        </div>
        
        <div class="settings-row">
          <label>Water Temp <span class="unit">°F</span></label>
          <input type="number" value="${calc.tempF}" step="1" min="35" max="212"
                 onchange="app.setCalcTemp(this.value)">
        </div>
        
        <div class="settings-row">
          <label>Grind Setting</label>
          <select class="preference-select" onchange="app.setCalcGrind(this.value)" style="min-width: 120px;">
            ${GrindSizes.map(g => `<option value="${g}" ${calc.grind === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
        
        <div class="settings-row">
          <label>Brew Time <i class="fas fa-clock" style="margin-left: 6px; color: var(--copper);"></i></label>
          <span class="value accent">${this.formatBrewTime(calc.brewTime, defaults.timeUnit)}</span>
        </div>
        
        <div class="time-slider-container">
          <input type="range" class="time-slider" 
                 min="${defaults.timeRange[0]}" 
                 max="${defaults.timeRange[1]}" 
                 step="0.1"
                 value="${calc.brewTime}"
                 onchange="app.setCalcTime(this.value)">
          <div class="time-labels">
            <span>${defaults.timeRange[0]} ${defaults.timeUnit}</span>
            <span>${((defaults.timeRange[0] + defaults.timeRange[1]) / 2).toFixed(1)} ${defaults.timeUnit}</span>
            <span>${defaults.timeRange[1]} ${defaults.timeUnit}</span>
          </div>
        </div>
      </div>
      
      <div style="margin-top: 24px;">
        <button class="btn btn-secondary" onclick="app.goHome()">
          <i class="fas fa-home" style="margin-right: 8px;"></i> Back to Home
        </button>
      </div>
      
      <div class="footer-spacer"></div>
    `;
  },

  formatBrewTime(time, unit) {
    if (unit === 'sec') return `${Math.round(time)} sec`;
    if (unit === 'hr') return time === Math.round(time) ? `${Math.round(time)} hr` : `${time.toFixed(1)} hr`;
    // minutes
    const totalSeconds = Math.round(time * 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    if (seconds === 0) return `${minutes} min`;
    return `${minutes} min ${seconds} sec`;
  },

  // ============ HELPERS ============

  renderNavBar(stepText) {
    return `
      <div class="nav-bar">
        <button class="back-btn" onclick="app.goBack()">
          <i class="fas fa-chevron-left"></i> Back
        </button>
        <span class="step-indicator">${stepText}</span>
      </div>
    `;
  }
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  app.render();
});
