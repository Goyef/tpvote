type StatusBannerProps = {
  isConnected: boolean
  isAdmin: boolean
  workflowLabel: string
  statusMessage: string
  error: string
}

export function StatusBanner({ isConnected, isAdmin, workflowLabel, statusMessage, error }: StatusBannerProps) {
  return (
    <section className="status-banner">
      <div>
        <strong>Etat:</strong> {statusMessage}
      </div>
      <div>
        <strong>Workflow:</strong> {workflowLabel}
      </div>
      <div>
        <strong>Role:</strong> {!isConnected ? 'Non connecte' : isAdmin ? 'Administrateur' : 'Electeur'}
      </div>
      {error ? <p className="error">{error}</p> : null}
    </section>
  )
}
