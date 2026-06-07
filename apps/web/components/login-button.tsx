"use client"

export default function LoginButton() {
  const login = () => {
    window.location.href = "http://localhost:8080/api/auth/github"
  }

  return (
    <button onClick={login} className="rounded bg-black px-4 py-2 text-white">
      Login with GitHub
    </button>
  )
}
