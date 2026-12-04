import './globals.css';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ToastContainer } from 'react-toastify';
import Footer from '@/components/Footer';
import styles from '@/components/Footer.module.css';
import { ClerkProvider } from '@clerk/nextjs';
import { ptBR } from '@clerk/localizations';

export const metadata = {
    title: 'GeoGoats',
    description: 'Portal de Geografia para estudantes do Ensino Médio.',
    icons: {
        icon: '/images/icon.png',
    },
};

export default function RootLayout({ children }) {
    return (
        <ClerkProvider localization={ptBR}>
            <html lang="pt-BR">
                <body className="min-h-screen antialiased" suppressHydrationWarning>
                    <AntdRegistry>
                        <div className={styles.layout}>
                            <div className={styles.content}>{children}</div>
                            <Footer />
                        </div>
                    </AntdRegistry>
                    {/* notificações (React Toastify) — cores no globals.css */}
                    <ToastContainer
                        position="top-right"
                        autoClose={4000}
                        newestOnTop
                        pauseOnFocusLoss={false}
                        theme="light"
                    />
                </body>
            </html>
        </ClerkProvider>
    );
}