'use client'
import { CREATE_USER } from "@/lib/gql/mutation";
import gqlClient from "@/lib/services/gql";
import { Button, Dialog, Flex, Select, Text, TextField } from "@radix-ui/themes"
import { useState } from "react"
import { User } from "../../../generated/prisma";

const AddUserButton = () => {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("staff");

    async function handleAddUser(){
        try {
            const user : {
                createUser : User
            } = await gqlClient.request(CREATE_USER , {
                name ,
                email ,
                username ,
                password ,
                role
            })

            if(user.createUser){
                alert("UserCreated Successfully");
                setName("");
                setPassword("");
                setEmail("");
                setUsername("");
                setRole("staff");
            }else{
                alert("Something went wrong")
            }

        } catch (error : any) {
            alert(error.message)
        }
    }

    return (
        <div>
            <Dialog.Root>
                <Dialog.Trigger>
                    <Button>Add User</Button>
                </Dialog.Trigger>

                <Dialog.Content maxWidth="450px">
                    <Dialog.Title>Add User</Dialog.Title>
                    <Dialog.Description size="2" mb="4">
                        Add User
                    </Dialog.Description>

                    <Flex direction="column" gap="3">
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Name
                            </Text>
                            <TextField.Root
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                            />
                        </label>
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Email
                            </Text>
                            <TextField.Root
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                            />
                        </label>
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Username
                            </Text>
                            <TextField.Root
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your Username"
                            />
                        </label>
                        <label>
                            <Text as="div" size="2" mb="1" weight="bold">
                                Password
                            </Text>
                            <TextField.Root
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your Password"
                            />
                        </label>

                        <Select.Root value={role} onValueChange={(value) => setRole(value)}>
                            <Select.Trigger />
                            <Select.Content>
                                <Select.Group>
                                    <Select.Label>Roles</Select.Label>
                                    <Select.Item value="manager">Manager</Select.Item>
                                    <Select.Item value="staff">Staff</Select.Item>
                                </Select.Group>
                            </Select.Content>
                        </Select.Root>

                    </Flex>

                    <Flex gap="3" mt="4" justify="end">
                        <Dialog.Close>
                            <Button variant="soft" color="gray">
                                Cancel
                            </Button>
                        </Dialog.Close>
                        <Dialog.Close>
                            <Button onClick={handleAddUser} >Save</Button>
                        </Dialog.Close>
                    </Flex>
                </Dialog.Content>
            </Dialog.Root>

        </div>
    )
}

export default AddUserButton
