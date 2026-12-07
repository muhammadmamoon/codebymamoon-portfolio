import { ToastProvider } from '@/components/admin/ui';

export const metadata = { title: 'Admin', robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }) {
  return (
    <div className="dark min-h-screen bg-ink-950 text-slate-200 [color-scheme:dark]">
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
