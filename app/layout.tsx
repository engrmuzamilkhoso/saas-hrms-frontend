import "./globals.css";
import { ReactNode } from "react";
import ToastProvider from "@/components/ToastProvider";

export const metadata = {
  title: "HRMS SaaS",
  description: "Self-managed multi-tenant HRMS platform"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
