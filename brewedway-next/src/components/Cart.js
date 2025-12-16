// src/components/Cart.js
import React from 'react';
import { 
  ShoppingCart, 
  ArrowLeft, 
  Trash2, 
  Coffee,
  ShoppingBag,
  Plus,
  Minus
} from 'lucide-react';

function Cart({
  cart,
  handleRemoveFromCart,
  handleUpdateQuantity,
  calculateCartTotal,
  drinkOptions,
  getDetailedSummary,
  setCurrentPage,
  onCheckoutSuccess // NEW: Receive success callback
}) {
  const [swipedItem, setSwipedItem] = React.useState(null);
  const [startX, setStartX] = React.useState(0);
  const [itemPositions, setItemPositions] = React.useState({}); 
  const [initialX, setInitialX] = React.useState(0);

  // Get drink name from item
  const getDrinkName = (item) => {
    const base = drinkOptions.bases.find(b => b.id === item.base);
    const temp = item.temperature === 'hot' ? 'Hot' : 'Iced';
    return base ? `${temp} ${base.name}` : 'Custom Drink';
  };

  // Get size name
  const getSizeName = (sizeId) => {
    const size = drinkOptions.sizes.find(s => s.id === sizeId);
    return size ? size.name : sizeId;
  };

  // --- HANDLE CHECKOUT ---
  const handleCheckout = async () => {
    // 1. Check if user is logged in
    const token = localStorage.getItem('brewedway_token');
    
    if (!token) {
      alert("Please login to checkout");
      setCurrentPage('login');
      return;
    }

    if (cart.length === 0) return;

    // 2. Send Order to API
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart,
          totalAmount: calculateCartTotal()
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Call success handler to clear cart and reload orders
        if (onCheckoutSuccess) {
          onCheckoutSuccess();
        }
        
        // Redirect to Account page to see the new order
        setCurrentPage('account');
      } else {
        alert('Checkout failed: ' + data.error);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Network error. Please check your connection.');
    }
  };

  // Swipe handlers
  const handleTouchStart = (e, itemId) => {
    setStartX(e.touches[0].clientX);
    setSwipedItem(itemId);
    setInitialX(itemPositions[itemId] || 0);
  };

  const handleTouchMove = (e, itemId) => {
    if (swipedItem !== itemId) return;
    const touch = e.touches[0];
    const diff = startX - touch.clientX;
    
    if (initialX >= 120) {
      const newX = Math.max(0, Math.min(120, 120 + diff));
      setItemPositions(prev => ({ ...prev, [itemId]: newX }));
    } else {
      if (diff >= 0 && diff <= 120) {
        setItemPositions(prev => ({ ...prev, [itemId]: diff }));
      }
    }
  };

  const handleTouchEnd = (itemId) => {
    const currentPos = itemPositions[itemId] || 0;
    
    if (initialX >= 120) {
      if (currentPos < 60) {
        setItemPositions(prev => ({ ...prev, [itemId]: 0 }));
      } else {
        setItemPositions(prev => ({ ...prev, [itemId]: 120 }));
      }
    } else {
      if (currentPos > 60) {
        setItemPositions(prev => ({ ...prev, [itemId]: 120 }));
      } else {
        setItemPositions(prev => ({ ...prev, [itemId]: 0 }));
      }
    }
    setSwipedItem(null);
  };

  const handleMouseDown = (e, itemId) => {
    setStartX(e.clientX);
    setSwipedItem(itemId);
    setInitialX(itemPositions[itemId] || 0);
  };

  const handleMouseMove = (e, itemId) => {
    if (swipedItem !== itemId) return;
    const diff = startX - e.clientX;
    
    if (initialX >= 120) {
      const newX = Math.max(0, Math.min(120, 120 + diff));
      setItemPositions(prev => ({ ...prev, [itemId]: newX }));
    } else {
      if (diff >= 0 && diff <= 120) {
        setItemPositions(prev => ({ ...prev, [itemId]: diff }));
      }
    }
  };

  const handleMouseUp = (itemId) => {
    const currentPos = itemPositions[itemId] || 0;
    
    if (initialX >= 120) {
      if (currentPos < 60) {
        setItemPositions(prev => ({ ...prev, [itemId]: 0 }));
      } else {
        setItemPositions(prev => ({ ...prev, [itemId]: 120 }));
      }
    } else {
      if (currentPos > 60) {
        setItemPositions(prev => ({ ...prev, [itemId]: 120 }));
      } else {
        setItemPositions(prev => ({ ...prev, [itemId]: 0 }));
      }
    }
    setSwipedItem(null);
  };

  const handleDelete = (itemId) => {
    handleRemoveFromCart(itemId);
    setItemPositions(prev => ({ ...prev, [itemId]: 0 }));
    setSwipedItem(null);
  };

  return (
    <div className="cartPageContainer">
      {/* Header */}
      <header className="cartHeader">
        <button className="backBtn" onClick={() => setCurrentPage('dashboard')}>
          <ArrowLeft size={20} />
          Back to Builder
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Coffee size={24} color="#8B5A2B" />
          <h1 className="cartTitle">Brewedway</h1>
        </div>
        
        <div style={{ width: '140px' }}></div>
      </header>

      {/* Cart Content */}
      <div className="cartContent">
        <div className="cartCard">
          <h2 style={{ 
            fontSize: '1.5rem',
            fontWeight: 600,
            color: '#4a3728',
            margin: '0 0 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <ShoppingCart size={24} />
            Your Cart
          </h2>

          {cart.length === 0 ? (
            <div className="emptyCart">
              <ShoppingBag className="emptyCartIcon" size={80} />
              <p className="emptyCartText">
                Your cart is empty. Start brewing your custom drink!
              </p>
              <button 
                className="shopNowBtn"
                onClick={() => setCurrentPage('dashboard')}
              >
                Start Building
              </button>
            </div>
          ) : (
            <>
              {cart.map(item => {
                const itemX = itemPositions[item.id] || 0;
                
                return (
                  <div key={item.id} className="cartItemWrapper">
                    {/* Delete button behind */}
                    <div className="deleteBackground">
                      <button
                        className="deleteBtn"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={20} />
                        Delete
                      </button>
                    </div>

                    {/* Swipeable cart item */}
                    <div 
                      className="cartItem"
                      style={{
                        transform: `translateX(-${itemX}px)`,
                        transition: swipedItem === item.id ? 'none' : 'transform 0.3s ease'
                      }}
                      onTouchStart={(e) => handleTouchStart(e, item.id)}
                      onTouchMove={(e) => handleTouchMove(e, item.id)}
                      onTouchEnd={() => handleTouchEnd(item.id)}
                      onMouseDown={(e) => handleMouseDown(e, item.id)}
                      onMouseMove={(e) => handleMouseMove(e, item.id)}
                      onMouseUp={() => handleMouseUp(item.id)}
                      onMouseLeave={() => swipedItem === item.id && handleMouseUp(item.id)}
                    >
                      <div className="cartItemMain">
                        <div className="cartItemInfo">
                          <h4>{getDrinkName(item)}</h4>
                          <p>{getSizeName(item.size)} • {item.sweetness}% sweetness</p>
                        </div>
                        <span className="cartItemPrice">₱{((Number(item.price) || 0) * (item.quantity || 1)).toFixed(2)}</span>
                      </div>

                      <div className="cartItemDetailsRow">
                        <div className="cartItemDetails">
                          {getDetailedSummary(item, drinkOptions).map((detail, index) => (
                            <span key={index} className="detailTag">
                              {detail.value}
                            </span>
                          ))}
                        </div>
                        
                        <div className="cartItemControls">
                          {/* Quantity Controls */}
                          <div className="quantityControls">
                            <button 
                              className="quantityBtn"
                              onClick={() => handleUpdateQuantity(item.id, -1)}
                              disabled={(item.quantity || 1) <= 1}
                            >
                              <Minus size={10} />
                            </button>
                            <span className="quantityValue">{item.quantity || 1}</span>
                            <button 
                              className="quantityBtn"
                              onClick={() => handleUpdateQuantity(item.id, 1)}
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Cart Summary */}
              <div className="cartSummary">
                <div className="cartSummaryRow">
                  <span className="label">Subtotal ({cart.reduce((total, item) => total + (item.quantity || 1), 0)} items)</span>
                  <span className="value">₱{calculateCartTotal()}</span>
                </div>
                <div className="cartSummaryRow">
                  <span className="label">Delivery Fee</span>
                  <span className="value">₱0.00</span>
                </div>
                <div className="cartSummaryRow total">
                  <span className="label">Total</span>
                  <span className="value">₱{calculateCartTotal()}</span>
                </div>
              </div>

              {/* CHECKOUT BUTTON */}
              <button
                className="checkoutBtn"
                onClick={handleCheckout}
              >
                <ShoppingCart size={18} />
                Proceed to Checkout
              </button>

              <button 
                className="continueShoppingBtn"
                onClick={() => setCurrentPage('dashboard')}
              >
                Continue Shopping
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Cart;