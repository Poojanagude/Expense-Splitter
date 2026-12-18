import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { Loading, ErrorMsg } from '../components/Status.jsx';

export default function GroupsPage({ onOpen }) {
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState(null);
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');

  useEffect(() => { api.groups().then(setGroups).catch(setError); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const g = await api.createGroup({ name, members: members.split(',').map((m) => m.trim()).filter(Boolean) });
      onOpen(g._id);
    } catch (err) { setError(err); }
  };

  return (
    <>
      <section>
        <h2>Your groups</h2>
        {!groups && !error && <Loading />}
        {groups?.length === 0 && <p className="muted">No groups yet. Create one below to start tracking expenses.</p>}
        <ul className="list">
          {groups?.map((g) => (
            <li key={g._id}><button className="link" onClick={() => onOpen(g._id)}>{g.name}</button>
              <span className="muted">{g.members.map((m) => m.name).join(', ')}</span></li>
          ))}
        </ul>
      </section>
      <section>
        <h2>New group</h2>
        <form onSubmit={submit}>
          <label>Group name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Goa trip" /></label>
          <label>Members (comma separated)<input value={members} onChange={(e) => setMembers(e.target.value)} placeholder="Asha, Ravi, Meera" /></label>
          <ErrorMsg error={error} />
          <button type="submit">Create group</button>
        </form>
      </section>
    </>
  );
}
