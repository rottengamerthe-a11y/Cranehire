export const STATUSES = ["New", "Under Review", "Quoted", "Completed", "Declined"] as const;
export const SERVICES = ["Crane Hire", "Contract Lifting", "Plant Transport", "Other"] as const;

export type Status = (typeof STATUSES)[number];
export type Service = (typeof SERVICES)[number];
export type Note = { id: string; message: string; createdAt: string };
export type ActivityType =
  | "received" | "reference_generated" | "saved" | "office_notification" | "status_changed" | "note_added"
  | "message_sent" | "message_received" | "quotation_created" | "quotation_sent" | "quotation_accepted"
  | "quotation_rejected" | "quotation_updated" | "job_created" | "job_status_changed" | "followup_created" | "followup_completed";

export type ActivityEvent = {
  id: string;
  type: ActivityType;
  occurredAt: string;
  previousStatus?: Status;
  status?: Status;
  detail?: string;
  noteId?: string;
  relatedReference?: string;
};

export type ProcessingStep = {
  name: "Validation" | "Reference generation" | "Storage" | "Notification";
  result: "successful" | "simulated";
  completedAt: string;
  detail: string;
};

export type Enquiry = {
  reference: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  location: string;
  service: Service;
  preferredDate: string;
  description: string;
  submittedAt: string;
  status: Status;
  notes: Note[];
  notifications?: { office: "simulated"; customer: "simulated" };
  activity?: ActivityEvent[];
  processing?: ProcessingStep[];
};

export type FormValues = Omit<Enquiry, "reference" | "submittedAt" | "status" | "notes" | "notifications" | "activity" | "processing">;

export type Communication = {
  id: string;
  enquiryRef: string;
  sender: string;
  recipient: string;
  direction: "incoming" | "outgoing";
  body: string;
  sentAt: string;
  delivery: "received" | "simulated";
};

export type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Rejected";
export type QuoteLineItem = { id: string; description: string; quantity: number; unitPrice: number };
export type Quotation = {
  reference: string;
  enquiryRef: string;
  customerName: string;
  company: string;
  serviceDescription: string;
  lineItems: QuoteLineItem[];
  additionalCharges: number;
  validUntil: string;
  terms: string;
  internalNotes: string;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
};

export type JobStatus = "Booked" | "In Progress" | "Completed" | "Cancelled";
export type Job = {
  reference: string;
  enquiryRef: string;
  quotationRef: string;
  customerName: string;
  company: string;
  service: Service;
  location: string;
  scheduledDate: string;
  agreedAmount: number;
  description: string;
  internalInstructions: string;
  status: JobStatus;
  createdAt: string;
};

export type FollowUp = {
  id: string;
  enquiryRef: string;
  description: string;
  dueDate: string;
  status: "Pending" | "Completed";
  createdAt: string;
  completedAt?: string;
};

export type WorkspaceData = {
  enquiries: Enquiry[];
  communications: Communication[];
  quotations: Quotation[];
  jobs: Job[];
  followUps: FollowUp[];
};

export function offsetDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function reference(prefix: string, suffix: string) {
  return `${prefix}-${String(new Date().getFullYear()).slice(-2)}-${suffix}`;
}

function quote(
  enquiry: Enquiry,
  suffix: string,
  status: QuoteStatus,
  description: string,
  price: number,
  daysOld: number,
): Quotation {
  const createdAt = daysAgo(daysOld);
  return {
    reference: reference("QT", suffix),
    enquiryRef: enquiry.reference,
    customerName: enquiry.name,
    company: enquiry.company,
    serviceDescription: description,
    lineItems: [{ id: `seed-${suffix}`, description, quantity: 1, unitPrice: price }],
    additionalCharges: 0,
    validUntil: offsetDate(14),
    terms: "Fictional demo pricing only. Final scope and any booking require separate confirmation.",
    internalNotes: "",
    status,
    createdAt,
    updatedAt: createdAt,
    ...(status === "Sent" ? { sentAt: createdAt } : {}),
  };
}

