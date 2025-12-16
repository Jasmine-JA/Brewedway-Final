// src/pages/_app.js
import '@/styles/globals.css';
import '@/styles/Login.css';
import '@/styles/Register.css';
import '@/styles/Dashboard.css';
import '@/styles/Account.css';
import '@/styles/Cart.css';
import '@/styles/Trending.css';
import '@/styles/Toast.css';
import '@/styles/Review.css';
import '@/styles/Reviews.css';

export default function MyApp({ Component, pageProps }) {
  return <Component {...pageProps} />;
}