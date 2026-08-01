import CrudPage from "../../components/CrudPage";
import { fmt } from "../../api";

export default function Employees() {
  return (
    <CrudPage
      title="Employees"
      apiPath="admin/employees"
      searchable
      columns={[
        { key: "name", label: "Name" },
        { key: "position", label: "Position" },
        { key: "phone", label: "Phone" },
        { key: "salary", label: "Salary", render: (r) => fmt(r.salary) },
        { key: "joined_at", label: "Joined", render: (r) => r.joined_at || "—" },
        { key: "status", label: "Status", render: (r) => (
          <span className={`chip ${r.status === "active" ? "chip-green" : "chip-gray"}`}>{r.status}</span>
        ) },
      ]}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "position", label: "Position" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email", type: "email" },
        { key: "salary", label: "Monthly Salary (৳)", type: "number" },
        { key: "joined_at", label: "Joining Date", type: "date" },
        { key: "status", label: "Status", type: "select", default: "active" },
      ]}
      options={{
        status: [
          { value: "active", label: "Active" },
          { value: "inactive", label: "Inactive" },
        ],
      }}
    />
  );
}
