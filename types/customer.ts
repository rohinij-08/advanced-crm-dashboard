export const CUSTOMER_STATUSES = ["Active", "Inactive"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: CustomerStatus;
  lastContactDate: string;
  notes: string;
  createdAt: string;
};

export type CustomerInput = Omit<Customer, "id" | "createdAt">;

export type FilterState = {
  statuses: CustomerStatus[];
  companies: string[];
  fromDate: string;
  toDate: string;
  phone: string;
  email: string;
};
