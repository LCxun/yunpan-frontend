import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import RouterComponent from './router';
import './assets/base.css'; // 引入全局样式 (确保你已经把 Vue 的 assets 复制过来了)



function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <BrowserRouter>
        <RouterComponent />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;