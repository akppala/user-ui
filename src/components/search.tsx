import { useEffect, useRef, useState } from "react";
import addCustomerIcon from "../assets/images/add-user.png";
import downloadIcon from "../assets/images/download.png";
import clearSearchIcon from "../assets/images/clear-search.png";
import { validateCustomerField } from "./customer-validation";
import { ErrorMessage } from "./error-message";

export interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
  accountManager: string;
  status?: string;
  lastContacted?: string;
  
}

export interface Customer extends CustomerFormData {
  id: number;
}

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customer: CustomerFormData) => void;
}

export function Search({ searchQuery, onSearchChange, addCustomer, clearSearch, onDownload }: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  addCustomer: (customer: CustomerFormData) => void;
  clearSearch: () => void;
  onDownload: () => void;
}) {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    return (
      <div className="search-container">
        <div className="search-input-container search-field">
                <input 
                    type="text" 
                    placeholder="Search..." 
                    className="search-input" 
            aria-label="Search customers"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)} 
                />
          <button type="button" className="search-icon-button" title="Clear search" aria-label="Clear search" onClick={clearSearch}>
            <img src={clearSearchIcon} alt="" />
          </button>
            </div>
        <div className="search-input-container search-actions">
          <button type="button" className="search-icon-button" title="Add customer" aria-label="Add customer" onClick={() => setIsOpen(true)}>
            <img src={addCustomerIcon} alt="" />
          </button>
          <button type="button" className="search-icon-button" title="Download Excel" aria-label="Download visible customers as Excel" onClick={onDownload}>
            <img src={downloadIcon} alt="" />
          </button>
                <CustomerFormModal
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                    onSubmit={addCustomer}
                />
            </div>
        </div>
    );

}
function CustomerFormModal({ isOpen, onClose, onSubmit }: CustomerFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    company: '',
    accountManager: '',
    status: 'active',
    lastContacted: new Date().toISOString().split('T')[0], // Default to today's date
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const field = name as keyof CustomerFormData;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((previous) => ({ ...previous, [field]: validateCustomerField(field, value) }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = Object.fromEntries(
      (Object.keys(formData) as (keyof CustomerFormData)[])
        .map((field) => [field, validateCustomerField(field, formData[field] ?? '')])
        .filter(([, message]) => message),
    ) as Partial<Record<keyof CustomerFormData, string>>;
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit(formData);
    dialogRef.current?.close();
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      accountManager: '',
      status: 'active',
      lastContacted: new Date().toISOString().split('T')[0],
    });
  };

  const fieldProps = (name: keyof CustomerFormData) => ({
    'aria-invalid': Boolean(fieldErrors[name]),
    style: { ...styles.input, ...(fieldErrors[name] ? styles.invalidInput : {}) },
  });
  const validationSummary = Object.values(fieldErrors).filter(Boolean).join(' ');

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      style={styles.dialog}
    >
      <div style={styles.header}>
        <h3 style={{ margin: 0 }}>Add Customer</h3>
        <button type="button" onClick={onClose} style={styles.closeBtn}>
          ✕
        </button>
      </div>
     <div style={{ padding: '0 4rem' }}>
      <form onSubmit={handleSubmit} style={styles.form} noValidate>
        {validationSummary && (
          <ErrorMessage
            title="Please correct the highlighted fields"
            message={validationSummary}
            onDismiss={() => setFieldErrors({})}
          />
        )}
        <label style={styles.label}>
          Full Name *
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, name: validateCustomerField('name', event.target.value) }))}
            maxLength={255}
            {...fieldProps('name')}
            placeholder="Jane Doe"
          />
        </label>

        <label style={styles.label}>
          Email Address *
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, email: validateCustomerField('email', event.target.value) }))}
            maxLength={255}
            {...fieldProps('email')}
            placeholder="jane@example.com"
          />
        </label>

        <label style={styles.label}>
          Phone Number *
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, phone: validateCustomerField('phone', event.target.value) }))}
            maxLength={50}
            {...fieldProps('phone')}
            placeholder="+1 (555) 000-0000"
          />
        </label>
        <label style={styles.label}>
          Manager *
          <input
            type="text"
            name="accountManager"
            value={formData.accountManager}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, accountManager: validateCustomerField('accountManager', event.target.value) }))}
            maxLength={255}
            {...fieldProps('accountManager')}
            placeholder="Jane Doe"
          />
        </label>
        <label style={styles.label}>
          Company *
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, company: validateCustomerField('company', event.target.value) }))}
            maxLength={255}
            {...fieldProps('company')}
            placeholder="Acme Corp"
          />
        </label>
        <label style={styles.label}>
          Status *
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.status)}
            style={{ ...styles.input, ...(fieldErrors.status ? styles.invalidInput : {}) }}
          >
            <option value="active">Active</option>
            <option value="prospect">Prospect</option>
            <option value="churned">Churned</option>
          </select>
        </label>
        <label style={styles.label}>
          Last Contacted *
          <input
            type="date"
            name="lastContacted"
            value={formData.lastContacted}
            max={new Date().toISOString().split('T')[0]}
            onChange={handleChange}
            onBlur={(event) => setFieldErrors((previous) => ({ ...previous, lastContacted: validateCustomerField('lastContacted', event.target.value) }))}
            aria-invalid={Boolean(fieldErrors.lastContacted)}
            style={{ ...styles.input, ...(fieldErrors.lastContacted ? styles.invalidInput : {}) }}
          />
        </label>
        <div style={styles.actions}>
          <button type="submit" style={styles.primaryBtn}>
            Save
          </button>
          <button type="button" onClick={onClose} style={styles.secondaryBtn}>
            Cancel
          </button>
        </div>
      </form>
       </div>
    </dialog>
  );
}

// 4. Typed Inline Styles
const styles: Record<string, React.CSSProperties> = {
  dialog: {
    border: 'none',
    borderRadius: '8px',
    width: '100%',
    maxWidth: '700px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
    padding: '0px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    backgroundColor: 'lightgray',
    padding: '.5rem',
    height:'30px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  label: {
    textAlign: 'start',
    display: 'flex',
    flexDirection: 'column',
    fontSize: '0.9rem',
    fontWeight: '600',
    gap: '0.3rem',
  },
  input: {
    padding: '0.5rem',
    borderRadius: '4px',
    border: '1px solid #ccc',
    fontSize: '1rem',
  },
  invalidInput: {
    border: '1px solid #b42318',
    outlineColor: '#b42318',
  },
  actions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    marginTop: '0.5rem',
    padding:'10px'
  },
  primaryBtn: {
    backgroundColor: 'grey',
    color: '#fff',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    cursor: 'pointer',
    fontWeight: 600,
    height:30
  },
  secondaryBtn: {
    backgroundColor: '#e5e7eb',
    color: '#374151',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    cursor: 'pointer',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
};