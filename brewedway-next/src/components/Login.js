import React from 'react';
import { Coffee } from 'lucide-react';

function Login({ loginForm, setLoginForm, handleLogin, setCurrentPage, errors, setErrors }) {
  return (
    <div className="authContainer">
      <div className="authCard">
        <div className="authHeader">
          <div className="logoWrapper">
            <Coffee className="logoIcon" />
            <h1 className="brandName">Brewedway</h1>
          </div>
          <p className="tagline">Brewed on your own way</p>
        </div>
        
        <div className="authContent">
          <h2 className="authTitle">Welcome Back</h2>
          
          <div className="formGroup">
            <label className="formLabel">Email Address</label>
            <div className="inputWrapper">
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => {
                  setLoginForm({ ...loginForm, email: e.target.value });
                  // Clear email error when user starts typing
                  if (errors.email) {
                    setErrors({ ...errors, email: '' });
                  }
                }}
                className="formInput"
                placeholder="your@email.com"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            {errors.email && <p className="errorText">{errors.email}</p>}
          </div>

          <div className="formGroup">
            <label className="formLabel">Password</label>
            <div className="inputWrapper">
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => {
                  setLoginForm({ ...loginForm, password: e.target.value });
                  // Clear password error when user starts typing
                  if (errors.password) {
                    setErrors({ ...errors, password: '' });
                  }
                }}
                className="formInput"
                placeholder="Enter your password"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            {errors.password && <p className="errorText">{errors.password}</p>}
          </div>

          <button onClick={handleLogin} className="submitBtn">
            Sign In
          </button>

          <div className="formFooter">
            <p className="footerText">
              Don't have an account?{' '}
              <button onClick={() => { setCurrentPage('register'); setErrors({}); }} className="linkBtn">
                Create Account
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;