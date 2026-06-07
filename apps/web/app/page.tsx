import LoginButton from "@/components/login-button"

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="mb-5 text-3xl font-bold">GitHub OAuth App</h1>

      <LoginButton />
    </main>
  )
}
