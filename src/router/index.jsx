import React, { Suspense } from 'react';
import { useRoutes } from 'react-router-dom';
import { Spin } from 'antd'; // Loading 组件
import { routes } from './routes';
import AuthRoute from '../components/AuthRoute';

// 递归处理路由，用 AuthRoute 包裹需要鉴权的路由
const formatRoutes = (routeList) => {
  return routeList.map((route) => {
    // 复制一份 route 对象
    const newRoute = { ...route };

    // 处理子路由
    if (newRoute.children) {
      newRoute.children = formatRoutes(newRoute.children);
    }

    // 如果该路由需要鉴权 (这里默认都需要，除了 meta.ignoreAuth 为 true 的)
    // 注意：Layout 路由通常不直接鉴权，而是鉴权其子路由，或者你全包裹
    if (newRoute.element && !newRoute.meta?.ignoreAuth) {
      newRoute.element = (
        <AuthRoute>
          {newRoute.element}
        </AuthRoute>
      );
    }

    return newRoute;
  });
};

const RouterComponent = () => {
  // 生成路由元素
  const element = useRoutes(formatRoutes(routes));

  // 使用 Suspense 包裹，处理懒加载时的 Loading 状态
  return (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }}><Spin size="large" /></div>}>
      {element}
    </Suspense>
  );
};

export default RouterComponent;