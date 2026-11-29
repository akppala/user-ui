import React, { useState, useRef, useEffect } from 'react';

// 1. Define TypeScript interfaces
export interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
}

export interface Customer extends CustomerFormData {
  id: number;
}

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customer: CustomerFormData) => void;
}

// 2. Main Parent Component
export default function CustomerManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const handleAddCustomer = (newCustomer: CustomerFormData) => {
    setCustomers((prev) => [...prev, { id: Date.now(), ...newCustomer }]);
    setIsOpen(false);
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <button onClick={() => setIsOpen(true)} style={styles.primaryBtn}>
        + Add Customer
      </button>

      {/* Customer List Preview */}
      <ul style={{ marginTop: '1.5rem' }}>
        {customers.map((c) => (
          <li key={c.id}>
            <strong>{c.name}</strong> — {c.email} {c.phone && `(${c.phone})`}
          </li>
        ))}
      </ul>

      {/* Popup Modal Component */}
      <CustomerFormModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSubmit={handleAddCustomer}
      />
    </div>
  );
}

// 3. Modal Form Component
function CustomerFormModal({ isOpen, onClose, onSubmit }: CustomerFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    email: '',
    phone: '',
    company: '',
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
    setFormData({ name: '', email: '', phone: '', company: '' }); // Reset form
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      style={styles.dialog}
    >
      <div style={styles.header}>
        <h2 style={{ margin: 0 }}>Add New Customer</h2>
        <button type="button" onClick={onClose} style={styles.closeBtn}>
          ✕
        </button>
      </div>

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
          <button type="button" onClick={onClose} style={styles.secondaryBtn}>
            Cancel
          </button>
          <button type="submit" style={styles.primaryBtn}>
            Save Customer
          </button>
        </div>
      </form>
    </dialog>
  );
}

// 4. Typed Inline Styles
const styles: Record<string, React.CSSProperties> = {
  dialog: {
    border: 'none',
    borderRadius: '8px',
    padding: '1.5rem',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    fontSize: '0.9rem',
    fontWeight: 600,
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
    justifyContent: 'flex-end',
    gap: '0.5rem',
    marginTop: '0.5rem',
  },
  primaryBtn: {
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  secondaryBtn: {
    backgroundColor: '#e5e7eb',
    color: '#374151',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
};