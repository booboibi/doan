import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

import './assets/css/bootstrap.min.css';
import './assets/plugins/fontawesome/css/fontawesome.min.css';
import './assets/plugins/fontawesome/css/all.min.css';
import './assets/css/feathericon.min.css';
import './assets/css/bootstrap-datetimepicker.min.css';
import './assets/css/owl.carousel.min.css';
import { CartProvider } from './contexts/CartContext';
import { QueryClient, QueryClientProvider } from 'react-query';

const token = localStorage.getItem('accessToken');
if (token) {
  try {
    const { jwtDecode } = require('jwt-decode');
    const decoded = jwtDecode(token);
    const role =
      decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];

    switch (role) {
      case 'Admin':
        require('./assets/css/admin.css');
        break;
      default:
        require('./assets/css/custom.css');
    }
  } catch (error) {
    console.error('Không thể decode JWT để load CSS:', error);
    require('./assets/css/custom.css');
  }
} else {
  require('./assets/css/custom.css');
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
