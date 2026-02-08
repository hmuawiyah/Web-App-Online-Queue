"use client";

import { useTheme } from "next-themes";
import { Button } from "./ui/button";
import { LuMoon, LuSun } from "react-icons/lu";

export default function ToggleButton() {
    const { theme, setTheme } = useTheme();

    return (
        <Button variant={'muted'} size={'sm'} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark"
                ?
                (<>
                    <LuMoon /><span className="hidden md:block">Dark</span>
                </>)
                :
                (<>
                    <LuSun /><span className="hidden md:block">Light</span>
                </>)
            }
        </Button>
    );
}
