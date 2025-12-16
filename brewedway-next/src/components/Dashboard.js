// Dashboard.js - Brewedway
import React from 'react';
import { 
  Coffee, 
  ShoppingCart, 
  User, 
  ChevronLeft,
  Snowflake,
  Flame,
  Facebook,
  Twitter,
  Instagram,
  MessageSquare
} from 'lucide-react';

function Dashboard({
  user,
  handleLogout,
  customDrink,
  setCustomDrink,
  drinkOptions,
  calculatePrice,
  toggleArrayItem,
  setCurrentPage, 
  cart, 
  handleAddToCart,
  handleSaveDrink // Receive the new prop
}) {

  // Coffee base icons mapping
  const baseIcons = {
    espresso: '☕',
    americano: '🫖',
    latte: '🥛',
    cappuccino: '☕',
    mocha: '🍫',
    frappe: '🧊',
    matcha: '🍵',
    tea: '🍃',
  };

  // Get drink display name
  const getDrinkName = () => {
    const base = drinkOptions.bases.find(b => b.id === customDrink.base);
    const temp = customDrink.temperature === 'hot' ? 'Hot' : 'Iced';
    return base ? `${temp} ${base.name}` : 'Custom Drink';
  };

  return (
    <div className="dashboardContainer">
      {/* Navigation */}
      <nav className="dashboardNav">
        <div className="navContent">
          <div className="navBrand">
            <Coffee className="navLogo" />
            <div>
              <h1 className="navTitle">Brewedway</h1>
              <p className="navTagline">Brewed on your own way</p>
            </div>
          </div>
          
          <div className="navLinks">
            <button className="navLink active">Home</button>
            <button className="navLink" onClick={() => setCurrentPage('trending')}>
              Trending
            </button>
            <button className="navLink" onClick={() => setCurrentPage('reviews')}>
              <MessageSquare size={16} style={{ marginRight: '4px' }} />
              Reviews
            </button>
            <button 
              className="cartBtn"
              onClick={() => setCurrentPage('cart')}
            >
              <ShoppingCart size={18} />
              Cart ({cart.reduce((total, item) => total + (item.quantity || 1), 0)})
            </button>
            <button className="accountBtn" onClick={() => setCurrentPage('account')} title="Account">
              <User size={22} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="heroSection">
        <div className="heroBackground"></div>
        <div className="heroImage"></div>
        <div className="heroContent">
          <h1 className="heroTitle">CRAFT YOUR CUP</h1>
          <p className="heroSubtitle">Build your perfect drink, exactly how you like it</p>
        </div>
      </section>

      {/* Main Content */}
      <div className="dashboardContent">
        <div className="builderLayout">
          
          {/* Left Sidebar - Title & Category */}
          <div className="builderSidebar">
            <h2 className="sidebarTitle">Craft Your Cup</h2>
            <p className="sidebarSubtitle">Build Your Drink</p>
            
            <div className="categoryToggle">
              <button 
                className={`categoryBtn ${customDrink.temperature === 'cold' ? 'active' : ''}`}
                onClick={() => setCustomDrink({ ...customDrink, temperature: 'cold' })}
              >
                <div className="categoryIcon cold">
                  <Snowflake size={22} />
                </div>
                <span className="categoryLabel">Cold Brews</span>
              </button>
              
              <button 
                className={`categoryBtn ${customDrink.temperature === 'hot' ? 'active' : ''}`}
                onClick={() => setCustomDrink({ ...customDrink, temperature: 'hot' })}
              >
                <div className="categoryIcon hot">
                  <Flame size={22} />
                </div>
                <span className="categoryLabel">Hot Drinks</span>
              </button>
            </div>
          </div>

          {/* Center - Build Form */}
          <div className="builderForm">
            <div className="builderFormHeader">
              <ChevronLeft size={20} />
              <h3 className="builderFormTitle">Build Your Drink</h3>
            </div>
            
            <div className="builderFormContent">
              {/* 1. Choose Base */}
              <div className="formSection">
                <p className="sectionLabel">1. Choose Your Base</p>
                <div className="baseGrid">
                  {drinkOptions.bases.map(base => (
                    <button
                      key={base.id}
                      className={`baseOption ${customDrink.base === base.id ? 'active' : ''}`}
                      onClick={() => setCustomDrink({ ...customDrink, base: base.id })}
                    >
                      <span className="baseIcon">{baseIcons[base.id] || '☕'}</span>
                      <span className="baseName">{base.name}</span>
                      <span className="basePrice">₱{base.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Pick Size */}
              <div className="formSection">
                <p className="sectionLabel">2. Pick Your Size</p>
                <div className="optionButtons">
                  {drinkOptions.sizes.map(size => (
                    <button
                      key={size.id}
                      className={`optionBtn ${customDrink.size === size.id ? 'active' : ''}`}
                      onClick={() => setCustomDrink({ ...customDrink, size: size.id })}
                    >
                      {size.name}
                      {size.price > 0 && <span className="price">+₱{size.price}</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Pick Milk */}
              <div className="formSection">
                <p className="sectionLabel">3. Pick Your Milk</p>
                <div className="optionButtons">
                  {drinkOptions.milks.map(milk => (
                    <button
                      key={milk.id}
                      className={`optionBtn ${customDrink.milk === milk.id ? 'active' : ''}`}
                      onClick={() => setCustomDrink({ ...customDrink, milk: milk.id })}
                    >
                      {milk.name}
                      {milk.price > 0 && <span className="price">+₱{milk.price}</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Sweetness Level */}
              <div className="formSection">
                <p className="sectionLabel">4. Sweetness Level</p>
                <div className="sliderContainer">
                  <div className="sliderValue">{customDrink.sweetness}%</div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={customDrink.sweetness}
                    onChange={(e) => setCustomDrink({ ...customDrink, sweetness: parseInt(e.target.value) })}
                    className="slider"
                  />
                  <div className="sliderLabels">
                    <span>None</span>
                    <span>Light</span>
                    <span>Regular</span>
                    <span>Extra Sweet</span>
                  </div>
                </div>
              </div>

              {/* 5. Add Flavor Shots */}
              <div className="formSection">
                <p className="sectionLabel">5. Add Flavor Shots</p>
                <div className="chipGrid">
                  {drinkOptions.syrups.map(syrup => (
                    <button
                      key={syrup.id}
                      className={`chip ${customDrink.syrup.includes(syrup.id) ? 'active' : ''}`}
                      onClick={() => setCustomDrink({
                        ...customDrink,
                        syrup: toggleArrayItem(customDrink.syrup, syrup.id)
                      })}
                    >
                      {syrup.name}
                      <span className="price">+₱{syrup.price}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 6. Toppings & Extras */}
              <div className="formSection">
                <p className="sectionLabel">6. Toppings & Extras</p>
                <div className="chipGrid">
                  {drinkOptions.toppings.map(topping => (
                    <button
                      key={topping.id}
                      className={`chip ${customDrink.toppings.includes(topping.id) ? 'active' : ''}`}
                      onClick={() => setCustomDrink({
                        ...customDrink,
                        toppings: toggleArrayItem(customDrink.toppings, topping.id)
                      })}
                    >
                      {topping.name}
                      <span className="price">+₱{topping.price}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Preview Card */}
          <div className="previewCard">
            <div className="previewImage">
              {/* Drink visual representation */}
              <div className="drinkVisual">
                <svg viewBox="0 0 100 150" className="cupSvg">
                  {/* Cup body */}
                  <path 
                    d="M20 30 L25 130 L75 130 L80 30 Z" 
                    fill={customDrink.temperature === 'hot' ? '#d4a574' : '#a8d4e6'}
                    stroke="#8B5A2B"
                    strokeWidth="2"
                  />
                  {/* Cup top rim */}
                  <ellipse cx="50" cy="30" rx="30" ry="8" fill="#f5f0e8" stroke="#8B5A2B" strokeWidth="2"/>
                  {/* Drink surface */}
                  <ellipse cx="50" cy="35" rx="27" ry="6" fill={customDrink.temperature === 'hot' ? '#c19a6b' : '#87ceeb'}/>
                  {/* Whipped cream for certain drinks */}
                  {customDrink.toppings.includes('whipped') && (
                    <ellipse cx="50" cy="25" rx="20" ry="10" fill="#fff" opacity="0.9"/>
                  )}
                  {/* Steam for hot drinks */}
                  {customDrink.temperature === 'hot' && (
                    <>
                      <path d="M40 15 Q42 5 40 0" stroke="#9a8a7a" strokeWidth="2" fill="none" opacity="0.5"/>
                      <path d="M50 12 Q52 2 50 -3" stroke="#9a8a7a" strokeWidth="2" fill="none" opacity="0.5"/>
                      <path d="M60 15 Q58 5 60 0" stroke="#9a8a7a" strokeWidth="2" fill="none" opacity="0.5"/>
                    </>
                  )}
                  {/* Ice cubes for cold drinks */}
                  {customDrink.temperature === 'cold' && (
                    <>
                      <rect x="35" y="50" width="12" height="12" fill="#fff" opacity="0.6" rx="2"/>
                      <rect x="53" y="60" width="12" height="12" fill="#fff" opacity="0.6" rx="2"/>
                      <rect x="40" y="75" width="12" height="12" fill="#fff" opacity="0.6" rx="2"/>
                    </>
                  )}
                </svg>
              </div>
            </div>
            
            <h3 className="previewTitle">My Custom Creation</h3>
            <p className="previewDrinkName">{getDrinkName()}</p>
            
            {/* Show celebrity price badge if applicable */}
            {customDrink.celebrityPrice && (
              <div style={{
                background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                color: 'white',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: '600',
                marginBottom: '8px',
                display: 'inline-block'
              }}>
                ⭐ Celebrity Special Price
              </div>
            )}
            
            <p className="previewPrice">₱{calculatePrice().toFixed(2)}</p>
            
            {customDrink.celebrityPrice && (
              <p style={{
                fontSize: '0.8rem',
                color: '#888',
                textDecoration: 'line-through',
                margin: '-8px 0 12px'
              }}>
                Regular: ₱{(
                  (drinkOptions.bases.find(b => b.id === customDrink.base)?.price || 0) +
                  (drinkOptions.sizes.find(s => s.id === customDrink.size)?.price || 0) +
                  (drinkOptions.milks.find(m => m.id === customDrink.milk)?.price || 0) +
                  (customDrink.syrup || []).reduce((sum, syrupId) => 
                    sum + (drinkOptions.syrups.find(s => s.id === syrupId)?.price || 0), 0) +
                  (customDrink.toppings || []).reduce((sum, toppingId) => 
                    sum + (drinkOptions.toppings.find(t => t.id === toppingId)?.price || 0), 0)
                ).toFixed(2)}
              </p>
            )}
            
            <button className="addToCartBtn" onClick={handleAddToCart}>
              <ShoppingCart size={18} />
              Add to Cart
            </button>
            
            {/* CHANGED: Renamed to Save Drink and added handler */}
            <button className="saveRecipeBtn" onClick={handleSaveDrink}>
              Save Drink
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="dashboardFooter">
        <div className="footerContent">
          <div className="footerLinks">
            <button className="footerLink">About Us</button>
            <button className="footerLink">FAQ</button>
            <button className="footerLink">Contact</button>
          </div>
          
          <div className="footerSocials">
            <div className="socialIcon">
              <Facebook size={18} />
            </div>
            <div className="socialIcon">
              <Twitter size={18} />
            </div>
            <div className="socialIcon">
              <Instagram size={18} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Dashboard;