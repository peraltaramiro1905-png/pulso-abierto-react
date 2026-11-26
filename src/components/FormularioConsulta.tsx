// Controles de consulta: formulario CONTROLADO (cada control lee su valor del estado
// y lo actualiza mediante onChange) y validado con Zod antes de ejecutar la consulta.
import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { MONEDAS, NOMBRES_MONEDA } from '../data/catalogo';
import { esquemaConsulta, type ConsultaValida } from '../schemas/consulta';

interface FormularioConsultaProps {
  valoresIniciales: { busqueda: string; moneda: string };
  /** Se llama solo cuando los datos son válidos. */
  onConsultar: (consulta: ConsultaValida) => void;
  consultando: boolean;
}

type ErroresFormulario = Partial<Record<keyof ConsultaValida, string[]>>;

export function FormularioConsulta({ valoresIniciales, onConsultar, consultando }: FormularioConsultaProps) {
  // Estos valores solo los usa el formulario, así que viven acá (cerca de quien los usa).
  const [busqueda, setBusqueda] = useState(valoresIniciales.busqueda);
  const [moneda, setMoneda] = useState(valoresIniciales.moneda);
  const [errores, setErrores] = useState<ErroresFormulario>({});

  function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // evita que el navegador recargue la página

    const resultado = esquemaConsulta.safeParse({ busqueda, moneda });
    if (!resultado.success) {
      setErrores(z.flattenError(resultado.error).fieldErrors);
      return; // datos inválidos: NO se ejecuta la consulta
    }

    setErrores({});
    onConsultar(resultado.data); // resultado.data ya tiene el texto sin espacios extra
  }

  const errorBusqueda = errores.busqueda?.[0];
  const errorMoneda = errores.moneda?.[0];

  return (
    <form className="formulario" onSubmit={manejarEnvio} noValidate aria-labelledby="titulo-formulario">
      <h2 id="titulo-formulario">Consultar precios</h2>

      <div className="campo">
        <label htmlFor="busqueda">Buscar por nombre o símbolo</label>
        <input
          id="busqueda"
          name="busqueda"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Ej.: bitcoin o ETH"
          autoComplete="off"
          aria-invalid={errorBusqueda ? true : undefined}
          aria-describedby={errorBusqueda ? 'busqueda-ayuda busqueda-error' : 'busqueda-ayuda'}
        />
        <p id="busqueda-ayuda" className="ayuda">Dejalo vacío para ver las tres criptomonedas.</p>
        {errorBusqueda && (
          <p id="busqueda-error" className="mensaje-error">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errorBusqueda}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="moneda">Moneda de cotización</label>
        <select
          id="moneda"
          name="moneda"
          value={moneda}
          onChange={(e) => setMoneda(e.target.value)}
          aria-invalid={errorMoneda ? true : undefined}
          aria-describedby={errorMoneda ? 'moneda-error' : undefined}
        >
          <option value="">Seleccioná una moneda…</option>
          {MONEDAS.map((codigo) => (
            <option key={codigo} value={codigo}>
              {NOMBRES_MONEDA[codigo]}
            </option>
          ))}
        </select>
        {errorMoneda && (
          <p id="moneda-error" className="mensaje-error">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errorMoneda}
          </p>
        )}
      </div>

      <button type="submit" className="boton boton-principal" disabled={consultando}>
        {consultando ? 'Consultando…' : 'Consultar'}
      </button>
    </form>
  );
}
