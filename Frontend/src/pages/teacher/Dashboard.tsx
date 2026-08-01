import { Hammer, Sparkles } from 'lucide-react'

export default function Dashboard() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '75vh',
      width: '100%',
      padding: '24px'
    }}>
      <div style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        padding: '56px 40px',
        textAlign: 'center',
        maxWidth: '520px',
        width: '100%',
        boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px'
      }}>
        {/* Icon Container */}
        <div style={{
          width: '84px',
          height: '84px',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(95, 53, 104, 0.12) 0%, rgba(95, 53, 104, 0.04) 100%)',
          color: '#5F3568',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(95, 53, 104, 0.15)',
          boxShadow: '0 4px 14px rgba(95, 53, 104, 0.08)'
        }}>
          <Hammer size={42} style={{ color: '#5F3568' }} />
        </div>

        <div>
          <h2 style={{
            margin: '0 0 10px 0',
            fontSize: '24px',
            fontWeight: 800,
            color: '#1e293b',
            letterSpacing: '-0.3px'
          }}>
            Still Under Building
          </h2>
          <p style={{
            margin: 0,
            fontSize: '14.5px',
            color: '#64748b',
            lineHeight: 1.6,
            fontWeight: 500
          }}>
            We are crafting an enhanced teacher dashboard with advanced analytics and quick tools. Check back soon!
          </p>
        </div>

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '20px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          fontSize: '12.5px',
          fontWeight: 600,
          color: '#5F3568'
        }}>
          <Sparkles size={14} />
          <span>Feature In Development</span>
        </div>
      </div>
    </div>
  )
}
