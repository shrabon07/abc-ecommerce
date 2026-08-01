import CrudPage from "../../components/CrudPage";
import { fmt } from "../../api";

export default function Suppliers() {
  return (
    <CrudPage
      title="Suppliers"
      apiPath="admin/suppliers"
      searchable
      columns={[
        { key: "name", label: "Name" },
        { key: "contact_person", label: "Contact" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "balance", label: "Balance", render: (r) => fmt(r.balance) },
      ]}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "contact_person", label: "Contact Person" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email", type: "email" },
        { key: "address", label: "Address", full: true },
        { key: "balance", label: "Balance", type: "number" },
      ]}
    />
  );
}
