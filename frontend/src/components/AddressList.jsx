import AddressForm from './AddressForm';

/**
 * Renders the addresses section: either the address form or the list with add/edit/delete.
 */
export default function AddressList({
  customerId,
  addresses,
  addressForm,
  onAddAddress,
  onEditAddress,
  onDeleteAddress,
  onSaveAddress,
  onCancelAddressForm,
  onClearError,
}) {
  if (addressForm) {
    return (
      <AddressForm
        address={addressForm?.id ? addressForm : null}
        onSubmit={onSaveAddress}
        onCancel={onCancelAddressForm}
        onClearError={onClearError}
      />
    );
  }

  return (
    <>
      <button className="btn btn-primary" onClick={onAddAddress}>
        Add Address
      </button>
      {!addresses?.length ? (
        <p className="empty-state address-empty">No addresses yet. Add an address for this customer.</p>
      ) : (
        <ul className="address-list">
          {addresses.map((a) => (
            <li key={a.id} className="address-card">
              <div>
                <p>{a.street}</p>
                <p>{a.city}, {a.state} {a.pincode}</p>
                <p>{a.country}</p>
              </div>
              <div className="address-actions">
                <button
                  className="btn btn-sm btn-secondary"
                  onClick={() => onEditAddress(a)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => onDeleteAddress(a.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
