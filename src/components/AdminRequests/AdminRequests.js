import { logOut } from "@/components/AdminLogin/adminSession";
import { canCancel, listRequests } from "@/lib/requests";
import { formatDateRange, fromDateString } from "@/utils/dates";
import DecisionButtons from "./DecisionButtons";
import styles from "./AdminRequests.module.css";

const sentAtFormat = new Intl.DateTimeFormat("en-NZ", {
  timeZone: "Pacific/Auckland",
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function AdminRequests() {
  // Sends anyone who isn't logged in to the login page.
  const { pending, accepted, declined, cancelled } = await listRequests();

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Rental requests</h1>
        <form action={logOut}>
          <button type="submit" className={styles.logOut}>
            Log out
          </button>
        </form>
      </div>
      <RequestGroup title="Pending" requests={pending} />
      <RequestGroup title="Accepted" requests={accepted} />
      <RequestGroup title="Declined" requests={declined} />
      <RequestGroup title="Cancelled" requests={cancelled} />
    </>
  );
}

function RequestGroup({ title, requests }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>
        {title} ({requests.length})
      </h2>
      {requests.length === 0 ? (
        <p className={styles.muted}>None</p>
      ) : (
        <ul className={styles.list}>
          {requests.map((request) => (
            <li key={request.id} className={styles.card}>
              <RequestDetails request={request} />
              {(request.status === "pending" || canCancel(request)) && (
                <DecisionButtons id={request.id} isPending={request.status === "pending"} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RequestDetails({ request }) {
  const { status, receivedEmailSent, decisionEmailSent } = request;
  const isEmailSent = status === "pending" ? receivedEmailSent : decisionEmailSent;

  return (
    <div>
      <h3 className={styles.dress}>{request.dressName}</h3>
      <p className={styles.dates}>
        {formatDateRange(fromDateString(request.from), fromDateString(request.to))}
      </p>
      {!isEmailSent && (
        <p className={styles.error}>
          Email not sent: the customer hasn&apos;t been told this request was{" "}
          {status === "pending" ? "received" : status}.
        </p>
      )}
      <dl className={styles.details}>
        <dt>Name</dt>
        <dd>{request.name}</dd>
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${encodeURIComponent(request.email)}`}>{request.email}</a>
        </dd>
        <dt>Phone</dt>
        <dd>
          <a href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}>{request.phone}</a>
        </dd>
        <dt>Address</dt>
        <dd>{request.address}</dd>
        {request.message && (
          <>
            <dt>Message</dt>
            <dd>{request.message}</dd>
          </>
        )}
        <dt>Requested</dt>
        <dd>{sentAtFormat.format(request.createdAt)}</dd>
      </dl>
    </div>
  );
}
