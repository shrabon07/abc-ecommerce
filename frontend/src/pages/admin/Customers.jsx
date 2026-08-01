import CrudPage from "../../components/CrudPage";

export default function Customers() {
  return (
    <CrudPage
      title="Customers"
      apiPath="admin/customers"
      searchable
      columns={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "address", label: "Address" },
        { key: "city", label: "City" },
        { key: "created_at", label: "Joined", render: (r) => new Date(r.created_at).toLocaleDateString("en-GB") },
      ]}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email", type: "email" },
        { key: "address", label: "Address", full: true },
        { key: "city", label: "City" },
      ]}
    />
  );
}
