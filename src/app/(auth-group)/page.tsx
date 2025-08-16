'use client'
import AdminDashboard from "@/components/AdminDashboard";
import { userContext } from "@/components/context/user-context"
import { useContext } from "react"

export default function Home() {

  const {user} = useContext(userContext);

  return (
    <div>
      <main>
        {
          user?.role == 'admin' && <AdminDashboard/>
        }
      </main>
    </div>
  )
}
