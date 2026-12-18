import "@fontsource-variable/manrope";
import "@fontsource-variable/ibm-plex-sans";
import "./style.css";
export const metadata = {
  title: "RescueLab — Ambulance simulator",
  description:
    "Explore a fictional ambulance, practice an interview and inspect a simulated patient monitor.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
