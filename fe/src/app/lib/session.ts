export interface SessionData{
    user: {
        username: string
    }
}

export const ironOptions  = {
    password: process.env.COOKIES_SECRET_KEY as string,
    cookieName: "session_cookie",
    cookieOptions: {
        secure: process.env.NODE_ENV === "production"
    },
    maxAge: 99999999999999 
}