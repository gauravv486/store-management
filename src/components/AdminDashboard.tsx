'use client'
import gqlClient from "@/lib/services/gql"
import AddUserButton from "./button/AddUserButton"
import { GET_ALL_USERS } from "@/lib/gql/queries"
import { User } from "../../generated/prisma"
import { useEffect, useState } from "react"
import { Avatar, Box, Card, Flex, Text, Badge } from "@radix-ui/themes"
import AddProductButton from "./button/AddProductButton"
import ProductList from "./ProductList"

const AdminDashboard = () => {
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    async function getAllUsers() {
      const data: { getAllUsers: User[] } = await gqlClient.request(GET_ALL_USERS)
      const users = data?.getAllUsers || []
      setUsers(users)
    }
    getAllUsers()
  }, [])

  return (
    <div className="p-6 space-y-10">
      {/* Actions */}
      <div className="flex justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage users and products</p>
        </div>
        <div className="flex gap-6">
          <AddUserButton />
          <AddProductButton />
        </div>
      </div>

      {/* Grid: Users + Products */}
      <div className="grid grid-cols-1 gap-8">
        {/* Users Section */}
        <div className="col-span-1">
          <h2 className="text-lg font-semibold mb-4">Users</h2>
          <div className="space-y-3">
            {users?.map((user) => (
              <Card key={user.id} className="hover:shadow-md transition-shadow">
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
                  <Badge
                    color={
                      user.role === "admin"
                        ? "red"
                        : user.role === "manager"
                          ? "blue"
                          : "gray"
                    }
                    className="ml-auto"
                  >
                    {user.role}
                  </Badge>
                </Flex>
              </Card>
            ))}
          </div>
        </div>

        {/* Products Section */}
        <div className="col-span-2">
          <h2 className="text-lg font-semibold mb-4">Products</h2>
          <ProductList />
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
