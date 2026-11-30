import { useEffect, useRef, useState } from "react";
import addCustomerIcon from "../assets/images/add-user.png";
import downloadIcon from "../assets/images/download.png";
import clearSearchIcon from "../assets/images/clear-search.png";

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

export function Search({ searchQuery, onSearchChange,addCustomer,clearSearch}: { searchQuery: string; onSearchChange: (value: string) => void; addCustomer: (customer: CustomerFormData) => void;clearSearch:()=>void}) {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    return (
        <div>
        <div></div>
        <div className="search-container">
            <div className="search-input-container">
                <input 
                    type="text" 
                    placeholder="Search..." 
                    className="search-input" 
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)} 
                />
                <img src={clearSearchIcon} title="Clear" width="30" height="25" className="rounded-btn" onClick={clearSearch}/>
                <span></span>
            </div>
            <div className="search-input-container">
                <img src={addCustomerIcon} title="Add Customer" width="30" height="25" className="rounded-btn" onClick={() => setIsOpen(true)} />
                <img src={downloadIcon} title="Download" width="30" height="25" className="rounded-btn"/>
                <CustomerFormModal
                    isOpen={isOpen}
                    onClose={() => setIsOpen(false)}
                    onSubmit={addCustomer}
                />
            </div>
        </div>
        <div>
        </div>
        </div>
    );

}
function CustomerFormModal({ isOpen, onClose, onSubmit }: CustomerFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(formData);
    dialogRef.current?.close();
    setFormData({ name: '', email: '', phone: '', company: '', accountManager: '' ,lastContacted:''}); // Reset form
  };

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
      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>
          Full Name *
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            style={styles.input}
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
            required
            style={styles.input}
            placeholder="jane@example.com"
          />
        </label>

        <label style={styles.label}>
          Phone Number
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={styles.input}
            placeholder="+1 (555) 000-0000"
          />
        </label>
        <label style={styles.label}>
          Manager
          <input
            type="text"
            name="accountManager"
            value={formData.accountManager}
            onChange={handleChange}
            style={styles.input}
            placeholder="Jane Doe"
          />
        </label>
        <label style={styles.label}>
          Company
          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleChange}
            style={styles.input}
            placeholder="Acme Corp"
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