const demoAccounts = [
  {
    role: 'Super admin',
    password: 'Admin@123',
    accounts: [{ label: 'Super admin', email: 'admin@worklinkhub.test' }],
  },
  {
    role: 'Organizations',
    password: 'Org@1234',
    accounts: Array.from({ length: 5 }, (_, index) => ({
      label: `Organization ${index + 1}`,
      email: `org${index + 1}@worklinkhub.test`,
    })),
  },
  {
    role: 'Residents',
    password: 'Resident@1',
    accounts: Array.from({ length: 12 }, (_, index) => ({
      label: `Resident ${index + 1}`,
      email: `resident${index + 1}@worklinkhub.test`,
    })),
  },
];

const showDemoAccounts = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true';

export default function DemoAccounts({ onSelect }) {
  if (!showDemoAccounts) return null;

  return (
    <details className="demo-accounts">
      <summary>Demo accounts</summary>
      <div className="demo-account-groups">
        {demoAccounts.map(({ role, password, accounts }) => (
          <section className="demo-account-group" key={role}>
            <h2>{role}</h2>
            <div className="demo-account-list">
              {accounts.map(({ label, email }) => (
                <button
                  className="demo-account-button"
                  key={email}
                  onClick={() => onSelect({ email, password })}
                  type="button"
                >
                  <span>{label}</span>
                  <span>{email}</span>
                  <span className="demo-account-action">Use account</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </details>
  );
}
