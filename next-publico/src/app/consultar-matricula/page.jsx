import FormularioConsulta from './FormularioConsulta';

export const metadata = {
  title: 'Consultar matrícula',
  description: 'Consulta el estado público de una matrícula de GymFit mediante su código.'
};

export default function PaginaConsulta() {
  return <>
    <p className="eyebrow">SEGUIMIENTO</p>
    <h1>Consultar matrícula</h1>
    <p>Escribe el código de tu matrícula para ver su estado.</p>
    <FormularioConsulta />
  </>;
}
