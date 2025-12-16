// src/components/App.js
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Login from './Login';
import Register from './Register';
import Dashboard from './Dashboard';
import Cart from './Cart';
import Trending from './Trending';
import Account from './Account';
import Toast from './Toast';
import Reviews from './Reviews';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});

  // Toast notification state
  const [toast, setToast] = useState(null);

  // Drink Builder State
  const INITIAL_CUSTOM_DRINK = {
    base: 'espresso',
    temperature: 'hot',
    size: 'medium',
    milk: 'whole',
    syrup: [],
    toppings: [],
    ice: 'regular',
    sweetness: 50,
    celebrityPrice: null
  };

  const [customDrink, setCustomDrink] = useState(INITIAL_CUSTOM_DRINK);
  const [cart, setCart] = useState([]);
  
  // State for Saved Drinks
  const [savedDrinks, setSavedDrinks] = useState([]);
  const [isLoadingSavedDrinks, setIsLoadingSavedDrinks] = useState(false);

  // State for Order History
  const [orderHistory, setOrderHistory] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  // Toast helper function
  const showToast = (message, subtext = '', type = 'success') => {
    setToast({ message, subtext, type });
  };

  // --- Auth Handlers (Logout) ---
  const handleLogout = useCallback(() => {
    localStorage.removeItem('brewedway_token');
    localStorage.removeItem('brewedway_user');
    
    setAuthToken(null);
    setUser(null);
    setCurrentPage('login');
    setLoginForm({ email: '', password: '' });
    setRegisterForm({ name: '', email: '', password: '', confirmPassword: '' });
    setCart([]); 
    setSavedDrinks([]);
    setOrderHistory([]);
    setErrors({});
  }, []);

  // --- Load Order History ---
  const loadOrderHistory = useCallback((token = authToken) => {
    if (!token) return;

    setIsLoadingOrders(true);
    fetch('/api/orders', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(response => {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('brewedway_token');
          localStorage.removeItem('brewedway_user');
          setAuthToken(null);
          setUser(null);
          return null;
        }
        if (!response.ok) {
          return null;
        }
        return response.json();
      })
      .then(result => {
        if (result && result.data) {
          const formattedOrders = result.data.map(order => ({
            id: order.id,
            name: `Order #${order.id}`,
            price: parseFloat(order.total_amount),
            date: new Date(order.created_at).toLocaleDateString(),
            time: new Date(order.created_at).toLocaleTimeString(),
            status: order.status
          }));
          setOrderHistory(formattedOrders);
        } else {
          setOrderHistory([]);
        }
      })
      .catch(error => {
        console.error('Error fetching orders:', error);
        setOrderHistory([]);
      })
      .finally(() => setIsLoadingOrders(false));
  }, [authToken]);

  // --- Load Saved Drinks ---
  const loadSavedDrinks = useCallback((token = authToken, showErrorToast = false) => {
    if (!token) return;

    setIsLoadingSavedDrinks(true);
    fetch('/api/drinks', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(response => {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('brewedway_token');
          localStorage.removeItem('brewedway_user');
          setAuthToken(null);
          setUser(null);
          return null;
        }
        if (!response.ok) return null;
        return response.json();
      })
      .then(result => {
        if(result && result.data) {
          setSavedDrinks(result.data);
        } else {
          setSavedDrinks([]);
        }
      })
      .catch(error => {
        console.error('Error fetching drinks:', error);
        setSavedDrinks([]);
      })
      .finally(() => setIsLoadingSavedDrinks(false));
  }, [authToken]);

  // --- Startup Check ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('brewedway_token');
      const userData = localStorage.getItem('brewedway_user');
      
      if (token && userData) {
        try {
          const parsedUser = JSON.parse(userData);
          setAuthToken(token);
          setUser(parsedUser);
          setCurrentPage('dashboard');
          
          loadSavedDrinks(token, false);
          loadOrderHistory(token);
          
          const userCart = localStorage.getItem(`brewedway_cart_${parsedUser.id}`);
          if (userCart) {
            try {
              setCart(JSON.parse(userCart));
            } catch (error) {
              setCart([]);
            }
          }
        } catch (error) {
          localStorage.removeItem('brewedway_token');
          localStorage.removeItem('brewedway_user');
        }
      }
    }
  }, []);

  // --- Save Cart ---
  useEffect(() => {
    if (user && user.id) {
      try {
        localStorage.setItem(`brewedway_cart_${user.id}`, JSON.stringify(cart));
      } catch (error) {
        console.error('Error saving cart:', error);
      }
    }
  }, [cart, user]);

  // --- Static Data ---
  const drinkOptions = useMemo(() => ({
    bases: [
      { id: 'espresso', name: 'Espresso', price: 120 },
      { id: 'americano', name: 'Americano', price: 130 },
      { id: 'latte', name: 'Latte', price: 150 },
      { id: 'cappuccino', name: 'Cappuccino', price: 150 },
      { id: 'mocha', name: 'Mocha', price: 170 },
      { id: 'frappe', name: 'Frappe', price: 180 },
      { id: 'matcha', name: 'Matcha', price: 165 },
      { id: 'tea', name: 'Tea', price: 100 }
    ],
    sizes: [
      { id: 'small', name: 'Small (12oz)', price: 0 },
      { id: 'medium', name: 'Medium (16oz)', price: 20 },
      { id: 'large', name: 'Large (20oz)', price: 40 },
      { id: 'regular', name: 'Regular', price: 0 },
      { id: 'grande', name: 'Grande', price: 25 },
      { id: 'venti', name: 'Venti', price: 45 }
    ],
    milks: [
      { id: 'whole', name: 'Whole Milk', price: 0 },
      { id: 'skim', name: 'Skim Milk', price: 0 },
      { id: 'oat', name: 'Oat Milk', price: 30 },
      { id: 'almond', name: 'Almond Milk', price: 30 },
      { id: 'soy', name: 'Soy Milk', price: 25 },
      { id: 'none', name: 'No Milk', price: 0 }
    ],
    syrups: [
      { id: 'vanilla', name: 'Vanilla', price: 25 },
      { id: 'caramel', name: 'Caramel', price: 25 },
      { id: 'hazelnut', name: 'Hazelnut', price: 25 },
      { id: 'mocha', name: 'Mocha', price: 30 },
      { id: 'peppermint', name: 'Peppermint', price: 25 },
      { id: 'chocolate', name: 'Chocolate', price: 30 },
      { id: 'strawberry', name: 'Strawberry', price: 25 },
      { id: 'honey', name: 'Honey', price: 20 }
    ],
    toppings: [
      { id: 'whipped', name: 'Whipped Cream', price: 20 },
      { id: 'caramel-drizzle', name: 'Caramel Drizzle', price: 15 },
      { id: 'chocolate-chips', name: 'Chocolate Chips', price: 20 },
      { id: 'cinnamon', name: 'Cinnamon Powder', price: 10 }
    ]
  }), []);

  // --- Validation ---
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.(com|ph)$/i;
    return emailRegex.test(email);
  };

  // --- AUTH HANDLERS (FIXED) ---
  const handleLogin = async () => {
    const newErrors = {};
    const { email, password } = loginForm;

    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      // 1. Make the request
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      // 2. Parse response safeley
      const data = await response.json().catch(() => ({}));

      // 3. Handle Errors DIRECTLY
      if (!response.ok) {
        const errorMsg = data.error || 'Login failed';
        
        // REMOVED: showToast('Login Failed', errorMsg, 'error');
        // We only set the error text on the form now to avoid redundancy
        
        if (data.field) {
          setErrors({ [data.field]: errorMsg });
        } else {
          setErrors({ password: errorMsg });
        }
        return; 
      }

      // 4. Success Logic
      if (data.message === 'success' && data.token) {
        localStorage.setItem('brewedway_token', data.token);
        localStorage.setItem('brewedway_user', JSON.stringify(data.user));
        
        setAuthToken(data.token);
        setUser(data.user);
        setCurrentPage('dashboard');
        setErrors({});
        setLoginForm({ email: '', password: '' });
        
        loadSavedDrinks(data.token, false);
        loadOrderHistory(data.token);
        
        const userCart = localStorage.getItem(`brewedway_cart_${data.user.id}`);
        if (userCart) {
          try {
            setCart(JSON.parse(userCart));
          } catch (error) {
            setCart([]);
          }
        }
      }
    } catch (error) {
      console.error('Login network error:', error);
      showToast('Connection Error', 'Please check your internet', 'error');
    }
  };

  const handleRegister = async () => {
    const newErrors = {};
    const { name, email, password, confirmPassword } = registerForm;

    if (!name) newErrors.name = 'Name is required';
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!isValidEmail(email)) {
      newErrors.email = 'Email must end in .com or .ph';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMsg = data.error || 'Registration failed';
        // For register, usually we still want a toast OR text. 
        // Keeping toast here unless you want it removed too, but typically Register pages are long
        // and a toast helps. If you want it removed, just delete this line:
        showToast('Registration Failed', errorMsg, 'error');
        
        setErrors({ email: errorMsg });
        return;
      }

      if (data.message === 'success' && data.token) {
        localStorage.setItem('brewedway_token', data.token);
        localStorage.setItem('brewedway_user', JSON.stringify(data.user));
        setAuthToken(data.token);
        setUser(data.user);
        setCurrentPage('dashboard');
        setErrors({});
        setRegisterForm({ name: '', email: '', password: '', confirmPassword: '' });
        setCart([]);
        showToast('Account created!', 'Welcome to Brewedway', 'success');
      }

    } catch (error) {
      console.error('Registration network error:', error);
      showToast('Error', 'Could not connect to server', 'error');
    }
  };

  // --- Calculations & Logic ---
  const calculatePrice = useCallback(() => {
    if (customDrink.celebrityPrice) {
      return parseFloat(customDrink.celebrityPrice);
    }
    let total = drinkOptions.bases.find(b => b.id === customDrink.base)?.price || 0;
    total += drinkOptions.sizes.find(s => s.id === customDrink.size)?.price || 0;
    total += drinkOptions.milks.find(m => m.id === customDrink.milk)?.price || 0;
    (customDrink.syrup || []).forEach(syrupId => {
      total += drinkOptions.syrups.find(s => s.id === syrupId)?.price || 0;
    });
    (customDrink.toppings || []).forEach(toppingId => {
      total += drinkOptions.toppings.find(t => t.id === toppingId)?.price || 0;
    });
    return parseFloat(total.toFixed(2));
  }, [customDrink, drinkOptions]);

  const toggleArrayItem = (array, item) => {
    if (!array) return [item];
    if (array.includes(item)) {
      return array.filter(i => i !== item);
    }
    return [...array, item];
  };

  const handleCustomDrinkChange = useCallback((updates) => {
    setCustomDrink(prev => ({
      ...prev,
      ...updates,
      celebrityPrice: null
    }));
  }, []);
  
  const getDrinkSummary = (drink, options) => {
    const baseName = options.bases.find(b => b.id === drink.base)?.name || 'Custom Brew';
    const sizeName = options.sizes.find(s => s.id === drink.size)?.name || '';
    const temp = drink.temperature === 'hot' ? 'Hot' : 'Cold';
    return `${temp} ${sizeName} ${baseName}`;
  };

  const getDetailedSummary = (drink, options) => {
    const details = [];
    details.push({
      label: 'Size',
      value: options.sizes.find(s => s.id === drink.size)?.name || 'N/A',
    });
    details.push({
      label: 'Milk',
      value: options.milks.find(m => m.id === drink.milk)?.name || 'N/A',
    });
    if (drink.syrup && drink.syrup.length > 0) {
      details.push({
        label: 'Syrups',
        value: drink.syrup.map(s => options.syrups.find(sy => sy.id === s)?.name).join(', '),
      });
    }
    if (drink.toppings && drink.toppings.length > 0) {
      details.push({
        label: 'Toppings',
        value: drink.toppings.map(t => options.toppings.find(to => to.id === t)?.name).join(', '),
      });
    }
    details.push({
      label: 'Sweetness',
      value: `${drink.sweetness}%`,
    });
    return details.filter(detail => detail.value);
  };

  const areDrinksIdentical = (drink1, drink2) => {
    const syrup1 = JSON.stringify([...(drink1.syrup || [])].sort());
    const syrup2 = JSON.stringify([...(drink2.syrup || [])].sort());
    const top1 = JSON.stringify([...(drink1.toppings || [])].sort());
    const top2 = JSON.stringify([...(drink2.toppings || [])].sort());

    return (
      drink1.base === drink2.base &&
      drink1.temperature === drink2.temperature &&
      drink1.size === drink2.size &&
      drink1.milk === drink2.milk &&
      drink1.sweetness === drink2.sweetness &&
      syrup1 === syrup2 &&
      top1 === top2
    );
  };

  const handleAddToCart = (itemToAdd) => {
    const drinkSource = itemToAdd || customDrink;
    const isFromBuilder = !itemToAdd;

    let price = 0;
    if (isFromBuilder) {
        price = calculatePrice();
    } else {
        price = Number(itemToAdd.price) || 0;
    }

    const newCartItem = {
      ...drinkSource,
      price: price,
      displayName: getDrinkSummary(drinkSource, drinkOptions),
      isTrendingDrink: drinkSource.isTrendingDrink || false,
      celebrityName: drinkSource.celebrityName || null,
      drinkName: drinkSource.drinkName || null
    };
    
    setCart(prevCart => {
      const existingItemIndex = prevCart.findIndex(item => areDrinksIdentical(item, newCartItem));
      
      if (existingItemIndex >= 0) {
        const updatedCart = [...prevCart];
        updatedCart[existingItemIndex] = {
          ...updatedCart[existingItemIndex],
          quantity: (updatedCart[existingItemIndex].quantity || 1) + 1
        };
        return updatedCart;
      } else {
        return [...prevCart, { 
          ...newCartItem, 
          id: Date.now(),
          quantity: 1 
        }];
      }
    });
    
    if(isFromBuilder) {
        setCustomDrink(INITIAL_CUSTOM_DRINK);
        showToast('Drink added to cart!', 'Check your cart to proceed to checkout', 'cart');
    } else {
        showToast('Added to cart!', 'View in cart', 'cart');
    }
  };

  const handleSaveDrink = () => {
    if (!authToken) {
      showToast('Please login to save drinks', 'Create an account to save recipes', 'info');
      return;
    }

    const newDrinkData = {
      ...customDrink,
      price: calculatePrice(),
      displayName: getDrinkSummary(customDrink, drinkOptions),
      dateSaved: new Date().toLocaleDateString()
    };

    fetch('/api/drinks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(newDrinkData),
    })
    .then(response => {
      if (response.status === 401) { 
        handleLogout(); 
        return { message: 'error', error: 'Session expired' }; 
      }
      if (!response.ok) {
        return { message: 'error', error: 'Failed to save' };
      }
      return response.json();
    })
    .then(result => {
      if (result.message === 'success') {
          setSavedDrinks(prev => [...prev, result.data]);
          showToast("Drink saved!", "View it in your Account page", 'success');
      } else if (result.error !== 'Session expired') {
          showToast("Failed to save", "Please try again", 'error');
      }
    })
    .catch(error => {
      console.error('Save drink error:', error);
      showToast('Error', 'Could not connect to server', 'error');
    });
  };

  const handleDeleteSavedDrink = (drinkId) => {
    if (!window.confirm('Delete this saved drink?')) return;

    fetch(`/api/drinks/${drinkId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    })
    .then(response => {
      if (response.status === 401) { handleLogout(); return; }
      if (!response.ok) return;
      return response.json();
    })
    .then(result => {
      if (result && result.message === 'success') {
        setSavedDrinks(prev => prev.filter(drink => drink.id !== drinkId));
        showToast('Deleted successfully', '', 'success');
      }
    })
    .catch((error) => {
      console.error('Delete error:', error);
      showToast('Failed to delete', '', 'error');
    });
  };

  const handleUpdateSavedDrink = (drinkId, updatedData) => {
    fetch(`/api/drinks/${drinkId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify(updatedData),
    })
    .then(response => {
      if (response.status === 401) { handleLogout(); return; }
      if (!response.ok) return;
      return response.json();
    })
    .then(result => {
      if (result && result.message === 'success') {
        setSavedDrinks(prev => 
          prev.map(drink => drink.id === drinkId ? { ...drink, ...updatedData } : drink)
        );
        showToast('Updated successfully', '', 'success');
      }
    })
    .catch((error) => {
      console.error('Update error:', error);
      showToast('Failed to update', '', 'error');
    });
  };

  const handleRemoveFromCart = (itemId) => {
    setCart((prevCart) => prevCart.filter(item => item.id !== itemId));
  };
  
  const handleUpdateQuantity = (itemId, change) => {
    setCart((prevCart) => {
      return prevCart.map(item => {
        if (item.id === itemId) {
          const newQuantity = (item.quantity || 1) + change;
          return newQuantity <= 0 ? item : { ...item, quantity: newQuantity };
        }
        return item;
      });
    });
  };
  
  const calculateCartTotal = () => {
    return cart.reduce((total, item) => {
      const itemTotal = (Number(item.price) || 0) * (item.quantity || 1);
      return total + itemTotal;
    }, 0).toFixed(2);
  };

  const handleCheckoutSuccess = () => {
    setCart([]); 
    loadOrderHistory(); 
    showToast('Order placed!', 'Your order has been received', 'success');
  };

  // --- Rendering ---
  const renderPage = () => {
    if (currentPage === 'login') {
      return (
        <Login
          loginForm={loginForm}
          setLoginForm={setLoginForm}
          handleLogin={handleLogin}
          setCurrentPage={setCurrentPage}
          errors={errors}
          setErrors={setErrors}
        />
      );
    }

    if (currentPage === 'register') {
      return (
        <Register
          registerForm={registerForm}
          setRegisterForm={setRegisterForm}
          handleRegister={handleRegister}
          setCurrentPage={setCurrentPage}
          errors={errors}
          setErrors={setErrors}
        />
      );
    }

    if (currentPage === 'dashboard') {
      return (
        <Dashboard
          user={user}
          handleLogout={handleLogout}
          customDrink={customDrink}
          setCustomDrink={handleCustomDrinkChange}
          drinkOptions={drinkOptions}
          calculatePrice={calculatePrice}
          toggleArrayItem={toggleArrayItem}
          handleAddToCart={() => handleAddToCart(null)}
          handleSaveDrink={handleSaveDrink} 
          cart={cart}
          setCurrentPage={setCurrentPage}
        />
      );
    }

    if (currentPage === 'cart') {
        return (
            <Cart
                cart={cart}
                handleRemoveFromCart={handleRemoveFromCart}
                handleUpdateQuantity={handleUpdateQuantity}
                calculateCartTotal={calculateCartTotal}
                drinkOptions={drinkOptions}
                getDetailedSummary={getDetailedSummary}
                setCurrentPage={setCurrentPage}
                onCheckoutSuccess={handleCheckoutSuccess}
            />
        );
    }

    if (currentPage === 'trending') {
      return (
        <Trending
          user={user}
          handleLogout={handleLogout}
          setCurrentPage={setCurrentPage}
          cart={cart}
          drinkOptions={drinkOptions}
          setCustomDrink={setCustomDrink}
          handleAddToCart={handleAddToCart}
        />
      );
    }

    if (currentPage === 'account') {
      return (
        <Account
          user={user}
          setUser={setUser}
          handleLogout={handleLogout}
          setCurrentPage={setCurrentPage}
          cart={cart}
          orderHistory={orderHistory}
          savedDrinks={savedDrinks}
          isLoadingSavedDrinks={isLoadingSavedDrinks}
          handleDeleteSavedDrink={handleDeleteSavedDrink}
          handleUpdateSavedDrink={handleUpdateSavedDrink}
          loadSavedDrinks={loadSavedDrinks}
          showToast={showToast}
        />
      );
    }

    if (currentPage === 'reviews') {
      return (
        <Reviews
          setCurrentPage={setCurrentPage}
          cart={cart}
        />
      );
    }

    return null;
  };

  return (
    <div className="App">
      {renderPage()}
      {toast && (
        <Toast
          message={toast.message}
          subtext={toast.subtext}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;