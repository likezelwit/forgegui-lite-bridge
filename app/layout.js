export const metadata = {
  title: "ForgeGUI Lite Bridge",
  description: "AI-powered game builder bridge for Roblox Studio Lite."
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
