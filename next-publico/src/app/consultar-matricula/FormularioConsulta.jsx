'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function FormularioConsulta() {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  function consultar(evento) {
    evento.preventDefault();
    const normalizado = codigo.trim().toUpperCase();
    if (!normalizado) {
      setError('Introduce el código de matrícula para consultar su estado.');
      return;
    }
    if (!/^MAT-\d{4,}$/.test(normalizado)) {
      setError('Usa un código con el formato MAT-0001.');
      return;
    }
    setError('');
    router.push(`/matricula/${encodeURIComponent(normalizado)}`);
  }

  return <form className="consulta-formulario" onSubmit={consultar} noValidate>
    <label htmlFor="codigo-matricula">Código de matrícula</label>
    <input id="codigo-matricula" name="codigo" type="text" value={codigo}
      onChange={evento => { setCodigo(evento.target.value); if (error) setError(''); }}
      placeholder="MAT-0001" autoComplete="off" autoCapitalize="characters"
      aria-invalid={Boolean(error)} aria-describedby={error ? 'ayuda-codigo error-codigo' : 'ayuda-codigo'} />
    <small id="ayuda-codigo">Ejemplo: MAT-0001</small>
    {error && <p id="error-codigo" className="consulta-error" role="alert">{error}</p>}
    <button type="submit">Consultar</button>
  </form>;
}
