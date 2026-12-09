import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import ScrollReveals from "@/components/ScrollReveals";
import "../designs.css";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="bg-[#f0f0f0] px-4 py-2 text-center">
        <p className="text-xs font-medium tracking-wide text-[#A31621] sm:text-sm">
          Every design, every feature — free forever. Create your invitation
          in minutes.
        </p>
      </div>
      <Navbar />
      <main>{children}</main>
      <Footer />
      <ScrollReveals />
    </>
  );
}
