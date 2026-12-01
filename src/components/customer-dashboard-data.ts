export interface DashboardCustomer {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  company: string;
  accountManager: string;
  status: string;
  lastContacted?: string | null;
}

interface CustomerPage {
  content: DashboardCustomer[];
  totalPages: number;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export interface CompanyGroup {
  name: string;
  customers: DashboardCustomer[];
}

export interface ReportingManagerGroup {
  name: string;
  companies: CompanyGroup[];
  customerCount: number;
}

export async function fetchAllCustomers(
  apiUrl: string,
  token: string | null,
  signal?: AbortSignal,
): Promise<DashboardCustomer[]> {
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  const fetchPage = async (pageNumber: number): Promise<CustomerPage> => {
    const params = new URLSearchParams({ page: String(pageNumber), size: '100', sort: 'id,asc' });
    const response = await fetch(`${apiUrl}/api/customers?${params}`, { headers, signal });
    const body = await response.json().catch(() => undefined) as ApiEnvelope<CustomerPage> | undefined;
    if (!response.ok || body?.success === false) {
      throw new Error(body?.message || `Could not load customers (${response.status}).`);
    }
    const page = body?.data;
    if (!page || !Array.isArray(page.content) || !Number.isInteger(page.totalPages)) {
      throw new Error('The customer service returned an invalid page response.');
    }
    return page;
  };

  const firstPage = await fetchPage(0);
  const customers = [...firstPage.content];
  for (let pageNumber = 1; pageNumber < firstPage.totalPages; pageNumber += 1) {
    const page = await fetchPage(pageNumber);
    customers.push(...page.content);
  }
  return customers;
}

export function buildReportingHierarchy(customers: DashboardCustomer[]): ReportingManagerGroup[] {
  const managers = new Map<string, Map<string, DashboardCustomer[]>>();

  for (const customer of customers) {
    const managerName = customer.accountManager?.trim() || 'Unassigned manager';
    const companyName = customer.company?.trim() || 'Unassigned company';
    let companies = managers.get(managerName);
    if (!companies) {
      companies = new Map<string, DashboardCustomer[]>();
      managers.set(managerName, companies);
    }
    const companyCustomers = companies.get(companyName) ?? [];
    companyCustomers.push(customer);
    companies.set(companyName, companyCustomers);
  }

  return [...managers.entries()]
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([name, companies]) => {
      const groupedCompanies = [...companies.entries()]
        .sort(([first], [second]) => first.localeCompare(second))
        .map(([companyName, companyCustomers]) => ({
          name: companyName,
          customers: [...companyCustomers].sort((first, second) => first.name.localeCompare(second.name)),
        }));
      return {
        name,
        companies: groupedCompanies,
        customerCount: groupedCompanies.reduce((count, company) => count + company.customers.length, 0),
      };
    });
}
