import type { Meta, StoryObj } from '@storybook/react';
import { DataTable } from './DataTable';

// Sample data and columns for demonstration
const data = [
  { id: 1, name: 'Siva Ganesh', age: 22, email: 'siva@example.com' },
  { id: 2, name: 'Ananya Rao', age: 24, email: 'ananya.rao@example.com' },
  { id: 3, name: 'Rohit Kumar', age: 21, email: 'rohit.k@example.com' },
];

const columns = [
  { key: 'name', title: 'Name', dataIndex: 'name', sortable: true },
  { key: 'age', title: 'Age', dataIndex: 'age', sortable: true },
  { key: 'email', title: 'Email', dataIndex: 'email' },
];

const meta: Meta<typeof DataTable> = {
  component: DataTable,
  title: 'Components/DataTable',
};
export default meta;

type Story = StoryObj<typeof DataTable>;

export const Default: Story = {
  args: {
    data,
    columns,
    selectable: true,
    selectionMode: 'multiple',
    rowKey: 'id',
  },
};
