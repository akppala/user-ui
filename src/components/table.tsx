import { useEffect, useState } from "react";
import { Pagination } from "./pagination";
import { Search } from "./search";
import { getAccessToken } from "../auth/token";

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

export function Table() {
    const [data,setData] = useState<any[]>([]);
    const [pageSize, setPageSize] = useState<number>(25);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [search, setSearch] = useState<string>("");
    const [totalItems, setTotalItems] = useState<number>(0);
    const [refreshKey, setRefreshKey] = useState<number>(0);
    const [editRowId, setEditRowId] = useState<number>(0);
    const [isEdit, setIsEdit] = useState<boolean>(false);
    const [draftRow, setDraftRow] = useState<any>({});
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
        setIsEdit(true)
    }
    const handleSave = async (row: any) => {
        console.log('Save row:', row);
        setEditRowId(0);
        setDraftRow(row);
        await updateCustomers(row);
       //ta => prevData.map(item => item.id === row.id ? row : item));
        setIsEdit(false);
    }
    const handlePageSizeChange = (value: number) => {
        setPageSize(value);
        setCurrentPage(0);
    };

    const handleEditCancel = () => {
        setEditRowId(0);
        setIsEdit(false);
        setDraftRow({});
    }
    const addCustomer = async (newCustomer: CustomerFormData) => {
        newCustomer.lastContacted=new Date().toISOString().split('T')[0];
        const response = await fetch(`${apiUrl}/api/customers`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },
            body: JSON.stringify(newCustomer),
        });
        if (response.ok) setRefreshKey((key) => key + 1);
    }
    const clearSearch=()=>{
            setSearch('');
            setCurrentPage(0);
    }
    const updateCustomers = async (customer: any) => {
            const response = await fetch(`${apiUrl}/api/customers/${customer.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(customer),
            });
            const customerData = await response.json();
            setData(prevData => prevData.map(item => item.id === customerData.id ? customerData : item));
            return true;
    }
    const handleDelete = async (row: any) => {  
        const confirmDelete = window.confirm(`Are you sure you want to delete ${row.name}?`);
        if (!confirmDelete) return;
        const response = await fetch(`${apiUrl}/api/customers/${row.id}`, {
            method: 'DELETE',
            headers: authHeaders(),
        });
        if (response.ok) {
            setRefreshKey((key) => key + 1);
        }
    }
    const today=new Date().toISOString().split('T')[0];
    useEffect(() => {
        if (search.trim() !== '' && search.trim().length <= 2) return;
        const controller = new AbortController();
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
            .then(async (response) => {
                if (!response.ok) throw new Error('Could not load customers.');
                return response.json();
            })
            .then((page) => {
                const lastPage = Math.max(0, page.totalPages - 1);
                if (currentPage > lastPage) {
                    setCurrentPage(lastPage);
                    return;
                }
                setData(page.content ?? []);
                setTotalItems(page.totalElements ?? 0);
            })
            .catch((error: unknown) => {
                if (error instanceof DOMException && error.name === 'AbortError') return;
                setData([]);
                setTotalItems(0);
                console.error(error);
            });

        return () => controller.abort();
    }, [apiUrl, currentPage, pageSize, refreshKey, search]);
    return (
       <div className="table-container">
        <Search searchQuery={search} onSearchChange={handleSearchChange} addCustomer={addCustomer} clearSearch={clearSearch}/>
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
                                <input type="text" value={draftRow.name} onChange={(e) => {
                                    setDraftRow({...draftRow, name: e.target.value});
                            }} />):(row.name)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Email : ">
                                {isEdit && editRowId === row.id ? (
                                <input type="text" value={draftRow.email} onChange={(e) => {
                                    setDraftRow({...draftRow, email: e.target.value});
                            }} />):(row.email)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Phone : ">
                                {isEdit && editRowId === row.id ? (
                                <input type="text" value={draftRow.phone} onChange={(e) => {
                                    setDraftRow({...draftRow, phone: e.target.value});
                            }} />):(row.phone)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Account Manager : ">
                                {isEdit && editRowId === row.id ? (
                                <input type="text" value={draftRow.accountManager} onChange={(e) => {
                                    setDraftRow({...draftRow, accountManager: e.target.value});
                            }} />):(row.accountManager)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Company : ">
                                {isEdit && editRowId === row.id ? (
                                <input type="text" value={draftRow.company} onChange={(e) => {
                                    setDraftRow({...draftRow, company: e.target.value});
                            }} />):(row.company)}</td>
                            <td className="border border-gray-300 px-4 py-2 table-cell"  data-label="Status : ">
                                 {isEdit && editRowId === row.id ? (
                                <>
                                <select value={draftRow.status} onChange={(e) => {
                                    setDraftRow({...draftRow, status: e.target.value});
                                }}>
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
                                <input type="date" value={draftRow.lastContacted} onChange={(e) => {
                                    setDraftRow({...draftRow, lastContacted: e.target.value});
                            }} max={today}/>):(row.lastContacted)}
                            </td>
                            <td className="border border-gray-300 px-4 py-2 table-cell" style={{justifyContent:'center'}}>
                                {(isEdit && editRowId === row.id) ? (
                                 <>
                                <button className="rounded-btn save-btn" onClick={() => handleSave(draftRow)}>Save</button>
                                <button className="rounded-btn cancel-btn" onClick={() => handleEditCancel()}>Cancel</button>
                                </>
                                ) : (
                                <>
                                <img src="edit-round-line-icon.png" title="Edit" width="15" height="15" className="rounded-btn margin-right" onClick={() => handleEdit(row)}/>
                                <img src="delete.png" title="Delete" width="15" height="15" className="rounded-btn" onClick={() => handleDelete(row)}/>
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