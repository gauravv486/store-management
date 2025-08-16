import { getUserFromCookies } from "@/lib/helper";
import { generateToken } from "@/lib/services/jwt";
import prismaclient from "@/lib/services/prisma";
import { cookies } from "next/headers";
import { RoleType } from "../../../../../generated/prisma";

export async function loginUser(_: any, args: {
    userCred: string,
    password: string
}) {
    try {
        const cookieStore = await cookies();
        const user = await prismaclient.user.findFirst({
            where: {
                OR: [
                    {
                        email: args.userCred
                    },
                    {
                        username: args.userCred
                    }
                ]
            }
        })

        if (!user) return false;
        if (user.password === args.password) {
            const token = generateToken({ id: user.id });
            cookieStore.set('token', token, {
                httpOnly: true,
                secure: true,
                expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            });
            return true
        } else {
            return false
        }
    } catch (err) {
        return false
    }
}

export async function createUser(_: any, args: {
    name: string,
    username: string,
    email: string,
    password: string,
    avatar?: string,
    role: RoleType
}) {
    try {
        const user = await getUserFromCookies();
        if (!user) return null;
        if (user?.role !== 'admin') return null
        const createdUser = await prismaclient.user.create({
            data: args
        })
        return createdUser
    } catch (err) {
        return null
    }
}

export async function updatedUser(_x: any, args: {
    userId: string,
    role: RoleType
}) {
    try {
        const user = await getUserFromCookies();
        if (user?.role !== 'admin') {
            return false
        }
        const updatedUser = await prismaclient.user.update({
            where: {
                id: args.userId
            },
            data: {
                role: args.role
            }
        })
        return true
    } catch (error) {
        return false
    }
}

export async function updateUserProfile(_x: any, args: {
    userId: string,
    name: string,
    email: string,
    username: string,
    avatar: string
}) {
    try {

        const user = await getUserFromCookies();
        if (!user) return false
        if (user?.role !== 'admin' && user?.id != args.userId) return false

        const dataToSave = {
            name: args.name,
            email: args.email,
            username: args.username,
            avatar: args.avatar
        }

        const updatedUserProfile = await prismaclient.user.update({
            where: {
                id: args.userId
            },
            data: dataToSave
        })

        return true

    } catch (error) {
        return false
    }
}

export async function getAllUsers() {
    try {
        const users = await prismaclient.user.findMany({
            where: {
                role: {
                    not: "admin"
                }
            }
        })
        return users;
    } catch (error) {
        return null
    }
}