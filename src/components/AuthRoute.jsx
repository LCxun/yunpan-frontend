import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Cookies from 'js-cookie'; // 记得 npm install js-cookie

// 白名单
const WHITE_LIST = ['/login'];

const AuthRoute = ({ children }) => {
  const location = useLocation();
  const token = Cookies.get('userInfo'); // 假设 cookie 存的是 userInfo，和 Vue 保持一致

  // 如果在白名单，直接渲染
  if (WHITE_LIST.includes(location.pathname)) {
    return children;
  }

  // 如果没有 Token，重定向到登录页，并保存当前页为 redirect 参数
  if (!token) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // 有 Token，正常渲染
  return children;
};

export default AuthRoute;