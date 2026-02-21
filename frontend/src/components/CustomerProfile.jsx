/**
 * Displays customer profile card (view mode).
 */
export default function CustomerProfile({ customer }) {
  return (
    <section className="profile-card">
      <h2>
        {customer.first_name} {customer.last_name}
        {customer.has_only_one_address === 1 && (
          <span className="badge" title="Only One Address">Only One Address</span>
        )}
      </h2>
      <dl>
        <dt>Email</dt>
        <dd>{customer.email}</dd>
        <dt>Phone</dt>
        <dd>{customer.phone}</dd>
      </dl>
    </section>
  );
}
