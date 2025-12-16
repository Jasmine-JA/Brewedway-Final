// src/components/Account.js
import React, { useState, useEffect } from 'react';
import { 
  Coffee, 
  ShoppingCart, 
  User,
  Clock,
  Heart,
  Settings,
  CreditCard,
  MapPin,
  Bell,
  HelpCircle,
  ChevronRight,
  Star,
  LogOut,
  Package,
  Facebook,
  Twitter,
  Instagram,
  Bookmark,
  Trash2,
  Edit3,
  RefreshCw,
  X,
  Check,
  Camera, 
  MessageSquare
} from 'lucide-react';
import ReviewModal from './ReviewModal'; 

function Account({
  user,
  setUser, 
  handleLogout,
  setCurrentPage,
  cart,
  orderHistory = [], 
  favoriteDrinks = [],
  savedDrinks = [],
  isLoadingSavedDrinks = false,
  handleDeleteSavedDrink,
  handleUpdateSavedDrink,
  loadSavedDrinks,
  showToast 
}) {

  const orders = orderHistory; 
  const favorites = favoriteDrinks;

  // --- IMAGE LOGIC ---
  const [previewImage, setPreviewImage] = useState(null);
  const [imageError, setImageError] = useState(false);

  // Priority: 1. Local Preview (Base64), 2. User Prop Image (Server URL)
  const displaySrc = previewImage || user?.image;

  // Reset error when the image source changes
  useEffect(() => {
    setImageError(false);
  }, [displaySrc]);

  // State for editing a saved drink
  const [editingDrinkId, setEditingDrinkId] = useState(null);
  const [editForm, setEditForm] = useState({
    displayName: '',
    price: 0,
    sweetness: 50
  });

  // State for review modal
  const [reviewingOrder, setReviewingOrder] = useState(null);
  const [reviewedOrders, setReviewedOrders] = useState(new Set());

  useEffect(() => {
    loadReviewedOrders();
  }, []);

  const loadReviewedOrders = async () => {
    try {
      const token = localStorage.getItem('brewedway_token');
      if (!token) return;

      const response = await fetch('/api/reviews/user', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data && Array.isArray(data.data)) {
          const reviewedOrderIds = new Set(data.data.map(review => review.order_id));
          setReviewedOrders(reviewedOrderIds);
        }
      }
    } catch (error) {
      console.error('Error loading reviewed orders:', error);
    }
  };

  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + order.price, 0);
  const loyaltyPoints = Math.floor(totalSpent / 10);

  const handleEditClick = (drink) => {
    setEditingDrinkId(drink.id);
    setEditForm({
      displayName: drink.displayName,
      price: drink.price,
      sweetness: drink.sweetness
    });
  };

  const handleSaveEdit = (drinkId) => {
    handleUpdateSavedDrink(drinkId, editForm);
    setEditingDrinkId(null);
  };

  const handleCancelEdit = () => {
    setEditingDrinkId(null);
    setEditForm({ displayName: '', price: 0, sweetness: 50 });
  };

  const handleReviewClick = (order) => {
    setReviewingOrder(order);
  };

  const handleReviewClose = () => {
    setReviewingOrder(null);
  };

  const handleReviewSuccess = (data) => {
    setReviewedOrders(prev => new Set([...prev, reviewingOrder.id]));
    setReviewingOrder(null);
    
    if (showToast) {
      showToast('Review submitted successfully!', `You rated this order ${data.rating} stars`, 'success');
    }
  };

  // --- ROBUST IMAGE UPLOAD HANDLER (Base64 Fix) ---
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // 1. Convert to Base64 (Data URL)
    const reader = new FileReader();
    
    reader.onloadend = async () => {
      const base64String = reader.result;
      
      // 2. IMMEDIATE UPDATE
      setPreviewImage(base64String); 
      setImageError(false);
      
      const userWithBase64 = { ...user, image: base64String };
      setUser(userWithBase64); 

      // 3. UPLOAD TO SERVER
      const formData = new FormData();
      formData.append('file', file);

      try {
        const token = localStorage.getItem('brewedway_token');
        
        const response = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData 
        });

        const data = await response.json();

        if (response.ok) {
          // 4. ON SUCCESS: STORE SERVER URL
          const serverUrl = data.imageUrl; 
          
          const userForStorage = { ...user, image: serverUrl };
          localStorage.setItem('brewedway_user', JSON.stringify(userForStorage)); 
          
          // Note: We keep using the Base64 preview for this session to ensure immediate display
          // The serverUrl will be used next time the user logs in/refreshes
        } else {
          console.error('Upload failed:', data.error);
          // We don't clear previewImage here so the user still sees their selection
        }
      } catch (error) {
        console.error('Upload error:', error);
      }
    };

    // Start reading the file
    reader.readAsDataURL(file);
  };

  return (
    <div className="accountContainer">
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
              Cart ({(cart || []).reduce((total, item) => total + (item.quantity || 1), 0)})
            </button>
            <button className="accountBtn active" title="Account">
              <User size={22} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="accountContent">
        <div className="accountHeader">
          <h1 className="accountTitle">My Account</h1>
          <p className="accountSubtitle">Manage your profile and preferences</p>
        </div>

        {/* Profile Card */}
        <div className="profileCard">
          <div className="profileHeader">
            
            {/* UPDATED PROFILE AVATAR LOGIC */}
            {/* FIX: Removed 'overflow: hidden' so the camera icon can float on top of the edge */}
            <div className="profileAvatar" style={{ position: 'relative', background: 'transparent' }}>
              {displaySrc && !imageError ? (
                <img 
                  key={displaySrc} 
                  src={displaySrc} 
                  alt="Profile" 
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    borderRadius: '50%', // FIX: Moved circular cropping here
                    display: imageError ? 'none' : 'block' 
                  }} 
                  onError={(e) => {
                    e.target.style.display = 'none'; 
                    setImageError(true); 
                    console.warn("Failed to load avatar:", displaySrc);
                  }}
                />
              ) : (
                <div style={{
                  width: '100%', 
                  height: '100%', 
                  borderRadius: '50%', 
                  background: '#fff', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center'
                }}>
                  <User size={40} color="#8B5A2B" />
                </div>
              )}
              
              {/* Camera Icon */}
              <label 
                className="camera-icon-overlay"
                title="Upload Profile Picture"
              >
                <Camera size={18} />
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  style={{ display: 'none' }} 
                />
              </label>
            </div>

            <div className="profileInfo">
              <h2>{user?.name || 'Coffee Lover'}</h2>
              <p>{user?.email || ''}</p>
              <div className="memberBadge">
                <Star size={12} />
                {totalOrders > 5 ? 'Gold Member' : 'New Member'}
              </div>
            </div>
          </div>
          
          <div className="profileBody">
            <div className="profileStats">
              <div className="statItem">
                <span className="statValue">{totalOrders}</span>
                <span className="statLabel">Total Orders</span>
              </div>
              <div className="statItem">
                <span className="statValue">₱{totalSpent.toLocaleString()}</span>
                <span className="statLabel">Total Spent</span>
              </div>
              <div className="statItem">
                <span className="statValue">{loyaltyPoints}</span>
                <span className="statLabel">Reward Points</span>
              </div>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="accountSection">
          <div className="sectionHeader">
            <h3 className="sectionTitle">
              <Clock size={20} />
              Order History
            </h3>
            {orders.length > 0 && (
              <button className="viewAllBtn">
                View All <ChevronRight size={16} />
              </button>
            )}
          </div>
          <div className="sectionBody">
            {orders.length > 0 ? (
              orders.map(order => (
                <div key={order.id} className="orderItem">
                  <div className="orderInfo">
                    <p className="orderName">{order.name}</p>
                    <p className="orderDetails">
                      {order.date} • {order.time}
                      <span className={`orderStatus ${order.status}`}>
                        {order.status}
                      </span>
                    </p>
                  </div>
                  <div className="orderActions">
                    <span className="orderPrice">₱{order.price}</span>
                    {order.status === 'completed' && !reviewedOrders.has(order.id) && (
                      <button 
                        className="reviewBtn"
                        onClick={() => handleReviewClick(order)}
                        title="Rate this order"
                      >
                        <MessageSquare size={16} />
                        Review
                      </button>
                    )}
                    {reviewedOrders.has(order.id) && (
                      <span className="reviewedBadge">
                        <Star size={14} fill="#FFD700" color="#FFD700" />
                        Reviewed
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="emptyState">
                <Package size={48} className="emptyIcon" />
                <p className="emptyText">No orders yet. Start brewing!</p>
                <button 
                  onClick={() => setCurrentPage('dashboard')}
                  className="emptyActionBtn"
                >
                  Order Now
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Saved Drinks Section with CRUD */}
        <div className="accountSection">
          <div className="sectionHeader">
            <h3 className="sectionTitle">
              <Bookmark size={20} />
              Saved Drinks
              {savedDrinks.length > 0 && (
                <span className="itemCount">
                  ({savedDrinks.length})
                </span>
              )}
            </h3>
            {savedDrinks.length > 0 && (
              <button 
                className="refreshBtn"
                onClick={() => loadSavedDrinks(undefined, true)}
                disabled={isLoadingSavedDrinks}
              >
                <RefreshCw size={14} className={isLoadingSavedDrinks ? 'spinning' : ''} />
                Refresh
              </button>
            )}
          </div>
          <div className="sectionBody">
            {isLoadingSavedDrinks ? (
              <div className="emptyState">
                <RefreshCw size={48} className="emptyIcon spinning" />
                <p className="emptyText">Loading saved drinks...</p>
              </div>
            ) : savedDrinks.length > 0 ? (
              <div className="savedDrinksGrid">
                {savedDrinks.map(drink => (
                  <div key={drink.id} className="savedDrinkCard">
                    {editingDrinkId === drink.id ? (
                      // EDIT MODE
                      <div className="editMode">
                        <div className="editForm">
                          <label className="editLabel">Drink Name</label>
                          <input
                            type="text"
                            value={editForm.displayName}
                            onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                            className="editInput"
                          />
                          
                          <label className="editLabel">Price (₱)</label>
                          <input
                            type="number"
                            value={editForm.price}
                            onChange={(e) => setEditForm({ ...editForm, price: parseFloat(e.target.value) })}
                            className="editInput"
                          />
                          
                          <label className="editLabel">
                            Sweetness: {editForm.sweetness}%
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={editForm.sweetness}
                            onChange={(e) => setEditForm({ ...editForm, sweetness: parseInt(e.target.value) })}
                            className="editSlider"
                          />
                          
                          <div className="editActions">
                            <button
                              onClick={() => handleSaveEdit(drink.id)}
                              className="editSaveBtn"
                            >
                              <Check size={14} />
                              Save
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="editCancelBtn"
                            >
                              <X size={14} />
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // VIEW MODE
                      <>
                        <div className="drinkCardHeader">
                          <div className="drinkIcon">☕</div>
                          <div className="drinkActions">
                            <button
                              onClick={() => handleEditClick(drink)}
                              className="iconBtn editIconBtn"
                              title="Edit Drink"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteSavedDrink(drink.id)}
                              className="iconBtn deleteIconBtn"
                              title="Delete Drink"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="drinkCardBody">
                          <p className="drinkCardName">{drink.displayName}</p>
                          <div className="drinkCardDetails">
                            <span className="detailBadge">
                              {drink.temperature === 'hot' ? '🔥 Hot' : '❄️ Cold'}
                            </span>
                            <span className="detailBadge">{drink.size}</span>
                            <span className="detailBadge">{drink.sweetness}% sweet</span>
                          </div>
                          <div className="drinkCardFooter">
                            <span className="drinkCardPrice">₱{drink.price}</span>
                            <span className="drinkCardDate">{drink.dateSaved}</span>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => setCurrentPage('dashboard')}
                          className="reorderBtn"
                        >
                          Order Again
                        </button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="emptyState">
                <Bookmark size={48} className="emptyIcon" />
                <p className="emptyText">No saved drinks yet.</p>
                <button 
                  onClick={() => setCurrentPage('dashboard')}
                  className="emptyActionBtn"
                >
                  Create & Save a Drink
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Favorite Drinks */}
        <div className="accountSection">
          <div className="sectionHeader">
            <h3 className="sectionTitle">
              <Heart size={20} />
              Favorite Drinks
            </h3>
            {favorites.length > 0 && (
              <button className="viewAllBtn">
                View All <ChevronRight size={16} />
              </button>
            )}
          </div>
          <div className="sectionBody">
            {favorites.length > 0 ? (
              <div className="favoritesGrid">
                {favorites.map(drink => (
                  <div 
                    key={drink.id} 
                    className="favoriteItem"
                    onClick={() => setCurrentPage('dashboard')}
                  >
                    <div className="favoriteIcon">{drink.icon}</div>
                    <p className="favoriteName">{drink.name}</p>
                    <span className="favoritePrice">₱{drink.price}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="emptyState">
                <Heart size={48} className="emptyIcon" />
                <p className="emptyText">No favorites yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Settings */}
        <div className="accountSection">
          <div className="sectionHeader">
            <h3 className="sectionTitle">
              <Settings size={20} />
              Settings
            </h3>
          </div>
          <div className="sectionBody">
            <ul className="settingsMenu">
              <li className="settingsItem">
                <div className="settingsItemLeft">
                  <User size={20} />
                  <span className="settingsItemLabel">Edit Profile</span>
                </div>
                <div className="settingsItemRight">
                  <ChevronRight size={18} />
                </div>
              </li>
              <li className="settingsItem">
                <div className="settingsItemLeft">
                  <MapPin size={20} />
                  <span className="settingsItemLabel">Delivery Addresses</span>
                </div>
                <div className="settingsItemRight">
                  <ChevronRight size={18} />
                </div>
              </li>
              <li className="settingsItem">
                <div className="settingsItemLeft">
                  <CreditCard size={20} />
                  <span className="settingsItemLabel">Payment Methods</span>
                </div>
                <div className="settingsItemRight">
                  <ChevronRight size={18} />
                </div>
              </li>
              <li className="settingsItem">
                <div className="settingsItemLeft">
                  <Bell size={20} />
                  <span className="settingsItemLabel">Notifications</span>
                </div>
                <div className="settingsItemRight">
                  <ChevronRight size={18} />
                </div>
              </li>
              <li className="settingsItem">
                <div className="settingsItemLeft">
                  <HelpCircle size={20} />
                  <span className="settingsItemLabel">Help & Support</span>
                </div>
                <div className="settingsItemRight">
                  <ChevronRight size={18} />
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Logout */}
        <div className="logoutSection">
          <button className="logoutBtn" onClick={handleLogout}>
            <LogOut size={18} />
            Sign Out
          </button>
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

      {/* Review Modal */}
      {reviewingOrder && (
        <ReviewModal
          order={reviewingOrder}
          user={user}
          onClose={handleReviewClose}
          onSubmitSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
}

export default Account;