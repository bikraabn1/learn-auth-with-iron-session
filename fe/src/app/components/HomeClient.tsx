'use client'

import { useAuth } from '../hooks/use-auth' 
import { Button, Card, Flex } from 'antd'

export default function Home() {
  const { loading, user } = useAuth()

  return (
    <div style={{ width: '100vw', height: '100vh', padding: '20px' }}>
      <Flex justify="center" align="center" style={{ height: '100%' }}>
        <Card style={{ width: 400 }}>
          <h1>Welcome to Dashboard</h1>
          <p>Selamat datang, {user?.username || 'User'}!</p>
          <Button 
            type="primary" 
            danger 
            loading={loading}
          >
            Logout
          </Button>
        </Card>
      </Flex>
    </div>
  )
}