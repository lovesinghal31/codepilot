import { Navbar } from "@/components/layout/navbar/navbar"
import { AuthProvider } from "@/providers/auth-provider"

export default function NavbarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AuthProvider>
        <Navbar />
        <main>{children}</main>
      </AuthProvider>
    </>
  )
}
