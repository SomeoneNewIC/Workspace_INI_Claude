import type { Metadata } from 'next';
import { Providers } from '@/lib/providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'INI ToDoManager',
  description: 'A comprehensive task management system',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <nav className="bg-gray-800 text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
              <div className="text-2xl font-bold">
                <a href="/dashboard">INI ToDoManager</a>
              </div>
              <div className="flex gap-6">
                <a href="/dashboard" className="hover:text-gray-300">Dashboard</a>
                <a href="/projects" className="hover:text-gray-300">Projects</a>
                <a href="/tasks" className="hover:text-gray-300">Tasks</a>
                <a href="/profile" className="hover:text-gray-300">Profile</a>
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
