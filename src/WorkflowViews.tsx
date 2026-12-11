import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from "react";
import {
  Communication,
  Enquiry,
  FollowUp,
  formatCurrency,
  Job,
  JobStatus,
  lineTotal,
  offsetDate,
  ActivityEvent,
  STATUSES,
  QuoteLineItem,
  Quotation,
  quoteTotal,
  Service,
  SERVICES,
  Status,
  WorkspaceData,
} from "./domain";
import { SelectMenu } from "./SelectMenu";
import { Icon } from "./components/Icon";
import { GradualBlur } from "./components/GradualBlur";
import { NumberTicker } from "./components/magicui/NumberTicker";
import { Tabs } from "./components/aceternity/Tabs";
import { AnimatedTooltip } from "./components/aceternity/AnimatedTooltip";
import { AppleSwitch } from "./components/uiverse/AppleSwitch";
import {
  CompletionButton,
  ConfirmDialog,
  EmptyState,
  PageHeader,
  StatusLabel,
  staggerStyle,
} from "./components/ui";

type MessageDirection = Communication["direction"];
type EnquiryStatusGroup = "All" | "New" | "Under Review" | "Quoted" | "Closed";

function matchesStatusGroup(status: Status, group: EnquiryStatusGroup) {
  if (group === "All") return true;
  if (group === "Closed") return status === "Completed" || status === "Declined";
  return status === group;
}

const templates = [
  { name: "Enquiry acknowledgement", body: (enquiry: Enquiry) => `Thanks for your enquiry ${enquiry.reference}. The office team has received your request and will review it. This acknowledgement is not a booking.` },
  { name: "Request for additional information", body: () => "Could you share any available information about the load weight and site access? The team will review those details before advising on next steps." },
  { name: "Quotation follow-up", body: (enquiry: Enquiry, quotation?: Quotation) => quotation ? `Just checking whether you have had a chance to review quotation ${quotation.reference}. The figures are for this fictional demo only.` : `The team is reviewing enquiry ${enquiry.reference}. We will follow up when a quotation is available.` },
  { name: "Booking confirmation", body: (_enquiry: Enquiry, _quotation?: Quotation, job?: Job) => job ? `Your booking is recorded as job ${job.reference} for ${formatDate(job.scheduledDate)}. This confirmation is simulated and was not delivered by email.` : "A booking is not confirmed yet. The office will confirm the job details after a quotation is accepted and a job record is created." },
  { name: "General response", body: (enquiry: Enquiry) => `Thanks for contacting the office about enquiry ${enquiry.reference}. We will review the details and get back to you.` },
];

