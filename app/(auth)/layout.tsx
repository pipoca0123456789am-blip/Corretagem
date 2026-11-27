export const metadata = {
  title: 'Imovix - Autenticação',
  description: 'Entre na sua conta Imovix',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen min-w-0 flex-col items-center justify-center overflow-x-hidden bg-background p-4">
      {/* Decorative Elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full min-w-0 max-w-md">
        {children}
      </div>
    </div>
  )
}
