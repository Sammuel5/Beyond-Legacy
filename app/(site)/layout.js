import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

/*
 * Site chrome layout — wraps every real route with the masthead and footer.
 * Lives in the (site) route group so the root not-found page (404) renders
 * bare, without header or footer.
 */
export default function SiteLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col safe-bottom">{children}</main>
      <Footer />
    </>
  )
}
