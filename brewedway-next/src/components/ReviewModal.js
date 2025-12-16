// src/components/ReviewModal.js (Placeholder)
import React, { useState } from 'react';
import { Star, X, Send, TrendingUp } from 'lucide-react';

function ReviewModal({ order, user, onClose, onSubmitSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('brewedway_token');
      
      // Extract drink details from order if available
      // This assumes order items are stored in the order object
      const drinkDetails = order.drink_details || {
          base: 'Placeholder Base',
          temperature: 'Placeholder Temp',
          size: 'Placeholder Size',
          milk: 'Placeholder Milk',
          sweetness: 50,
          syrups: ['Vanilla'],
          toppings: ['Whipped Cream']
      };

      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          order_id: order.id,
          rating: rating,
          comment: comment,
          drink_details: drinkDetails,
          // NEW: Include trending drink information
          is_trending_drink: order.isTrendingDrink || false,
          celebrity_name: order.celebrityName || null,
          drink_name: order.drinkName || null
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        // Pass the result data back to Account.js
        onSubmitSuccess({ rating, comment, ...result.data });
      } else {
        alert(`Failed to submit review: ${result.error || response.statusText}`);
      }
    } catch (error) {
      console.error("Review submission error:", error);
      alert("An error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reviewModalOverlay">
      <div className="reviewModalContent">
        <button className="closeModalBtn" onClick={onClose}>
          <X size={24} />
        </button>
        
        <h2>Review Order #{order.id}</h2>
        
        {/* Show trending drink badge if applicable */}
        {order.isTrendingDrink && (
          <div style={{
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
            color: 'white',
            padding: '8px 12px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: '600',
            marginBottom: '12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <TrendingUp size={16} />
            Celebrity Drink: {order.celebrityName}'s {order.drinkName}
          </div>
        )}
        
        <p>Your thoughts on this order are valuable!</p>
        
        <div className="ratingSection">
          <h3>Your Rating</h3>
          <div className="starPicker">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={32}
                fill={s <= rating ? '#FFD700' : 'none'}
                color='#FFD700'
                onClick={() => setRating(s)}
                style={{ cursor: 'pointer' }}
              />
            ))}
          </div>
        </div>
        
        <div className="commentSection">
          <h3>Comment (Optional)</h3>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience..."
            rows={4}
          />
        </div>

        <button 
          className="submitReviewBtn"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : (
            <>
              <Send size={18} style={{ marginRight: '8px' }} />
              Submit Review
            </>
          )}
        </button>

      </div>
      
      {/* Basic Styles for Placeholder (You should use CSS for this) */}
      <style jsx>{`
        .reviewModalOverlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .reviewModalContent {
          background: white;
          padding: 30px;
          border-radius: 10px;
          width: 90%;
          max-width: 500px;
          position: relative;
        }
        .closeModalBtn {
          position: absolute;
          top: 10px; right: 10px;
          background: none;
          border: none;
          cursor: pointer;
        }
        .starPicker {
          display: flex;
          gap: 5px;
          margin-bottom: 20px;
        }
        textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 5px;
          resize: none;
        }
        .submitReviewBtn {
          width: 100%;
          padding: 10px;
          background-color: #5d4037; /* Coffee color */
          color: white;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-size: 16px;
          margin-top: 15px;
          display: flex;
          justify-content: center;
          align-items: center;
        }
      `}</style>
    </div>
  );
}

export default ReviewModal;