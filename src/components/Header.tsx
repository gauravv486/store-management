'use client'
import { useContext } from "react"
import { userContext } from "./context/user-context"
import { Avatar, Box, Card, Flex, Text } from "@radix-ui/themes";
import { ThemeContext } from "./context/theme-context";
import Image from "next/image";

const Header = () => {

  const { user } = useContext(userContext);

  return (
    <header className="w-full h-30  border-b "> 
      <div className="flex justify-between mx-4 " >
        <div className="relative h-16 w-16 rounded-full">
          <Image fill src={"https://cdn-icons-png.flaticon.com/128/11790/11790581.png"} alt="Store Management" />
        </div>
        <Box maxWidth="300px">
          <Card>
            <Flex gap="3" align="center">
              <Avatar
                size="3"
                src={user?.avatar || ""}
                radius="full"
                fallback={user?.name?.charAt(0) || "U"}
              />
              <Box>
                <Text as="div" size="2" weight="bold">
                  {user?.name}
                </Text>
                <Text as="div" size="2" color="gray">
                  {user?.role}
                </Text>
              </Box>
            </Flex>
          </Card>
        </Box>
      </div>
    </header>
  )
}

export default Header
