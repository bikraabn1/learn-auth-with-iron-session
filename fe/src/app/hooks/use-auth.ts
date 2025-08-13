import axios from "axios"
import { LoginPayload } from "../api/login/route"
import { useState } from "react"
import { useRouter } from "next/navigation"

interface UserData {
    username: string
}

export const useAuth = () => {
    const [user, setUser] = useState<UserData | null>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleLoginWithSession = async (props: LoginPayload) => {
        setLoading(true)
        setError(null)
        try {
            const response = await axios.post('/api/login', props)
            if (response.status === 200) {
                setUser({ username: props.username })
                router.push('/')
                router.refresh()
            } else {
                setError('Username atau Password Invalid')
            }
        } catch (err) {
            if (axios.isAxiosError(err) && err.response) {
                setError(err.response.data.message || 'Terjadi kesalahan saat login.');
            } else {
                setError('Terjadi kesalahan jaringan.');
            }
            setUser(null);
        } finally {
            setLoading(false)
        }
    }

    return { handleLoginWithSession, loading, error, user }
}