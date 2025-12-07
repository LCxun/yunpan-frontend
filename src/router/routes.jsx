import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';

// 懒加载组件
const Login = lazy(() => import('../views/Login'));
const Layout = lazy(() => import('@/layout/index')); // 后面会创建这个 Layout
const Main = lazy(() => import('@/views/main/index')); // 对应 Vue 的 views/main/main.vue
const Recycle = lazy(() => import('@/views/recycle/index'));
const Share = lazy(() => import('@/views/share/index'));
const SettingsFile = lazy(() => import('@/views/settings/file/index'));
const SettingsUser = lazy(() => import('@/views/settings/user/index'));
const SettingsSystem = lazy(() => import('@/views/settings/system/index'));

// 图标资源 (建议放到 constants 或 assets 中引用，这里暂时保留字符串)
const ICON_SRC = {
  home: [
    'https://nd-static.bdstatic.com/m-static/v20-main/home/img/icon-home-active.158e32eb.png',
    'data:image/png;base64,...' // 省略 base64，太长了，实际开发建议用 import 引入图片
  ],
  settings: [
    'https://nd-static.bdstatic.com/m-static/v20-main/home/img/icon-util-active.d799bb4e.png',
    '...'
  ],
  share: [
    'https://nd-static.bdstatic.com/m-static/v20-main/home/img/icon-share-active.8080707e.png',
    '...'
  ]
};

// 路由配置表
export const routes = [
  {
    path: '/login',
    element: <Login />,
    meta: { title: '登录', ignoreAuth: true }
  },
  {
    path: '/',
    element: <Layout />, // 这是一个包含 <Outlet /> 的布局组件
    children: [
      {
        index: true,
        element: <Navigate to="/index" replace />
      },
      // --- Home 模块 ---
      {
        path: 'index',
        meta: { title: '首页', src: ICON_SRC.home, sort: 0 },
        children: [
          {
            index: true,
            element: <Navigate to="/index/all" replace />
          },
          {
            path: ':category', // 动态路由 /index/all, /index/doc
            element: <Main />,
            meta: { 
              title: '我的文件',
              // 这些子分类信息通常用于 Sidebar 渲染，React中可以提取到单独的 Config 文件
              menuItems: [
                { name: '全部', category: 'all', path: '/index/all', icon: 'cate-all' },
                { name: '文档', category: 'doc', path: '/index/doc', icon: 'cate-doc' },
                { name: '视频', category: 'video', path: '/index/video', icon: 'cate-video' },
                { name: '音频', category: 'music', path: '/index/music', icon: 'cate-music' },
                { name: '图片', category: 'image', path: '/index/image', icon: 'cate-image' },
                { name: '其他', category: 'other', path: '/index/other', icon: 'cate-other' },
              ]
            }
          },
          {
            path: 'recycle',
            element: <Recycle />,
            meta: { title: '回收站' }
          }
        ]
      },
      // --- Share 模块 ---
      {
        path: 'share',
        meta: { title: '收发', src: ICON_SRC.share, sort: 1 },
        children: [
          {
            index: true,
            element: <Navigate to="/share/record" replace />
          },
          {
            path: 'record',
            element: <Share />,
            meta: { title: '分享记录' }
          }
        ]
      },
      // --- Settings 模块 ---
      {
        path: 'settings',
        meta: { title: '设置', src: ICON_SRC.settings, sort: 3 },
        children: [
          {
            index: true,
            element: <Navigate to="/settings/files" replace />
          },
          {
            path: 'files',
            element: <SettingsFile />,
            meta: { title: '用户文件' }
          },
          {
            path: 'users',
            element: <SettingsUser />,
            meta: { title: '用户管理' }
          },
          {
            path: 'system',
            element: <SettingsSystem />,
            meta: { title: '系统设置' }
          }
        ]
      }
    ]
  },
  // 404
  {
    path: '*',
    element: <div>404 Not Found</div>
  }
];

// 导出菜单配置，方便 Sidebar 使用
export const menuRoutes = routes[1].children.filter(route => route.meta && route.meta.title);