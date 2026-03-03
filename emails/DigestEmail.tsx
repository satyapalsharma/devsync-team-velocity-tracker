import { DigestData } from '../src/lib/digest';

interface DigestEmailProps {
  data: DigestData;
}

export default function DigestEmail({ data }: DigestEmailProps) {
  const {
    isBelowThreshold,
    isAboveThreshold,
    team,
    summary,
    totalCommits,
    minThreshold,
    maxThreshold,
  } = data;

  const hasBreach = isBelowThreshold || isAboveThreshold;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      {hasBreach && (
        <div
          style={
            hasBreach && {
              backgroundColor: isBelowThreshold ? '#fef2f2' : '#fff7ed',
              border: `1px solid ${isBelowThreshold ? '#fecaca' : '#fed7aa'}`,
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '24px',
            }
          }
        >
          <h2
            style={
              hasBreach && {
                color: isBelowThreshold ? '#dc2626' : '#ea580c',
                margin: '0 0 8px 0',
                fontSize: '18px',
              }
            }
          >
            {isBelowThreshold ? '⚠️ Below Minimum Velocity' : '⚠️ Above Maximum Velocity'}
          </h2>
          <p style={{ margin: 0, color: '#374151' }}>
            {isBelowThreshold
              ? `Team velocity (${totalCommits} commits) is below the minimum threshold of ${minThreshold} commits.`
              : `Team velocity (${totalCommits} commits) exceeds the maximum threshold of ${maxThreshold} commits.`}
          </p>
        </div>
      )}

      <div style={{ backgroundColor: '#f9fafb', borderRadius: '8px', padding: '24px', marginBottom: '24px' }}>
        <h1 style={{ color: '#111827', margin: '0 0 16px 0', fontSize: '24px' }}>
          {hasBreach ? 'Velocity Alert' : 'Weekly Velocity Digest'}: {team.name}
        </h1>
        <p style={{ color: '#6b7280', margin: '0 0 24px 0' }}>
          {summary.startDate.toLocaleDateString()} - {summary.endDate.toLocaleDateString()}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{totalCommits}</div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Commits</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{summary.totalAdditions.toLocaleString()}</div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Lines Added</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{summary.totalDeletions.toLocaleString()}</div>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>Lines Deleted</div>
          </div>
        </div>

        {summary.repositories.length > 0 && (
          <div>
            <h3 style={{ color: '#111827', margin: '0 0 12px 0', fontSize: '16px' }}>Top Repositories</h3>
            {summary.repositories.slice(0, 5).map((repo, index) => (
              <div
                key={index}
                style={
                  {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '6px',
                    marginBottom: '8px',
                  }
                }
              >
                <div>
                  <div style={{ fontWeight: '500', color: '#111827' }}>{repo.repository.name}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>{repo.authors} author{repo.authors !== 1 ? 's' : ''}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 'bold', color: '#111827' }}>{repo.commits}</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>commits</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '12px' }}>
        <p>Sent by {process.env.APP_NAME || 'DevSync'}</p>
      </div>
    </div>
  );
}
