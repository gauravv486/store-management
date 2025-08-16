import ThemeProvider from "@/components/context/theme-context";
import UserProvider from "@/components/context/user-context";
import Header from "@/components/Header";
import { getUserFromCookies } from "@/lib/helper"
import { redirect } from "next/navigation";
import { ReactNode } from "react"

export default async function Layout({
    children
}: {
    children: ReactNode
}) {

    const user = await getUserFromCookies();
    if (!user) {
        redirect("/login")
    }

    return (

        <div>
            <UserProvider user={user}>
                {/* <Header /> */}
                {children}
            </UserProvider>
        </div>
    )
}