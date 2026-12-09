import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { COMPANY_NAME } from '../data/seedData';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  detail?: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message =
      'Se produjo un error inesperado al sincronizar con la nube.';
    let detail = error.message;

    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed && parsed.error) {
        message = parsed.error.includes('Quota exceeded')
          ? 'Se alcanzó el límite diario gratuito de lecturas en Firestore.'
          : 'Permiso denegado o error de sincronización con Firestore.';
        detail = `${parsed.operationType || 'operación'} en ${
          parsed.path || 'colección'
        }: ${parsed.error}`;
      }
    } catch {
      // Non-JSON error message
    }

    return { hasError: true, message, detail };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4 font-['Plus_Jakarta_Sans',sans-serif]">
          <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 shadow-xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                {COMPANY_NAME}
              </p>
              <h2 className="text-base font-extrabold text-stone-900">
                {this.state.message}
              </h2>
              {this.state.detail && (
                <p className="text-xs text-stone-600 break-words">
                  {this.state.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
