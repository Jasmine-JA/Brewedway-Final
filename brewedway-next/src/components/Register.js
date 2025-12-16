import React from 'react';
import { Coffee } from 'lucide-react';

function Register({ registerForm, setRegisterForm, handleRegister, setCurrentPage, errors, setErrors }) {
  return (
    <div className="authContainer">
      <div className="authCard">
        <div className="authHeader">
          <div className="logoWrapper">
            <Coffee className="logoIcon" />
            <h1 className="brandName">Brewedway</h1>
          </div>
          <p className="tagline">Join Our Coffee Community</p>
        </div>
        
        <div className="authContent">
          <h2 className="authTitle">Create Account</h2>
          
          <div className="formGroup">
            <label className="formLabel">Full Name</label>
            <input
              type="text"
              value={registerForm.name}
              onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
              className="formInput"
              placeholder="John Doe"
            />
            {errors.name && <p className="errorText">{errors.name}</p>}
          </div>

          <div className="formGroup">
            <label className="formLabel">Email Address</label>
            <input
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              className="formInput"
              placeholder="your@email.com"
            />
            {errors.email && <p className="errorText">{errors.email}</p>}
          </div>

          <div className="formGroup">
            <label className="formLabel">Password</label>
            <input
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
              className="formInput"
              placeholder="Minimum 6 characters"
            />
            {errors.password && <p className="errorText">{errors.password}</p>}
          </div>

          <div className="formGroup">
            <label className="formLabel">Confirm Password</label>
            <input
              type="password"
              value={registerForm.confirmPassword}
              onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
              className="formInput"
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && <p className="errorText">{errors.confirmPassword}</p>}
          </div>

          <button onClick={handleRegister} className="submitBtn">
            Create Account
          </button>

          <div className="formFooter">
            <p className="footerText">
              Already have an account?{' '}
              <button onClick={() => { setCurrentPage('login'); setErrors({}); }} className="linkBtn">
                Sign In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;