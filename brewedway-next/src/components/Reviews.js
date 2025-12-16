// src/components/Reviews.js (FIXED CONTENT)
import React, { useState, useEffect } from 'react';
import { 
  Coffee, 
  ShoppingCart, 
  User,
  Star,
  TrendingUp,
  Calendar,
  Loader,
  MessageSquare
} from 'lucide-react';

function Reviews({
  setCurrentPage,
  cart
}) {
  // Keeping the debug log to confirm which file is running after the fix
  console.log('🔍 DEBUG - Reviews received cart:', cart, 'Type:', typeof cart, 'Is Array:', Array.isArray(cart));

  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterRating, setFilterRating] = useState('all');
  const [filterTrending, setFilterTrending] = useState('all'); // NEW: Filter for trending drinks
  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    }
  });

  // Load reviews on component mount
  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/reviews');
      const data = await response.json();
      
      if (response.ok && data.data) {
        setReviews(data.data);
        calculateStats(data.data);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateStats = (reviewsData) => {
    if (reviewsData.length === 0) {
      setStats({
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      });
      return;
    }

    const total = reviewsData.length;
    const sum = reviewsData.reduce((acc, review) => acc + review.rating, 0);
    const average = sum / total;

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsData.forEach(review => {
      distribution[review.rating]++;
    });

    setStats({
      averageRating: average,
      totalReviews: total,
      ratingDistribution: distribution
    });
  };

  // Filter reviews by rating and trending status
  let filteredReviews = filterRating === 'all' 
    ? reviews 
    : reviews.filter(r => r.rating === parseInt(filterRating));
  
  // Apply trending filter
  if (filterTrending === 'trending') {
    filteredReviews = filteredReviews.filter(r => r.is_trending_drink === 1 || r.is_trending_drink === true);
  } else if (filterTrending === 'custom') {
    filteredReviews = filteredReviews.filter(r => !r.is_trending_drink || r.is_trending_drink === 0);
  }

  // Render star rating
  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <Star
        key={index}
        size={16}
        fill={index < rating ? '#FFD700' : 'none'}
        color={index < rating ? '#FFD700' : '#d4c4a8'}
      />
    ));
  };

  // Get rating text
  const getRatingText = (rating) => {
    switch (rating) {
      case 5: return 'Excellent';
      case 4: return 'Very Good';
      case 3: return 'Good';
      case 2: return 'Fair';
      case 1: return 'Poor';
      default: return '';
    }
  };

  return (
    <div className="reviewsContainer">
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
            <button className="navLink active">
              <MessageSquare size={16} style={{ marginRight: '4px' }} />
              Reviews
            </button>
            <button 
              className="cartBtn"
              onClick={() => setCurrentPage('cart')}
            >
              <ShoppingCart size={18} />
              {/* FIX APPLIED: Safely handles undefined cart */}
              Cart ({(cart || []).reduce((total, item) => total + (item.quantity || 1), 0)})
            </button>
            <button className="accountBtn" onClick={() => setCurrentPage('account')} title="Account">
              <User size={22} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="reviewsContent">
        {/* Header Section */}
        <div className="reviewsHeader">
          <h1 className="reviewsTitle">
            <MessageSquare size={32} />
            Customer Reviews
          </h1>
          <p className="reviewsSubtitle">See what our customers are saying about their custom drinks</p>
        </div>

        {/* Stats Section */}
        <div className="reviewsStats">
          <div className="statsCard overall">
            <div className="overallRating">
              <span className="ratingNumber">{stats.averageRating.toFixed(1)}</span>
              <div className="ratingStars">
                {renderStars(Math.round(stats.averageRating))}
              </div>
              <span className="ratingCount">{stats.totalReviews} reviews</span>
            </div>
          </div>

          <div className="statsCard distribution">
            <h3 className="distributionTitle">Rating Distribution</h3>
            {[5, 4, 3, 2, 1].map(rating => {
              const count = stats.ratingDistribution[rating];
              const percentage = stats.totalReviews > 0 
                ? (count / stats.totalReviews) * 100 
                : 0;
              
              return (
                <div key={rating} className="ratingBar">
                  <span className="ratingLabel">
                    {rating} <Star size={12} fill="#FFD700" color="#FFD700" />
                  </span>
                  <div className="barContainer">
                    <div 
                      className="barFill" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="ratingCount">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter Section */}
        {/* Rating Filters */}
        <div className="reviewsFilters">
          <button 
            className={`filterBtn ${filterRating === 'all' ? 'active' : ''}`}
            onClick={() => setFilterRating('all')}
          >
            All ({reviews.length})
          </button>
          {[5, 4, 3, 2, 1].map(rating => {
            const count = stats.ratingDistribution[rating];
            return (
              <button 
                key={rating}
                className={`filterBtn ${filterRating === rating.toString() ? 'active' : ''}`}
                onClick={() => setFilterRating(rating.toString())}
              >
                {rating} <Star size={12} fill="#FFD700" color="#FFD700" /> ({count})
              </button>
            );
          })}
        </div>

        {/* NEW: Trending Filter */}
        <div className="reviewsFilters" style={{ marginTop: '1rem' }}>
          <span className="filterLabel">
            Drink Type:
          </span>
          <button 
            className={`filterBtn ${filterTrending === 'all' ? 'active' : ''}`}
            onClick={() => setFilterTrending('all')}
          >
            All Drinks
          </button>
          <button 
            className={`filterBtn ${filterTrending === 'trending' ? 'active' : ''}`}
            onClick={() => setFilterTrending('trending')}
          >
            <TrendingUp size={14} style={{ marginRight: '4px' }} />
            Celebrity Drinks
          </button>
          <button 
            className={`filterBtn ${filterTrending === 'custom' ? 'active' : ''}`}
            onClick={() => setFilterTrending('custom')}
          >
            Custom Creations
          </button>
        </div>

        {/* Reviews List */}
        <div className="reviewsList">
          {isLoading ? (
            <div className="loadingState">
              <Loader size={48} className="spinner" />
              <p>Loading reviews...</p>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="emptyState">
              <MessageSquare size={64} opacity={0.3} />
              <h3>No reviews yet</h3>
              <p>Be the first to leave a review!</p>
            </div>
          ) : (
            filteredReviews.map(review => (
              <div key={review.id} className="reviewCard">
                <div className="reviewHeader">
                  <div className="reviewerInfo">
                    <div className="reviewerAvatar">
                      {review.user_image ? (
                        <img src={review.user_image} alt={review.user_name} />
                      ) : (
                        <User size={24} />
                      )}
                    </div>
                    <div>
                      <h4 className="reviewerName">{review.user_name || 'Anonymous'}</h4>
                      <div className="reviewMeta">
                        <Calendar size={14} />
                        <span>{new Date(review.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="reviewRating">
                    <div className="reviewStars">
                      {renderStars(review.rating)}
                    </div>
                    <span className="ratingLabel">{getRatingText(review.rating)}</span>
                  </div>
                </div>

                {/* NEW: Celebrity Drink Badge */}
                {(review.is_trending_drink === 1 || review.is_trending_drink === true) && (
                  <div style={{
                    background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                    color: 'white',
                    padding: '8px 14px',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    marginBottom: '12px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    <TrendingUp size={14} />
                    Tried {review.celebrity_name}'s {review.drink_name}
                  </div>
                )}

                {review.comment && (
                  <p className="reviewComment">"{review.comment}"</p>
                )}

                {/* Drink Details - NEW FEATURE */}
                {review.drink_details && (
                  <div className="drinkDetails">
                    <h5 className="drinkDetailsTitle">
                      <Coffee size={16} />
                      Their Custom Drink
                    </h5>
                    <div className="drinkTags">
                      {review.drink_details.base && (
                        <span className="drinkTag base">
                          {review.drink_details.base}
                        </span>
                      )}
                      {review.drink_details.temperature && (
                        <span className="drinkTag temp">
                          {review.drink_details.temperature}
                        </span>
                      )}
                      {review.drink_details.size && (
                        <span className="drinkTag">
                          {review.drink_details.size}
                        </span>
                      )}
                      {review.drink_details.milk && (
                        <span className="drinkTag">
                          {review.drink_details.milk}
                        </span>
                      )}
                      {review.drink_details.sweetness && (
                        <span className="drinkTag">
                          {review.drink_details.sweetness}% sweet
                        </span>
                      )}
                      {review.drink_details.syrups && review.drink_details.syrups.length > 0 && (
                        review.drink_details.syrups.map((syrup, idx) => (
                          <span key={idx} className="drinkTag syrup">
                            {syrup}
                          </span>
                        ))
                      )}
                      {review.drink_details.toppings && review.drink_details.toppings.length > 0 && (
                        review.drink_details.toppings.map((topping, idx) => (
                          <span key={idx} className="drinkTag topping">
                            {topping}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {review.order_id && (
                  <div className="reviewOrderInfo">
                    Order #{review.order_id}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="dashboardFooter">
        <p>© 2025 Brewedway Coffee. Brewed on your own way.</p>
      </footer>
    </div>
  );
}

export default Reviews;