'use client'

import { LoginPayload } from '@/app/api/login/route'
import { useAuth } from '@/app/hooks/use-auth'
import { Button, Card, Flex, Form, Input, Spin } from 'antd'
import React from 'react'

const LoginForm = () => {
    const { handleLoginWithSession, loading, error } = useAuth()
    const onFinish = async (value: LoginPayload) => {
        await handleLoginWithSession(value)
    }

    if (loading) return (
        <Spin size='large' />
    )

    return (
        <Card style={{ width: 500 }}>
            <Form onFinish={onFinish}>
                <Form.Item name='username' label="Username" layout='vertical'>
                    <Input placeholder='John Doe123' />
                </Form.Item>
                <Form.Item name='password' label="Password" layout='vertical'>
                    <Input.Password placeholder='password123' />
                </Form.Item>
                <Form.Item>
                    <Button variant='solid' color='primary' htmlType='submit'>Login</Button>
                </Form.Item>
            </Form>
        </Card>
    )
}

export default LoginForm