export function createDemoRecords(enquiries: Enquiry[]): Omit<WorkspaceData, "enquiries"> {
  const find = (ref: string, index: number) => enquiries.find((enquiry) => enquiry.reference === ref) ?? enquiries[index];
  const martin = find("CH-2601-4PWA", 0);
  const priya = find("CH-2601-9LDM", 1);
  const tom = find("CH-2601-5JYU", 2);
  const aisha = find("CH-2601-3BZE", 3);
  const ruby = find("CH-2601-1RKG", 4);
  if (!martin || !priya || !tom || !aisha || !ruby) {
    return { communications: [], quotations: [], jobs: [], followUps: [] };
  }

  const sentQuote = quote(priya, "2001", "Sent", "Plant lift and placement service (fictional demo)", 680, 2);
  const activeQuote = quote(tom, "2002", "Accepted", "Tracked plant transport service (fictional demo)", 420, 5);
  const rejectedQuote = quote(aisha, "2003", "Rejected", "Event structure handling (fictional demo)", 350, 8);
  const completedQuote = quote(ruby, "2004", "Accepted", "Kitchen island lift service (fictional demo)", 510, 15);
  const draftQuote = quote(martin, "2005", "Draft", "Roof plant lifting service (fictional demo)", 760, 0);

  return {
    communications: [
      { id: "msg-demo-1", enquiryRef: priya.reference, sender: "Operations desk", recipient: priya.email, direction: "outgoing", body: `Thanks for your enquiry ${priya.reference}. The office team is reviewing the details. This acknowledgement is not a booking.`, sentAt: daysAgo(2), delivery: "simulated" },
      { id: "msg-demo-2", enquiryRef: priya.reference, sender: priya.name, recipient: "Operations desk", direction: "incoming", body: "The site has a clear service-road entrance. I can share photographs if useful.", sentAt: daysAgo(1), delivery: "received" },
      { id: "msg-demo-3", enquiryRef: priya.reference, sender: "Operations desk", recipient: priya.email, direction: "outgoing", body: `Quotation ${sentQuote.reference} is ready for your review. The figures are a fictional demonstration and are not an estimate.`, sentAt: sentQuote.sentAt ?? sentQuote.createdAt, delivery: "simulated" },
      { id: "msg-demo-4", enquiryRef: tom.reference, sender: tom.name, recipient: "Operations desk", direction: "incoming", body: "We would like to proceed with the proposal. Please confirm the next steps.", sentAt: daysAgo(4), delivery: "received" },
    ],
    quotations: [draftQuote, sentQuote, activeQuote, rejectedQuote, completedQuote],
    jobs: [
      {
        reference: reference("JB", "1001"),
        enquiryRef: tom.reference,
        quotationRef: activeQuote.reference,
        customerName: tom.name,
        company: tom.company,
        service: tom.service,
        location: tom.location,
        scheduledDate: tom.preferredDate,
        agreedAmount: 420,
        description: activeQuote.serviceDescription,
        internalInstructions: "Confirm site access arrangements with the customer before the visit.",
        status: "In Progress",
        createdAt: daysAgo(3),
      },
      {
        reference: reference("JB", "1002"),
        enquiryRef: ruby.reference,
        quotationRef: completedQuote.reference,
        customerName: ruby.name,
        company: ruby.company,
        service: ruby.service,
        location: ruby.location,
        scheduledDate: ruby.preferredDate,
        agreedAmount: 510,
        description: completedQuote.serviceDescription,
        internalInstructions: "Fictional sample job; access confirmed by the customer.",
        status: "Completed",
        createdAt: daysAgo(18),
      },
    ],
    followUps: [
      { id: "fu-demo-1", enquiryRef: priya.reference, description: "Follow up on quotation decision.", dueDate: offsetDate(0), status: "Pending", createdAt: daysAgo(1) },
      { id: "fu-demo-2", enquiryRef: martin.reference, description: "Request roof access photographs.", dueDate: offsetDate(-2), status: "Pending", createdAt: daysAgo(4) },
      { id: "fu-demo-3", enquiryRef: tom.reference, description: "Check customer received the quotation.", dueDate: offsetDate(2), status: "Pending", createdAt: daysAgo(2) },
      { id: "fu-demo-4", enquiryRef: ruby.reference, description: "Send completion paperwork.", dueDate: offsetDate(-2), status: "Completed", createdAt: daysAgo(10), completedAt: daysAgo(8) },
    ],
  };
}

export function makeEntityReference(prefix: "QT" | "JB", existing: string[]) {
  const year = String(new Date().getFullYear()).slice(-2);
  let value = "";
  do {
    value = `${prefix}-${year}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  } while (existing.includes(value));
  return value;
}

export function quoteTotal(quotation: Pick<Quotation, "lineItems" | "additionalCharges">) {
  const subtotal = quotation.lineItems.reduce((sum, item) => sum + lineTotal(item), 0);
  return Math.round((subtotal + quotation.additionalCharges) * 100) / 100;
}

export function lineTotal(item: QuoteLineItem) {
  return Math.round(item.quantity * item.unitPrice * 100) / 100;
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(amount);
}
