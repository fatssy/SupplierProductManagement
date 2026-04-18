import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export const ProtectedRoute = () => {
  const { isAuthenticated, isAdmin } = useSelector((state: RootState) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    // If we only allow admins to the system
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
