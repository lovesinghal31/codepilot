import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"

export default async function Dashboard() {
  const user = await getUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <main className="p-10">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="mt-5">
        <p className="text-sm text-gray-500">ID: {user?.id || "N/A"}</p>
        <p className="text-sm text-gray-500">
          Display Name: {user?.displayName || "N/A"}
        </p>
        <p className="text-sm text-gray-500">
          Username: {user?.username || "N/A"}
        </p>
        <p className="text-sm text-gray-500">Email: {user?.email || "N/A"}</p>
        <p className="text-sm text-gray-500">
          Verified: {user?.verified ? "Yes" : "No"}
        </p>
        <p className="text-sm text-gray-500">
          Created At:{" "}
          {user?.createdAt ? new Date(user.createdAt).toLocaleString() : "N/A"}
        </p>
        {user?.avatarUrl && (
          <img
            src={user.avatarUrl}
            alt="Avatar"
            className="mt-4 h-16 w-16 rounded-full"
          />
        )}
      </div>
    </main>
  )
}
