"use client"
import { createContext, ReactNode, useState } from "react"
import { RoleType, User } from "../../../generated/prisma";

type UserwithoutPassword = {
    username: string;
    id: string;
    name: string;
    email: string;
    role: RoleType;
    avatar: string | null;
}

export const userContext = createContext<{
    user?: UserwithoutPassword
}>({});

export default function UserProvider({
    children, user
}: { children: ReactNode, user: UserwithoutPassword }) {

    return (
        <userContext.Provider value={
            {
                user
            }
        }>
            {children}

        </userContext.Provider>
    )
}