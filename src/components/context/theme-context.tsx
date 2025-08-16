'use client'

import { Theme } from "@radix-ui/themes";
import { createContext, ReactNode, useState } from "react"

export const ThemeContext = createContext<{
    isdark: boolean, 
    setIsDark: ((x: boolean) => void) | null
}>({
    //the values will asign after running context
    isdark: true,   
    setIsDark: null
});

export default function ThemeProvider({
    children 
}: { children: ReactNode }) {

    const [isdark, setIsDark] = useState(true);

    return (
        <ThemeContext.Provider value={
            {
                isdark,
                setIsDark
            }
        }>
            <Theme appearance={isdark ? "dark" : "light"}>
                {children}
            </Theme>

        </ThemeContext.Provider>
    )
}