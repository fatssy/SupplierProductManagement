import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useLoginMutation } from '@/store/api/authApi';
import { loginSuccess } from '@/store/slices/authSlice';
import { useToast } from '@/components/common/Toast';
import { RootState } from '@/store';
import './LoginPage.css';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      console.log('Login attempt:', { email });
      const response = await login({ email, password }).unwrap();
      console.log('Login response:', response);
      dispatch(loginSuccess(response.token));
      showToast('success', 'Giriş başarılı');
      navigate('/');
    } catch (err: any) {
      console.error('Login error details:', err);
      const errorMessage = err.data?.message || err.error || 'Sunucuya bağlanılamadı. Lütfen backendin çalıştığından emin olun.';
      showToast('error', errorMessage);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="blob"></div>
        <div className="blob"></div>
        <div className="blob"></div>
      </div>
      
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-circle">
               <span className="logo-icon">S</span>
            </div>
            <h1>Supplier Manager</h1>
            <p>Yönetim paneline giriş yapın</p>
          </div>
          
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>E-posta</label>
              <input
                type="email"
                placeholder="admin@admin.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Şifre</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="login-button"
              disabled={isLoading}
            >
              {isLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>
          
          <div className="login-footer">
             <p>Admin erişimi gereklidir.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
