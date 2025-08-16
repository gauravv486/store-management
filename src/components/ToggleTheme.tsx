'use client'
import { useContext } from "react";
import { ThemeContext } from "./context/theme-context";

const ToggleTheme = () => {

    const { isdark, setIsDark } = useContext(ThemeContext);

    return (
        <div>
            <button onClick={() => setIsDark && setIsDark(!isdark)}>
                ToggleTheme
            </button>
        </div>
    )
}
export default ToggleTheme