function formatDate(value: string) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value.slice(0, 10)}T12:00:00`));
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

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

export function EnquiriesWorkspace({ workspace, onOpenEnquiry, onCreateEnquiry }: {
  workspace: WorkspaceData;
  onOpenEnquiry: (reference: string) => void;
  onCreateEnquiry: () => void;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatusGroup>("All");
  const [serviceFilter, setServiceFilter] = useState<Service | "All">("All");
  const enquiries = workspace.enquiries;
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = enquiries
    .filter((item) => matchesStatusGroup(item.status, statusFilter))
    .filter((item) => serviceFilter === "All" || item.service === serviceFilter)
    .filter((item) => !normalizedQuery || [item.reference, item.name, item.company, item.location, item.service, item.description].join(" ").toLowerCase().includes(normalizedQuery))
    .sort((a, b) => {
      const priority = STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
      return priority || b.submittedAt.localeCompare(a.submittedAt);
    });
  const filtersActive = Boolean(query.trim()) || statusFilter !== "All" || serviceFilter !== "All";
  const clearFilters = () => {
    setQuery("");
    setStatusFilter("All");
    setServiceFilter("All");
  };
  const statusTabs: { value: EnquiryStatusGroup; label: string; count: number }[] = [
    { value: "All", label: "All", count: enquiries.length },
    { value: "New", label: "New", count: enquiries.filter((item) => item.status === "New").length },
    { value: "Under Review", label: "In review", count: enquiries.filter((item) => item.status === "Under Review").length },
    { value: "Quoted", label: "Quoted", count: enquiries.filter((item) => item.status === "Quoted").length },
    { value: "Closed", label: "Closed", count: enquiries.filter((item) => matchesStatusGroup(item.status, "Closed")).length },
  ];
  const nextAction = (enquiry: Enquiry) => {
    const pendingFollowUp = workspace.followUps
      .filter((item) => item.enquiryRef === enquiry.reference && item.status === "Pending")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
    if (pendingFollowUp) {
      const due = pendingFollowUp.dueDate < offsetDate(0) ? "Overdue follow-up" : pendingFollowUp.dueDate === offsetDate(0) ? "Follow-up due today" : "Scheduled follow-up";
      return { label: due, detail: pendingFollowUp.description };
    }
    const quote = workspace.quotations
      .filter((item) => item.enquiryRef === enquiry.reference)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    if (quote?.status === "Draft") return { label: "Complete quotation", detail: quote.reference };
    if (quote?.status === "Sent") return { label: "Awaiting customer decision", detail: quote.reference };
    if (quote?.status === "Accepted" && !workspace.jobs.some((job) => job.quotationRef === quote.reference)) return { label: "Convert accepted quote", detail: quote.reference };
    if (quote?.status === "Rejected") return { label: "Review quotation outcome", detail: quote.reference };
    if (enquiry.status === "New") return { label: "Review new request", detail: "Check scope and site details" };
    if (enquiry.status === "Under Review") return { label: "Assess request", detail: "Confirm the next customer action" };
    return { label: "No action pending", detail: "Record closed" };
  };

  return (
    <section className="page enquiry-register">
      <PageHeader
        eyebrow="Register"
        title="Enquiries"
        description="Every customer request, grouped by the decision it is waiting on."
        actions={<button type="button" className="button button-primary" onClick={onCreateEnquiry}><Icon name="plus" size={16} />New enquiry</button>}
      />

      <div className="register-status-rail">
        <Tabs label="Filter enquiries by status" tabs={statusTabs} value={statusFilter} onChange={setStatusFilter} />
      </div>

      <div className="register-controls">
        <label className="search-field">
          <Icon name="search" size={17} />
          <span className="sr-only">Search enquiries</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Reference, customer, site…" />
        </label>
        <div className="register-filters">
          <label className="filter-field"><span>Service</span><SelectMenu ariaLabel="Filter by service" className="select-menu-compact" value={serviceFilter} onChange={setServiceFilter} options={[{ value: "All" as const, label: "All services" }, ...SERVICES.map((service) => ({ value: service, label: service }))]} /></label>
          {filtersActive && <button type="button" className="text-button filter-reset" onClick={clearFilters}><Icon name="close" size={14} />Clear</button>}
        </div>
      </div>

      <div className="register-table-meta"><span>{filtered.length === enquiries.length ? `${enquiries.length} enquiries` : `Showing ${filtered.length} of ${enquiries.length}`}</span><span>Ordered by next action</span></div>

      {filtered.length ? (
        <>
          <div className="register-table-shell">
            <div className="register-table-scroll">
              <table className="enquiry-register-table">
                <thead>
                  <tr><th scope="col">Customer</th><th scope="col">Service</th><th scope="col">Site · preferred date</th><th scope="col">Status</th><th scope="col">Next action</th></tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const action = nextAction(item);
                    return (
                      <tr className="register-row" key={item.reference} onClick={() => onOpenEnquiry(item.reference)}>
                        <td data-label="Customer"><span className="reference">{item.reference}</span><strong>{item.name}</strong><small>{item.company || "Private customer"}</small></td>
                        <td data-label="Service"><span className="cell-strong">{item.service}</span></td>
                        <td data-label="Site · preferred date"><span>{item.location}</span><small>{formatDate(item.preferredDate)}</small></td>
                        <td data-label="Status"><StatusLabel value={item.status} /></td>
                        <td data-label="Next action">
                          <div className="next-action"><strong>{action.label}</strong><small>{action.detail}</small></div>
                          <button type="button" className="row-open" aria-label={`Open record ${item.reference} for ${item.name}`} onClick={(event) => { event.stopPropagation(); onOpenEnquiry(item.reference); }}>
                            Open record<Icon name="chevron-right" size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <GradualBlur position="bottom" height="2.25rem" strength={1.1} layers={4} opacity={0.75} autoHide />
          </div>

          <div className="register-mobile-list">
            {filtered.map((item, index) => {
              const action = nextAction(item);
              return (
                <button type="button" className="register-mobile-row stagger-item" style={staggerStyle(index, 18)} key={item.reference} onClick={() => onOpenEnquiry(item.reference)}>
                  <span className="mobile-record-top"><span className="reference">{item.reference}</span><StatusLabel value={item.status} /></span>
                  <strong>{item.name}</strong><small>{item.company || "Private customer"}</small>
                  <span className="mobile-record-work">{item.service} <span aria-hidden="true">·</span> {item.location} <span aria-hidden="true">·</span> {formatDate(item.preferredDate)}</span>
                  <span className="mobile-record-action"><b>Next</b> {action.label} <small>{action.detail}</small></span>
                </button>
              );
            })}
          </div>
        </>
      ) : <EmptyState title="No enquiries match" message="Clear the search or choose another service or status." icon="search" action={<button type="button" className="button button-quiet" onClick={clearFilters}>Clear filters</button>} />}

      <footer className="register-footer">Fictional demo records · An enquiry is not a confirmed booking.</footer>
    </section>
  );
}

export function CommunicationsWorkspace({ enquiries, communications, quotations, jobs, selectedRef, onSelect, onSend, onOpenEnquiry, onOpenQuotation, onOpenJob }: {
  enquiries: Enquiry[];
  communications: Communication[];
  quotations: Quotation[];
  jobs: Job[];
  selectedRef: string;
  onSelect: (reference: string) => void;
  onSend: (reference: string, body: string, direction: MessageDirection) => boolean;
  onOpenEnquiry: (reference: string) => void;
  onOpenQuotation: (reference: string) => void;
  onOpenJob: (reference: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [mobilePane, setMobilePane] = useState<"index" | "thread">("index");
  const latestConversation = [...communications].sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0];
  const activeRef = enquiries.some((item) => item.reference === selectedRef)
    ? selectedRef
    : latestConversation?.enquiryRef ?? enquiries[0]?.reference ?? "";
  const enquiry = enquiries.find((item) => item.reference === activeRef);
  const conversationEnquiries = enquiries.filter((item) => item.reference === activeRef || communications.some((message) => message.enquiryRef === item.reference));
  const [body, setBody] = useState("");
  const [direction, setDirection] = useState<MessageDirection>("outgoing");
  const [templateName, setTemplateName] = useState("");
  const [error, setError] = useState("");
  const thread = useMemo(() => enquiry ? communications.filter((item) => item.enquiryRef === enquiry.reference).sort((a, b) => a.sentAt.localeCompare(b.sentAt)) : [], [communications, enquiry]);
  const quote = enquiry ? quotations.filter((item) => item.enquiryRef === enquiry.reference).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] : undefined;
  const job = enquiry ? jobs.find((item) => item.enquiryRef === enquiry.reference) : undefined;
  const filteredEnquiries = conversationEnquiries.filter((item) => !query.trim() || `${item.name} ${item.company} ${item.reference} ${item.email}`.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    setBody("");
    setTemplateName("");
    setError("");
    setDirection("outgoing");
  }, [activeRef]);

  if (!enquiry) {
    return (
      <section className="page">
        <PageHeader eyebrow="Customer records" title="Communications" description="Saved correspondence for each enquiry, with simulated delivery clearly marked." />
        <EmptyState title="No enquiries available" message="Submit an enquiry before starting a conversation." icon="inbox" />
      </section>
    );
  }

  const applyTemplate = (name: string) => {
    setTemplateName(name);
    const selected = templates.find((item) => item.name === name);
    if (selected) setBody(selected.body(enquiry, quote, job));
    setError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!body.trim()) { setError("Enter a message before saving it."); return; }
    if (onSend(enquiry.reference, body.trim(), direction)) { setBody(""); setTemplateName(""); setError(""); }
    else setError("The message was not saved. Check browser storage and try again.");
  };

  const chooseConversation = (reference: string) => {
    onSelect(reference);
    setMobilePane("thread");
  };
  const latestByEnquiry = new Map(enquiries.map((item) => [item.reference, communications
    .filter((message) => message.enquiryRef === item.reference)
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt))[0]]));

  return (
    <section className="page correspondence-page">
      <PageHeader
        eyebrow="Customer records"
        title="Communications"
        description="Conversation history for every enquiry. Replies are saved locally and delivery is simulated."
        actions={<span className="simulation-stamp"><span aria-hidden="true" />Email delivery simulated</span>}
      />

      <div className="mobile-correspondence-tabs" role="tablist" aria-label="Correspondence panels" onKeyDown={handleTabKeyDown}>
        <button id="conversation-index-tab" type="button" role="tab" aria-controls="conversation-index-panel" aria-selected={mobilePane === "index"} onClick={() => setMobilePane("index")}>Conversation index</button>
        <button id="conversation-thread-tab" type="button" role="tab" aria-controls="conversation-thread-panel" aria-selected={mobilePane === "thread"} onClick={() => setMobilePane("thread")}>Active conversation</button>
      </div>

      <div className={`communication-layout mobile-show-${mobilePane}`}>
        <aside className="conversation-index" id="conversation-index-panel" role="tabpanel" aria-labelledby="conversation-index-tab" tabIndex={0} aria-label="Conversation index">
          <header className="conversation-index-heading"><h2>Conversations</h2><span className="section-count">{conversationEnquiries.length}</span></header>
          <label className="conversation-search">
            <Icon name="search" size={16} />
            <span className="sr-only">Search conversations</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a customer or reference" />
          </label>
          <div className="conversation-list">
            {filteredEnquiries.map((item) => {
              const latest = latestByEnquiry.get(item.reference);
              return (
                <button type="button" key={item.reference} className={`conversation-list-row ${item.reference === enquiry.reference ? "selected" : ""}`.trim()} onClick={() => chooseConversation(item.reference)} aria-current={item.reference === enquiry.reference ? "true" : undefined}>
                  <span className="conversation-row-top"><strong>{item.name}</strong><time>{latest ? formatTimestamp(latest.sentAt) : "New"}</time></span>
                  <span className="conversation-row-company">{item.company || item.reference}</span>
                  <span className="conversation-row-preview">{latest ? `${latest.direction === "incoming" ? "Customer" : "Office"}: ${latest.body}` : "No correspondence recorded"}</span>
                </button>
              );
            })}
            {!filteredEnquiries.length && <EmptyState compact title="No matching conversations" message="Try a different customer name or reference." icon="search" />}
          </div>
        </aside>

        <section className="active-conversation" id="conversation-thread-panel" role="tabpanel" aria-labelledby="conversation-thread-tab" tabIndex={0} aria-label="Active conversation">
          <header className="conversation-heading">
            <div className="conversation-heading-copy"><span className="reference">{enquiry.reference}</span><h2>{enquiry.name}</h2><span>{enquiry.company || "Private customer"} · {enquiry.location}</span></div>
            <div className="conversation-heading-actions">
              <StatusLabel value={enquiry.status} />
              <button type="button" className="text-button" onClick={() => onOpenEnquiry(enquiry.reference)}>Open record<Icon name="chevron-right" size={14} /></button>
            </div>
          </header>

          <details className="conversation-context" id="linked-enquiry-context">
            <summary><span>Enquiry context</span><small>{enquiry.service} · {enquiry.location}</small><Icon name="chevron-down" size={15} /></summary>
            <div className="context-fields">
              <div><span>Status</span><StatusLabel value={enquiry.status} /></div>
              <div><span>Preferred date</span><strong>{formatDate(enquiry.preferredDate)}</strong></div>
              <div><span>Customer email</span><a href={`mailto:${enquiry.email}`}>{enquiry.email}</a></div>
              {quote && <div><span>Latest quotation</span><button type="button" className="table-link" onClick={() => onOpenQuotation(quote.reference)}>{quote.reference}<small>{quote.status} · {formatCurrency(quoteTotal(quote))}</small></button></div>}
              {job && <div><span>Linked job</span><button type="button" className="table-link" onClick={() => onOpenJob(job.reference)}>{job.reference}<small>{job.status}</small></button></div>}
            </div>
            <button type="button" className="context-record-link" onClick={() => onOpenEnquiry(enquiry.reference)}>Open enquiry record <Icon name="arrow" size={14} /></button>
          </details>

          <div className="message-thread" aria-live="polite">
            {thread.length ? thread.map((message) => (
              <article className={`message-entry message-${message.direction}`} key={message.id}>
                <div className="message-meta"><strong>{message.direction === "incoming" ? enquiry.name : "Operations desk"}</strong><span className="message-direction">{message.direction === "incoming" ? "Incoming" : "Outgoing"} · {message.direction === "outgoing" ? "simulated" : "recorded"}</span><time dateTime={message.sentAt}>{formatTimestamp(message.sentAt)}</time></div>
                <p>{message.body}</p>
                <small>To {message.recipient} · {message.direction === "incoming" ? "Customer reply recorded in demo" : "Not delivered by email"}</small>
              </article>
            )) : <div className="conversation-empty"><Icon name="message" size={20} /><strong>No correspondence recorded</strong><span>Use the composer to save a simulated message to this enquiry.</span></div>}
          </div>

          <form className="compose-message" onSubmit={submit}>
            <div className="compose-toolbar">
              <label htmlFor="reply-template">Insert response</label>
              <SelectMenu id="reply-template" ariaLabel="Insert response" value={templateName} onChange={applyTemplate} placeholder="Choose a template" options={[
                { value: "", label: "Choose a template" },
                ...templates.map((item) => ({
                  value: item.name,
                  label: `${item.name}${item.name === "Booking confirmation" && !job ? " · job record required" : ""}`,
                  disabled: item.name === "Booking confirmation" && !job,
                })),
              ]} />
            </div>
            <label className="sr-only" htmlFor="message-body">Message</label>
            <textarea id="message-body" rows={4} value={body} onChange={(event) => { setBody(event.target.value); setError(""); }} placeholder={direction === "incoming" ? "Write a simulated customer reply…" : "Write a customer response…"} />
            {error && <span className="field-error" role="alert">{error}</span>}
            <div className="compose-actions">
              <button type="button" className="button button-quiet" onClick={() => { setDirection((value) => value === "outgoing" ? "incoming" : "outgoing"); setTemplateName(""); setBody(""); }}>
                {direction === "outgoing" ? "Simulate customer reply" : "Switch to office reply"}
              </button>
              <span className="compose-mode"><span aria-hidden="true" />{direction === "incoming" ? "Incoming · simulated" : "Outgoing · simulated"}</span>
              <button type="submit" className="button button-primary">{direction === "incoming" ? "Add customer reply" : "Save simulated email"}</button>
            </div>
            <p className="workflow-disclaimer">Saved to this demo conversation; no email is sent.</p>
          </form>
        </section>
      </div>
    </section>
  );
}

type PendingQuoteAction =
  | { kind: "send" }
  | { kind: "decision"; status: "Accepted" | "Rejected" }
  | { kind: "convert" };

export function QuotationsWorkspace({ enquiries, quotations, jobs, selectedRef, onSelect, onCreateDraft, onSave, onSend, onDecision, onConvert, onOpenJob }: {
  enquiries: Enquiry[];
  quotations: Quotation[];
  jobs: Job[];
  selectedRef: string | null;
  onSelect: (reference: string | null) => void;
  onCreateDraft: (enquiryRef: string) => string | null;
  onSave: (quotation: Quotation) => boolean;
  onSend: (quotation: Quotation) => boolean;
  onDecision: (reference: string, status: "Accepted" | "Rejected") => boolean;
  onConvert: (quotation: Quotation, scheduledDate: string, instructions: string) => boolean;
  onOpenJob: (reference: string) => void;
}) {
  const [newEnquiryRef, setNewEnquiryRef] = useState(enquiries[0]?.reference ?? "");
  const [registerQuery, setRegisterQuery] = useState("");
  const [draft, setDraft] = useState<Quotation | null>(null);
  const [preview, setPreview] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [instructions, setInstructions] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingQuoteAction | null>(null);
  const quotation = quotations.find((item) => item.reference === selectedRef) ?? quotations[0] ?? null;
  const enquiry = quotation ? enquiries.find((item) => item.reference === quotation.enquiryRef) : undefined;
  const linkedJob = quotation ? jobs.find((job) => job.quotationRef === quotation.reference) : undefined;
  const editable = quotation?.status === "Draft";
  const normalizedRegisterQuery = registerQuery.trim().toLowerCase();
  const filteredQuotations = quotations.filter((item) => !normalizedRegisterQuery
    || `${item.reference} ${item.customerName} ${item.company} ${item.enquiryRef} ${item.status}`.toLowerCase().includes(normalizedRegisterQuery));

  useEffect(() => {
    setDraft(quotation ? structuredClone(quotation) : null);
    setPreview(false);
    setScheduledDate(enquiry?.preferredDate ?? "");
    setInstructions("");
    setError("");
    setMessage("");
    setPendingAction(null);
  }, [quotation?.reference]);

  const createDraft = () => {
    if (!newEnquiryRef) return;
    const reference = onCreateDraft(newEnquiryRef);
    if (reference) { onSelect(reference); setMessage("Draft quotation created."); }
    else setError("The quotation could not be created. Check browser storage and try again.");
  };

  const updateLine = (id: string, update: Partial<QuoteLineItem>) => {
    setDraft((current) => current ? { ...current, lineItems: current.lineItems.map((item) => item.id === id ? { ...item, ...update } : item) } : current);
  };

  const validateDraft = (message: string) => {
    if (!draft) return false;
    const invalid = !draft.serviceDescription.trim() || !draft.validUntil || draft.validUntil < offsetDate(0) || !draft.lineItems.length || !Number.isFinite(draft.additionalCharges) || draft.additionalCharges < 0 || draft.lineItems.some((item) => !item.description.trim() || !Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.unitPrice) || item.unitPrice < 0);
    if (invalid) {
      setError(message);
      return false;
    }
    setError("");
    return true;
  };

  const saveDraft = () => {
    if (!draft) return;
    if (!validateDraft("Add a service description and future valid-until date, then check each line description, quantity, and non-negative price.")) return;
    if (onSave({ ...draft, updatedAt: new Date().toISOString() })) { setMessage("Draft saved."); setError(""); }
    else setError("The draft was not saved. Check browser storage and try again.");
  };

  const performSend = () => {
    if (!draft) return false;
    if (!onSend({ ...draft, updatedAt: new Date().toISOString() })) {
      setError("The quotation was not saved or sent. Check browser storage and try again.");
      return false;
    }
    setMessage("Quotation marked Sent. Simulated only; no email was delivered.");
    setError("");
    if (preview) setPreview(false);
    return true;
  };

  const requestSend = () => {
    if (!validateDraft("Add a service description, valid line items, non-negative charges, and a valid-until date before sending.")) return;
    setPendingAction({ kind: "send" });
  };

  const requestDecision = (status: "Accepted" | "Rejected") => {
    if (!quotation) return;
    setPendingAction({ kind: "decision", status });
  };

  const runPendingAction = () => {
    if (!pendingAction || !quotation) { setPendingAction(null); return; }
    if (pendingAction.kind === "send") {
      performSend();
    } else if (pendingAction.kind === "decision") {
      const ok = onDecision(quotation.reference, pendingAction.status);
      if (ok) {
        setMessage(pendingAction.status === "Accepted"
          ? "Accepted status recorded in demo only; no customer response was verified."
          : "Rejected status recorded in demo only; no customer response was verified.");
        setError("");
      } else setError("The status could not be updated.");
    } else {
      if (!scheduledDate) {
        setError("Choose a scheduled date before creating the job.");
      } else if (onConvert(quotation, scheduledDate, instructions)) {
        setMessage("Job created from the accepted quotation.");
        setError("");
      } else setError("A job already exists for this quotation, or the job could not be saved.");
    }
    setPendingAction(null);
  };

  const pendingDescription = pendingAction?.kind === "send"
    ? <>Mark <strong>{quotation?.reference}</strong> as Sent? This saves a simulated outgoing email to the customer. No email is delivered, and availability is not confirmed.</>
    : pendingAction?.kind === "decision"
      ? <>Record <strong>{pendingAction.status}</strong> for <strong>{quotation?.reference}</strong>? This is a demo status only, not a verified customer response, and it does not confirm a crane, operator, or booking.</>
      : <>Create a job from <strong>{quotation?.reference}</strong>{scheduledDate ? <> scheduled for <strong>{formatDate(scheduledDate)}</strong></> : null}? This adds a local job record only; no crane or operator is allocated.</>;

  const pendingTitle = pendingAction?.kind === "send"
    ? "Simulate sending this quotation?"
    : pendingAction?.kind === "decision"
      ? `Record ${pendingAction.status.toLowerCase()} status?`
      : "Create a job from this quotation?";

  const pendingLabel = pendingAction?.kind === "send"
    ? "Simulate send"
    : pendingAction?.kind === "decision"
      ? `Record ${pendingAction.status.toLowerCase()}`
      : "Create job";

  const confirmDialog = (
    <ConfirmDialog
      open={Boolean(pendingAction)}
      title={pendingTitle}
      description={pendingDescription}
      confirmLabel={pendingLabel}
      cancelLabel="Cancel"
      onConfirm={runPendingAction}
      onCancel={() => setPendingAction(null)}
    />
  );

  if (preview && quotation && draft && enquiry) {
    return (
      <>
        <section className="page workflow-page">
          <PageHeader
            eyebrow="Quotation preview"
            title="Document preview"
            description="Review the customer-facing document before saving or simulated sending."
            actions={<button type="button" className="button button-quiet" onClick={() => setPreview(false)}>Back to quotation</button>}
          />
          <QuotationPreview quotation={draft} enquiry={enquiry} />
          <div className="preview-actions">
            <button type="button" className="button button-quiet" onClick={() => setPreview(false)}>Return to editor</button>
            {editable && <button type="button" className="button button-primary" onClick={requestSend}>Simulate sending quotation</button>}
          </div>
        </section>
        {confirmDialog}
      </>
    );
  }

  return (
    <>
      <section className="page quote-workshop">
        <PageHeader
          eyebrow="Commercial"
          title="Quotations"
          description="Draft, review and simulate sending demo pricing. A quotation never creates a booking."
        />

        <div className="quote-workspace">
          <aside className="quote-register-pane" aria-label="Quotation register">
            <div className="quote-register-create">
              <label htmlFor="new-quote-enquiry">Start from an enquiry</label>
              <SelectMenu id="new-quote-enquiry" ariaLabel="Start from an enquiry" value={newEnquiryRef} onChange={setNewEnquiryRef} placeholder="No enquiries" options={enquiries.map((item) => ({ value: item.reference, label: `${item.reference} · ${item.name}` }))} />
              <button type="button" className="button button-dark" onClick={createDraft} disabled={!enquiries.length}><Icon name="plus" size={15} />Create draft</button>
            </div>
            <label className="search-field quote-register-search">
              <Icon name="search" size={15} />
              <span className="sr-only">Search quotations</span>
              <input value={registerQuery} onChange={(event) => setRegisterQuery(event.target.value)} placeholder="Find a quotation" />
            </label>
            <div className="quote-register-list">
              {filteredQuotations.map((item) => (
                <button type="button" key={item.reference} className={`quote-list-row ${item.reference === quotation?.reference ? "selected" : ""}`.trim()} onClick={() => onSelect(item.reference)} aria-current={item.reference === quotation?.reference ? "true" : undefined}>
                  <span className="quote-register-row-top"><span className="reference">{item.reference}</span><StatusLabel value={item.status} compact /></span>
                  <strong>{item.customerName}</strong><small>{item.enquiryRef} · {formatCurrency(quoteTotal(item))}</small>
                </button>
              ))}
              {!quotations.length && <EmptyState title="No quotations yet" message="Choose an enquiry to prepare a draft." icon="quote" />}
              {!!quotations.length && !filteredQuotations.length && <EmptyState compact title="No quotations match" message="Try a reference, customer or status." icon="search" action={<button type="button" className="button button-quiet compact-button" onClick={() => setRegisterQuery("")}>Clear search</button>} />}
            </div>
          </aside>

          {quotation && draft && enquiry ? (
            <section className="quote-edit-sheet" aria-label="Quotation editor">
              <header className="quote-record-heading">
                <div><span className="reference">{quotation.reference}</span><h2>{quotation.customerName}</h2><span>{quotation.company || "Private customer"} · {quotation.enquiryRef}</span></div>
                <StatusLabel value={quotation.status} />
              </header>
              <p className="quote-notice"><Icon name="alert" size={15} /><span><strong>Illustrative demo pricing.</strong> Not a crane-hire estimate. A quote does not create a booking.</span></p>

              <label className="workflow-field"><span>Service description</span><textarea rows={2} value={draft.serviceDescription} disabled={!editable} onChange={(event) => setDraft({ ...draft, serviceDescription: event.target.value })} /></label>

              <div className="line-items-heading"><strong>Price schedule</strong><span>GBP · values recalculate as you edit</span></div>
              <div className="quote-lines">
                <div className="quote-line-head"><span>Description</span><span>Qty</span><span>Unit price</span><span>Line total</span><span /></div>
                {draft.lineItems.map((line) => (
                  <div className="quote-line" key={line.id}>
                    <input aria-label="Line item description" value={line.description} disabled={!editable} onChange={(event) => updateLine(line.id, { description: event.target.value })} />
                    <input aria-label="Quantity" type="number" min="0.01" step="0.01" value={line.quantity} disabled={!editable} onChange={(event) => updateLine(line.id, { quantity: Number(event.target.value) })} />
                    <input aria-label="Unit price" type="number" min="0" step="0.01" value={line.unitPrice} disabled={!editable} onChange={(event) => updateLine(line.id, { unitPrice: Number(event.target.value) })} />
                    <strong>{formatCurrency(lineTotal(line))}</strong>
                    {editable ? <button type="button" className="line-remove" aria-label="Remove line item" onClick={() => setDraft({ ...draft, lineItems: draft.lineItems.filter((item) => item.id !== line.id) })}>Remove</button> : <span />}
                  </div>
                ))}
                {editable && <button type="button" className="text-button add-line" onClick={() => setDraft({ ...draft, lineItems: [...draft.lineItems, { id: crypto.randomUUID(), description: "", quantity: 1, unitPrice: 0 }] })}><Icon name="plus" size={14} />Add line item</button>}
              </div>

              <div className="quote-totals">
                <label className="workflow-field"><span>Additional charges (£, optional)</span><input type="number" min="0" step="0.01" value={draft.additionalCharges} disabled={!editable} onChange={(event) => setDraft({ ...draft, additionalCharges: Number(event.target.value) })} /></label>
                <div><span>Subtotal</span><strong>{formatCurrency(draft.lineItems.reduce((sum, item) => sum + lineTotal(item), 0))}</strong></div>
                <div className="quote-total">
                  <span>Total</span>
                  <strong className="quote-total-value">
                    <span aria-hidden="true">£<NumberTicker value={quoteTotal(draft)} decimalPlaces={2} animateOnView={false} /></span>
                    <span className="sr-only">{formatCurrency(quoteTotal(draft))}</span>
                  </strong>
                </div>
              </div>

              <label className="workflow-field quote-validity-field"><span>Valid until</span><input type="date" min={offsetDate(0)} value={draft.validUntil} disabled={!editable} onChange={(event) => setDraft({ ...draft, validUntil: event.target.value })} /></label>

              <details className="quote-extra-fields">
                <summary>Terms and internal notes</summary>
                <label className="workflow-field"><span>Terms and conditions</span><textarea rows={3} value={draft.terms} disabled={!editable} onChange={(event) => setDraft({ ...draft, terms: event.target.value })} /></label>
                <label className="workflow-field"><span>Internal notes · office only</span><textarea rows={2} value={draft.internalNotes} disabled={!editable} onChange={(event) => setDraft({ ...draft, internalNotes: event.target.value })} placeholder="Internal notes" /></label>
              </details>

              {error && <p className="workflow-error" role="alert">{error}</p>}
              {message && <p className="workflow-success" role="status">{message}</p>}

              <div className="quote-action-bar">
                {editable && <><button type="button" className="button button-quiet" onClick={saveDraft}>Save draft</button><button type="button" className="button button-primary" onClick={requestSend}>Simulate sending</button></>}
                <button type="button" className="button button-quiet" onClick={() => setPreview(true)}>Preview document</button>
                {quotation.status === "Sent" && (
                  <details className="quote-decision-tools">
                    <summary>Record demo decision</summary>
                    <p>Not a verified customer response.</p>
                    <div>
                      <button type="button" className="button button-primary" onClick={() => requestDecision("Accepted")}>Mark accepted</button>
                      <button type="button" className="button button-quiet" onClick={() => requestDecision("Rejected")}>Mark rejected</button>
                    </div>
                  </details>
                )}
                {quotation.status === "Accepted" && (linkedJob
                  ? <button type="button" className="button button-quiet" onClick={() => onOpenJob(linkedJob.reference)}>Open linked job · {linkedJob.reference}</button>
                  : (
                    <details className="convert-job">
                      <summary>Convert accepted quotation to a job</summary>
                      <label className="workflow-field"><span>Scheduled date</span><input type="date" min={offsetDate(0)} value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} /></label>
                      <label className="workflow-field"><span>Internal instructions</span><textarea rows={2} value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Optional instructions for the office team" /></label>
                      <button type="button" className="button button-primary" disabled={!scheduledDate} onClick={() => setPendingAction({ kind: "convert" })}>Create job</button>
                    </details>
                  ))}
              </div>

              {quotation.status !== "Draft" && <p className="workflow-disclaimer">Only draft quotations can be edited. Sending is simulated; accepted and rejected are demo statuses, not verified customer responses. Job conversion remains explicit.</p>}
            </section>
          ) : <div className="quote-empty-state"><EmptyState title="Select a quotation" message="Choose a document or create a draft from an enquiry." icon="quote" /></div>}
        </div>
      </section>
      {confirmDialog}
    </>
  );
}

function QuotationPreview({ quotation, enquiry }: { quotation: Quotation; enquiry: Enquiry }) {
  return (
    <article className="quotation-document">
      <header className="document-header"><div><strong>CraneHire <span>DESK</span></strong><small>Fictional operations demo</small></div><div className="document-reference"><span>Quotation</span><strong>{quotation.reference}</strong><small>Valid until {formatDate(quotation.validUntil)}</small></div></header>
      <div className="document-customer"><span>Prepared for</span><strong>{quotation.customerName}</strong><span>{quotation.company || "Private customer"}</span><span>{enquiry.email}</span><span>{enquiry.location}</span></div>
      <h2>{quotation.serviceDescription || "Service quotation"}</h2>
      <table className="document-lines"><thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Total</th></tr></thead><tbody>
        {quotation.lineItems.map((item) => <tr key={item.id}><td>{item.description}</td><td>{item.quantity}</td><td>{formatCurrency(item.unitPrice)}</td><td>{formatCurrency(lineTotal(item))}</td></tr>)}
        {quotation.additionalCharges > 0 && <tr><td>Additional charges</td><td>1</td><td>{formatCurrency(quotation.additionalCharges)}</td><td>{formatCurrency(quotation.additionalCharges)}</td></tr>}
      </tbody></table>
      <div className="document-total"><span>Total (GBP)</span><strong>{formatCurrency(quoteTotal(quotation))}</strong></div>
      <div className="document-terms"><strong>Terms and conditions</strong><p>{quotation.terms}</p></div>
      <p className="document-warning">Fictional demo pricing for demonstration only. This document is not a crane-hire estimate and does not confirm a booking, crane, or operator.</p>
    </article>
  );
}

export function FollowUpsWorkspace({ enquiries, followUps, onCreate, onToggle, onOpenEnquiry }: {
  enquiries: Enquiry[];
  followUps: FollowUp[];
  onCreate: (enquiryRef: string, description: string, dueDate: string) => boolean;
  onToggle: (id: string) => void;
  onOpenEnquiry: (reference: string) => void;
}) {
  const [enquiryRef, setEnquiryRef] = useState(enquiries[0]?.reference ?? "");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(offsetDate(0));
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const today = offsetDate(0);
  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = (item: FollowUp) => {
    if (!normalizedQuery) return true;
    const linked = enquiries.find((record) => record.reference === item.enquiryRef);
    return `${item.description} ${item.enquiryRef} ${linked?.name ?? ""} ${linked?.company ?? ""}`.toLowerCase().includes(normalizedQuery);
  };
  const pendingAll = followUps.filter((item) => item.status === "Pending").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const pending = pendingAll.filter(matchesQuery);
  const overdue = pending.filter((item) => item.dueDate < today);
  const dueToday = pending.filter((item) => item.dueDate === today);
  const upcoming = pending.filter((item) => item.dueDate > today);
  const completedAll = followUps.filter((item) => item.status === "Completed").sort((a, b) => (b.completedAt ?? b.dueDate).localeCompare(a.completedAt ?? a.dueDate));
  const completed = completedAll.filter(matchesQuery);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!description.trim() || !dueDate) { setError("Enter a task and due date."); return; }
    if (onCreate(enquiryRef, description.trim(), dueDate)) { setDescription(""); setDueDate(today); setError(""); }
    else setError("The follow-up was not saved. Check browser storage and try again.");
  };
  const renderTask = (item: FollowUp) => {
    const linked = enquiries.find((record) => record.reference === item.enquiryRef);
    const isOverdue = item.status === "Pending" && item.dueDate < today;
    return (
      <article className={`followup-task ${isOverdue ? "task-overdue" : ""}`.trim()} key={item.id}>
        <div className={`task-due-marker ${isOverdue ? "is-overdue" : item.dueDate === today ? "is-today" : ""}`.trim()}>
          <span>{isOverdue ? "Past due" : item.dueDate === today ? "Due today" : "Scheduled"}</span>
          <strong>{formatDate(item.dueDate)}</strong>
        </div>
        <div className="task-main">
          <h3>{item.description}</h3>
          <span>{linked ? <button type="button" className="table-link" onClick={() => onOpenEnquiry(linked.reference)}>{linked.name} · {linked.company || "Private customer"}</button> : `Enquiry unavailable · ${item.enquiryRef}`}</span>
          <small className="reference">{item.enquiryRef}</small>
        </div>
        <div className="task-action">
          {item.status === "Pending"
            ? <CompletionButton compact label="Mark complete" doneLabel="Completed" onComplete={() => onToggle(item.id)} />
            : <span className="task-completed"><Icon name="check" size={15} />Completed {item.completedAt ? formatDate(item.completedAt) : ""}</span>}
        </div>
      </article>
    );
  };

  return (
    <section className="page followup-workspace">
      <PageHeader
        eyebrow="Queue"
        title="Follow-ups"
        description="Customer actions grouped by due state. Completing a task updates the linked enquiry timeline."
      />

      <div className="followup-toolbar">
        <label className="search-field">
          <Icon name="search" size={16} />
          <span className="sr-only">Search follow-ups</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a task, customer or enquiry" />
        </label>
        <AppleSwitch
          id="show-completed-followups"
          checked={showCompleted}
          onChange={setShowCompleted}
          label="Show completed"
          description={`${completedAll.length} archived`}
        />
      </div>

      <details className="followup-add">
        <summary><span>Add a follow-up</span><small>Record the next customer action</small></summary>
        <form className="followup-create" onSubmit={submit}>
          <label className="workflow-field"><span>Linked enquiry</span><SelectMenu ariaLabel="Linked enquiry" value={enquiryRef} onChange={setEnquiryRef} placeholder="No enquiries" options={enquiries.map((item) => ({ value: item.reference, label: `${item.reference} · ${item.name}` }))} /></label>
          <label className="workflow-field"><span>Action required</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Confirm site access with customer" required /></label>
          <label className="workflow-field"><span>Due date</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} required /></label>
          <button className="button button-primary" type="submit" disabled={!enquiries.length}>Add to queue</button>
          {error && <p className="workflow-error" role="alert">{error}</p>}
        </form>
      </details>

      <div className="followup-queue">
        {overdue.length > 0 && <section className="followup-group followup-overdue"><header><h2>Overdue</h2><strong>{overdue.length}</strong><span>Needs attention</span></header>{overdue.map(renderTask)}</section>}
        {dueToday.length > 0 && <section className="followup-group followup-today"><header><h2>Due today</h2><strong>{dueToday.length}</strong><span>Close before end of day</span></header>{dueToday.map(renderTask)}</section>}
        {upcoming.length > 0 && <section className="followup-group"><header><h2>Upcoming</h2><strong>{upcoming.length}</strong><span>Scheduled customer actions</span></header>{upcoming.map(renderTask)}</section>}
        {!pending.length && (normalizedQuery
          ? <EmptyState title="No follow-ups match" message="Try another task, customer or enquiry reference." icon="search" action={<button type="button" className="button button-quiet" onClick={() => setQuery("")}>Clear search</button>} />
          : <EmptyState title="Queue clear" message="There are no open follow-ups. Add a task when a customer action is needed." icon="check" />)}
        {showCompleted && (
          <section className="followup-group followup-completed-group">
            <header><h2>Completed</h2><strong>{completed.length}</strong><span>Archived customer actions</span></header>
            {completed.length ? completed.map(renderTask) : <p className="brief-empty">No completed tasks match this view.</p>}
          </section>
        )}
      </div>
    </section>
  );
}

export function JobsWorkspace({ enquiries, quotations, jobs, selectedRef, onSelect, onStatusChange, onOpenEnquiry, onOpenQuotation }: {
  enquiries: Enquiry[];
  quotations: Quotation[];
  jobs: Job[];
  selectedRef: string | null;
  onSelect: (reference: string | null) => void;
  onStatusChange: (reference: string, status: JobStatus) => void;
  onOpenEnquiry: (reference: string) => void;
  onOpenQuotation: (reference: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All statuses");
  const [mobilePane, setMobilePane] = useState<"register" | "traveller">(selectedRef ? "traveller" : "register");
  const filtered = jobs.filter((job) => (filter === "All statuses" || job.status === filter) && (!query || `${job.reference} ${job.customerName} ${job.company} ${job.enquiryRef} ${job.location} ${job.service}`.toLowerCase().includes(query.toLowerCase())));
  const selected = filtered.find((item) => item.reference === selectedRef) ?? filtered.find((item) => item.status === "Booked" || item.status === "In Progress") ?? filtered[0] ?? null;
  const scheduled = filtered.filter((job) => job.status === "Booked" || job.status === "In Progress").sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  const closed = filtered.filter((job) => job.status === "Completed" || job.status === "Cancelled").sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
  const selectJob = (reference: string) => { onSelect(reference); setMobilePane("traveller"); };

  return (
    <section className={`page jobbook-workspace mobile-job-${mobilePane}`}>
      <PageHeader
        eyebrow="Delivery"
        title="Jobs"
        description="Created only from accepted demo quotations. Status changes update the linked enquiry timeline."
      />

      <div className="mobile-job-tabs" role="tablist" aria-label="Job book panels" onKeyDown={handleTabKeyDown}>
        <button id="job-register-tab" type="button" role="tab" aria-controls="job-register-panel" aria-selected={mobilePane === "register"} onClick={() => setMobilePane("register")}>Job register</button>
        <button id="job-traveller-tab" type="button" role="tab" aria-controls="job-traveller-panel" aria-selected={mobilePane === "traveller"} disabled={!selected} onClick={() => setMobilePane("traveller")}>Job traveller</button>
      </div>

      <div className="jobbook-layout">
        <aside className="job-register" id="job-register-panel" role="tabpanel" aria-labelledby="job-register-tab" tabIndex={0} aria-label="Job register">
          <div className="job-register-heading"><h2>Job register</h2><span className="section-count">{filtered.length}</span></div>
          <div className="job-register-tools">
            <label className="search-field"><Icon name="search" size={16} /><span className="sr-only">Search jobs</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Customer, site or reference" /></label>
            <label className="sr-only" htmlFor="job-status-filter">Filter jobs by status</label>
            <SelectMenu id="job-status-filter" ariaLabel="Filter jobs by status" className="select-menu-compact" value={filter} onChange={setFilter} options={[{ value: "All statuses", label: "All statuses" }, ...(["Booked", "In Progress", "Completed", "Cancelled"] as JobStatus[]).map((status) => ({ value: status, label: status }))]} />
          </div>
          {scheduled.length > 0 && <section className="job-register-group"><h3>Scheduled</h3>{scheduled.map((job) => <button type="button" key={job.reference} className={`job-register-row ${job.reference === selected?.reference ? "selected" : ""}`.trim()} onClick={() => selectJob(job.reference)} aria-current={job.reference === selected?.reference ? "true" : undefined}>
            <time dateTime={job.scheduledDate}><strong>{new Date(`${job.scheduledDate}T12:00:00`).getDate()}</strong><small>{new Date(`${job.scheduledDate}T12:00:00`).toLocaleDateString("en-GB", { month: "short" })}</small></time>
            <span className="job-register-copy"><span className="reference">{job.reference}</span><strong>{job.customerName}</strong><small>{job.service} · {job.location}</small></span><StatusLabel value={job.status} compact />
          </button>)}</section>}
          {closed.length > 0 && <section className="job-register-group job-closed-group"><h3>Closed</h3>{closed.map((job) => <button type="button" key={job.reference} className={`job-register-row ${job.reference === selected?.reference ? "selected" : ""}`.trim()} onClick={() => selectJob(job.reference)} aria-current={job.reference === selected?.reference ? "true" : undefined}>
            <time dateTime={job.scheduledDate}><strong>{new Date(`${job.scheduledDate}T12:00:00`).getDate()}</strong><small>{new Date(`${job.scheduledDate}T12:00:00`).toLocaleDateString("en-GB", { month: "short" })}</small></time>
            <span className="job-register-copy"><span className="reference">{job.reference}</span><strong>{job.customerName}</strong><small>{job.service} · {job.location}</small></span><StatusLabel value={job.status} compact />
          </button>)}</section>}
          {!filtered.length && <EmptyState title="No jobs found" message={jobs.length ? "Adjust the search or status filter." : "Create a job from an accepted quotation."} icon="briefcase" />}
        </aside>

        {selected
          ? <JobDetails job={selected} quotation={quotations.find((item) => item.reference === selected.quotationRef)} enquiry={enquiries.find((item) => item.reference === selected.enquiryRef)} onStatusChange={onStatusChange} onOpenEnquiry={onOpenEnquiry} onOpenQuotation={onOpenQuotation} />
          : <div className="job-empty-state"><EmptyState title="No job selected" message="Choose a job from the register." icon="briefcase" /></div>}
      </div>
    </section>
  );
}

export function OverviewWorkspace({ workspace, onOpenEnquiry, onOpenJob, onOpenQuotation }: {
  workspace: WorkspaceData;
  onOpenEnquiry: (reference: string) => void;
  onOpenJob: (reference: string) => void;
  onOpenQuotation: (reference: string) => void;
}) {
  const today = offsetDate(0);
  const overdue = workspace.followUps.filter((item) => item.status === "Pending" && item.dueDate < today).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const dueToday = workspace.followUps.filter((item) => item.status === "Pending" && item.dueDate === today);
  const sideFollowUps = workspace.followUps.filter((item) => item.status === "Pending" && item.dueDate >= today).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const upcomingJobs = workspace.jobs.filter((job) => job.status === "Booked" || job.status === "In Progress").sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  const pendingFollowUpRefs = new Set(workspace.followUps.filter((item) => item.status === "Pending").map((item) => item.enquiryRef));
  const newEnquiries = workspace.enquiries.filter((item) => item.status === "New").sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const reviewEnquiries = workspace.enquiries.filter((item) => item.status === "Under Review" && !pendingFollowUpRefs.has(item.reference)).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const sentQuotes = workspace.quotations.filter((item) => item.status === "Sent").sort((a, b) => (a.sentAt ?? a.updatedAt).localeCompare(b.sentAt ?? b.updatedAt));
  const openEnquiry = (reference: string) => onOpenEnquiry(reference);
  const attentionItems = [
    ...overdue.map((item) => ({ id: item.id, kind: "Overdue follow-up", date: item.dueDate, headline: item.description, reference: item.enquiryRef, customer: workspace.enquiries.find((record) => record.reference === item.enquiryRef)?.name ?? item.enquiryRef, action: () => openEnquiry(item.enquiryRef) })),
    ...sentQuotes.map((item) => ({ id: item.reference, kind: "Customer decision", date: item.sentAt ?? item.updatedAt, headline: item.customerName, reference: item.reference, customer: `Quotation ${item.reference} · ${formatCurrency(quoteTotal(item))}`, action: () => onOpenQuotation(item.reference) })),
    ...newEnquiries.map((item) => ({ id: item.reference, kind: "New enquiry", date: item.submittedAt, headline: item.name, reference: item.reference, customer: `${item.service} · ${item.location}`, action: () => openEnquiry(item.reference) })),
    ...reviewEnquiries.map((item) => ({ id: item.reference, kind: "Under review", date: item.submittedAt, headline: item.name, reference: item.reference, customer: `${item.service} · ${item.location}`, action: () => openEnquiry(item.reference) })),
  ];
  const openEnquiries = workspace.enquiries.filter((item) => item.status === "New" || item.status === "Under Review" || item.status === "Quoted").length;
  const eventTitle = (event: ActivityEvent) => {
    if (event.type === "status_changed") return `Enquiry status · ${event.previousStatus ?? ""} → ${event.status ?? ""}`;
    if (event.type === "note_added") return "Internal note added";
    if (event.type === "message_sent") return "Simulated customer email saved";
    if (event.type === "message_received") return "Customer reply recorded";
    if (event.type === "quotation_created") return `Quotation ${event.relatedReference ?? ""} created`;
    if (event.type === "quotation_sent") return `Quotation ${event.relatedReference ?? ""} sent · simulated`;
    if (event.type === "quotation_accepted") return `Quotation ${event.relatedReference ?? ""} status set to Accepted · demo`;
    if (event.type === "quotation_rejected") return `Quotation ${event.relatedReference ?? ""} status set to Rejected · demo`;
    if (event.type === "quotation_updated") return `Quotation ${event.relatedReference ?? ""} draft saved`;
    if (event.type === "job_created") return `Job ${event.relatedReference ?? ""} created`;
    if (event.type === "job_status_changed") return `Job ${event.relatedReference ?? ""} status updated`;
    if (event.type === "followup_created") return "Follow-up added";
    if (event.type === "followup_completed") return "Follow-up completed";
    if (event.type === "received") return "Enquiry received";
    if (event.type === "reference_generated") return "Enquiry reference generated";
    if (event.type === "office_notification") return "Office notification simulated";
    return "Enquiry saved";
  };
  type FeedItem = { id: string; occurredAt: string; title: string; customer: string; reference: string; target: "enquiry" | "quotation" | "job" };
  const feed: FeedItem[] = [];
  for (const enquiry of workspace.enquiries) {
    const events = enquiry.activity ?? [];
    events.forEach((event) => feed.push({ id: event.id, occurredAt: event.occurredAt, title: eventTitle(event), customer: enquiry.name, reference: event.relatedReference ?? enquiry.reference, target: event.type.startsWith("quotation_") ? "quotation" : event.type.startsWith("job_") ? "job" : "enquiry" }));
    if (!events.some((event) => event.type === "received")) feed.push({ id: `received-${enquiry.reference}`, occurredAt: enquiry.submittedAt, title: "Enquiry received", customer: enquiry.name, reference: enquiry.reference, target: "enquiry" });
    workspace.communications.filter((item) => item.enquiryRef === enquiry.reference).forEach((message) => {
      const eventType = message.direction === "incoming" ? "message_received" : "message_sent";
      if (!events.some((event) => event.type === eventType && event.occurredAt === message.sentAt)) feed.push({ id: message.id, occurredAt: message.sentAt, title: message.direction === "incoming" ? "Customer reply recorded" : "Simulated customer email saved", customer: enquiry.name, reference: enquiry.reference, target: "enquiry" });
    });
    workspace.followUps.filter((item) => item.enquiryRef === enquiry.reference).forEach((item) => {
      if (!events.some((event) => event.type === "followup_created" && event.occurredAt === item.createdAt)) feed.push({ id: `followup-${item.id}`, occurredAt: item.createdAt, title: "Follow-up added", customer: enquiry.name, reference: enquiry.reference, target: "enquiry" });
      if (item.completedAt && !events.some((event) => event.type === "followup_completed" && event.occurredAt === item.completedAt)) feed.push({ id: `completed-${item.id}`, occurredAt: item.completedAt, title: "Follow-up completed", customer: enquiry.name, reference: enquiry.reference, target: "enquiry" });
    });
    workspace.quotations.filter((item) => item.enquiryRef === enquiry.reference && !events.some((event) => event.type.startsWith("quotation_") && event.relatedReference === item.reference)).forEach((item) => feed.push({
      id: `quote-${item.reference}`,
      occurredAt: item.status === "Sent" ? item.sentAt ?? item.updatedAt : item.updatedAt,
      title: item.status === "Accepted" || item.status === "Rejected" ? `Quotation status · ${item.status} (demo)` : `Quotation ${item.status.toLowerCase()}`,
      customer: enquiry.name,
      reference: item.reference,
      target: "quotation",
    }));
    workspace.jobs.filter((item) => item.enquiryRef === enquiry.reference && !events.some((event) => event.type === "job_created" && event.relatedReference === item.reference)).forEach((item) => feed.push({ id: `job-${item.reference}`, occurredAt: item.createdAt, title: `Job ${item.reference} created`, customer: enquiry.name, reference: item.reference, target: "job" }));
  }
  const recent = feed.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).slice(0, 5);

  return (
    <section className="page operational-briefing">
      <PageHeader
        eyebrow="Operations brief"
        title="Overview"
        description="A quiet view of what needs a decision, what is scheduled, and what changed recently."
        meta={<span className="briefing-pulse">{attentionItems.length} action items <span aria-hidden="true">·</span> {dueToday.length} due today</span>}
      />

      <div className="kpi-strip">
        <article className="kpi">
          <span className="kpi-label">Open enquiries
            <AnimatedTooltip label="New, Under Review and Quoted enquiries still needing an office decision.">
              <button type="button" className="kpi-info" aria-label="What counts as an open enquiry"><Icon name="info" size={12} /></button>
            </AnimatedTooltip>
          </span>
          <strong className="kpi-value"><NumberTicker value={openEnquiries} aria-hidden="true" /><span className="sr-only">{openEnquiries} open enquiries</span></strong>
          <span className="kpi-note">{newEnquiries.length} new · {reviewEnquiries.length} under review</span>
        </article>
        <article className="kpi">
          <span className="kpi-label">Awaiting decision
            <AnimatedTooltip label="Quotations marked Sent in this demo. No customer response is verified.">
              <button type="button" className="kpi-info" aria-label="What counts as awaiting a decision"><Icon name="info" size={12} /></button>
            </AnimatedTooltip>
          </span>
          <strong className="kpi-value"><NumberTicker value={sentQuotes.length} aria-hidden="true" /><span className="sr-only">{sentQuotes.length} quotations awaiting a decision</span></strong>
          <span className="kpi-note">Sent quotations · demo status</span>
        </article>
        <article className="kpi">
          <span className="kpi-label">Follow-ups due
            <AnimatedTooltip label="Pending follow-ups due today or already overdue.">
              <button type="button" className="kpi-info" aria-label="What counts as a follow-up due"><Icon name="info" size={12} /></button>
            </AnimatedTooltip>
          </span>
          <strong className="kpi-value"><NumberTicker value={overdue.length + dueToday.length} aria-hidden="true" /><span className="sr-only">{overdue.length + dueToday.length} follow-ups due</span></strong>
          <span className="kpi-note">{overdue.length} overdue · {dueToday.length} today</span>
        </article>
        <article className="kpi">
          <span className="kpi-label">Active jobs
            <AnimatedTooltip label="Booked or In Progress jobs created from accepted demo quotations.">
              <button type="button" className="kpi-info" aria-label="What counts as an active job"><Icon name="info" size={12} /></button>
            </AnimatedTooltip>
          </span>
          <strong className="kpi-value"><NumberTicker value={upcomingJobs.length} aria-hidden="true" /><span className="sr-only">{upcomingJobs.length} active jobs</span></strong>
          <span className="kpi-note">{upcomingJobs[0] ? `Next ${formatDate(upcomingJobs[0].scheduledDate)}` : "Nothing scheduled"}</span>
        </article>
      </div>

      <div className="briefing-layout">
        <section className="attention-queue" aria-labelledby="attention-title">
          <header className="brief-section-heading"><div><h2 id="attention-title">Needs attention</h2><p>Ranked by urgency and customer impact.</p></div><span className="section-count">{attentionItems.length} items</span></header>
          {attentionItems.length ? (
            <ol className="attention-list">
              {attentionItems.map((item, index) => (
                <li key={`${item.kind}-${item.id}`} className="stagger-item" style={staggerStyle(index, 26)}>
                  <button type="button" onClick={item.action}>
                    <span className="attention-index">{String(index + 1).padStart(2, "0")}</span>
                    <span className="attention-copy"><span className={`attention-kind kind-${item.kind.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{item.kind}</span><strong>{item.headline}</strong><small>{item.customer}</small></span>
                    <span className="attention-reference reference">{item.reference}</span>
                    <span className="attention-date">{item.kind === "Overdue follow-up" ? `Due ${formatDate(item.date)}` : item.kind === "New enquiry" || item.kind === "Under review" ? `Received ${formatDate(item.date)}` : "Sent · simulated"}</span>
                    <span className="attention-arrow" aria-hidden="true"><Icon name="chevron-right" size={16} /></span>
                  </button>
                </li>
              ))}
            </ol>
          ) : <EmptyState title="No urgent actions" message="New requests, customer decisions and overdue follow-ups appear here." icon="check" />}
        </section>

        <aside className="briefing-side">
          <section className="briefing-side-section">
            <header className="brief-section-heading"><div><h2>Follow-ups</h2></div><span className="section-count">{sideFollowUps.length} scheduled</span></header>
            {sideFollowUps.length ? <ul className="brief-followup-list">{sideFollowUps.slice(0, 3).map((item) => {
              const enquiry = workspace.enquiries.find((record) => record.reference === item.enquiryRef);
              return <li key={item.id}><button type="button" onClick={() => openEnquiry(item.enquiryRef)}><span>{item.dueDate === today ? "Today" : formatDate(item.dueDate)}</span><strong>{item.description}</strong><small>{enquiry?.name ?? item.enquiryRef}</small></button></li>;
            })}</ul> : <p className="brief-empty">No follow-ups due today.</p>}
          </section>

          <section className="briefing-side-section">
            <header className="brief-section-heading"><div><h2>Recent activity</h2></div><span className="section-count">Latest three</span></header>
            {recent.length ? <ul className="brief-activity-list">{recent.slice(0, 3).map((item) => <li key={item.id}><button type="button" onClick={() => item.target === "job" ? onOpenJob(item.reference) : item.target === "quotation" ? onOpenQuotation(item.reference) : onOpenEnquiry(item.reference)}><time dateTime={item.occurredAt}>{formatTimestamp(item.occurredAt)}</time><strong>{item.title}</strong><span>{item.customer} · <span className="reference">{item.reference}</span></span></button></li>)}</ul> : <EmptyState compact title="No activity recorded" message="Changes made in this workspace will be listed here." icon="clock" />}
          </section>

          <section className="briefing-side-section">
            <header className="brief-section-heading"><div><h2>Upcoming jobs</h2></div><span className="section-count">{upcomingJobs.length} active</span></header>
            {upcomingJobs.length ? <ul className="brief-job-list">{upcomingJobs.slice(0, 3).map((job) => <li key={job.reference}><button type="button" onClick={() => onOpenJob(job.reference)}><time dateTime={job.scheduledDate}>{formatDate(job.scheduledDate)}</time><strong>{job.customerName} · {job.service}</strong><small>{job.reference} · {job.location}</small></button></li>)}</ul> : <p className="brief-empty">No booked jobs in the schedule.</p>}
          </section>
        </aside>
      </div>
      <p className="briefing-footnote">Fictional demo records · Customer messages and quotations are simulated.</p>
    </section>
  );
}

