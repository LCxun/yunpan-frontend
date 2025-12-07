import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Checkbox, message, Modal, Popover } from 'antd';
import {
    UserOutlined,
    LockOutlined,
    MailOutlined,
    SafetyCertificateOutlined,
    QuestionCircleOutlined,
    QqOutlined
} from '@ant-design/icons';

import bg from '../assets/login_img_02.jpg';

import Cookies from 'js-cookie';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { login, register, resetPwd, sendEmailCode, getCheckCodeUrl } from '@/api/user';
import './Login.css';

const Login = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [form] = Form.useForm();

    // 0:注册，1:登陆，2:重置密码
    const [opType, setOpType] = useState(1);
    const [checkCodeUrl, setCheckCodeUrl] = useState(getCheckCodeUrl(0));
    const [loading, setLoading] = useState(false);

    // 发送邮件相关状态
    const [isMailModalOpen, setIsMailModalOpen] = useState(false);
    const [mailForm] = Form.useForm();
    const [mailCheckCodeUrl, setMailCheckCodeUrl] = useState(getCheckCodeUrl(1));

    // 切换操作类型时重置表单
    const switchOpType = (type) => {
        setOpType(type);
        form.resetFields();
        changeCheckCode(0);
    };

    // 刷新验证码
    const changeCheckCode = (type) => {
        if (type === 0) {
            setCheckCodeUrl(getCheckCodeUrl(0));
        } else {
            setMailCheckCodeUrl(getCheckCodeUrl(1));
        }
    };

    // 打开邮件验证码弹窗
    const handleOpenMailModal = async () => {
        try {
            // 先校验主表单的邮箱格式
            await form.validateFields(['email']);
            const email = form.getFieldValue('email');
            setIsMailModalOpen(true);
            // 弹窗打开后设置邮箱并刷新验证码
            setTimeout(() => {
                mailForm.setFieldsValue({ email });
                changeCheckCode(1);
            }, 0);
        } catch (error) {
            // 邮箱校验失败不做处理
        }
    };

    // 发送邮件请求
    const handleSendEmail = async () => {
        try {
            const values = await mailForm.validateFields();
            await sendEmailCode({
                email: values.email,
                checkCode: values.checkCode,
                type: opType === 0 ? 0 : 1 // 0:注册 1:找回密码
            });
            message.success('验证码发送成功，请登录邮箱查看');
            setIsMailModalOpen(false);
        } catch (error) {
            changeCheckCode(1); // 失败刷新验证码
        }
    };

    // 提交主表单
    const onFinish = async (values) => {
        setLoading(true);
        try {
            // 注册和重置密码时，密码字段名调整 (Antd直接取values即可，后端需要什么传什么)
            const params = { ...values };

            if (opType === 0 || opType === 2) {
                // 前端确认密码校验已过，后端只需要 password
                params.password = values.registerPassword;
            }

            if (opType === 0) {
                await register(params);
                message.success('注册成功，请登录');
                switchOpType(1);
            } else if (opType === 1) {
                const userInfo = await login(params);
                message.success('登录成功');
                // 存储 Cookie
                Cookies.set('userInfo', JSON.stringify(userInfo), { expires: 7 });

                // 跳转
                const redirect = searchParams.get('redirect') || '/';
                // 使用 window.location.href 确保彻底重置状态，或者使用 navigate(redirect)
                navigate(redirect, { replace: true });
            } else if (opType === 2) {
                await resetPwd(params);
                message.success('密码重置成功，请登录');
                switchOpType(1);
            }
        } catch (error) {
            changeCheckCode(0);
        } finally {
            setLoading(false);
        }
    };

    // 校验规则
    const rules = {
        email: [
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '请输入正确的邮箱格式' }
        ],
        password: [
            { required: true, message: '请输入密码' }
        ],
        registerPassword: [
            { required: true, message: '请输入密码' },
            { pattern: /^(?=.*\d)(?=.*[a-zA-Z])[\da-zA-Z~!@#$%^&*_]{8,18}$/, message: '密码必须包含字母和数字，8-18位' }
        ],
        confirmPassword: [
            { required: true, message: '请再次输入密码' },
            ({ getFieldValue }) => ({
                validator(_, value) {
                    if (!value || getFieldValue('registerPassword') === value) {
                        return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'));
                },
            }),
        ],
        required: [{ required: true, message: '该项必填' }]
    };

    // 开发环境默认值
    useEffect(() => {
        if (process.env.NODE_ENV === 'development') {
            form.setFieldsValue({
                // email: 'test@example.com',
                // password: 'password123'
            })
        }
    }, [form]);

    return (
        <div className="login-body">
            <div className="bg" style={{ backgroundImage: `url(${bg})` }}></div>
            <div className="login-panel">
                <div className="login-register">
                    <div className="login-title">Easy云盘</div>

                    <Form
                        form={form}
                        onFinish={onFinish}
                        layout="vertical"
                        size="large"
                    >
                        {/* 邮箱 - 所有模式都有 */}
                        <Form.Item name="email" rules={rules.email}>
                            <Input prefix={<MailOutlined />} placeholder="请输入邮箱" allowClear />
                        </Form.Item>

                        {/* 登录模式 - 密码 */}
                        {opType === 1 && (
                            <Form.Item name="password" rules={rules.password}>
                                <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
                            </Form.Item>
                        )}

                        {/* 注册/找回模式 - 邮件验证码 & 昵称 */}
                        {(opType === 0 || opType === 2) && (
                            <>
                                <div className="send-email-panel">
                                    <Form.Item name="emailCode" rules={rules.required} style={{ flex: 1 }}>
                                        <Input prefix={<SafetyCertificateOutlined />} placeholder="邮箱验证码" />
                                    </Form.Item>
                                    <Button type="primary" onClick={handleOpenMailModal} style={{ marginLeft: 10 }}>
                                        获取验证码
                                    </Button>
                                </div>

                                {/* 未收到验证码提示 */}
                                <div style={{ marginBottom: 20, marginTop: -10 }}>
                                    <Popover
                                        content={
                                            <div>
                                                <p>1. 在垃圾箱中查找邮箱验证码</p>
                                                <p>2. 将邮箱【2627.311935@qq.com】添加到白名单</p>
                                            </div>
                                        }
                                        title="未收到验证码？"
                                    >
                                        <span style={{ color: '#1890ff', cursor: 'pointer', fontSize: 12 }}>
                                            <QuestionCircleOutlined /> 未收到邮箱验证码？
                                        </span>
                                    </Popover>
                                </div>

                                {/* 注册模式 - 昵称 */}
                                {opType === 0 && (
                                    <Form.Item name="nickname" rules={rules.required}>
                                        <Input prefix={<UserOutlined />} placeholder="请输入昵称" maxLength={20} />
                                    </Form.Item>
                                )}

                                {/* 注册/重置 - 密码输入 */}
                                <Form.Item name="registerPassword" rules={rules.registerPassword}>
                                    <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" />
                                </Form.Item>
                                <Form.Item name="reRegisterPassword" rules={rules.confirmPassword}>
                                    <Input.Password prefix={<LockOutlined />} placeholder="请再次输入密码" />
                                </Form.Item>
                            </>
                        )}

                        {/* 图片验证码 - 所有模式都有 */}
                        <Form.Item name="checkCode" rules={rules.required}>
                            <div className="check-code-panel">
                                <Input prefix={<SafetyCertificateOutlined />} placeholder="请输入验证码" />
                                <img
                                    src={checkCodeUrl}
                                    className="check-code"
                                    onClick={() => changeCheckCode(0)}
                                    alt="code"
                                />
                            </div>
                        </Form.Item>

                        {/* 底部操作链接 */}
                        <div className="no-account">
                            {opType === 1 && (
                                <>
                                    <a onClick={() => switchOpType(2)}>忘记密码？</a>
                                    <a onClick={() => switchOpType(0)}>没有账号？</a>
                                </>
                            )}
                            {opType === 0 && <a onClick={() => switchOpType(1)}>已有账号？</a>}
                            {opType === 2 && <a onClick={() => switchOpType(1)}>去登录</a>}
                        </div>

                        <Form.Item>
                            <Button type="primary" htmlType="submit" style={{ width: '100%' }} loading={loading}>
                                {opType === 0 ? '注册' : opType === 1 ? '登录' : '重置密码'}
                            </Button>
                        </Form.Item>
                    </Form>

                    {opType === 1 && (
                        <div className="login-btn-qq">
                            快捷登录 <img src="https://passport.baidu.com/passApi/img/bd-acc-qzone.png" alt="qq" />
                        </div>
                    )}
                </div>
            </div>

            {/* 发送邮件验证码的弹窗 */}
            <Modal
                title="发送邮箱验证码"
                open={isMailModalOpen}
                onOk={handleSendEmail}
                onCancel={() => setIsMailModalOpen(false)}
                okText="发送验证码"
                cancelText="取消"
            >
                <Form form={mailForm} layout="vertical">
                    <Form.Item label="邮箱" name="email">
                        <Input disabled />
                    </Form.Item>
                    <Form.Item label="验证码" name="checkCode" rules={rules.required}>
                        <div className="check-code-panel">
                            <Input prefix={<SafetyCertificateOutlined />} placeholder="请输入验证码" />
                            <img
                                src={mailCheckCodeUrl}
                                className="check-code"
                                onClick={() => changeCheckCode(1)}
                                alt="code"
                            />
                        </div>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Login;