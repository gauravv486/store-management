import { verifyToken } from "@/lib/services/jwt";
import prismaclient from "@/lib/services/prisma";
import { cookies } from "next/headers";

export async function getUserFromCookies() {

    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('token')?.value;
        if (!token) return null;
        const data = verifyToken(token);
        if (!data?.id) return null;

        const user = await prismaclient.user.findUnique({
            where: {
                id: data.id
            },  
            omit : {
                password : true
            }
        })
        if (!user) {
            return null
        }
        return user

    } catch (err) {
        return null
    }
}