import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Lozenge, SectionMessage, Spinner, Stack, Strong, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

function Panel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    invoke('issueView').then((res) => (res?.ok ? setData(res.data) : setError(res?.error || 'Could not load.')));
  }, []);
  if (error) return <Text>{error}</Text>;
  if (!data) return <Spinner label="Loading" />;
  if (!data.lines.length) return <Text>{`No cost lines are linked to ${data.issueKey}. Add one on the FundRoute project page.`}</Text>;
  const r = data.receipt;
  return (
    <Stack space="space.150">
      {data.lines.map((l) => (
        <Text key={l.id}><Strong>{l.label}</Strong>{` · ${l.category} · ${l.date} · ${l.amount}`}</Text>
      ))}
      {!r ? (
        <Text>No receipt saved yet for this project.</Text>
      ) : (
        <Stack space="space.100">
          <Text>
            {`Last receipt, saved ${r.savedAt.slice(0, 16).replace('T', ' ')} UTC `}
            {r.current ? <Lozenge appearance="success">current</Lozenge> : <Lozenge appearance="moved">plan changed since</Lozenge>}
          </Text>
          {r.lines.map((l, i) => (
            <SectionMessage key={i} appearance={l.short ? 'warning' : 'success'} title={l.short ? `${l.short} of ${l.amount} not covered` : `${l.amount} covered`}>
              <Text>{l.paidBy.length ? `Paid by ${l.paidBy.join(' and ')}.` : 'No funding pot pays for this cost.'}</Text>
            </SectionMessage>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <Panel />
  </React.StrictMode>,
);
