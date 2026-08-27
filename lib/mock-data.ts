import type { Customer } from "@/types/customer";

const names = ["Arun Kumar", "Priya Lakshmi", "Karthikeyan S", "Meenakshi Devi", "Vigneshwaran R", "Keerthana M", "Suresh Babu", "Nandhini R", "Pradeep Kumar", "Harini S", "Surya Prakash", "Divya Sri", "Gokul Raj", "Pavithra K", "Muthukumar P", "Anitha Devi", "Dinesh Kumar", "Sangeetha R", "Saravanan M", "Kavya Priya", "Vijay Anand", "Janani S", "Manikandan R", "Deepika V", "Bala Murugan", "Ramya Krishnan", "Sathish Kumar", "Aishwarya R", "Mohan Raj", "Dhivya Lakshmi", "Ramesh B", "Swetha M", "Naveen Kumar", "Abinaya S", "Karthika Devi", "Ajay Kumar", "Shalini R", "Lokesh V", "Gayathri S", "Pranav R", "Yogesh Kumar", "Mahalakshmi P", "Hari Prasad", "Thenmozhi S", "Dharani M", "Raghavendra S", "Anjali Devi", "Tharun Kumar", "Vasudevan R", "Kowsalya M"];
const companies = ["Chennai Tech Solutions", "Coimbatore Systems", "Madurai Digital Works", "Trichy Infotech", "Salem Smart Services", "Tiruppur Textile Tech", "Erode Business Hub", "Kovai Cloud Labs", "Cauvery Innovations", "Tamil Nadu Enterprise"];
const cities = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tiruppur", "Erode", "Thanjavur", "Vellore", "Tirunelveli"];
const domains = ["gmail.com", "outlook.com", "yahoo.com", "proton.me"];
const notes = ["Follow-up scheduled with the customer regarding the current proposal.", "Customer is interested in the premium service package.", "Requested a product demonstration and pricing details.", "Positive response received during the latest follow-up call.", "Waiting for confirmation from the customer before the next step."];

export const customers: Customer[] = Array.from({ length: 150 }, (_, index) => {
  const name = names[index % names.length];
  const company = companies[index % companies.length];
  const city = cities[index % cities.length];
  const slug = name.toLowerCase().replaceAll(" ", ".").replaceAll(".", "_");
  const phone = `${6 + (index % 4)}${String(10000000 + index * 137).slice(0, 9)}`;
  const daysAgo = index % 90;
  const contactDate = new Date();
  contactDate.setDate(contactDate.getDate() - daysAgo);
  return {
    id: `CUS-${String(index + 1).padStart(4, "0")}`,
    name,
    email: `${slug}${index + 1}@${domains[index % domains.length]}`,
    phone,
    company,
    status: index % 6 === 0 ? "Inactive" : "Active",
    lastContactDate: contactDate.toISOString(),
    notes: `${notes[index % notes.length]} Location: ${city}.`,
    createdAt: new Date(contactDate.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
});
