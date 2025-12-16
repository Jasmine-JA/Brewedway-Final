// Trending.js - Brewedway
import React, { useState } from 'react';
import { 
  Coffee, 
  ShoppingCart, 
  User, 
  TrendingUp,
  Star,
  Flame,
  Snowflake,
  CheckCircle,
  MessageSquare,
  ArrowLeft,
  X
} from 'lucide-react';

function Trending({
  user,
  handleLogout,
  setCurrentPage,
  cart,
  drinkOptions,
  setCustomDrink,
  handleAddToCart,
}) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedDrink, setSelectedDrink] = useState(null); // For detail view

  // Celebrity/Influencer trending drinks data
  const trendingDrinks = [
    {
      id: 1,
      celebrity: {
        name: "Sarah Geronimo",
        title: "Pop Star Royalty",
        avatar: "🎤",
        verified: true
      },
      drink: {
        name: "Popstar Caramel Latte",
        tagline: "Tala-gang masarap",
        temperature: "hot",
        base: "latte",
        size: "grande",
        milk: "oat",
        syrups: ["caramel", "vanilla"],
        toppings: ["whipped"],
        sweetness: 75,
        price: 185,
        orders: "15.2K"
      },
      category: "musicians"
    },
    {
      id: 2,
      celebrity: {
        name: "Manny Pacquiao",
        title: "Boxing Legend",
        avatar: "🥊",
        verified: true
      },
      drink: {
        name: "Pambansang Kamao Brew",
        tagline: "Panalo sa laban at umaga",
        temperature: "cold",
        base: "americano",
        size: "venti",
        milk: "none",
        syrups: [],
        toppings: [],
        sweetness: 0,
        price: 145,
        orders: "22.8K"
      },
      category: "athletes"
    },
    {
      id: 3,
      celebrity: {
        name: "Kathryn Bernardo",
        title: "Box Office Queen",
        avatar: "👑",
        verified: true
      },
      drink: {
        name: "Queen's Iced Matcha",
        tagline: "Fresh na fresh, 'di ba?",
        temperature: "cold",
        base: "matcha",
        size: "grande",
        milk: "oat",
        syrups: ["vanilla"],
        toppings: [],
        sweetness: 50,
        price: 175,
        orders: "18.5K"
      },
      category: "actors"
    },
    {
      id: 4,
      celebrity: {
        name: "Marvin Agustin",
        title: "Actor & Restaurateur",
        avatar: "👨‍🍳",
        verified: true
      },
      drink: {
        name: "Classic Pinoy Espresso",
        tagline: "Simpleng sarap",
        temperature: "hot",
        base: "espresso",
        size: "regular",
        milk: "none",
        syrups: [],
        toppings: [],
        sweetness: 0,
        price: 95,
        orders: "8.1K"
      },
      category: "chefs"
    },
    {
      id: 5,
      celebrity: {
        name: "SB19 Josh",
        title: "P-Pop Idol",
        avatar: "💙",
        verified: true
      },
      drink: {
        name: "A'TIN Blue Frappe",
        tagline: "What? - Masarap pala!",
        temperature: "cold",
        base: "frappe",
        size: "grande",
        milk: "whole",
        syrups: ["vanilla", "caramel"],
        toppings: ["whipped", "caramel-drizzle"],
        sweetness: 85,
        price: 195,
        orders: "28.6K"
      },
      category: "musicians"
    },
    {
      id: 6,
      celebrity: {
        name: "Anne Curtis",
        title: "Actress & Host",
        avatar: "✨",
        verified: true
      },
      drink: {
        name: "It's Showtime Mocha",
        tagline: "Madlang people approved",
        temperature: "cold",
        base: "mocha",
        size: "grande",
        milk: "oat",
        syrups: ["chocolate"],
        toppings: ["whipped"],
        sweetness: 65,
        price: 185,
        orders: "14.3K"
      },
      category: "actors"
    },
    {
      id: 7,
      celebrity: {
        name: "BINI Aiah",
        title: "P-Pop Princess",
        avatar: "🌸",
        verified: true
      },
      drink: {
        name: "Bloom Pink Latte",
        tagline: "Kapit lang, sip lang",
        temperature: "cold",
        base: "latte",
        size: "grande",
        milk: "oat",
        syrups: ["vanilla", "strawberry"],
        toppings: ["whipped"],
        sweetness: 80,
        price: 190,
        orders: "32.1K"
      },
      category: "musicians"
    },
    {
      id: 8,
      celebrity: {
        name: "Cong TV",
        title: "Content Creator",
        avatar: "🎮",
        verified: true
      },
      drink: {
        name: "Gigil Iced Coffee",
        tagline: "Pang-grind sa buhay",
        temperature: "cold",
        base: "americano",
        size: "venti",
        milk: "whole",
        syrups: ["vanilla"],
        toppings: [],
        sweetness: 25,
        price: 155,
        orders: "19.7K"
      },
      category: "creators"
    },
    {
      id: 9,
      celebrity: {
        name: "Alyssa Valdez",
        title: "Volleyball Star",
        avatar: "🏐",
        verified: true
      },
      drink: {
        name: "Phenom Power Tea",
        tagline: "Pang-spike ng energy",
        temperature: "hot",
        base: "tea",
        size: "grande",
        milk: "none",
        syrups: ["honey"],
        toppings: [],
        sweetness: 40,
        price: 135,
        orders: "9.4K"
      },
      category: "athletes"
    },
    {
      id: 10,
      celebrity: {
        name: "Daniel Padilla",
        title: "Actor & Musician",
        avatar: "🎸",
        verified: true
      },
      drink: {
        name: "DJ's Cappuccino",
        tagline: "Chill lang, kape muna",
        temperature: "hot",
        base: "cappuccino",
        size: "grande",
        milk: "whole",
        syrups: [],
        toppings: ["cinnamon"],
        sweetness: 30,
        price: 165,
        orders: "16.8K"
      },
      category: "actors"
    },
    {
      id: 11,
      celebrity: {
        name: "Mimiyuuuh",
        title: "Content Creator",
        avatar: "💅",
        verified: true
      },
      drink: {
        name: "Dalagang Pilipina Frappe",
        tagline: "Charot! Masarap talaga!",
        temperature: "cold",
        base: "frappe",
        size: "grande",
        milk: "whole",
        syrups: ["caramel", "vanilla"],
        toppings: ["whipped", "chocolate-chips"],
        sweetness: 100,
        price: 195,
        orders: "24.5K"
      },
      category: "creators"
    },
    {
      id: 12,
      celebrity: {
        name: "Enchong Dee",
        title: "Actor & Triathlete",
        avatar: "🏊",
        verified: true
      },
      drink: {
        name: "Ironman Cold Brew",
        tagline: "Train hard, sip harder",
        temperature: "cold",
        base: "americano",
        size: "grande",
        milk: "almond",
        syrups: [],
        toppings: [],
        sweetness: 0,
        price: 155,
        orders: "7.2K"
      },
      category: "athletes"
    }
  ];

  const filters = [
    { id: 'all', label: 'All Stars', icon: Star },
    { id: 'musicians', label: 'Musicians', icon: null },
    { id: 'actors', label: 'Actors', icon: null },
    { id: 'athletes', label: 'Athletes', icon: null },
    { id: 'creators', label: 'Creators', icon: null },
    { id: 'chefs', label: 'Chefs', icon: null },
  ];

  const filteredDrinks = activeFilter === 'all' 
    ? trendingDrinks 
    : trendingDrinks.filter(d => d.category === activeFilter);

  // Apply celebrity drink to builder
  const handleTryDrink = (drink) => {
    setCustomDrink({
      temperature: drink.temperature,
      base: drink.base,
      size: drink.size,
      milk: drink.milk,
      syrup: drink.syrups || [], // Ensure it's an array, even if empty
      toppings: drink.toppings || [], // Ensure it's an array, even if empty
      sweetness: drink.sweetness,
      celebrityPrice: drink.price // Store the celebrity's promotional price
    });
    setCurrentPage('dashboard');
  };

  // If a drink is selected, show detail view
  if (selectedDrink) {
    return (
      <div className="trendingContainer">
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
              <button className="navLink" onClick={() => setCurrentPage('dashboard')}>
                Home
              </button>
              <button className="navLink active" onClick={() => setCurrentPage('trending')}>
                <TrendingUp size={16} style={{ marginRight: '4px' }} />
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

        {/* Drink Detail View */}
        <div className="drinkDetailContainer">
          <div className="drinkDetailContent">
            {/* Back Button */}
            <button className="backToTrendingBtn" onClick={() => setSelectedDrink(null)}>
              <ArrowLeft size={20} />
              Back to Trending
            </button>

            {/* Detail Card */}
            <div className="drinkDetailCard">
              {/* Celebrity Header */}
              <div className={`drinkDetailHeader ${selectedDrink.drink.temperature}`}>
                <div className="celebrityAvatarLarge">
                  {selectedDrink.celebrity.avatar}
                </div>
                <div className="celebrityDetailInfo">
                  <h2 className="celebrityNameLarge">{selectedDrink.celebrity.name}</h2>
                  <p className="celebrityTitleLarge">{selectedDrink.celebrity.title}</p>
                  {selectedDrink.celebrity.verified && (
                    <span className="verifiedBadgeLarge">
                      <CheckCircle size={16} />
                      Verified Celebrity
                    </span>
                  )}
                </div>
              </div>

              {/* Drink Info */}
              <div className="drinkDetailBody">
                <div className="drinkDetailMain">
                  <h1 className="drinkDetailName">{selectedDrink.drink.name}</h1>
                  <p className="drinkDetailTagline">"{selectedDrink.drink.tagline}"</p>
                  
                  <div className="drinkDetailPrice">
                    <span className="priceLabel">Special Price:</span>
                    <span className="priceValue">₱{selectedDrink.drink.price}</span>
                  </div>

                  <div className="drinkDetailStats">
                    <div className="statBadge">
                      <TrendingUp size={18} />
                      <span>{selectedDrink.drink.orders} orders</span>
                    </div>
                    <div className="statBadge">
                      {selectedDrink.drink.temperature === 'cold' ? (
                        <><Snowflake size={18} />Iced</>
                      ) : (
                        <><Flame size={18} />Hot</>
                      )}
                    </div>
                  </div>

                  {/* Ingredients Section */}
                  <div className="ingredientsSection">
                    <h3 className="sectionTitle">📋 Ingredients & Details</h3>
                    
                    <div className="ingredientGrid">
                      {/* Base */}
                      <div className="ingredientItem">
                        <span className="ingredientLabel">Coffee Base:</span>
                        <span className="ingredientValue">
                          {drinkOptions.bases.find(b => b.id === selectedDrink.drink.base)?.name || selectedDrink.drink.base}
                        </span>
                      </div>

                      {/* Size */}
                      <div className="ingredientItem">
                        <span className="ingredientLabel">Size:</span>
                        <span className="ingredientValue">
                          {drinkOptions.sizes.find(s => s.id === selectedDrink.drink.size)?.name || selectedDrink.drink.size}
                        </span>
                      </div>

                      {/* Temperature */}
                      <div className="ingredientItem">
                        <span className="ingredientLabel">Temperature:</span>
                        <span className="ingredientValue">
                          {selectedDrink.drink.temperature === 'cold' ? 'Iced' : 'Hot'}
                        </span>
                      </div>

                      {/* Milk */}
                      {selectedDrink.drink.milk !== 'none' && (
                        <div className="ingredientItem">
                          <span className="ingredientLabel">Milk:</span>
                          <span className="ingredientValue">
                            {drinkOptions.milks.find(m => m.id === selectedDrink.drink.milk)?.name || selectedDrink.drink.milk}
                          </span>
                        </div>
                      )}

                      {/* Sweetness */}
                      <div className="ingredientItem">
                        <span className="ingredientLabel">Sweetness Level:</span>
                        <span className="ingredientValue">{selectedDrink.drink.sweetness}%</span>
                      </div>

                      {/* Syrups */}
                      {selectedDrink.drink.syrups.length > 0 && (
                        <div className="ingredientItem fullWidth">
                          <span className="ingredientLabel">Flavor Shots:</span>
                          <div className="ingredientTags">
                            {selectedDrink.drink.syrups.map((syrupId, index) => (
                              <span key={index} className="ingredientTag">
                                {drinkOptions.syrups.find(s => s.id === syrupId)?.name || syrupId}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Toppings */}
                      {selectedDrink.drink.toppings.length > 0 && (
                        <div className="ingredientItem fullWidth">
                          <span className="ingredientLabel">Toppings:</span>
                          <div className="ingredientTags">
                            {selectedDrink.drink.toppings.map((toppingId, index) => (
                              <span key={index} className="ingredientTag">
                                {drinkOptions.toppings.find(t => t.id === toppingId)?.name || toppingId}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="detailActionButtons">
                    <button 
                      className="detailAddToCartBtn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToCart({
                          ...selectedDrink.drink, 
                          syrup: selectedDrink.drink.syrups, 
                          quantity: 1,
                          isTrendingDrink: true,
                          celebrityName: selectedDrink.celebrity.name,
                          drinkName: selectedDrink.drink.name
                        });
                      }}
                    >
                      <ShoppingCart size={20} />
                      Add to Cart
                    </button>
                    
                    <button 
                      className={`detailTryBtn ${selectedDrink.drink.temperature}`}
                      onClick={() => handleTryDrink(selectedDrink.drink)}
                    >
                      Try it & Customize
                      {selectedDrink.drink.temperature === 'cold' ? <Snowflake size={18} /> : <Flame size={18} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="dashboardFooter">
          <p>© 2025 Brewedway Coffee. Brewed on your own way.</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="trendingContainer">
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
            <button className="navLink" onClick={() => setCurrentPage('dashboard')}>
              Home
            </button>
            <button className="navLink active" onClick={() => setCurrentPage('trending')}>
              <TrendingUp size={16} style={{ marginRight: '4px' }} />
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

      {/* Main Content */}
      <div className="trendingContent">
        <div className="trendingHeader">
          <h1 className="trendingTitle">🔥 Trending Drinks</h1>
          <p className="trendingSubtitle">Discover what your favorite celebrities are sipping</p>
        </div>

        {/* Filters */}
        <div className="trendingFilters">
          {filters.map(filter => (
            <button
              key={filter.id}
              className={`filterBtn ${activeFilter === filter.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter.id)}
            >
              {filter.icon && <filter.icon size={14} style={{ marginRight: '4px' }} />}
              {filter.label}
            </button>
          ))}
        </div>

        {/* Trending Grid */}
        <div className="trendingGrid">
          {filteredDrinks.map(item => (
            <div 
              key={item.id} 
              className="trendingCard"
              onClick={() => setSelectedDrink(item)}
              style={{ cursor: 'pointer' }}
            >
              <div className={`trendingCardHeader ${item.drink.temperature}`}>
                <div className="celebrityAvatar">
                  {item.celebrity.avatar}
                </div>
                <div className="celebrityInfo">
                  <h3 className="celebrityName">{item.celebrity.name}</h3>
                  <p className="celebrityTitle">{item.celebrity.title}</p>
                </div>
                {item.celebrity.verified && (
                  <span className="verifiedBadge">
                    <CheckCircle size={12} />
                    Verified
                  </span>
                )}
              </div>
              
              <div className="trendingCardBody">
                <h4 className="drinkName">{item.drink.name}</h4>
                <p className="drinkTagline">"{item.drink.tagline}"</p>
                
                <div className="drinkSpecs">
                  <span className={`specTag ${item.drink.temperature === 'cold' ? 'cold' : 'highlight'}`}>
                    {item.drink.temperature === 'cold' ? (
                      <><Snowflake size={12} style={{ marginRight: '4px' }} />Iced</>
                    ) : (
                      <><Flame size={12} style={{ marginRight: '4px' }} />Hot</>
                    )}
                  </span>
                  <span className="specTag">
                    {drinkOptions.bases.find(b => b.id === item.drink.base)?.name || item.drink.base}
                  </span>
                  <span className="specTag">
                    {drinkOptions.sizes.find(s => s.id === item.drink.size)?.name || item.drink.size}
                  </span>
                  {item.drink.milk !== 'none' && (
                    <span className="specTag">
                      {drinkOptions.milks.find(m => m.id === item.drink.milk)?.name || item.drink.milk}
                    </span>
                  )}
                </div>

                <div className="drinkFooter">
                  <div className="drinkPrice">
                    ₱{item.drink.price}
                  </div>
                  <div className="drinkOrders">
                    <TrendingUp size={14} /> {item.drink.orders} orders
                  </div>
                </div>

                <div className="cardActions">
                  <button 
                    className="actionBtn cartBtn-sm"
                    onClick={(e) => {
                       e.stopPropagation();
                       // FIX: Normalized 'syrups' to 'syrup' so it matches App.js expectations
                       handleAddToCart({
                         ...item.drink, 
                         syrup: item.drink.syrups, 
                         quantity: 1,
                         isTrendingDrink: true,
                         celebrityName: item.celebrity.name,
                         drinkName: item.drink.name
                       });
                    }}
                    title="Quick Add to Cart"
                  >
                    <ShoppingCart size={18} />
                  </button>
                  
                  {/* Dynamic Button Color based on temperature */}
                  <button 
                    className={`actionBtn tryBtn ${item.drink.temperature}`}
                    onClick={() => handleTryDrink(item.drink)}
                  >
                    Try it 
                    {item.drink.temperature === 'cold' ? <Snowflake size={14} /> : <Flame size={14} />}
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="dashboardFooter">
        <p>© 2025 Brewedway Coffee. Brewed on your own way.</p>
      </footer>
    </div>
  );
}

export default Trending;