import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ActivityEvent,
  Communication,
  createDemoRecords,
  Enquiry,
  formatCurrency,
  FollowUp,
  FormValues,
  Job,
  JobStatus,
  makeEntityReference,
  offsetDate,
  ProcessingStep,
  Quotation,
  quoteTotal,
  SERVICES,
  Service,
  Status,
  STATUSES,
  WorkspaceData,
} from "./domain";
import { SelectMenu } from "./SelectMenu";
import { Icon, type IconName } from "./components/Icon";
import { StepFlow, StepPanel } from "./components/StepFlow";
import { BlurFade } from "./components/magicui/BlurFade";
import { PageHeader, Toast, type ToastTone } from "./components/ui";
import {
  CommunicationsWorkspace,
  EnquiriesWorkspace,
  FollowUpsWorkspace,
  JobsWorkspace,
  OverviewWorkspace,
  QuotationsWorkspace,
} from "./WorkflowViews";

const STORAGE_KEY = "cranehire-desk-enquiries-v1";

type Page = "dashboard" | "enquiries" | "form" | "communications" | "quotations" | "followups" | "jobs";

function handleTabKeyDown(event: KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
  const currentIndex = tabs.findIndex((tab) => tab === event.currentTarget.ownerDocument.activeElement);
  if (currentIndex < 0) return;
  const nextIndex = event.key === "ArrowRight" ? (currentIndex + 1) % tabs.length
    : event.key === "ArrowLeft" ? (currentIndex - 1 + tabs.length) % tabs.length
      : event.key === "Home" ? 0
        : event.key === "End" ? tabs.length - 1
          : currentIndex;
  if (nextIndex === currentIndex) return;
  event.preventDefault();
  tabs[nextIndex].focus();
  tabs[nextIndex].click();
}

type WorkspaceRead = { data: WorkspaceData; error: string | null; seed: boolean };

function submittedOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function makeReference(existing: Enquiry[]) {
  const year = String(new Date().getFullYear()).slice(-2);
  let reference = "";
  do {
    reference = `CH-${year}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  } while (existing.some((item) => item.reference === reference));
  return reference;
}

function seedEnquiries(): Enquiry[] {
  return [
    {
      reference: "CH-2601-7KQ2",
      name: "Ellie Morgan",
      company: "Northfield Glassworks",
      email: "ellie@northfieldglass.example",
      phone: "0161 555 0142",
      location: "Salford, M50 2EQ",
      service: "Crane Hire",
      preferredDate: offsetDate(6),
      description: "Lift two glazed panels onto the first-floor terrace. Approx. 900 kg each; access is from the service road.",
      submittedAt: submittedOffset(0),
      status: "New",
      notes: [],
    },
    {
      reference: "CH-2601-4PWA",
      name: "Martin Shaw",
      company: "Shaw & Alder Build",
      email: "martin@shawalder.example",
      phone: "0113 555 0198",
      location: "Leeds, LS10 1AB",
      service: "Contract Lifting",
      preferredDate: offsetDate(11),
      description: "Roof plant replacement on a three-storey commercial unit. Site photos and lift plan available on request.",
      submittedAt: submittedOffset(1),
      status: "Under Review",
      notes: [{ id: "n-1", message: "Asked customer for roof access photos.", createdAt: submittedOffset(0) }],
    },
    {
      reference: "CH-2601-9LDM",
      name: "Priya Nair",
      company: "Hearthstone Homes",
      email: "priya@hearthstone.example",
      phone: "0121 555 0116",
      location: "Solihull, B91 3DA",
      service: "Crane Hire",
      preferredDate: offsetDate(18),
      description: "Place a prefabricated garden room over the rear boundary wall. Delivery vehicle can wait on the drive.",
      submittedAt: submittedOffset(2),
      status: "Quoted",
      notes: [{ id: "n-2", message: "Indicative quote sent; waiting for customer response.", createdAt: submittedOffset(1) }],
    },
    {
      reference: "CH-2601-2VRT",
      name: "James Whitaker",
      company: "Whitaker Tree & Ground",
      email: "james@whitakertg.example",
      phone: "0191 555 0135",
      location: "Gateshead, NE8 2AJ",
      service: "Plant Transport",
      preferredDate: offsetDate(3),
      description: "Transport a 7-tonne tracked dumper from our depot to a residential site. Low-loader access needed.",
      submittedAt: submittedOffset(3),
      status: "New",
      notes: [],
    },
    {
      reference: "CH-2601-6XNC",
      name: "Sophie Bennett",
      company: "Beacon Solar Co-op",
      email: "sophie@beaconsolar.example",
      phone: "0131 555 0171",
      location: "Musselburgh, EH21 6AA",
      service: "Contract Lifting",
      preferredDate: offsetDate(14),
      description: "Lift inverter cabinets onto a flat roof. Please advise what site information is needed to assess access.",
      submittedAt: submittedOffset(4),
      status: "Under Review",
      notes: [{ id: "n-3", message: "Site visit pencilled in for next week.", createdAt: submittedOffset(2) }],
    },
    {
      reference: "CH-2601-8HFB",
      name: "Owen Price",
      company: "Meridian Joinery",
      email: "owen@meridianjoinery.example",
      phone: "029 555 0128",
      location: "Cardiff, CF10 4LY",
      service: "Crane Hire",
      preferredDate: offsetDate(-2),
      description: "Move a CNC machine, approximately 2.4 tonnes, from a loading bay into a workshop through a side entrance.",
      submittedAt: submittedOffset(5),
      status: "Completed",
      notes: [{ id: "n-4", message: "Enquiry completed; customer confirmed the move went ahead.", createdAt: submittedOffset(1) }],
    },
    {
      reference: "CH-2601-3BZE",
      name: "Aisha Khan",
      company: "Tandem Events",
      email: "aisha@tandemevents.example",
      phone: "0141 555 0160",
      location: "Glasgow, G3 8AG",
      service: "Other",
      preferredDate: offsetDate(22),
      description: "Looking for advice on moving a temporary stage structure between two event spaces.",
      submittedAt: submittedOffset(6),
      status: "Declined",
      notes: [{ id: "n-5", message: "Outside current service area; customer advised to contact a local provider.", createdAt: submittedOffset(5) }],
    },
    {
      reference: "CH-2601-5JYU",
      name: "Tom Fletcher",
      company: "Fletcher & Reed Roofing",
      email: "tom@fletcherreed.example",
      phone: "01273 555 012",
      location: "Brighton, BN2 4JE",
      service: "Plant Transport",
      preferredDate: offsetDate(9),
      description: "Move a compact spider lift between two nearby refurbishment sites. Both have narrow access routes.",
      submittedAt: submittedOffset(7),
      status: "Quoted",
      notes: [{ id: "n-6", message: "Quote shared for the two-site move.", createdAt: submittedOffset(3) }],
    },
    {
      reference: "CH-2601-1RKG",
      name: "Ruby Clarke",
      company: "Cedar Lane Kitchens",
      email: "ruby@cedarlane.example",
      phone: "01865 555 0154",
      location: "Oxford, OX4 2JY",
      service: "Crane Hire",
      preferredDate: offsetDate(-5),
      description: "Lift a stone kitchen island from a delivery lorry over a garden wall into a ground-floor extension.",
      submittedAt: submittedOffset(8),
      status: "Completed",
      notes: [{ id: "n-7", message: "Job completed. Customer requested a copy of the invoice.", createdAt: submittedOffset(4) }],
    },
  ];
}

function readWorkspace(): WorkspaceRead {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const enquiries = seedEnquiries();
      return { data: { enquiries, ...createDemoRecords(enquiries) }, error: null, seed: true };
    }
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed)) {
      if (!parsed.every((item) => item && typeof item.reference === "string" && Array.isArray(item.notes))) {
        throw new Error("Saved enquiry data is not in the expected format.");
      }
      const enquiries = parsed as Enquiry[];
      return { data: { enquiries, ...createDemoRecords(enquiries) }, error: null, seed: true };
    }
    if (!parsed || typeof parsed !== "object" || !Array.isArray((parsed as WorkspaceData).enquiries)) {
      throw new Error("Saved workspace data is not in the expected format.");
    }
    const stored = parsed as Partial<WorkspaceData>;
    if ([stored.communications, stored.quotations, stored.jobs, stored.followUps].some((value) => value !== undefined && !Array.isArray(value))) {
      throw new Error("Saved workspace collections are not in the expected format.");
    }
    const data: WorkspaceData = {
      enquiries: stored.enquiries ?? [],
      communications: stored.communications ?? [],
      quotations: stored.quotations ?? [],
      jobs: stored.jobs ?? [],
      followUps: stored.followUps ?? [],
    };
    return { data, error: null, seed: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The saved enquiries could not be read.";
    const enquiries = seedEnquiries();
    return { data: { enquiries, ...createDemoRecords(enquiries) }, error: `${message} Sample data is shown; changes will not be saved.`, seed: false };
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function formatActivityTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function NavItem({ active, onClick, icon, label, count, countLabel }: {
  active: boolean;
  onClick: () => void;
  icon: IconName;
  label: string;
  count?: number;
  countLabel?: string;
}) {
  return (
    <button
      type="button"
      className={`nav-item ${active ? "active" : ""}`.trim()}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      <Icon name={icon} size={18} />
      <span>{label}</span>
      {count ? <span className="nav-count" aria-label={countLabel ?? `${count} open`}>{count}</span> : null}
    </button>
  );
}

function MobileTab({ active, onClick, icon, label, count }: {
  active: boolean;
  onClick: () => void;
  icon: IconName;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      className={`mobile-tab ${active ? "active" : ""}`.trim()}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      <span className="mobile-tab-icon">
        <Icon name={icon} size={20} />
        {count ? <span className="mobile-tab-count">{count}</span> : null}
      </span>
      <span>{label}</span>
    </button>
  );
}

function App() {
  const initial = useMemo(readWorkspace, []);
  const [workspace, setWorkspace] = useState(initial.data);
  const [storageError, setStorageError] = useState<string | null>(initial.error);
  const [page, setPage] = useState<Page>("dashboard");
  const [selected, setSelected] = useState<string | null>(null);
  const [conversationRef, setConversationRef] = useState("");
  const [selectedQuoteRef, setSelectedQuoteRef] = useState<string | null>(null);
  const [selectedJobRef, setSelectedJobRef] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string; tone: ToastTone } | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const mobileTabsRef = useRef<HTMLElement>(null);
  const { enquiries, communications, quotations, jobs, followUps } = workspace;

  const notify = (message: string, tone: ToastTone = "success") => {
    setToast({ id: Date.now(), message, tone });
  };

  useEffect(() => {
    if (!initial.seed || initial.error) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial.data));
    } catch {
      setStorageError("Browser storage is unavailable. Changes will not persist after you leave this page.");
    }
  }, [initial]);

  const persist = (next: WorkspaceData) => {
    if (storageError) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setWorkspace(next);
      return true;
    } catch {
      setStorageError("Browser storage is unavailable. Your change was not saved; check browser storage settings and try again.");
      return false;
    }
  };

  const activeEnquiry = enquiries.find((item) => item.reference === selected) ?? null;
  const openEnquiry = (reference: string) => {
    setPage("enquiries");
    setSelected(reference);
  };
  const openJob = (reference: string) => { setSelectedJobRef(reference); setPage("jobs"); };
  const openQuotation = (reference: string) => { setSelectedQuoteRef(reference); setPage("quotations"); };

  const submitEnquiry = (values: FormValues) => {
    const validatedAt = new Date().toISOString();
    const receivedAt = validatedAt;
    const reference = makeReference(enquiries);
    const referenceGeneratedAt = new Date().toISOString();
    const savedAt = new Date().toISOString();
    const notificationAt = new Date().toISOString();
    const enquiry: Enquiry = {
      ...values,
      reference,
      submittedAt: receivedAt,
      status: "New",
      notes: [],
      notifications: { office: "simulated", customer: "simulated" },
      activity: [
        { id: crypto.randomUUID(), type: "received", occurredAt: receivedAt },
        { id: crypto.randomUUID(), type: "reference_generated", occurredAt: referenceGeneratedAt },
        { id: crypto.randomUUID(), type: "saved", occurredAt: savedAt },
        { id: crypto.randomUUID(), type: "office_notification", occurredAt: notificationAt },
      ],
      processing: [
        { name: "Validation", result: "successful", completedAt: validatedAt, detail: "Required enquiry fields passed validation." },
        { name: "Reference generation", result: "successful", completedAt: referenceGeneratedAt, detail: `${reference} generated.` },
        { name: "Storage", result: "successful", completedAt: savedAt, detail: "Saved in this browser's local storage." },
        { name: "Notification", result: "simulated", completedAt: notificationAt, detail: "Office alert and customer acknowledgement were simulated; no email was sent." },
      ],
    };
    if (!persist({ ...workspace, enquiries: [enquiry, ...enquiries] })) return false;
    setPage("enquiries");
    setSelected(enquiry.reference);
    notify(`Enquiry received · ${enquiry.reference}. This is not a booking. Demo emails were simulated.`);
    return true;
  };

  const updateStatus = (reference: string, status: Status) => {
    const current = enquiries.find((item) => item.reference === reference);
    if (!current || current.status === status) return;
    const occurredAt = new Date().toISOString();
    const saved = persist({ ...workspace, enquiries: enquiries.map((item) => item.reference === reference ? {
      ...item,
      status,
      processing: updateStorageStep(item.processing, occurredAt, "Saved after status update."),
      activity: [...(item.activity ?? []), {
        id: crypto.randomUUID(),
        type: "status_changed",
        occurredAt,
        previousStatus: current.status,
        status,
      }],
    } : item) });
    if (saved) notify(`Enquiry status set to ${status}.`);
  };

  const addNote = (reference: string, message: string) => {
    const enquiry = enquiries.find((item) => item.reference === reference);
    if (!enquiry) return false;
    const createdAt = new Date().toISOString();
    const noteId = crypto.randomUUID();
    return persist({ ...workspace, enquiries: enquiries.map((item) => item.reference === reference
      ? {
        ...item,
        notes: [...item.notes, { id: noteId, message, createdAt }],
        processing: updateStorageStep(item.processing, createdAt, "Saved after an internal note was added."),
        activity: [...(item.activity ?? []), { id: crypto.randomUUID(), type: "note_added", occurredAt: createdAt, noteId }],
      }
      : item) });
  };

  const sendCommunication = (reference: string, body: string, direction: Communication["direction"]) => {
    const enquiry = enquiries.find((item) => item.reference === reference);
    if (!enquiry) return false;
    const sentAt = new Date().toISOString();
    const communication: Communication = {
      id: crypto.randomUUID(),
      enquiryRef: reference,
      sender: direction === "incoming" ? enquiry.name : "Operations desk",
      recipient: direction === "incoming" ? "Operations desk" : enquiry.email,
      direction,
      body,
      sentAt,
      delivery: direction === "incoming" ? "received" : "simulated",
    };
    const event: ActivityEvent = { id: crypto.randomUUID(), type: direction === "incoming" ? "message_received" : "message_sent", occurredAt: sentAt };
    return persist({
      ...workspace,
      communications: [...communications, communication],
      enquiries: enquiries.map((item) => item.reference === reference ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    });
  };

  const createQuotationDraft = (enquiryRef: string) => {
    const enquiry = enquiries.find((item) => item.reference === enquiryRef);
    if (!enquiry) return null;
    const now = new Date().toISOString();
    const quotation: Quotation = {
      reference: makeEntityReference("QT", quotations.map((item) => item.reference)),
      enquiryRef,
      customerName: enquiry.name,
      company: enquiry.company,
      serviceDescription: enquiry.description,
      lineItems: [{ id: crypto.randomUUID(), description: enquiry.service, quantity: 1, unitPrice: 0 }],
      additionalCharges: 0,
      validUntil: offsetDate(14),
      terms: "Fictional demo pricing only. Final scope and any booking require separate confirmation.",
      internalNotes: "",
      status: "Draft",
      createdAt: now,
      updatedAt: now,
    };
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "quotation_created", occurredAt: now, relatedReference: quotation.reference };
    return persist({
      ...workspace,
      quotations: [quotation, ...quotations],
      enquiries: enquiries.map((item) => item.reference === enquiryRef ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    }) ? quotation.reference : null;
  };

  const saveQuotation = (quotation: Quotation) => {
    const existing = quotations.find((item) => item.reference === quotation.reference);
    if (!existing || existing.status !== "Draft" || existing.enquiryRef !== quotation.enquiryRef) return false;
    const savedAt = new Date().toISOString();
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "quotation_updated", occurredAt: savedAt, relatedReference: quotation.reference };
    return persist({
      ...workspace,
      quotations: quotations.map((item) => item.reference === quotation.reference ? { ...quotation, updatedAt: savedAt } : item),
      enquiries: enquiries.map((item) => item.reference === quotation.enquiryRef ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    });
  };

  const sendQuotation = (draft: Quotation) => {
    const quotation = quotations.find((item) => item.reference === draft.reference);
    const enquiry = quotation && enquiries.find((item) => item.reference === quotation.enquiryRef);
    if (!quotation || !enquiry || quotation.status !== "Draft" || quotation.enquiryRef !== draft.enquiryRef) return false;
    const sentAt = new Date().toISOString();
    const sent: Quotation = { ...draft, status: "Sent", sentAt, updatedAt: sentAt };
    const communication: Communication = {
      id: crypto.randomUUID(),
      enquiryRef: enquiry.reference,
      sender: "Operations desk",
      recipient: enquiry.email,
      direction: "outgoing",
      body: `Quotation ${quotation.reference} for ${formatCurrency(quoteTotal(draft))} is ready for your review. The pricing is fictional demo content and is not an estimate.`,
      sentAt,
      delivery: "simulated",
    };
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "quotation_sent", occurredAt: sentAt, relatedReference: draft.reference };
    const statusEvent: ActivityEvent | null = enquiry.status === "New" || enquiry.status === "Under Review"
      ? { id: crypto.randomUUID(), type: "status_changed", occurredAt: sentAt, previousStatus: enquiry.status, status: "Quoted" }
      : null;
    return persist({
      ...workspace,
      quotations: quotations.map((item) => item.reference === draft.reference ? sent : item),
      communications: [...communications, communication],
      enquiries: enquiries.map((item) => item.reference === enquiry.reference ? {
        ...item,
        status: statusEvent ? "Quoted" : item.status,
        activity: [...(item.activity ?? []), event, ...(statusEvent ? [statusEvent] : [])],
      } : item),
    });
  };

  const decideQuotation = (reference: string, status: "Accepted" | "Rejected") => {
    const quotation = quotations.find((item) => item.reference === reference);
    if (!quotation || quotation.status !== "Sent") return false;
    const occurredAt = new Date().toISOString();
    const event: ActivityEvent = { id: crypto.randomUUID(), type: status === "Accepted" ? "quotation_accepted" : "quotation_rejected", occurredAt, detail: "Demo status only; no customer response verified.", relatedReference: reference };
    return persist({
      ...workspace,
      quotations: quotations.map((item) => item.reference === reference ? { ...item, status, updatedAt: occurredAt } : item),
      enquiries: enquiries.map((item) => item.reference === quotation.enquiryRef ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    });
  };

  const createJobFromQuotation = (quotation: Quotation, scheduledDate: string, internalInstructions: string) => {
    const currentQuote = quotations.find((item) => item.reference === quotation.reference);
    const enquiry = enquiries.find((item) => item.reference === quotation.enquiryRef);
    if (!currentQuote || currentQuote.status !== "Accepted" || !enquiry || !scheduledDate || scheduledDate < new Date().toISOString().slice(0, 10) || jobs.some((job) => job.quotationRef === quotation.reference)) return false;
    const amount = quoteTotal(currentQuote);
    const occurredAt = new Date().toISOString();
    const job: Job = {
      reference: makeEntityReference("JB", jobs.map((item) => item.reference)),
      enquiryRef: enquiry.reference,
      quotationRef: currentQuote.reference,
      customerName: enquiry.name,
      company: enquiry.company,
      service: enquiry.service,
      location: enquiry.location,
      scheduledDate,
      agreedAmount: amount,
      description: currentQuote.serviceDescription,
      internalInstructions: internalInstructions.trim(),
      status: "Booked",
      createdAt: occurredAt,
    };
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "job_created", occurredAt, relatedReference: job.reference };
    if (!persist({
      ...workspace,
      jobs: [job, ...jobs],
      enquiries: enquiries.map((item) => item.reference === enquiry.reference ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    })) return false;
    setSelectedJobRef(job.reference);
    return true;
  };

  const createFollowUp = (reference: string, description: string, dueDate: string) => {
    if (!enquiries.some((item) => item.reference === reference)) return false;
    const createdAt = new Date().toISOString();
    const followUp: FollowUp = { id: crypto.randomUUID(), enquiryRef: reference, description, dueDate, status: "Pending", createdAt };
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "followup_created", occurredAt: createdAt, relatedReference: followUp.id };
    return persist({
      ...workspace,
      followUps: [followUp, ...followUps],
      enquiries: enquiries.map((item) => item.reference === reference ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    });
  };

  const toggleFollowUp = (id: string) => {
    const followUp = followUps.find((item) => item.id === id);
    if (!followUp || followUp.status !== "Pending") return;
    const completedAt = new Date().toISOString();
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "followup_completed", occurredAt: completedAt, relatedReference: id };
    const saved = persist({
      ...workspace,
      followUps: followUps.map((item) => item.id === id ? { ...item, status: "Completed", completedAt } : item),
      enquiries: enquiries.map((item) => item.reference === followUp.enquiryRef ? { ...item, activity: [...(item.activity ?? []), event] } : item),
    });
    if (saved) notify("Follow-up marked complete.");
  };

  const updateJobStatus = (reference: string, status: JobStatus) => {
    const job = jobs.find((item) => item.reference === reference);
    if (!job || job.status === status) return;
    const occurredAt = new Date().toISOString();
    const event: ActivityEvent = { id: crypto.randomUUID(), type: "job_status_changed", occurredAt, detail: `${job.status} → ${status}`, relatedReference: reference };
    const enquiry = enquiries.find((item) => item.reference === job.enquiryRef);
    const completionEvent: ActivityEvent | null = status === "Completed" && enquiry && enquiry.status !== "Completed"
      ? { id: crypto.randomUUID(), type: "status_changed", occurredAt, previousStatus: enquiry.status, status: "Completed" }
      : null;
    const saved = persist({
      ...workspace,
      jobs: jobs.map((item) => item.reference === reference ? { ...item, status } : item),
      enquiries: enquiries.map((item) => item.reference === job.enquiryRef ? {
        ...item,
        status: completionEvent ? "Completed" : item.status,
        activity: [...(item.activity ?? []), event, ...(completionEvent ? [completionEvent] : [])],
      } : item),
    });
    if (saved) notify(status === "Completed" ? "Job completed. The linked enquiry was marked Completed." : `Job stage set to ${status}.`);
  };

  const focusKey = `${page}|${selected ?? ""}`;
  const previousFocusKey = useRef(focusKey);
  useEffect(() => {
    if (previousFocusKey.current === focusKey) return;
    previousFocusKey.current = focusKey;
    window.scrollTo({ top: 0, left: 0 });
    const timer = window.setTimeout(() => {
      const heading = mainRef.current?.querySelector<HTMLElement>("[data-page-title]");
      heading?.focus({ preventScroll: true });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [focusKey]);

  const pageTitles: Record<Page, string> = {
    dashboard: "Overview",
    enquiries: "Enquiries",
    form: "New enquiry",
    communications: "Communications",
    quotations: "Quotations",
    followups: "Follow-ups",
    jobs: "Jobs",
  };

  const recordCrumb = page === "enquiries" && activeEnquiry
    ? activeEnquiry.reference
    : page === "quotations" && selectedQuoteRef
      ? selectedQuoteRef
      : page === "jobs" && selectedJobRef
        ? selectedJobRef
        : null;

  useEffect(() => {
    const activeTab = mobileTabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!activeTab) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    activeTab.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
  }, [page]);

  const openEnquiries = enquiries.filter((item) => item.status === "New" || item.status === "Under Review" || item.status === "Quoted").length;
  const pendingFollowUps = followUps.filter((item) => item.status === "Pending").length;
  const activeJobs = jobs.filter((item) => item.status === "Booked" || item.status === "In Progress").length;
  const today = offsetDate(0);
  const attentionCount = followUps.filter((item) => item.status === "Pending" && item.dueDate <= today).length
    + enquiries.filter((item) => item.status === "New").length
    + quotations.filter((item) => item.status === "Sent").length;

  const go = (next: Page) => {
    setPage(next);
    setSelected(null);
  };
  const startEnquiry = () => {
    setSelected(null);
    setPage("form");
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to main content</a>

      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => go("dashboard")} aria-label="CraneHire Desk overview">
          <span className="brand-mark"><Icon name="crane" size={22} /></span>
          <span className="brand-copy"><strong>CraneHire</strong><small>DESK</small></span>
        </button>

        <button className="button button-primary sidebar-cta" type="button" onClick={startEnquiry}>
          <Icon name="plus" size={16} />
          New enquiry
        </button>

        <nav className="primary-nav" aria-label="Main navigation">
          <div className="nav-group">
            <span className="nav-group-label">Work</span>
            <NavItem active={page === "dashboard"} onClick={() => go("dashboard")} icon="grid" label="Overview" count={attentionCount} countLabel={`${attentionCount} items need attention`} />
            <NavItem active={page === "enquiries"} onClick={() => go("enquiries")} icon="inbox" label="Enquiries" count={openEnquiries} countLabel={`${openEnquiries} open enquiries`} />
            <NavItem active={page === "communications"} onClick={() => go("communications")} icon="message" label="Communications" />
            <NavItem active={page === "quotations"} onClick={() => go("quotations")} icon="quote" label="Quotations" />
            <NavItem active={page === "followups"} onClick={() => go("followups")} icon="clock" label="Follow-ups" count={pendingFollowUps} countLabel={`${pendingFollowUps} pending follow-ups`} />
          </div>
          <div className="nav-group">
            <span className="nav-group-label">Delivery</span>
            <NavItem active={page === "jobs"} onClick={() => go("jobs")} icon="briefcase" label="Jobs" count={activeJobs} countLabel={`${activeJobs} active jobs`} />
          </div>
        </nav>

        <div className="sidebar-bottom">
          <span className="sidebar-indicator" aria-hidden="true" />
          <span><strong>Demo workspace</strong><small>Local data · emails simulated</small></span>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <button type="button" className="crumb-link" onClick={() => go("dashboard")}>Workspace</button>
            <span className="crumb-slash" aria-hidden="true">/</span>
            {recordCrumb ? (
              <>
                <span className="crumb-current-section">{pageTitles[page]}</span>
                <span className="crumb-slash" aria-hidden="true">/</span>
                <strong aria-current="page">{recordCrumb}</strong>
              </>
            ) : (
              <strong aria-current="page">{pageTitles[page]}</strong>
            )}
          </nav>
          <div className="topbar-right">
            <span className="demo-pill"><span className="demo-dot" aria-hidden="true" />Demo mode</span>
            <span className="topbar-date"><Icon name="calendar" size={15} />{new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</span>
          </div>
        </header>

        <main className="main-content" id="main" ref={mainRef} tabIndex={-1}>
          {storageError && <div className="storage-alert" role="alert"><Icon name="alert" size={17} /><span>{storageError}</span></div>}

          <BlurFade className="page-stage" key={`${page}-${selected ?? "list"}`} direction="up" offset={6} duration={0.28} blur="2px">
            {page === "dashboard" ? (
              <OverviewWorkspace workspace={workspace} onOpenEnquiry={openEnquiry} onOpenJob={openJob} onOpenQuotation={openQuotation} />
            ) : page === "enquiries" ? activeEnquiry ? (
              <EnquiryDetail
                key={activeEnquiry.reference}
                enquiry={activeEnquiry}
                messages={communications.filter((item) => item.enquiryRef === activeEnquiry.reference)}
                quotations={quotations.filter((item) => item.enquiryRef === activeEnquiry.reference)}
                jobs={jobs.filter((item) => item.enquiryRef === activeEnquiry.reference)}
                followUps={followUps.filter((item) => item.enquiryRef === activeEnquiry.reference)}
                storageError={storageError}
                onClose={() => setSelected(null)}
                onStatusChange={updateStatus}
                onAddNote={addNote}
                onNotify={notify}
                onOpenCommunications={(reference) => { setConversationRef(reference); setSelected(null); setPage("communications"); }}
                onOpenQuotation={openQuotation}
                onOpenJob={openJob}
                onCreateFollowUp={createFollowUp}
                onCreateQuotation={(reference) => {
                  const quoteRef = createQuotationDraft(reference);
                  if (quoteRef) { setSelectedQuoteRef(quoteRef); setSelected(null); setPage("quotations"); }
                  else notify("The quotation could not be created. Check browser storage and try again.", "error");
                }}
              />
            ) : <EnquiriesWorkspace workspace={workspace} onOpenEnquiry={openEnquiry} onCreateEnquiry={startEnquiry} /> : page === "form" ? (
              <EnquiryForm onSubmit={submitEnquiry} onCancel={() => go("enquiries")} />
            ) : page === "communications" ? (
              <CommunicationsWorkspace
                enquiries={enquiries}
                communications={communications}
                quotations={quotations}
                jobs={jobs}
                selectedRef={conversationRef}
                onSelect={setConversationRef}
                onSend={sendCommunication}
                onOpenEnquiry={openEnquiry}
                onOpenQuotation={openQuotation}
                onOpenJob={openJob}
              />
            ) : page === "quotations" ? (
              <QuotationsWorkspace
                enquiries={enquiries}
                quotations={quotations}
                jobs={jobs}
                selectedRef={selectedQuoteRef}
                onSelect={setSelectedQuoteRef}
                onCreateDraft={createQuotationDraft}
                onSave={saveQuotation}
                onSend={sendQuotation}
                onDecision={decideQuotation}
                onConvert={createJobFromQuotation}
                onOpenJob={(reference) => { setSelectedJobRef(reference); setPage("jobs"); }}
              />
            ) : page === "followups" ? (
              <FollowUpsWorkspace enquiries={enquiries} followUps={followUps} onCreate={createFollowUp} onToggle={toggleFollowUp} onOpenEnquiry={openEnquiry} />
            ) : (
              <JobsWorkspace enquiries={enquiries} quotations={quotations} jobs={jobs} selectedRef={selectedJobRef} onSelect={setSelectedJobRef} onStatusChange={updateJobStatus} onOpenEnquiry={openEnquiry} onOpenQuotation={openQuotation} />
            )}
          </BlurFade>
        </main>

        <nav className="mobile-tabbar" aria-label="Primary navigation" ref={mobileTabsRef}>
          <MobileTab active={page === "dashboard"} onClick={() => go("dashboard")} icon="grid" label="Overview" count={attentionCount} />
          <MobileTab active={page === "enquiries"} onClick={() => go("enquiries")} icon="inbox" label="Enquiries" count={openEnquiries} />
          <MobileTab active={page === "form"} onClick={startEnquiry} icon="plus" label="New" />
          <MobileTab active={page === "communications"} onClick={() => go("communications")} icon="message" label="Messages" />
          <MobileTab active={page === "quotations"} onClick={() => go("quotations")} icon="quote" label="Quotes" />
          <MobileTab active={page === "followups"} onClick={() => go("followups")} icon="clock" label="Follow-ups" count={pendingFollowUps} />
          <MobileTab active={page === "jobs"} onClick={() => go("jobs")} icon="briefcase" label="Jobs" count={activeJobs} />
        </nav>
      </div>

      {toast && (
        <div className="toast-region">
          <Toast key={toast.id} message={toast.message} tone={toast.tone} duration={7000} onDismiss={() => setToast(null)} />
        </div>
      )}
    </div>
  );
}

function EnquiryForm({ onSubmit, onCancel }: { onSubmit: (values: FormValues) => boolean; onCancel: () => void }) {
  const [values, setValues] = useState({
    name: "", company: "", email: "", phone: "", location: "", service: "Crane Hire" as Service, preferredDate: "", description: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const steps = [
    { id: "details", label: "Your details", description: "How the office can reach you" },
    { id: "requirements", label: "Job requirements", description: "What needs moving, where and when" },
    { id: "review", label: "Review & send", description: "Check the enquiry before submitting" },
  ];

  useEffect(() => {
    if (step === 0) return;
    const timer = window.setTimeout(() => stepHeadingRef.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(timer);
  }, [step]);

  const update = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError("");
  };

  const validate = (fields: Array<keyof FormValues>) => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    for (const field of fields) {
      if (field === "name" && !values.name.trim()) nextErrors.name = "Enter your name.";
      if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = "Enter a valid email address.";
      if (field === "phone" && !values.phone.trim()) nextErrors.phone = "Enter a phone number so the office can contact you.";
      if (field === "location" && !values.location.trim()) nextErrors.location = "Enter the job location or postcode.";
      if (field === "preferredDate") {
        if (!values.preferredDate) nextErrors.preferredDate = "Choose a preferred date.";
        else if (values.preferredDate < offsetDate(0)) nextErrors.preferredDate = "Choose today or a future date.";
      }
      if (field === "description" && values.description.trim().length < 15) nextErrors.description = "Add a few details (at least 15 characters) so the team can review your request.";
    }
    return nextErrors;
  };

  const fieldErrorsForStep = (index: number) =>
    index === 0
      ? validate(["name", "company", "email", "phone"])
      : index === 1
        ? validate(["location", "service", "preferredDate", "description"])
        : {};

  const focusFirstError = () => {
    window.setTimeout(() => {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }, 60);
  };

  const goNext = () => {
    const nextErrors = fieldErrorsForStep(step);
    if (Object.keys(nextErrors).length) {
      setErrors((current) => ({ ...current, ...nextErrors }));
      focusFirstError();
      return;
    }
    const next = Math.min(step + 1, 2);
    setStep(next);
    setFurthest((current) => Math.max(current, next));
  };

  const goBack = () => setStep((current) => Math.max(0, current - 1));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < 2) {
      goNext();
      return;
    }
    const nextErrors = { ...validate(["name", "company", "email", "phone"]), ...validate(["location", "service", "preferredDate", "description"]) };
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      const invalidFirstStep = Object.keys(validate(["name", "company", "email", "phone"])).length > 0;
      setStep(invalidFirstStep ? 0 : 1);
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    const saved = onSubmit({
      ...values,
      name: values.name.trim(),
      company: values.company.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      location: values.location.trim(),
      description: values.description.trim(),
    });
    setSubmitting(false);
    if (!saved) setSubmitError("The enquiry could not be saved in this browser. Check storage settings and try again.");
  };

  return (
    <section className="page form-page">
      <PageHeader
        eyebrow="Public enquiry form"
        title="Send an enquiry"
        description="Share a few details and the office team will review your request. Sending this form does not confirm a booking."
        actions={<button className="button button-quiet" type="button" onClick={onCancel}>Cancel</button>}
      />

      <StepFlow steps={steps} current={step} furthest={furthest} onSelect={(index) => setStep(index)} />

      <div className="form-layout">
        <form className="enquiry-form" onSubmit={submit} noValidate ref={formRef}>
          <StepPanel key={step}>
            {step === 0 && (
              <section className="form-section" aria-labelledby="form-step-details">
                <header className="form-section-heading">
                  <span className="form-step-index">01</span>
                  <div>
                    <h2 id="form-step-details" ref={stepHeadingRef} tabIndex={-1}>Your details</h2>
                    <p>How the team can reach you about this request.</p>
                  </div>
                </header>
                <div className="form-grid">
                  <Field id="enquiry-name" label="Your name" required error={errors.name}>
                    <input id="enquiry-name" autoComplete="name" value={values.name} onChange={(event) => update("name", event.target.value)} placeholder="e.g. Alex Taylor" aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "enquiry-name-error" : undefined} />
                  </Field>
                  <Field id="enquiry-company" label="Company" hint="Optional">
                    <input id="enquiry-company" autoComplete="organization" value={values.company} onChange={(event) => update("company", event.target.value)} placeholder="Company name" />
                  </Field>
                  <Field id="enquiry-email" label="Email address" required error={errors.email}>
                    <input id="enquiry-email" type="email" autoComplete="email" value={values.email} onChange={(event) => update("email", event.target.value)} placeholder="name@company.co.uk" aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "enquiry-email-error" : undefined} />
                  </Field>
                  <Field id="enquiry-phone" label="Phone number" required error={errors.phone}>
                    <input id="enquiry-phone" type="tel" autoComplete="tel" value={values.phone} onChange={(event) => update("phone", event.target.value)} placeholder="e.g. 0161 555 0100" aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? "enquiry-phone-error" : undefined} />
                  </Field>
                </div>
              </section>
            )}

            {step === 1 && (
              <section className="form-section" aria-labelledby="form-step-requirements">
                <header className="form-section-heading">
                  <span className="form-step-index">02</span>
                  <div>
                    <h2 id="form-step-requirements" ref={stepHeadingRef} tabIndex={-1}>Job requirements</h2>
                    <p>These details help the office team understand what you need.</p>
                  </div>
                </header>
                <div className="form-grid">
                  <Field id="enquiry-location" label="Job location / postcode" required error={errors.location}>
                    <input id="enquiry-location" autoComplete="postal-code" value={values.location} onChange={(event) => update("location", event.target.value)} placeholder="Town, city or postcode" aria-invalid={errors.location ? true : undefined} aria-describedby={errors.location ? "enquiry-location-error" : undefined} />
                  </Field>
                  <Field id="enquiry-service" label="Required service" required>
                    <SelectMenu id="enquiry-service" ariaLabel="Required service" required value={values.service} onChange={(service) => update("service", service)} options={SERVICES.map((service) => ({ value: service, label: service }))} />
                  </Field>
                  <Field id="enquiry-date" label="Preferred date" required error={errors.preferredDate}>
                    <input id="enquiry-date" type="date" min={offsetDate(0)} value={values.preferredDate} onChange={(event) => update("preferredDate", event.target.value)} aria-invalid={errors.preferredDate ? true : undefined} aria-describedby={errors.preferredDate ? "enquiry-date-error" : undefined} />
                  </Field>
                  <div className="form-grid-spacer" aria-hidden="true" />
                  <Field id="enquiry-description" label="Lifting or transport requirements" required error={errors.description} className="full-field" hint="Include items, approximate weights, access, or other useful details.">
                    <textarea id="enquiry-description" rows={5} value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Tell us what needs moving and any access details…" aria-invalid={errors.description ? true : undefined} aria-describedby={errors.description ? "enquiry-description-error" : undefined} />
                  </Field>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="form-section form-review" aria-labelledby="form-step-review">
                <header className="form-section-heading">
                  <span className="form-step-index">03</span>
                  <div>
                    <h2 id="form-step-review" ref={stepHeadingRef} tabIndex={-1}>Review your enquiry</h2>
                    <p>Check the details below before sending.</p>
                  </div>
                </header>
                <div className="review-grid">
                  <section className="review-card">
                    <header><h3>Contact</h3><button type="button" className="text-button" onClick={() => setStep(0)}>Edit</button></header>
                    <dl>
                      <div><dt>Name</dt><dd>{values.name}</dd></div>
                      <div><dt>Company</dt><dd>{values.company || "Not provided"}</dd></div>
                      <div><dt>Email</dt><dd>{values.email}</dd></div>
                      <div><dt>Phone</dt><dd>{values.phone}</dd></div>
                    </dl>
                  </section>
                  <section className="review-card">
                    <header><h3>Request</h3><button type="button" className="text-button" onClick={() => setStep(1)}>Edit</button></header>
                    <dl>
                      <div><dt>Service</dt><dd>{values.service}</dd></div>
                      <div><dt>Location</dt><dd>{values.location}</dd></div>
                      <div><dt>Preferred date</dt><dd>{values.preferredDate ? formatDate(values.preferredDate) : "Not set"}</dd></div>
                    </dl>
                    <div className="review-description"><dt>Requirements</dt><dd>{values.description}</dd></div>
                  </section>
                </div>
                <div className="form-disclaimer"><span className="disclaimer-mark" aria-hidden="true">i</span><p>This form submits an <strong>enquiry only</strong>. It does not confirm a booking, crane, or operator. The office team will review your request and contact you.</p></div>
                {submitError && <p className="workflow-error" role="alert">{submitError}</p>}
              </section>
            )}
          </StepPanel>

          <div className="form-actions">
            <button type="button" className="button button-quiet" onClick={step === 0 ? onCancel : goBack} disabled={submitting}>
              {step === 0 ? "Cancel" : "Back"}
            </button>
            <span className="form-progress-copy">Step {step + 1} of {steps.length}</span>
            {step < 2 ? (
              <button type="button" className="button button-primary" onClick={goNext}>
                Continue
                <Icon name="arrow" size={16} />
              </button>
            ) : (
              <button type="submit" className="button button-primary" disabled={submitting}>
                {submitting ? <><span className="spinner" />Sending…</> : <>Send enquiry<Icon name="send" size={16} /></>}
              </button>
            )}
          </div>
        </form>

        <aside className="form-side-note">
          <h2>What happens next</h2>
          <ol className="side-note-list">
            <li><span aria-hidden="true">1</span><p>Your request is saved in this browser and given a reference.</p></li>
            <li><span aria-hidden="true">2</span><p>The office team reviews the details and checks availability separately.</p></li>
            <li><span aria-hidden="true">3</span><p>You receive a follow-up by phone or simulated email.</p></li>
          </ol>
          <div className="side-note-disclaimer">
            <strong>Demo details</strong>
            <p>Your reference is saved in this browser. The confirmation email is simulated; no email is sent. An enquiry is never a booking.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Field({ id, label, required, hint, error, className = "", children }: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="field-label" htmlFor={id}>
        {label}
        {required && <span className="required-mark" aria-hidden="true"> *</span>}
        {hint && <small>{hint}</small>}
      </label>
      {children}
      {error && <span className="field-error" id={`${id}-error`} role="alert">{error}</span>}
    </div>
  );
}

function EnquiryDetail({ enquiry, messages, quotations, jobs, followUps, storageError, onClose, onStatusChange, onAddNote, onNotify, onOpenCommunications, onOpenQuotation, onOpenJob, onCreateFollowUp, onCreateQuotation }: {
  enquiry: Enquiry;
  messages: Communication[];
  quotations: Quotation[];
  jobs: Job[];
  followUps: FollowUp[];
  storageError: string | null;
  onClose: () => void;
  onStatusChange: (reference: string, status: Status) => void;
  onAddNote: (reference: string, message: string) => boolean;
  onNotify: (message: string, tone?: ToastTone) => void;
  onOpenCommunications: (reference: string) => void;
  onOpenQuotation: (reference: string) => void;
  onOpenJob: (reference: string) => void;
  onCreateFollowUp: (reference: string, description: string, dueDate: string) => boolean;
  onCreateQuotation: (reference: string) => void;
}) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [followUpDescription, setFollowUpDescription] = useState("");
  const [followUpDueDate, setFollowUpDueDate] = useState(offsetDate(0));
  const [followUpError, setFollowUpError] = useState("");
  const [followUpSaved, setFollowUpSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"request" | "correspondence" | "log">("request");
  const recordHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { recordHeading.current?.focus(); }, []);
  const submitNote = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) { setNoteError("Write a note before adding it."); return; }
    if (onAddNote(enquiry.reference, note.trim())) {
      setNote("");
      setNoteError("");
      onNotify("Internal note added to the office log.");
    } else setNoteError("The note could not be saved. Check browser storage and try again.");
  };
  const submitFollowUp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!followUpDescription.trim() || !followUpDueDate) {
      setFollowUpError("Enter an action and due date.");
      return;
    }
    if (onCreateFollowUp(enquiry.reference, followUpDescription.trim(), followUpDueDate)) {
      setFollowUpDescription("");
      setFollowUpDueDate(offsetDate(0));
      setFollowUpError("");
      setFollowUpSaved(true);
      onNotify("Follow-up added to the queue.");
    } else {
      setFollowUpError("The follow-up was not saved. Check browser storage and try again.");
      setFollowUpSaved(false);
    }
  };
  const processingSteps = new Map((enquiry.processing ?? []).map((step) => [step.name, step]));
  const activity = [...(enquiry.activity ?? [])].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
  const missing = [
    ...[
      ["Customer name", enquiry.name],
      ["Email", enquiry.email],
      ["Phone", enquiry.phone],
      ["Service", enquiry.service],
      ["Job location", enquiry.location],
      ["Preferred date", enquiry.preferredDate],
      ["Requirements", enquiry.description],
    ].filter(([, value]) => !value.trim()).map(([label]) => `${label} was not provided.`),
    ...(enquiry.description && !/\b\d+(?:[.,]\d+)?\s*(?:kg|kgs|kilograms?|t|tonnes?|tons?)\b|\b(?:weight|weighs?)\b/i.test(enquiry.description)
      ? ["Approximate load weight is not mentioned."]
      : []),
    ...(enquiry.description && !/\b(access|entrance|clearance|road|gate|overhead|boundary|route|space|driveway|site)\b/i.test(enquiry.description)
      ? ["Site access details are not mentioned."]
      : []),
  ];
  const processingDisplay = [
    {
      name: "Validation",
      result: processingSteps.get("Validation")?.result ?? "unrecorded",
      completedAt: processingSteps.get("Validation")?.completedAt,
      detail: processingSteps.get("Validation")?.detail ?? "No validation result was recorded for this older enquiry.",
    },
    {
      name: "Reference generation",
      result: processingSteps.get("Reference generation")?.result ?? "unrecorded",
      completedAt: processingSteps.get("Reference generation")?.completedAt,
      detail: processingSteps.get("Reference generation")?.detail ?? "No reference-generation timestamp was recorded.",
    },
    {
      name: "Storage",
      result: processingSteps.get("Storage")?.result ?? (storageError ? "unavailable" : "successful"),
      completedAt: processingSteps.get("Storage")?.completedAt,
      detail: processingSteps.get("Storage")?.detail ?? (storageError ? "Browser storage is currently unavailable." : "Present in this browser; original save time was not recorded."),
    },
    {
      name: "Notification",
      result: processingSteps.get("Notification")?.result ?? (enquiry.notifications?.office === "simulated" ? "simulated" : "unrecorded"),
      completedAt: processingSteps.get("Notification")?.completedAt,
      detail: processingSteps.get("Notification")?.detail ?? (enquiry.notifications?.office === "simulated" ? "Notification was recorded as simulated; original trigger time was not recorded." : "No notification result was recorded for this enquiry."),
    },
  ];

  const recentActivity = [...activity].reverse();
  return (
    <section className="page enquiry-record">
      <div className="record-back-row">
        <button type="button" className="text-button back-link" onClick={onClose}><Icon name="arrow-left" size={16} />Enquiry register</button>
        <span className="demo-tag">Fictional demo record</span>
      </div>

      <header className="technical-record-header">
        <div className="record-id-row">
          <span className="reference">{enquiry.reference}</span>
          <span className="record-received">Received {formatDate(enquiry.submittedAt)} · {formatTime(enquiry.submittedAt)}</span>
        </div>
        <div className="record-title-row">
          <div className="record-title-copy">
            <h1 ref={recordHeading} data-page-title tabIndex={-1}>{enquiry.name}</h1>
            <p>{enquiry.company || "Private customer"}</p>
          </div>
          <label className="record-status-control">
            <span>Current status</span>
            <SelectMenu ariaLabel="Update enquiry status" className="select-menu-status" value={enquiry.status} onChange={(status) => onStatusChange(enquiry.reference, status)} options={STATUSES.map((status) => ({ value: status, label: status }))} />
          </label>
        </div>
        <div className="record-contact-strip">
          <a className="contact-link" href={`mailto:${enquiry.email}`}><Icon name="mail" size={15} />{enquiry.email}</a>
          <a className="contact-link" href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}><Icon name="phone" size={15} />{enquiry.phone}</a>
          <div className="record-contact-actions">
            <button type="button" className="button button-quiet" onClick={() => onOpenCommunications(enquiry.reference)}>
              <Icon name="message" size={16} />
              Open conversation
              {messages.length > 0 && <span className="count-badge">{messages.length}</span>}
            </button>
            <button type="button" className="button button-primary" onClick={() => onCreateQuotation(enquiry.reference)}>
              <Icon name="plus" size={16} />
              {quotations.length ? "New quotation" : "Create quotation"}
            </button>
          </div>
        </div>
      </header>

      <nav className="record-tabs" role="tablist" aria-label="Enquiry record sections" onKeyDown={handleTabKeyDown}>
        <button id="record-request-tab" type="button" role="tab" aria-selected={activeTab === "request"} aria-controls="record-request" onClick={() => setActiveTab("request")}>Request &amp; linked work</button>
        <button id="record-correspondence-tab" type="button" role="tab" aria-selected={activeTab === "correspondence"} aria-controls="record-correspondence" onClick={() => setActiveTab("correspondence")}>Correspondence <span className="tab-count">{messages.length}</span></button>
        <button id="record-log-tab" type="button" role="tab" aria-selected={activeTab === "log"} aria-controls="record-log" onClick={() => setActiveTab("log")}>Office log <span className="tab-count">{enquiry.notes.length + activity.length}</span></button>
      </nav>

      {activeTab === "request" && (
        <div className="record-content record-request-layout tab-panel-fade" id="record-request" role="tabpanel" aria-labelledby="record-request-tab" tabIndex={0}>
          <div className="record-main-column">
            <section className="record-section requested-work">
              <header><h2>Work requested</h2><span>{enquiry.service}</span></header>
              <div className="request-spec-grid">
                <div><span>Service</span><strong>{enquiry.service}</strong></div>
                <div><span>Site / postcode</span><strong>{enquiry.location}</strong></div>
                <div><span>Preferred date</span><strong>{formatDate(enquiry.preferredDate)}</strong></div>
              </div>
              <p className="record-description">{enquiry.description}</p>
            </section>

            <section className="record-section information-check" aria-labelledby="information-check-heading">
              <header>
                <h2 id="information-check-heading">Review checks</h2>
                <span className={missing.length ? "check-count check-count-warn" : "check-count"}>{missing.length ? `${missing.length} item${missing.length === 1 ? "" : "s"} not mentioned` : "No missing details detected"}</span>
              </header>
              {missing.length ? <ul className="check-list missing-list">{missing.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="check-empty">Submitted details include the key fields checked here.</p>}
              <details className="record-review-details">
                <summary>Manual review considerations</summary>
                <ul className="check-list review-list"><li>Confirm the exact site and access.</li><li>Availability has not been checked.</li><li>Clarify load and access details where needed.</li><li>Confirm the requested service scope.</li></ul>
                <p className="check-footnote">These wording checks do not assess lifting requirements or recommend equipment.</p>
              </details>
            </section>
          </div>

          <aside className="record-context-column">
            <section className="record-section linked-records">
              <header><h2>Linked records</h2></header>
              {quotations.length ? quotations.map((quote) => (
                <div className="linked-record-row" key={quote.reference}>
                  <div><strong>{quote.reference}</strong><span>{quote.status} · {formatCurrency(quoteTotal(quote))}</span></div>
                  <button type="button" className="text-button" onClick={() => onOpenQuotation(quote.reference)}>Open</button>
                </div>
              )) : <p className="record-empty-line">No quotation has been prepared.</p>}
              {jobs.map((job) => (
                <div className="linked-record-row" key={job.reference}>
                  <div><strong>{job.reference}</strong><span>{job.status} · {formatDate(job.scheduledDate)}</span></div>
                  <button type="button" className="text-button" onClick={() => onOpenJob(job.reference)}>Open</button>
                </div>
              ))}
              {!!followUps.length && (
                <div className="linked-followups">
                  <strong>Follow-up actions</strong>
                  {followUps.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map((item) => (
                    <div key={item.id}><span>{item.description}</span><small>{item.status} · {formatDate(item.dueDate)}</small></div>
                  ))}
                </div>
              )}
              <details className="record-followup-add">
                <summary>Schedule a follow-up</summary>
                <form className="record-followup-form" onSubmit={submitFollowUp}>
                  <div className="workflow-field"><label htmlFor="record-followup-description">Action required</label><input id="record-followup-description" value={followUpDescription} onChange={(event) => { setFollowUpDescription(event.target.value); setFollowUpError(""); setFollowUpSaved(false); }} placeholder="e.g. Confirm site access" required /></div>
                  <div className="workflow-field"><label htmlFor="record-followup-date">Due date</label><input id="record-followup-date" type="date" value={followUpDueDate} onChange={(event) => { setFollowUpDueDate(event.target.value); setFollowUpError(""); setFollowUpSaved(false); }} required /></div>
                  {followUpError && <span className="field-error" role="alert">{followUpError}</span>}
                  {followUpSaved && <span className="workflow-success" role="status">Follow-up added to the queue.</span>}
                  <button className="button button-quiet" type="submit">Add follow-up</button>
                </form>
              </details>
            </section>

            <details className="record-processing">
              <summary>Submission processing <span>{processingDisplay.length} checks</span></summary>
              <ul className="automation-list">
                {processingDisplay.map((step) => (
                  <li className={`automation-item automation-${step.result}`} key={step.name}>
                    <span className="automation-indicator" aria-hidden="true" />
                    <span className="automation-copy"><strong>{step.name}</strong><span>{step.detail}</span></span>
                    <span className="automation-state">{step.result === "successful" ? "Complete" : step.result === "simulated" ? "Simulated" : step.result === "unavailable" ? "Unavailable" : "Not recorded"}</span>
                    {step.completedAt && <time dateTime={step.completedAt}>{formatActivityTime(step.completedAt)}</time>}
                  </li>
                ))}
              </ul>
              {enquiry.notifications && <div className="notification-notice"><span className="notification-mark"><Icon name="check" size={14} /></span><p><strong>Demo notifications simulated</strong><br />Office alert and customer acknowledgement saved locally. No email was sent.</p></div>}
              {storageError && <p className="workflow-error">{storageError}</p>}
            </details>
            <p className="record-disclaimer">Enquiry received only. No booking, crane, or operator is confirmed.</p>
          </aside>
        </div>
      )}

      {activeTab === "correspondence" && (
        <section className="record-content record-correspondence tab-panel-fade" id="record-correspondence" role="tabpanel" aria-labelledby="record-correspondence-tab" tabIndex={0}>
          <header className="record-panel-heading">
            <div><h2>{messages.length} message{messages.length === 1 ? "" : "s"} on record</h2><p>Saved locally · email delivery simulated</p></div>
            <button type="button" className="button button-primary" onClick={() => onOpenCommunications(enquiry.reference)}>Open correspondence workspace</button>
          </header>
          {messages.length ? (
            <ol className="record-message-timeline">
              {[...messages].sort((a, b) => a.sentAt.localeCompare(b.sentAt)).map((message) => (
                <li key={message.id} className={`record-message message-${message.direction}`}>
                  <time dateTime={message.sentAt}>{formatActivityTime(message.sentAt)}</time>
                  <div>
                    <strong>{message.direction === "incoming" ? enquiry.name : "Operations desk"}</strong>
                    <span>{message.direction === "incoming" ? "Incoming · simulated" : "Outgoing · not delivered"}</span>
                    <p>{message.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : <div className="empty"><span className="empty-icon"><Icon name="message" size={20} /></span><strong>No correspondence yet</strong><p>Open the correspondence workspace to save a simulated message.</p></div>}
        </section>
      )}

      {activeTab === "log" && (
        <div className="record-content record-log-layout tab-panel-fade" id="record-log" role="tabpanel" aria-labelledby="record-log-tab" tabIndex={0}>
          <section className="record-section office-note-section">
            <header><h2>Office notes <span className="tab-count">{enquiry.notes.length}</span></h2></header>
            {enquiry.notes.length ? <ol className="notes-list">{[...enquiry.notes].reverse().map((item) => <li className="note-entry" key={item.id}><p>{item.message}</p><time dateTime={item.createdAt}>{formatTime(item.createdAt)}</time></li>)}</ol> : <p className="record-empty-line">No internal notes recorded.</p>}
            <form className="note-form" onSubmit={submitNote}>
              <label htmlFor="internal-note">Add a note for the office team</label>
              <textarea id="internal-note" rows={3} value={note} onChange={(event) => { setNote(event.target.value); setNoteError(""); }} placeholder="Record the next office action…" />
              {noteError && <span className="field-error" role="alert">{noteError}</span>}
              <button className="button button-dark" type="submit"><Icon name="note" size={15} />Add note</button>
            </form>
          </section>

          <section className="record-section activity-section" aria-labelledby="activity-heading">
            <header><h2 id="activity-heading">Activity timeline <span className="tab-count">{activity.length}</span></h2></header>
            {recentActivity.length ? (
              <ol className="activity-list">
                {recentActivity.map((event) => {
                  const eventNote = event.noteId ? enquiry.notes.find((item) => item.id === event.noteId) : undefined;
                  const title = event.type === "received" ? "Enquiry received"
                    : event.type === "reference_generated" ? "Reference generated"
                      : event.type === "saved" ? "Enquiry saved"
                        : event.type === "office_notification" ? "Office notification simulated"
                          : event.type === "status_changed" ? "Status changed"
                            : event.type === "note_added" ? "Internal note added"
                              : event.type === "message_sent" ? "Simulated customer email saved"
                                : event.type === "message_received" ? "Customer reply recorded"
                                  : event.type === "quotation_created" ? "Quotation created"
                                    : event.type === "quotation_sent" ? "Quotation sent · simulated"
                                      : event.type === "quotation_accepted" ? "Quotation status set to Accepted · demo"
                                        : event.type === "quotation_rejected" ? "Quotation status set to Rejected · demo"
                                          : event.type === "quotation_updated" ? "Quotation draft saved"
                                            : event.type === "job_created" ? "Job created"
                                              : event.type === "job_status_changed" ? "Job status changed"
                                                : event.type === "followup_created" ? "Follow-up added"
                                                  : "Follow-up completed";
                  const detail = event.type === "status_changed" && event.previousStatus && event.status ? `${event.previousStatus} → ${event.status}` : event.type === "note_added" ? eventNote?.message ?? "Associated note unavailable." : event.type === "office_notification" ? "No email was sent in demo mode." : event.type === "saved" ? "Enquiry stored in this browser." : event.detail ?? event.relatedReference;
                  return <li className={`activity-entry activity-${event.type}`} key={event.id}><span className="activity-marker" aria-hidden="true" /><div className="activity-copy"><strong>{title}</strong>{detail && <span>{detail}</span>}<time dateTime={event.occurredAt}>{formatActivityTime(event.occurredAt)}</time></div></li>;
                })}
              </ol>
            ) : <p className="no-activity">No activity events are available for this older demo record.</p>}
          </section>
        </div>
      )}
    </section>
  );
}

function updateStorageStep(steps: ProcessingStep[] | undefined, completedAt: string, detail: string): ProcessingStep[] {
  const storageStep: ProcessingStep = { name: "Storage", result: "successful", completedAt, detail };
  return [...(steps ?? []).filter((step) => step.name !== "Storage"), storageStep];
}

export default App;
