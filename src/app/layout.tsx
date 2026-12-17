import "@fontsource-variable/manrope";
import "@fontsource-variable/ibm-plex-sans";
import "./style.css";
export const metadata = {
  title: "RescueLab — Signal Ridge",
  description: "A fictional, non-clinical field communications drill.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
