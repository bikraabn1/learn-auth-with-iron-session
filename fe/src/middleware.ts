import { getIronSession } from "iron-session";
import { NextRequest, NextResponse } from "next/server";
import { SessionData, ironOptions } from "./app/lib/session";

export async function middleware(req: NextRequest) {
    const res = NextResponse.next()
    try {
        const session = await getIronSession<SessionData>(req, res, ironOptions)
        const isLoggedIn = !!session.user
        const isLoginPage = req.nextUrl.pathname === '/auth/login'

        if (isLoggedIn) {
            if (isLoginPage) {
                const homeUrl = new URL('/', req.url)
                return NextResponse.redirect(homeUrl)
            }
        }

        else {
            if (!isLoginPage) {
                const loginURL = new URL('/auth/login', req.url)
                return NextResponse.redirect(loginURL)
            }
        }

        return NextResponse.next()
    } catch (err) {
        console.error('Middleware error:', err);
        if (req.nextUrl.pathname !== '/auth/login') {
            return NextResponse.redirect(new URL('/auth/login', req.url));
        }
        return res;
    }
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
}