function JobDetails({ job, quotation, enquiry, onStatusChange, onOpenEnquiry, onOpenQuotation }: {
  job: Job;
  quotation?: Quotation;
  enquiry?: Enquiry;
  onStatusChange: (reference: string, status: JobStatus) => void;
  onOpenEnquiry: (reference: string) => void;
  onOpenQuotation: (reference: string) => void;
}) {
  const scheduled = new Date(`${job.scheduledDate}T12:00:00`);
  return (
    <section className="job-traveller" aria-label="Job traveller">
      <header className="traveller-heading">
        <div><span className="reference">{job.reference}</span><h2>{job.customerName}</h2><span>{job.company || "Private customer"} · {job.service}</span></div>
        <label className="job-status-control"><span>Operational stage</span><SelectMenu ariaLabel="Operational stage" className="select-menu-status" value={job.status} onChange={(status) => onStatusChange(job.reference, status)} options={(["Booked", "In Progress", "Completed", "Cancelled"] as JobStatus[]).map((status) => ({ value: status, label: status }))} /></label>
      </header>
      {job.status === "Cancelled" ? (
        <p className="job-cancelled-note"><Icon name="alert" size={15} />This job is cancelled. The linked enquiry keeps its own status.</p>
      ) : (
        <ol className="job-progress" aria-label="Job progress">
          {(["Booked", "In Progress", "Completed"] as JobStatus[]).map((stage, index) => {
            const currentIndex = ["Booked", "In Progress", "Completed"].indexOf(job.status);
            const state = index < currentIndex ? "complete" : index === currentIndex ? "current" : "upcoming";
            return (
              <li key={stage} className={`job-progress-step is-${state}`} aria-current={state === "current" ? "step" : undefined}>
                <span className="job-progress-marker" aria-hidden="true">{state === "complete" ? <Icon name="check" size={12} /> : index + 1}</span>
                <span>{stage}</span>
              </li>
            );
          })}
        </ol>
      )}
      <div className="traveller-summary">
        <div className="traveller-date"><span>Date</span><strong>{scheduled.getDate()}</strong><small>{scheduled.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</small></div>
        <div className="traveller-destination"><span>Location</span><strong>{job.location}</strong><small>{job.service}</small></div>
        <div className="traveller-value"><span>Agreed value</span><strong>{formatCurrency(job.agreedAmount)}</strong><small>Recorded on accepted quotation</small></div>
      </div>
      <div className="traveller-body">
        <section className="traveller-instructions">
          <h3>Operational instructions</h3>
          <p>{job.description}</p>
          <div className="traveller-internal"><strong>Office instructions</strong><p>{job.internalInstructions || "No additional instructions recorded."}</p></div>
        </section>
        <aside className="traveller-records">
          <h3>Linked documents</h3>
          <div><span>Accepted quotation</span>{quotation ? <button type="button" className="table-link" onClick={() => onOpenQuotation(quotation.reference)}>{quotation.reference}<small>{quotation.status} · {formatCurrency(quoteTotal(quotation))}</small></button> : <strong>{job.quotationRef}</strong>}</div>
          <div><span>Original enquiry</span>{enquiry ? <button type="button" className="table-link" onClick={() => onOpenEnquiry(enquiry.reference)}>{enquiry.reference}<small>{enquiry.name}</small></button> : <strong>{job.enquiryRef}</strong>}</div>
          <p>Created {formatDate(job.createdAt)} · A job exists only after explicit quotation conversion.</p>
        </aside>
      </div>
    </section>
  );
}

export function Empty({ title, message }: { title: string; message: string }) {
  return <EmptyState title={title} message={message} />;
}
