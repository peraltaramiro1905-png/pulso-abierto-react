// Comunica el estado de la operación. Solo recibe datos por props:
// no sabe nada de la API ni de cómo se hace la consulta.

export type TipoEstado = 'inicial' | 'cargando' | 'resultado' | 'vacio' | 'error';

interface EstadoConsultaProps {
  estado: TipoEstado;
  /** Texto principal a mostrar (el que corresponda a cada estado). */
  mensaje: string;
  /** Solo para el estado de error: acción de reintento que viene del nivel superior. */
  onReintentar?: () => void;
}

const TITULOS: Record<TipoEstado, string> = {
  inicial: 'Listo para consultar',
  cargando: 'Cargando…',
  resultado: 'Consulta completada',
  vacio: 'Sin resultados',
  error: 'No se pudo completar la consulta',
};

const ICONOS: Record<TipoEstado, string> = {
  inicial: 'ℹ',
  cargando: '⏳',
  resultado: '✔',
  vacio: '∅',
  error: '⚠',
};

export function EstadoConsulta({ estado, mensaje, onReintentar }: EstadoConsultaProps) {
  return (
    <section className={`estado estado-${estado}`} aria-labelledby="titulo-estado">
      <h2 id="titulo-estado" className="visualmente-oculto">
        Estado de la consulta
      </h2>
      {/* role="alert" anuncia el error de inmediato; el resto se anuncia con aria-live="polite" */}
      <div role={estado === 'error' ? 'alert' : 'status'} aria-live={estado === 'error' ? 'assertive' : 'polite'}>
        <p className="estado-titulo">
          <span aria-hidden="true" className="estado-icono">
            {ICONOS[estado]}
          </span>{' '}
          {TITULOS[estado]}
        </p>
        <p className="estado-mensaje">{mensaje}</p>
      </div>
      {estado === 'cargando' && <div className="barra-carga" aria-hidden="true" />}
      {estado === 'error' && onReintentar && (
        <button type="button" className="boton" onClick={onReintentar}>
          Volver a intentar
        </button>
      )}
    </section>
  );
}
