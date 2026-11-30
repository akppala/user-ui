import { useEffect, useState } from "react";
import { Pagination } from "./pagination";
import { Search } from "./search";
import { ErrorMessage } from "./error-message";
import { getAccessToken } from "../auth/token";
import editIcon from "../assets/images/edit-round-line-icon.png";
import deleteIcon from "../assets/images/delete.png";
import { validateCustomerField } from "./customer-validation";
export interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  accountManager: string;
  status?: string ;
  lastContacted?: string;
}

export interface Customer extends CustomerFormData {
  id: number;
}

interface ApiEnvelope<T> {
    success?: boolean;
    message?: string;
    data?: T;
}

async function readApiResponse<T>(response: Response): Promise<T> {
    const body = await response.json().catch(() => undefined) as ApiEnvelope<T> | T | undefined;
    const envelope = body && typeof body === 'object' ? body as ApiEnvelope<T> : undefined;
    if (!response.ok || envelope?.success === false) {
        throw new Error(envelope?.message || `Request failed (${response.status}).`);
    }
    if (envelope && 'data' in envelope) return envelope.data as T;
    return body as T;
}

function errorText(error: unknown, fallback: string): string {
    return error instanceof Error && error.message ? error.message : fallback;
}

export function Table({ onTotalItemsChange }: { onTotalItemsChange?: (total: number) => void }) {
    const [data,setData] = useState<any[]>([]);
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [search, setSearch] = useState<string>("");
    const [totalItems, setTotalItems] = useState<number>(0);
    const [refreshKey, setRefreshKey] = useState<number>(0);
    const [error, setError] = useState<string>('');
    const [editRowId, setEditRowId] = useState<number>(0);
    const [isEdit, setIsEdit] = useState<boolean>(false);
    const [draftRow, setDraftRow] = useState<any>({});
    const [editErrors, setEditErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});
    const apiUrl=import.meta.env.VITE_API_URL;
    const authHeaders = (): HeadersInit => {
        const token = getAccessToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }; 
    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(0);
    };
    const handleEdit = (row: any) => {
        console.log('Edit row:', row);
        setEditRowId(row.id);
        setDraftRow(row);
        setEditErrors({});
        setIsEdit(true)
    }
    const handleSave = async (row: any) => {
        const fields: (keyof CustomerFormData)[] = ['name', 'email', 'phone', 'company', 'accountManager', 'status', 'lastContacted'];
        const errors = Object.fromEntries(
            fields
                .map((field) => [field, validateCustomerField(field, String(row[field] ?? ''))])
                .filter(([, message]) => message),
        ) as Partial<Record<keyof CustomerFormData, string>>;
        setEditErrors(errors);
        if (Object.keys(errors).length > 0) return;

        if (await updateCustomers(row)) {
            setEditRowId(0);
            setIsEdit(false);
        }
    }
    const handleEditFieldChange = (field: keyof CustomerFormData, value: string) => {
        setDraftRow((previous: any) => ({ ...previous, [field]: value }));
        setEditErrors((previous) => ({ ...previous, [field]: validateCustomerField(field, value) }));
    };
    const handlePageSizeChange = (value: number) => {
        setPageSize(value);
        setCurrentPage(0);
    };

    const handleEditCancel = () => {
        setEditRowId(0);
        setIsEdit(false);
        setDraftRow({});
        setEditErrors({});
    }
    const addCustomer = async (newCustomer: CustomerFormData) => {
        setError('');
        try {
            const customer = newCustomer;
            const response = await fetch(`${apiUrl}/api/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(customer),
            });
            await readApiResponse<Customer>(response);
            setRefreshKey((key) => key + 1);
        } catch (reason) {
            setError(errorText(reason, 'Could not create the customer.'));
        }
    }
    const clearSearch=()=>{
            setSearch('');
            setCurrentPage(0);
    }
    const updateCustomers = async (customer: any) => {
        setError('');
        try {
            const response = await fetch(`${apiUrl}/api/customers/${customer.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(customer),
            });
            const updatedCustomer = await readApiResponse<Customer>(response);
            setData((previousData) => previousData.map((item) => item.id === updatedCustomer.id ? updatedCustomer : item));
            return true;
        } catch (reason) {
            setError(errorText(reason, 'Could not update the customer.'));
            return false;
        }
    }
    const handleDelete = async (row: any) => {  
        const confirmDelete = window.confirm(`Are you sure you want to delete ${row.name}?`);
        if (!confirmDelete) return;
        setError('');
        try {
            const response = await fetch(`${apiUrl}/api/customers/${row.id}`, {
                method: 'DELETE',
                headers: authHeaders(),
            });
            await readApiResponse<null>(response);
            setRefreshKey((key) => key + 1);
        } catch (reason) {
            setError(errorText(reason, 'Could not delete the customer.'));
        }
    }
    const downloadCustomers = async () => {
        setError('');
        try {
            const XLSX = await import('xlsx');
            const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Account Manager', 'Status', 'Last Contacted'];
            const rows = data.map((customer: Customer) => [
                customer.id,
                customer.name,
                customer.email,
                customer.phone,
                customer.company,
                customer.accountManager,
                customer.status,
                customer.lastContacted,
            ]);
            const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
            worksheet['!cols'] = [
                { wch: 10 }, { wch: 28 }, { wch: 32 }, { wch: 20 },
                { wch: 28 }, { wch: 24 }, { wch: 16 }, { wch: 18 },
            ];
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
            XLSX.writeFile(workbook, `customers-${new Date().toISOString().slice(0, 10)}.xlsx`);
        } catch (reason) {
            setError(errorText(reason, 'Could not download customer data.'));
        }
    }
    const today=new Date().toISOString().split('T')[0];
    const displayedError = error || Object.values(editErrors).filter(Boolean).join(' ');
    useEffect(() => {
        if (search.trim() !== '' && search.trim().length <= 2) return;
        const controller = new AbortController();
        setError('');
        const params = new URLSearchParams({
            page: String(currentPage),
            size: String(pageSize),
            sort: 'id,asc',
        });
        if (search.trim()) params.set('q', search.trim());

        fetch(`${apiUrl}/api/customers?${params}`, {
            headers: authHeaders(),
            signal: controller.signal,
        })
            .then((response) => readApiResponse<{ totalPages: number; totalElements: number; content: any[] }>(response))
            .then((page) => {
                const lastPage = Math.max(0, page.totalPages - 1);
                if (currentPage > lastPage) {
                    setCurrentPage(lastPage);
                    return;
                }
                setData(page.content ?? []);
                const total = page.totalElements ?? 0;
                setTotalItems(total);
                onTotalItemsChange?.(total);
            })
            .catch((error: unknown) => {
                if (error instanceof DOMException && error.name === 'AbortError') return;
                setData([]);
                setTotalItems(0);
                onTotalItemsChange?.(0);
                setError(errorText(error, 'Could not load customers.'));
            });

        return () => controller.abort();
    }, [apiUrl, currentPage, pageSize, refreshKey, search]);
    return (
       <div className="table-container">
        <Search searchQuery={search} onSearchChange={handleSearchChange} addCustomer={addCustomer} clearSearch={clearSearch} onDownload={downloadCustomers}/>
        {displayedError && (
            <ErrorMessage
                title={error ? undefined : 'Please correct the highlighted fields'}
                message={displayedError}
                onDismiss={() => {
                    setError('');
                    setEditErrors({});
                }}
            />
        )}
        <table className="table">
            <thead className="table-header">
                <tr>
                    <th style={{width:'200px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Name</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Email</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Phone</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Manager</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Company</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Status</th>
                    <th style={{width:'150px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Contacted On</th>
                    <th style={{width:'100px'}} className="border border-gray-300 px-4 py-2 table-header-cell">Action</th>
                </tr>
            </thead>
            <tbody>
                {data.length<1 &&
                  <tr  className="table-row hover:bg-gray-100 transition-color">
                            <td colSpan={8} className="border border-gray-300 px-4 py-2 table-cell" style={{textAlign:'center',height:300}}>Customer List Not Available</td>
                  </tr>
                }
                {data.map((row: any) => (
                        <tr key={row.id} className="table-row">
                            <td className="border border-gray-300 px-4 py-2 table-cell" data-label="Name : ">
                                {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="text" value={draftRow.name ?? ''} aria-invalid={Boolean(editErrors.name)} onChange={(e) => handleEditFieldChange('name', e.target.value)} />
                                </>
                            ):(row.name)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Email : ">
                                {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="email" value={draftRow.email ?? ''} aria-invalid={Boolean(editErrors.email)} onChange={(e) => handleEditFieldChange('email', e.target.value)} />
                                </>
                            ):(row.email)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Phone : ">
                                {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="tel" value={draftRow.phone ?? ''} aria-invalid={Boolean(editErrors.phone)} onChange={(e) => handleEditFieldChange('phone', e.target.value)} />
                                </>
                            ):(row.phone)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Account Manager : ">
                                {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="text" value={draftRow.accountManager ?? ''} aria-invalid={Boolean(editErrors.accountManager)} onChange={(e) => handleEditFieldChange('accountManager', e.target.value)} />
                                </>
                            ):(row.accountManager)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Company : ">
                                {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="text" value={draftRow.company ?? ''} aria-invalid={Boolean(editErrors.company)} onChange={(e) => handleEditFieldChange('company', e.target.value)} />
                                </>
                            ):(row.company)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Status : ">
                                 {isEdit && editRowId === row.id ? (
                                <>
                                <select className="customer-edit-input" value={draftRow.status ?? ''} aria-invalid={Boolean(editErrors.status)} onChange={(e) => handleEditFieldChange('status', e.target.value)}>
                                    <option value="active">Active</option>
                                    <option value="prospect">Prospect</option>
                                    <option value="churned">Churned</option>
                                </select>
                                </>):
                                (row.status === 'active' ? (
                                    <span className="status-indicator cap-first" style={{ backgroundColor: 'green', color: 'white' }}>
                                        {row.status}
                                    </span>
                                ) : (
                                    <span className="status-indicator cap-first" style={{ backgroundColor: 'brown', color: 'white' }}>
                                        {row.status}
                                    </span>
                                ))}
                                </td>
                            <td className="border border-gray-300 px-4 py-2 table-cell" data-label="Last Contacted : ">
                              {isEdit && editRowId === row.id ? (
                                <>
                                    <input className="customer-edit-input" type="date" value={draftRow.lastContacted ?? ''} aria-invalid={Boolean(editErrors.lastContacted)} onChange={(e) => handleEditFieldChange('lastContacted', e.target.value)} max={today}/>
                                </>):(row.lastContacted)}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 table-cell" style={{justifyContent:'center'}}>
                                {(isEdit && editRowId === row.id) ? (
                                 <>
                                <button className="rounded-btn save-btn" onClick={() => handleSave(draftRow)}>Save</button>
                                <button className="rounded-btn cancel-btn" onClick={() => handleEditCancel()}>Cancel</button>
                                </>
                                ) : (
                                <>
                                <img src={editIcon} title="Edit" width="15" height="15" className="rounded-btn margin-right" onClick={() => handleEdit(row)}/>
                                <img src={deleteIcon} title="Delete" width="15" height="15" className="rounded-btn" onClick={() => handleDelete(row)}/>
                                </>
                                )}
                            </td>
                        </tr>
                ))}
            </tbody>
        </table>
        <Pagination
            totalItems={totalItems}
            pageSize={pageSize}
            currentPage={currentPage}
            setPageSize={handlePageSizeChange}
            onPageChange={setCurrentPage}
        />
        </div>
    );
}