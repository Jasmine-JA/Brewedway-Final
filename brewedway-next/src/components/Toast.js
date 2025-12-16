// Toast.js - Beautiful Toast Notification Component
import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Info, ShoppingCart } from 'lucide-react';

function Toast({ message, subtext, type = 'success', duration = 3000, onClose }) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        onClose();
      }, 300); // Match animation duration
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle />;
      case 'error':
        return <XCircle />;
      case 'info':
        return <Info />;
      case 'cart':
        return <ShoppingCart />;
      default:
        return <CheckCircle />;
    }
  };

  return (
    <div className="toastContainer">
      <div className={`toast ${type} ${isExiting ? 'toastExit' : ''}`}>
        <div className="toastIcon">
          {getIcon()}
        </div>
        <div className="toastContent">
          <p className="toastMessage">{message}</p>
          {subtext && <p className="toastSubtext">{subtext}</p>}
        </div>
      </div>
    </div>
  );
}

export default Toast;