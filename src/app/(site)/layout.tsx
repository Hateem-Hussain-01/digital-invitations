import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import "../designs.css";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
