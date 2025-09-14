import { DataTable } from "./components/Datatable/DataTable";
import type { Column } from "./components/Datatable/DataTable";

type Person = { id: number; name: string; age: number; email: string };

const data: Person[] = [
  { id: 1, name: "Siva Ganesh", age: 22, email: "sivaganeshbattala@gmail.com" },
  { id: 2, name: "sai kumar", age: 24, email: "saikumar@gmail.com" },
  { id: 3, name: "vamshi krishna", age: 21, email: "vamshikrishna11@gmail.com" },
  { id: 4, name: "Gokula krishna", age: 22, email: "gokulakrishna101@gmail.com" },
  { id: 5, name: "sai teja", age: 24, email: "teja001@gmail.com" },
  { id: 6, name: "Samba siva", age: 21, email: "Sambasiva1@gmail.com" },
  { id: 7, name: "Sai ganesh", age: 22, email: "gsai0633@gmail.com" },
  { id: 8, name: "swaran tej", age: 24, email: "swaranbandi11@gmail.com" },
  { id: 9, name: "mahesh.R", age: 21, email: "maheshraga@gmail.com" },
];

const columns: Column<Person>[] = [
  { key: "name", title: "Name", dataIndex: "name", sortable: true },
  { key: "age", title: "Age", dataIndex: "age", sortable: true },
  { key: "email", title: "Email", dataIndex: "email" },
  
];

export default function App() {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <DataTable
        data={data}
        columns={columns}
        selectable
        selectionMode="multiple"
        rowKey="id"
  onRowsSelect={(rows: Person[]) => console.log("selected rows:", rows)}
      />
    </div>
  );
}

