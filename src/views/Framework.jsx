// src/views/Framework.jsx
import { Outlet } from "react-router-dom";

const Framework = () => {
  return (
    <div>
      <h1>这里是主布局 (侧边栏/头部)</h1>
      {/* Outlet 相当于 Vue 的 <router-view />，子路由会渲染在这里 */}
      <Outlet />
    </div>
  );
};
export default Framework;