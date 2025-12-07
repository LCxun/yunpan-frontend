import React from 'react';
import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import AppHeader from './components/Header';
import SideMenu from './components/SideMenu';

const { Content } = Layout;

const MainLayout = () => {
    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            {/* 顶部 Header */}
            <AppHeader />

            <Layout>
                {/* 左侧 Sider */}
                <SideMenu />

                {/* 右侧主内容 */}
                <Content style={{ padding: '0', overflow: 'hidden', position: 'relative' }}>
                    {/* 这里对应 Vue 的 MainView，我们直接给个容器 */}
                    <div style={{
                        height: '100%',
                        overflowY: 'auto',
                        backgroundColor: '#f5f6fa', // 常见的灰色背景
                        padding: '20px'
                    }}>
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default MainLayout;