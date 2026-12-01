import { buildReportingHierarchy, type DashboardCustomer } from './customer-dashboard-data'

export function ReportingHierarchy({ customers }: { customers: DashboardCustomer[] }) {
  const managers = buildReportingHierarchy(customers)

  return (
    <section className="reporting-hierarchy" aria-labelledby="reporting-hierarchy-title">
      <header className="dashboard-section-heading">
        <div>
          <h2 id="reporting-hierarchy-title">Reporting hierarchy</h2>
          <p>Customers grouped by reporting manager and company.</p>
        </div>
        <span className="hierarchy-total">{customers.length} customers</span>
      </header>

      {managers.length === 0 ? (
        <p className="dashboard-empty">No customer reporting relationships found.</p>
      ) : (
        <div className="manager-tree">
          {managers.map((manager, managerIndex) => (
            <details className="manager-branch" key={manager.name} open={managerIndex === 0}>
              <summary className="manager-branch-heading">
                <span className="hierarchy-manager-icon" aria-hidden="true">{manager.name.slice(0, 1).toUpperCase()}</span>
                <strong>{manager.name}</strong>
                <span className="hierarchy-count">{manager.customerCount}</span>
              </summary>
              <div className="company-branches">
                {manager.companies.map((company, companyIndex) => (
                  <details className="company-branch" key={company.name} open={managerIndex === 0 && companyIndex === 0}>
                    <summary className="company-branch-heading">
                      <span className="hierarchy-company-icon" aria-hidden="true">C</span>
                      <strong>{company.name}</strong>
                      <span className="hierarchy-count">{company.customers.length}</span>
                    </summary>
                    <ul className="hierarchy-customer-list">
                      {company.customers.map((customer) => (
                        <li className="hierarchy-customer" key={customer.id}>
                          <div className="hierarchy-customer-identity">
                            <strong>{customer.name}</strong>
                            <span>{customer.email}</span>
                          </div>
                          <span className={`dashboard-status dashboard-status-${customer.status.toLowerCase()}`}>
                            {customer.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  )
}
