import { useState } from 'react';
import GroupsPage from './pages/GroupsPage.jsx';
import GroupPage from './pages/GroupPage.jsx';

export default function App() {
  const [groupId, setGroupId] = useState(null);
  return (
    <main>
      <h1 onClick={() => setGroupId(null)} className="brand">Expense Splitter</h1>
      {groupId ? <GroupPage id={groupId} onBack={() => setGroupId(null)} /> : <GroupsPage onOpen={setGroupId} />}
    </main>
  );
}
