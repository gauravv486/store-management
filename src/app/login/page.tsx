'use client'
import gqlClient from "@/lib/services/gql";
import { Button, Card, Heading, Text, TextField } from "@radix-ui/themes";
import Image from "next/image";
import { useState } from "react";
import { LOGIN_USER } from "@/lib/gql/queries";

export default function LoginPage() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<{
        message? : string
    }>({});
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        setError({});
        setLoading(true);

        try {
            const data: {
                loginUser: boolean
            } = await gqlClient.request(LOGIN_USER, {
                userCred: username,
                password
            }
            )
            if (data.loginUser) {
                window.location.href = "/";
            } else {
                setError({
                    message: "invalid credential"
                })
            }
        } catch (error) {
            setError({
                message: "invalid credential"
            })
        }finally{
            setLoading(false);
        }
    }

    return (
        <main>
            <div className="h-screen flex justify-center items-center">
                <Card style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center"
                }}>
                    <div className="relative h-16 w-16 rounded-full">
                        <Image fill src={"https://cdn-icons-png.flaticon.com/128/11790/11790581.png"} alt="Store Management" />
                    </div>
                    <Heading align={"center"} style={{ margin: "20px 0" }}>Store Management</Heading>
                    <TextField.Root className="w-96 mb-5" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                    <TextField.Root className="w-96 mb-3" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    
                    {
                        error.message && <div><p className="text-red-500">{error.message}</p></div>
                    }

                    <Button onClick={handleLogin} disabled={loading} style={{
                        width: "100%",
                        margin: "20px 0"
                    }}>
                        <Text>
                            {loading ? "Log in..." : "log in"}
                        </Text>
                    </Button>

                </Card>
            </div>
        </main>
    )
}