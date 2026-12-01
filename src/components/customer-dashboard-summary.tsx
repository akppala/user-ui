import { buildReportingHierarchy, type DashboardCustomer } from './customer-dashboard-data'

interface DashboardMetricProps {
  label: string;
  value: number;
  tone: 'navy' | 'green' | 'amber' | 'red';
}

function DashboardMetric({ label, value, tone }: DashboardMetricProps) {
  return (
    <article className={`dashboard-metric dashboard-metric-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

export function CustomerDashboardSummary({ customers }: { customers: DashboardCustomer[] }) {
  const activeCount = customers.filter((customer) => customer.status.toLowerCase() === 'active').length
  const prospectCount = customers.filter((customer) => customer.status.toLowerCase() === 'prospect').length
  const churnedCount = customers.filter((customer) => customer.status.toLowerCase() === 'churned').length
  const managerCount = buildReportingHierarchy(customers).length

  return (
    <section className="dashboard-metrics" aria-label="Customer summary">
      <DashboardMetric label="Total customers" value={customers.length} tone="navy" />
      <DashboardMetric label="Active" value={activeCount} tone="green" />
      <DashboardMetric label="Prospects" value={prospectCount} tone="amber" />
      <DashboardMetric label="Churned" value={churnedCount} tone="red" />
      <DashboardMetric label="Reporting managers" value={managerCount} tone="navy" />
    </section>
  )
}
