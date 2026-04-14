import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout({ children, eventName }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar eventName={eventName} />
      <main className="flex-1">{children}</main>
      <Footer eventName={eventName} />
    </div>
  )
}
