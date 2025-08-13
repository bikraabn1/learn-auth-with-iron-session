import React from 'react'
import LoginForm from '../../components/LoginForm'
import { Flex } from 'antd'

const Login = () => {
    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <Flex style={{height:'100vh', width: '100vw'}} justify='center' align='center'>
                <LoginForm />
            </Flex>
        </div>
    )
}

export default Login