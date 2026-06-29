import { Navbar } from "@/components/layout/navbar/navbar"

export default function NavbarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  )
}
