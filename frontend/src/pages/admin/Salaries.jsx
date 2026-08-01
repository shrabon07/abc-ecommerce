import { useEffect, useState } from "react";
import { api, fmt } from "../../api";
import CrudPage from "../../components/CrudPage";

export default function Salaries() {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    api.get("/admin/employees").then((r) => setEmployees(r.data)).catch(() => {});
  }, []);

  const employeeName = (id) => employees.find((e) => e.id === Number(id))?.name || `#${id}`;

  return (
    <CrudPage
      title="Salaries"
      apiPath="admin/salaries"
      columns={[
        { key: "employee_id", label: "Employee", render: (r) => employeeName(r.employee_id) },
        { key: "month", label: "Month" },
        { key: "amount", label: "Amount", render: (r) => fmt(r.amount) },
        { key: "status", label: "Status", render: (r) => (
          <span className={`chip ${r.status === "paid" ? "chip-green" : "chip-amber"}`}>{r.status}</span>
        ) },
        { key: "paid_at", label: "Paid At", render: (r) => r.paid_at || "—" },
      ]}
      fields={[
        { key: "employee_id", label: "Employee", type: "select", required: true },
        { key: "month", label: "Month (YYYY-MM)", required: true, placeholder: "2026-08" },
        { key: "amount", label: "Amount (৳)", type: "number", required: true },
        { key: "status", label: "Status", type: "select", default: "pending" },
        { key: "paid_at", label: "Paid At", type: "datetime-local" },
        { key: "note", label: "Note", full: true },
      ]}
      options={{
        employee_id: employees.map((e) => ({ value: e.id, label: `${e.name} (${e.position || "staff"})` })),
        status: [
          { value: "pending", label: "Pending" },
          { value: "paid", label: "Paid" },
        ],
      }}
    />
  );
}
