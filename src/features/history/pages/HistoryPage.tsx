import { useAuth } from '../../../hooks/useAuth';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import { HistorySimplifiedView } from '../components/HistorySimplifiedView';
import { HistoryStandardView } from '../components/HistoryStandardView';
import { useHistory } from '../hooks/useHistory';
import '../styles/history.css';

export function HistoryPage() {
  const { mode } = useInterfaceMode();
  const { signOut } = useAuth();
  const { status, movements, errorMessage, errorStatus, reload } = useHistory();

  const isSimplified = mode === 'simplified';

  return (
    <section
      className={`history-page ${isSimplified ? 'history-page--simplified' : ''}`}
      aria-labelledby="history-title"
    >
      <header className="history-heading">
        <span className="history-kicker">Movimentações</span>
        <h1 id="history-title">Histórico</h1>
        <p>
          {isSimplified
            ? 'Tudo o que entrou e saiu do seu estoque.'
            : 'Entradas de mercadoria e saídas por venda, da mais recente para a mais antiga.'}
        </p>
      </header>

      {status === 'loading' && (
        <p className="history-message" role="status">
          Carregando histórico…
        </p>
      )}

      {status === 'error' && (
        <div className="history-message history-message--error" role="alert">
          <p>{errorMessage}</p>

          {errorStatus === 401 ? (
            <button
              type="button"
              className="history-button history-button--primary"
              onClick={signOut}
            >
              Entrar novamente
            </button>
          ) : (
            <button
              type="button"
              className="history-button history-button--primary"
              onClick={reload}
            >
              Tentar de novo
            </button>
          )}
        </div>
      )}

      {status === 'success' &&
        (isSimplified ? (
          <HistorySimplifiedView movements={movements} />
        ) : (
          <HistoryStandardView movements={movements} />
        ))}
    </section>
  );
}
