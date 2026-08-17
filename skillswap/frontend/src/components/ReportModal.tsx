import { useState } from "react";
import { api } from "../lib/api";
import { useToast } from "../store/toast";
import Modal from "./Modal";

const REPORT_REASONS = [
  { value: "SPAM", label: "Spam" },
  { value: "HARASSMENT", label: "Harassment" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
  { value: "SCAM_OR_FRAUD", label: "Scam or fraud" },
  { value: "SAFETY_CONCERN", label: "Safety concern" },
  { value: "OTHER", label: "Other" },
];

export default function ReportModal({
  userId,
  name,
  messageId,
  onClose,
}: {
  userId: string;
  name: string;
  messageId?: string;
  onClose: () => void;
}) {
  const { push } = useToast();
  const [reason, setReason] = useState("SPAM");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setSending(true);
    try {
      await api.post(`/safety/reports/${userId}`, { reason, details, messageId });
      push("Report submitted. Thanks for helping keep SkillSwap safe.", "success");
      onClose();
    } catch {
      push("Couldn't submit the report. Please try again.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal title={`Report ${name}`} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="label">Reason</label>
          <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REPORT_REASONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Additional details (optional)</label>
          <textarea className="input min-h-[80px] resize-none" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1000} />
        </div>
        <button onClick={submit} disabled={sending} className="btn-danger w-full">
          {sending ? "Submitting..." : "Submit report"}
        </button>
      </div>
    </Modal>
  );
}
