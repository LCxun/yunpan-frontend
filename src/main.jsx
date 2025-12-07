// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css' // vite 默认的

// 引入全局样式 
import '@/assets/base.css'
import './assets/main.css'
import './assets/iconfont/iconfont.css' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)