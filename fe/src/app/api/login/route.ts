import { SessionData, ironOptions } from "@/app/lib/session";
import { getIronSession } from "iron-session";
import { NextRequest, NextResponse } from "next/server";

export type LoginPayload = {
    username: string,
    password?: string
}

export async function POST(req: NextRequest) {
    try {
        const { username, password } : LoginPayload = await req.json()

        const apiResponse = await fetch(`${process.env.BACKEND_URL}/auth/login-with-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        })

        if (!apiResponse.ok) {
            const errorData = await apiResponse.json()
            return NextResponse.json(errorData, { status: apiResponse.status })
        }

        const res = NextResponse.json({ message: "Login Berhasil", status: 200 })
        
        const session = await getIronSession<SessionData>(req, res, ironOptions)

        session.user = { username: username }
        await session.save()
        return res

    } catch (err) {
        return NextResponse.json({ message: "Internal server Error", status: 500 })
    }
}