import Link from 'next/link';
import './globals.css';
import './consulta.css';

export const metadata = {
  title: { default: 'GymFit · Consulta pública', template: '%s | GymFit' },
  description: 'Consulta pública de clases y estados de matrícula de GymFit.'
};

export default function RootLayout({ children }) {
  return <html lang="es"><body><header><nav aria-label="Menú principal">
    <Link href="/clases" className="marca">GymFit</Link>
    <div className="nav-enlaces">
      <Link href="/clases">Catálogo de clases</Link>
      <Link href="/consultar-matricula">Consultar matrícula</Link>
    </div>
    <span className="nav-etapa">Consulta pública · Avance 5</span>
  </nav></header><main>{children}</main><footer>Datos ficticios servidos por el API Express de GymFit</footer></body></html>;
}
