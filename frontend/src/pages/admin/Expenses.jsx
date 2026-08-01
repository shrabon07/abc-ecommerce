import CrudPage from "../../components/CrudPage";
import { fmt } from "../../api";

export default function Expenses() {
  return (
    <CrudPage
      title="Expenses"
      apiPath="admin/expenses"
      searchable={false}
      columns={[
        { key: "title", label: "Title" },
        { key: "category", label: "Category" },
        { key: "amount", label: "Amount", render: (r) => <b className="text-red-600">{fmt(r.amount)}</b> },
        { key: "paid_at", label: "Date", render: (r) => r.paid_at || r.created_at?.slice(0, 10) || "—" },
        { key: "note", label: "Note" },
      ]}
      fields={[
        { key: "title", label: "Title", required: true },
        { key: "category", label: "Category", type: "select", default: "Other" },
        { key: "amount", label: "Amount (৳)", type: "number", required: true },
        { key: "paid_at", label: "Date", type: "datetime-local" },
        { key: "note", label: "Note", full: true },
      ]}
      options={{
        category: ["Rent", "Utility", "Salary", "Transport", "Packaging", "Other"].map((c) => ({
          value: c, label: c,
        })),
      }}
    />
  );
}
